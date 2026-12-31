// apps/api/src/store/inspect.ts - The table as the inspector sees it (inspect.ts): rows of neon1's own and test
// organizations, and nothing else. Reads are refused unless listed here, and no write ever reaches the real table.


import { isOwnOrg } from "@1neon/domain";
import { neon1Only, testActor } from "../dev-guard.ts";
import type { QueryPage, Row, TableStore, WriteOp } from "./types.ts";


type Reads = Pick<TableStore, "get" | "batchGet" | "query" | "queryPage" | "queryIndex">;

// Rows about an organization kept outside its own partitions; each names it in tenantId, or by its sort key
const NAMED = /^(SLUG#.+|RECOMMISSION|ARCHIVE|REQUEST#PENDING)$/;
// The two switches the pages show, out of everything kept under CONFIG
const SWITCHES = new Set(["PAUSE", "SIGNUP"]);
// Rows in an organization that let whoever reads them act: reply-by-email tokens and saved request keys
const ACTS = /^(REPLY|IDEM)#/;


/** Made fresh for each request, so what it remembers about organizations is never old */
export class InspectTable implements TableStore {
  /** What was asked for and refused, by kind of row, never by key */
  readonly refused = new Set<string>();
  /** Writes a page made just by being opened, such as "last seen"; none was kept */
  dropped = 0;
  private open = new Map<string, Promise<boolean>>();

  constructor(private real: Reads, private operators: string[]) {}

  /** neon1's own organization, or a test one */
  private opens(tid: string): Promise<boolean> {
    let known = this.open.get(tid);
    if (!known) this.open.set(tid, known = this.isOurs(tid));
    return known;
  }

  /** The mark alone isn't enough: a client marked as a test by mistake still has a client's people in it */
  private async isOurs(tid: string) {
    const t = await this.real.get(`T#${tid}`, "META");
    if (!t || isOwnOrg(t.slug as string | undefined)) return Boolean(t);
    if (t.test !== true) return false;
    const people = (await this.real.query(`T#${tid}`, "MEMBER#")).map((m) => String(m.email ?? "").toLowerCase());
    // .example is reserved for made-up addresses, like the example.com that testActor knows
    const madeUp = (e: string) => testActor(e) || e.endsWith(".example");
    // One made-up person at least: with only neon1 in it, it could be a client nobody has invited yet
    return people.some(madeUp) && people.every((e) => madeUp(e) || neon1Only({ operatorEmails: this.operators }, e));
  }

  /** A person's profile, when they belong to an organization that opens, or are neon1 */
  private async known(row: Row): Promise<boolean> {
    if (this.operators.includes(String(row.email ?? "").toLowerCase())) return true;
    for (const m of await this.real.queryIndex("GSI1", row.PK, "T#")) {
      const tid = /^T#([^#]+)$/.exec(m.PK)?.[1];
      if (tid && (await this.opens(tid))) return true;
    }
    return false;
  }

  private async may(row: Row): Promise<boolean> {
    const tid = /^(?:T|CHAT)#([^#]+)/.exec(row.PK)?.[1];
    if (tid) return !ACTS.test(row.SK) && this.opens(tid);
    if (NAMED.test(row.PK)) return this.opens(typeof row.tenantId === "string" ? row.tenantId : row.SK);
    if (row.PK === "CONFIG") return SWITCHES.has(row.SK);
    if (row.PK.startsWith("USER#") && row.SK === "PROFILE") return this.known(row);
    this.refused.add(row.PK.split("#")[0]!);
    return false;
  }

  private async only(rows: Row[]): Promise<Row[]> {
    const keep = await Promise.all(rows.map((r) => this.may(r)));
    return rows.filter((_, i) => keep[i]);
  }

  async get(pk: string, sk: string) {
    const row = await this.real.get(pk, sk);
    return row && (await this.may(row)) ? row : undefined;
  }

  async batchGet(keys: { PK: string; SK: string }[]) {
    return this.only(await this.real.batchGet(keys));
  }

  async query(pk: string, prefix?: string, opts?: { limit?: number; reverse?: boolean; eventual?: boolean }) {
    return this.only(await this.real.query(pk, prefix, opts));
  }

  async queryPage(pk: string, prefix: string, opts: { limit: number; reverse?: boolean; after?: string }): Promise<QueryPage> {
    // Refused before it's read: a page's size and cursor alone would say that an organization exists
    const tid = /^T#([^#]+)/.exec(pk)?.[1];
    if (!tid || !(await this.opens(tid))) return { rows: [], evaluated: 0 };
    const page = await this.real.queryPage(pk, prefix, opts);
    return { ...page, rows: await this.only(page.rows) };
  }

  async queryIndex(index: "GSI1" | "GSI2", pk: string, prefix?: string) {
    return this.only(await this.real.queryIndex(index, pk, prefix));
  }

  async write(_ops: WriteOp[]) {
    this.dropped++;
  }

  // Never the same twice: an inspection keeps nothing between pages
  async rev() {
    return crypto.randomUUID();
  }

  async increment(_pk: string, _sk: string, by = 1) {
    this.dropped++;
    return by;
  }
}
