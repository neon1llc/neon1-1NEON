// apps/api/src/store/memory.ts - In-memory backend for local dev and tests, mirroring DynamoDB's
// guard and TTL behavior.


import { touched } from "./rev.ts";
import { ConflictError, type Guard, type Row, type TableStore, type WriteOp } from "./types.ts";


// Composite key; NUL can't appear in our keys, so pairs never collide
const k = (pk: string, sk: string) => `${pk}\u0000${sk}`;
// Copies in and out, as with a real database, so callers can't mutate stored rows
const clone = <T>(v: T): T => structuredClone(v);

// Find the first key outside a sorted range
function seek(keys: string[], before: (key: string) => boolean) {
  let low = 0, high = keys.length;
  while (low < high) {
    const mid = Math.floor((low + high) / 2);
    if (before(keys[mid]!)) low = mid + 1;
    else high = mid;
  }
  return low;
}


/** In-memory table with the same semantics as the DynamoDB backend */
export class MemoryTable implements TableStore {
  // Every row, keyed by its PK and SK pair
  private rows = new Map<string, Row>();
  // Paged reads reuse sorted keys until that partition changes
  private sorted = new Map<string, string[]>();
  // How often each organization was saved in, kept apart from the rows
  private saves = new Map<string, number>();
  private born = crypto.randomUUID();

  /** Every row, for the browser demo to save on the device */
  snapshot(): Row[] {
    return [...this.rows.values()].map(clone);
  }

  /** Replace every row with a saved snapshot */
  restore(rows: Row[]) {
    this.rows = new Map(rows.map((r) => [k(r.PK, r.SK), clone(r)]));
    this.sorted.clear();
    this.born = crypto.randomUUID();
  }

  // Single-row read; expired rows read as missing
  async get(pk: string, sk: string) {
    const r = this.rows.get(k(pk, sk));
    return r && !this.expired(r) ? clone(r) : undefined;
  }

  // Several rows by key, as BatchGetItem gives them
  async batchGet(keys: { PK: string; SK: string }[]) {
    const out: Row[] = [];
    for (const id of new Set(keys.map((x) => k(x.PK, x.SK)))) {
      const r = this.rows.get(id);
      if (r && !this.expired(r)) out.push(clone(r));
    }
    return out;
  }

  // Partition reads in sort-key order, optionally reversed and limited
  async query(pk: string, prefix = "", opts: { limit?: number; reverse?: boolean; eventual?: boolean } = {}) {
    let out = [...this.rows.values()]
      .filter((r) => r.PK === pk && r.SK.startsWith(prefix) && !this.expired(r))
      .sort((a, b) => (a.SK < b.SK ? -1 : a.SK > b.SK ? 1 : 0));
    if (opts.reverse) out.reverse();
    if (opts.limit) out = out.slice(0, opts.limit);
    return out.map(clone);
  }

  // Advance by stored keys even when every row on a page has expired
  async queryPage(pk: string, prefix: string, opts: { limit: number; reverse?: boolean; after?: string }) {
    if (!Number.isInteger(opts.limit) || opts.limit < 1) throw new RangeError("Page limit must be a positive integer.");
    let keys = this.sorted.get(pk);
    if (!keys) {
      keys = [...this.rows.values()].filter((r) => r.PK === pk).map((r) => r.SK).sort();
      this.sorted.set(pk, keys);
    }
    const first = seek(keys, (s) => s < prefix);
    const end = seek(keys, (s) => s < prefix || s.startsWith(prefix));
    const after = opts.after;
    const start = after === undefined ? (opts.reverse ? end : first)
      : opts.reverse ? Math.min(end, seek(keys, (s) => s < after))
      : Math.max(first, seek(keys, (s) => s <= after));
    const page = opts.reverse ? keys.slice(Math.max(first, start - opts.limit), Math.max(first, start)).reverse()
      : keys.slice(Math.min(end, start), Math.min(end, start + opts.limit));
    const more = opts.reverse ? start - page.length > first : start + page.length < end;
    const rows = page.map((sk) => this.rows.get(k(pk, sk))!);
    return {
      rows: rows.filter((r) => !this.expired(r)).map(clone),
      evaluated: page.length,
      next: more ? page.at(-1) : undefined,
    };
  }

  // Indexes are scanned; fine for demo-sized data
  async queryIndex(index: "GSI1" | "GSI2", pk: string, prefix = "") {
    const P = `${index}PK` as const;
    const S = `${index}SK` as const;
    return [...this.rows.values()]
      .filter((r) => r[P] === pk && String(r[S] ?? "").startsWith(prefix) && !this.expired(r))
      .sort((a, b) => String(a[S]).localeCompare(String(b[S])))
      .map(clone);
  }

  // Check every guard first, then apply every write: the same all-or-nothing rule as a transaction
  async write(ops: WriteOp[]) {
    // Validate every guard before touching any row
    for (const op of ops) {
      if ("check" in op) {
        const row = this.rows.get(k(op.check.PK, op.check.SK));
        if (!row || this.expired(row) || row.version !== op.version) throw new ConflictError(undefined);
        continue;
      }
      const key = "put" in op ? op.put : op.delete;
      if (op.guard) this.check(this.rows.get(k(key.PK, key.SK)), op.guard);
    }
    for (const op of ops) {
      if ("check" in op) continue;
      if ("put" in op) this.rows.set(k(op.put.PK, op.put.SK), clone(op.put));
      else this.rows.delete(k(op.delete.PK, op.delete.SK));
      this.sorted.delete("put" in op ? op.put.PK : op.delete.PK);
    }
    for (const tid of touched(ops)) this.saves.set(tid, (this.saves.get(tid) ?? 0) + 1);
  }

  async rev(tid: string) {
    return `${this.born}:${this.saves.get(tid) ?? 0}`;
  }

  // Atomic counter; a missing or expired row starts at zero, and an expiring one keeps its first ttl
  async increment(pk: string, sk: string, by = 1, expiresAt?: number) {
    const found = this.rows.get(k(pk, sk));
    const r = found && !this.expired(found) ? found : { PK: pk, SK: sk, n: 0, ...(expiresAt === undefined ? {} : { ttl: expiresAt }) };
    const n = Number(r.n ?? 0) + by;
    this.rows.set(k(pk, sk), { ...r, n });
    this.sorted.delete(pk);
    return n;
  }

  /** Throw ConflictError when a guard fails, matching DynamoDB's semantics */
  private check(current: Row | undefined, guard: Guard) {
    const live = current && !this.expired(current) ? current : undefined;
    if ("create" in guard && live) throw new ConflictError(clone(live), "This already exists.");
    if ("unless" in guard && live?.[guard.unless] === true) throw new ConflictError(clone(live));
    if ("version" in guard && live?.version !== guard.version) throw new ConflictError(live && clone(live));
    // An id-bound guard also needs the very same record, not just the same version number
    if ("version" in guard && guard.id !== undefined && live?.id !== guard.id) throw new ConflictError(live && clone(live));
  }

  /** Rows past their TTL count as gone, as in DynamoDB */
  private expired(r: Row) {
    return typeof r.ttl === "number" && r.ttl * 1000 < Date.now();
  }
}
