// apps/api/src/offline/compare.ts - `npm run offline:compare`: the same steps on the offline table and on DynamoDB Local,
// reporting every place they answer differently (docs/offline.md lists the known ones). Needs Docker, or a DynamoDB
// Local already running, named in DYNAMODB_ENDPOINT.
// Usage: npm run offline:compare -- [case IDs | --all] [--ops 3000] [--cases-only]


import { execFileSync } from "node:child_process";
import { randomBytes } from "node:crypto";
import { isDeepStrictEqual, parseArgs } from "node:util";
import { resolve } from "node:path";
import { CreateTableCommand, DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { allCaseIds, loadCase } from "../cases/load.ts";
import { replayCase } from "../cases/replay.ts";
import { DynamoTable } from "../store/dynamo.ts";
import { Repo } from "../store/repo.ts";
import { StoreBusyError, type Row, type WriteOp } from "../store/types.ts";
import { closeNetwork, refuseDeployed } from "./closed.ts";
import { dataNames, loadData } from "./data.ts";
import { offlineSite } from "./site.ts";
import { OfflineTable, type Counts } from "./table.ts";


const IMAGE = "amazon/dynamodb-local:latest";
const LOOPBACK = /^http:\/\/(127\.0\.0\.1|localhost|\[::1\]):\d+\/?$/;


/** A place the two tables answered differently */
export interface Difference { op: string; offline: string; dynamo: string }

/** Both tables at once: each step runs on one and then the other, and the offline one's answer is used */
export class TwinTable extends OfflineTable {
  steps = 0;
  differences: Difference[] = [];
  // What DynamoDB Local says it used, beside this table's own count
  used: Counts = { reads: 0, writes: 0, readUnits: 0, writeUnits: 0 };
  // The last change mark each table gave for an organization
  private marks = new Map<string, { a: string; b: string }>();
  private turn: Promise<unknown> = Promise.resolve();

  constructor(private dynamo: DynamoTable, client: DynamoDBClient) {
    super();
    client.middlewareStack.add((next, context) => async (args) => {
      Object.assign(args.input, { ReturnConsumedCapacity: "TOTAL" });
      const read = /^(Get|Query)/.test(String(context.commandName));
      const r = await next(args);
      const c = (r.output as { ConsumedCapacity?: { CapacityUnits?: number } | { CapacityUnits?: number }[] }).ConsumedCapacity;
      const units = [c ?? []].flat().reduce((n, x) => n + (x.CapacityUnits ?? 0), 0);
      this.used[read ? "reads" : "writes"] += 1;
      this.used[read ? "readUnits" : "writeUnits"] += units;
      return r;
    }, { step: "initialize" });
  }

  /** One step at a time, so a race between two requests can't reach the tables in two orders */
  private both<T>(op: string, here: () => Promise<T>, there: () => Promise<T>, same: (a: T, b: T) => boolean = isDeepStrictEqual): Promise<T> {
    const run = async () => {
      this.steps += 1;
      const [a, b] = [await settled(here), await settled(there)];
      uncounted(b);
      const agree = "error" in a || "error" in b ? "error" in a && "error" in b && errorName(a.error) === errorName(b.error) && isDeepStrictEqual(currentOf(a.error), currentOf(b.error)) : same(a.value, b.value);
      if (!agree) this.differences.push({ op, offline: show(a), dynamo: show(b) });
      if ("error" in a) throw a.error;
      return a.value;
    };
    const p = this.turn.then(run, run);
    this.turn = p.catch(() => undefined);
    return p;
  }

  /** Put these rows in both */
  override restore(rows: Row[]) {
    super.restore(rows);
    this.turn = this.turn.then(async () => {
      for (const r of rows) await this.dynamo.write([{ put: r, guard: { always: true } }]);
      this.used = { reads: 0, writes: 0, readUnits: 0, writeUnits: 0 };
    });
  }

  override get(pk: string, sk: string) { return this.both(`get ${pk} ${sk}`, () => super.get(pk, sk), () => this.dynamo.get(pk, sk)); }
  override batchGet(keys: { PK: string; SK: string }[]) {
    // Neither promises an order
    const tidy = (rows: Row[]) => [...rows].sort((a, b) => (`${a.PK} ${a.SK}` < `${b.PK} ${b.SK}` ? -1 : 1));
    return this.both(`batchGet ${keys.length}`, () => super.batchGet(keys), () => this.dynamo.batchGet(keys), (a, b) => isDeepStrictEqual(tidy(a), tidy(b)));
  }
  override query(pk: string, prefix = "", opts: { limit?: number; reverse?: boolean; eventual?: boolean } = {}) {
    return this.both(`query ${pk} ${prefix} ${JSON.stringify(opts)}`, () => super.query(pk, prefix, opts), () => this.dynamo.query(pk, prefix, opts));
  }
  override queryPage(pk: string, prefix: string, opts: { limit: number; reverse?: boolean; after?: string }) {
    return this.both(`queryPage ${pk} ${prefix} ${JSON.stringify(opts)}`, () => super.queryPage(pk, prefix, opts), () => this.dynamo.queryPage(pk, prefix, opts));
  }
  override queryIndex(index: "GSI1" | "GSI2", pk: string, prefix = "") {
    // Rows with the same index key come in no promised order
    const sk = `${index}SK` as const;
    const tidy = (rows: Row[]) => [...rows].sort((a, b) => (a[sk] === b[sk] && `${a.PK} ${a.SK}` < `${b.PK} ${b.SK}` ? -1 : a[sk] === b[sk] ? 1 : 0));
    return this.both(`queryIndex ${index} ${pk} ${prefix}`, () => super.queryIndex(index, pk, prefix), () => this.dynamo.queryIndex(index, pk, prefix), (a, b) => isDeepStrictEqual(tidy(a), tidy(b)));
  }
  /** The two tables make their marks differently, so what must agree is whether the mark changed since it was last asked for */
  override rev(tid: string) {
    const same = (a: string, b: string) => {
      const was = this.marks.get(tid);
      this.marks.set(tid, { a, b });
      return !was || (was.a === a) === (was.b === b);
    };
    return this.both(`rev ${tid}`, () => super.rev(tid), () => this.dynamo.rev(tid), same);
  }
  override write(ops: WriteOp[]) { return this.both(`write ${JSON.stringify(ops).slice(0, 400)}`, () => super.write(ops), () => this.dynamo.write(ops)); }
  override increment(pk: string, sk: string, by = 1, expiresAt?: number) { return this.both(`increment ${pk} ${sk} ${by} ${expiresAt}`, () => super.increment(pk, sk, by, expiresAt), () => this.dynamo.increment(pk, sk, by, expiresAt)); }
}

type Settled<T> = { value: T } | { error: Error };
const settled = <T>(f: () => Promise<T>): Promise<Settled<T>> => f().then((value) => ({ value }), (error: Error) => ({ error }));
const errorName = (e: Error) => (e instanceof StoreBusyError && /ValidationError/.test(e.reason) ? "ValidationException" : e.constructor.name === "ConflictError" ? "ConflictError" : e.name);
const currentOf = (e: Error) => (e as { current?: Row }).current;
/** DynamoDB's counters name their last change (dynamo.ts, increment), which the offline ones have no need to */
function uncounted(v: unknown) {
  if (typeof v !== "object" || v === null) return;
  if ("lastAdd" in v) delete v.lastAdd;
  for (const x of Object.values(v)) uncounted(x);
}
const show = (s: Settled<unknown>) => ("error" in s ? `${errorName(s.error)}: ${s.error.message}` : JSON.stringify(s.value) ?? "nothing").slice(0, 300);


/** A new table on DynamoDB Local, shaped as infra/modules/data makes ours */
export async function newTwin(endpoint: string) {
  if (!LOOPBACK.test(endpoint)) throw new Error("DYNAMODB_ENDPOINT must be an http address on this machine");
  const client = new DynamoDBClient({ endpoint, region: "us-east-1", credentials: { accessKeyId: "offline", secretAccessKey: "offline" } });
  const name = `offline-${randomBytes(6).toString("hex")}`;
  const keys = ["PK", "SK", "GSI1PK", "GSI1SK", "GSI2PK", "GSI2SK"];
  const schema = (p: string) => [{ AttributeName: `${p}PK`, KeyType: "HASH" as const }, { AttributeName: `${p}SK`, KeyType: "RANGE" as const }];
  await client.send(new CreateTableCommand({
    TableName: name, BillingMode: "PAY_PER_REQUEST", KeySchema: schema(""), AttributeDefinitions: keys.map((k) => ({ AttributeName: k, AttributeType: "S" as const })),
    GlobalSecondaryIndexes: ["GSI1", "GSI2"].map((i) => ({ IndexName: i, KeySchema: schema(i), Projection: { ProjectionType: "ALL" as const } })),
  }));
  return new TwinTable(new DynamoTable(name, client), client);
}


/** Steps made up at random over a few keys, so that guards fail, rows expire, and pages end in odd places */
export async function randomSteps(table: TwinTable, steps: number, seed = 1) {
  // A small generator with a set start, so a difference can be found again
  const next = () => { seed = (seed * 48_271) % 2_147_483_647; return seed / 2_147_483_647; };
  const one = <T>(xs: readonly T[]) => xs[Math.floor(next() * xs.length)] as T;
  const pk = () => one(["A", "B", "É#1"]), any = () => one(["A", "B", "É#1", "T"]), sk = () => one(["a", "a#1", "a#2", "B", "é", "z#\u{1F600}", "z#\uFFFD"]);
  const now = Math.floor(Date.now() / 1000);
  const row = (): Row => ({
    PK: pk(), SK: sk(), version: 1 + Math.floor(next() * 3), id: one(["x", "y"]), done: next() < 0.3, gone: undefined, n: Math.floor(next() * 9),
    words: "w".repeat(Math.floor(next() * 3000)), list: [1.5, "two", null, { deep: [] }],
    ...(next() < 0.5 ? { GSI1PK: one(["g", "h"]), ...(next() < 0.9 ? { GSI1SK: sk() } : {}) } : {}), ...(next() < 0.2 ? { GSI2PK: "g", GSI2SK: sk() } : {}),
  });
  // Rows that expire have a partition of their own, written only as 1NEON writes them: DynamoDB deletes an expired row
  // days late and still matches its version until then, where the offline table counts it gone at once
  const brief = (): WriteOp => ({ put: { PK: "T", SK: sk(), ttl: now + one([-5000, 5000]) }, guard: next() < 0.5 ? { create: true } : { always: true } });
  // One transaction can't name a row twice (offline.test.ts holds the table to that)
  const distinct = (ops: WriteOp[]) => [...new Map(ops.map((o) => { const k = "put" in o ? o.put : "delete" in o ? o.delete : o.check; return [`${k.PK} ${k.SK}`, o]; })).values()];
  const guard = () => one([{ create: true } as const, { version: 1 }, { version: 2, id: "x" }, { unless: "done" }, { always: true } as const]);
  const op = (): WriteOp => (next() < 0.65 ? { put: row(), guard: guard() } : next() < 0.6 ? { delete: { PK: pk(), SK: sk() }, ...(next() < 0.5 ? { guard: guard() } : {}) } : { check: { PK: pk(), SK: sk() }, version: 1 });
  for (let i = 0; i < steps; i++) {
    const pick = next();
    const step: () => Promise<unknown> = pick < 0.3 ? () => table.write(distinct(Array.from({ length: 1 + Math.floor(next() * 3) }, op)))
      : pick < 0.35 ? () => table.write([brief()])
      : pick < 0.45 ? () => table.increment(pk(), `n#${sk()}`, one([1, 5]), one([undefined, now + 100]))
      : pick < 0.6 ? () => table.get(any(), sk())
      : pick < 0.75 ? () => table.query(any(), one(["", "a", "z#", "q"]), { limit: one([undefined, 2]), reverse: next() < 0.5, eventual: next() < 0.5 })
      : pick < 0.9 ? () => table.queryPage(any(), one(["", "a", "z#"]), { limit: one([1, 2, 50]), reverse: next() < 0.5, ...(next() < 0.5 ? { after: sk() } : {}) })
      : () => table.queryIndex(one(["GSI1", "GSI2"]), one(["g", "h"]), one(["", "a"]));
    await step().catch(() => undefined);
  }
}


async function main() {
  refuseDeployed();
  const { values, positionals } = parseArgs({ allowPositionals: true, options: { all: { type: "boolean" }, ops: { type: "string", default: "3000" }, "cases-only": { type: "boolean" } } });
  const ids = values.all ? await allCaseIds() : positionals.length ? positionals : ["CSW-E01", "NET-E04", "TSP-E01"];
  let endpoint = process.env.DYNAMODB_ENDPOINT, container = "";
  if (!endpoint) {
    container = execFileSync("docker", ["run", "--rm", "-d", "-p", "127.0.0.1::8000", IMAGE, "-jar", "DynamoDBLocal.jar", "-sharedDb", "-inMemory", "-disableTelemetry"], { encoding: "utf8" }).trim();
    endpoint = `http://${execFileSync("docker", ["port", container, "8000"], { encoding: "utf8" }).trim().split("\n")[0]}`;
    for (let i = 0; i < 60 && !(await fetch(endpoint).then(() => true, () => false)); i++) await new Promise((r) => setTimeout(r, 250));
  }
  let different = 0;
  const report = (what: string, t: TwinTable) => {
    different += t.differences.length;
    const cost = (c: Counts) => `${c.readUnits} read and ${c.writeUnits} write units`;
    console.log(`${what}: ${t.steps} steps, ${t.differences.length} different; ${cost(t.counts)} counted here, ${cost(t.used)} by DynamoDB Local`);
    for (const d of t.differences.slice(0, 5)) console.log(`  ${d.op}\n    offline: ${d.offline}\n    DynamoDB: ${d.dynamo}`);
  };
  try {
    closeNetwork();
    if (!values["cases-only"]) {
      const made = await newTwin(endpoint);
      await randomSteps(made, Number(values.ops));
      report("random steps", made);
    }

    // Whole engagements through the real API
    for (const id of ids) {
      const t = await newTwin(endpoint);
      const r = await replayCase(await loadCase(id), { repo: new Repo(t) });
      report(`${id}, ${r.totals.events} events`, t);
    }
    // Each data file: signed in as everyone in it, then a day of scheduled work
    for (const name of values["cases-only"] ? [] : dataNames()) {
      const t = await newTwin(endpoint);
      const site = await offlineSite(loadData(name), { table: t });
      for (const p of site.data.people) await site.signIn(p.email);
      const { failed } = await site.advance("1d");
      for (const f of failed) console.log(`  ${f.pass} failed: ${f.error}`);
      report(`${name}, everyone signed in and a day's work`, t);
    }
  } finally {
    if (container) execFileSync("docker", ["rm", "-f", container], { stdio: "ignore" });
  }
  process.exitCode = different ? 1 : 0;
}

if (process.argv[1] && import.meta.filename === resolve(process.argv[1])) await main();
