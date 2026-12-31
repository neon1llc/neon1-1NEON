// apps/api/src/offline/table.ts - The memory table held to DynamoDB's own rules: what it refuses to store, the order it
// answers in, and what a read or write would cost. compare.ts runs it beside DynamoDB Local to show where the two differ.


import { isDeepStrictEqual } from "node:util";
import { marshall, unmarshall } from "@aws-sdk/util-dynamodb";
import type { AttributeValue } from "@aws-sdk/client-dynamodb";
import { MemoryTable } from "../store/memory.ts";
import { touched } from "../store/rev.ts";
import type { Row, WriteOp } from "../store/types.ts";
import { must } from "./must.ts";


const ITEM_BYTES = 400 * 1024;
const MAX_OPS = 100;
const INDEX_KEYS = ["GSI1PK", "GSI1SK", "GSI2PK", "GSI2SK"] as const;
const bytes = (s: string) => Buffer.byteLength(s);

/** What DynamoDB throws for a request it won't run */
class ValidationException extends Error {
  override name = "ValidationException";
}


/** An attribute's size as DynamoDB counts it */
function sizeOf(v: AttributeValue): number {
  if (v.S !== undefined) return bytes(v.S);
  if (v.N !== undefined) return Math.ceil(v.N.replace(/^-|\.|^0+/g, "").length / 2) + 1;
  if (v.B !== undefined) return v.B.length;
  if (v.L !== undefined) return 3 + v.L.reduce((n, x) => n + 1 + sizeOf(x), 0);
  if (v.M !== undefined) return 3 + Object.entries(v.M).reduce((n, [k, x]) => n + 1 + bytes(k) + sizeOf(x), 0);
  if (v.SS !== undefined || v.NS !== undefined) return must(v.SS ?? v.NS).reduce((n, x) => n + bytes(x), 0);
  return 1;
}
const itemBytes = (item: Record<string, AttributeValue>) => Object.entries(item).reduce((n, [k, v]) => n + bytes(k) + sizeOf(v), 0);


/** Calls, and the read and write units they would use */
export interface Counts { reads: number; writes: number; readUnits: number; writeUnits: number }


export class OfflineTable extends MemoryTable {
  // Runs after every write, for the data file to be saved
  changed: () => void = () => {};
  // The keys each write put or removed, for monkey.ts to hold an answer against
  wrote: (keys: string[]) => void = () => {};
  counts: Counts = { reads: 0, writes: 0, readUnits: 0, writeUnits: 0 };
  private sizes = new WeakMap<object, number>();
  // Organizations whose change mark has been written (store/rev.ts), for the counts
  private marked = new Set<string>();

  /** Start the counts again, and give back what they were */
  resetCounts() {
    const was = this.counts;
    this.counts = { reads: 0, writes: 0, readUnits: 0, writeUnits: 0 };
    return was;
  }

  private stored(pk: string, sk: string) { return this["rows"].get(`${pk}\u0000${sk}`); }

  private bytesOf(row: Row | undefined) {
    if (!row) return 0;
    let n = this.sizes.get(row);
    if (n === undefined) this.sizes.set(row, n = itemBytes(marshall(row, { removeUndefinedValues: true })));
    return n;
  }

  // Four kilobytes a unit, half that for a read that may be a moment stale
  private readUnits(size: number, eventual = false) {
    this.counts.reads += 1;
    this.counts.readUnits += Math.max(1, Math.ceil(size / 4096)) * (eventual ? 0.5 : 1);
  }

  override async get(pk: string, sk: string) {
    keyed(pk, sk);
    this.readUnits(this.bytesOf(this.stored(pk, sk)));
    return super.get(pk, sk);
  }

  // Each row is read, and counted, as its own consistent read
  override async batchGet(keys: { PK: string; SK: string }[]) {
    for (const { PK, SK } of keys) {
      keyed(PK, SK);
      this.readUnits(this.bytesOf(this.stored(PK, SK)));
    }
    return super.batchGet(keys);
  }

  override async query(pk: string, prefix = "", opts: { limit?: number; reverse?: boolean; eventual?: boolean } = {}) {
    if (!pk) throw new ValidationException("a key can't be empty");
    const rows = (await super.query(pk, prefix, { reverse: opts.reverse })).sort((a, b) => order(a.SK, b.SK) * (opts.reverse ? -1 : 1));
    const out = opts.limit ? rows.slice(0, opts.limit) : rows;
    this.readUnits(out.reduce((n, r) => n + this.bytesOf(this.stored(r.PK, r.SK)), 0), opts.eventual);
    return out;
  }

  // The memory table's pages, in the order of the keys' bytes. A page can't start from a key outside the prefix
  override async queryPage(pk: string, prefix: string, opts: { limit: number; reverse?: boolean; after?: string }) {
    if (!Number.isInteger(opts.limit) || opts.limit < 1) throw new RangeError("Page limit must be a positive integer.");
    if (!pk) throw new ValidationException("a key can't be empty");
    const { after, limit } = opts, way = opts.reverse ? -1 : 1;
    if (after !== undefined && !after.startsWith(prefix)) throw new ValidationException("The provided starting key does not match the range key predicate");
    const left = [...this["rows"].values()].filter((r) => r.PK === pk && r.SK.startsWith(prefix) && (after === undefined || order(r.SK, after) * way > 0)).sort((a, b) => order(a.SK, b.SK) * way);
    const page = left.slice(0, limit);
    this.readUnits(page.reduce((n, r) => n + this.bytesOf(r), 0));
    return { rows: page.filter((r) => !this["expired"](r)).map((r) => structuredClone(r)), evaluated: page.length, next: page.length === limit ? must(page.at(-1)).SK : undefined };
  }

  // An index holds only the rows with both of its keys, in the order of their bytes
  override async queryIndex(index: "GSI1" | "GSI2", pk: string, prefix = "") {
    if (!pk) throw new ValidationException("a key can't be empty");
    const P = `${index}PK` as const, S = `${index}SK` as const;
    const rows = (await super.queryIndex(index, pk, prefix)).filter((r) => r[P] !== undefined && r[S] !== undefined).sort((a, b) => order(must(a[S]), must(b[S])));
    this.readUnits(rows.reduce((n, r) => n + this.bytesOf(this.stored(r.PK, r.SK)), 0), true);
    return rows;
  }

  override async write(ops: WriteOp[]) {
    if (!ops.length || ops.length > MAX_OPS) throw new ValidationException(`a transaction takes 1 to ${MAX_OPS} writes, not ${ops.length}`);
    const seen = new Set<string>();
    let units = 0, indexUnits = 0;
    const real = ops.map((op): WriteOp => {
      const key = "put" in op ? op.put : "delete" in op ? op.delete : op.check;
      keyed(key.PK, key.SK);
      const id = `${key.PK}\u0000${key.SK}`;
      if (seen.has(id)) throw new ValidationException("a transaction can't name one item twice");
      seen.add(id);
      const was = this["rows"].get(id);
      if (!("put" in op)) {
        units += Math.max(1, Math.ceil(this.bytesOf(was) / 1024));
        if ("delete" in op) indexUnits += this.indexUnits(was, undefined);
        return op;
      }
      // Through DynamoDB's own types and back: undefined goes, and what it has no type for is refused
      const item = marshall(op.put, { removeUndefinedValues: true });
      for (const k of INDEX_KEYS) if (item[k] && !item[k].S) throw new ValidationException(`${k} must be a string with something in it`);
      const size = itemBytes(item);
      if (size > ITEM_BYTES) throw new ValidationException("Item size has exceeded the maximum allowed size");
      units += Math.ceil(size / 1024);
      const put = unmarshall(item) as Row;
      indexUnits += this.indexUnits(was, put);
      return { ...op, put };
    });
    // Counted before the guards, as DynamoDB charges for a write it refuses; a transaction, as any guarded write is, costs double
    this.counts.writes += 1;
    const first = must(ops[0]), plain = ops.length === 1 && !("check" in first) && (!first.guard || "always" in first.guard);
    this.counts.writeUnits += units * (plain ? 1 : 2) + indexUnits;
    await super.write(real);
    for (const tid of touched(ops)) this.countMark(tid);
    this.wrote(real.flatMap((op) => ("check" in op ? [] : ["put" in op ? `${op.put.PK} ${op.put.SK}` : `${op.delete.PK} ${op.delete.SK}`])));
    this.changed();
  }

  /** The mark is a small row of its own: a read each time it's asked for, and a write when it's first made */
  override async rev(tid: string) {
    this.readUnits(0);
    if (!this.marked.has(tid)) this.countMark(tid);
    return super.rev(tid);
  }

  private countMark(tid: string) {
    this.marked.add(tid);
    this.counts.writes += 1;
    this.counts.writeUnits += 1;
  }

  /** What a write costs in the two indexes: one write for each copy added, removed, or changed */
  private indexUnits(was: Row | undefined, is: Row | undefined) {
    let units = 0;
    for (const [P, S] of [["GSI1PK", "GSI1SK"], ["GSI2PK", "GSI2SK"]] as const) {
      const before = was && was[P] !== undefined && was[S] !== undefined ? was : undefined, after = is && is[P] !== undefined && is[S] !== undefined ? is : undefined;
      const cost = (r: Row) => Math.ceil(this.bytesOf(r) / 1024);
      if (before && after && before[P] === after[P] && before[S] === after[S]) units += isDeepStrictEqual(before, after) ? 0 : Math.max(cost(before), cost(after));
      else units += (before ? cost(before) : 0) + (after ? cost(after) : 0);
    }
    return units;
  }

  override async increment(pk: string, sk: string, by = 1, expiresAt?: number) {
    keyed(pk, sk);
    this.counts.writes += 1;
    this.counts.writeUnits += 1;
    const n = await super.increment(pk, sk, by, expiresAt);
    // A counter that had no ttl takes this one (dynamo.ts, if_not_exists); the memory table leaves it without
    const row = must(this["rows"].get(`${pk}\u0000${sk}`));
    if (expiresAt !== undefined && row.ttl === undefined) row.ttl = expiresAt;
    this.changed();
    return n;
  }
}


/** DynamoDB sorts strings by their UTF-8 bytes */
function order(a: string, b: string) {
  return a === b ? 0 : Buffer.compare(Buffer.from(a), Buffer.from(b));
}

function keyed(pk: string, sk: string) {
  if (!pk || !sk) throw new ValidationException("a key can't be empty");
  if (bytes(pk) > 2048 || bytes(sk) > 1024) throw new ValidationException("a key is too long");
}
