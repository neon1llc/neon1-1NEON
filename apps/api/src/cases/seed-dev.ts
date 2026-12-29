// apps/api/src/cases/seed-dev.ts - Put one case (or all) on dev as its own test organization: delete the
// last copy, replay the case through the API against the dev table (mail and texts stay in memory, so
// nothing is sent), then name it "[test] <ID> <name>", mark it a test org with its tags, and give each
// person a sign-in account (Cognito sends nothing). Times shift so the case ends on --end (default today).
// Usage (admin AWS profile): AWS_PROFILE=neon1 npx tsx apps/api/src/cases/seed-dev.ts --case CSW-E01 [--all] [--end 2026-12-18] --yes


import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { BatchWriteCommand, type BatchWriteCommandInput, DynamoDBDocumentClient, ScanCommand } from "@aws-sdk/lib-dynamodb";
import { PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { CognitoDirectory, MemoryStorage } from "../services.ts";
import { DynamoTable } from "../store/dynamo.ts";
import { Repo } from "../store/repo.ts";
import { hold } from "../scripts/budget.ts";
import { freshCase } from "./fresh.ts";
import { allCaseIds, loadCase } from "./load.ts";
import { OPERATOR, replayCase } from "./replay.ts";
import type { Case } from "./schema.ts";


// The only targets this script writes to (the same as MATRIS)
const TO = { table: "1neon-dev", docs: "neon1-1neon-docs-dev", pool: "us-east-1_esCtB0X3J" };
if (!TO.table.endsWith("-dev") || !TO.docs.endsWith("-dev")) throw new Error("cases: target must be dev");

// Rebuilds only the named cases, and only with --yes; without both it just says what it would do
const args = process.argv.slice(2);
const one = args.includes("--case") ? args[args.indexOf("--case") + 1] : undefined;
const ids = args.includes("--all") ? await allCaseIds() : one ? [one] : [];
const end = args.includes("--end") ? args[args.indexOf("--end") + 1]! : new Date().toISOString().slice(0, 10);
if (!ids.length || !args.includes("--yes")) {
  console.log(`cases: deletes and rebuilds each named case's test organization in ${TO.table}. Name --case ID or --all, then add --yes.`);
  process.exit(0);
}

// Clients for the dev table, user pool and file bucket; each case's organization is tagged with its lane
const db = DynamoDBDocumentClient.from(new DynamoDBClient({ region: "us-east-1" }));
const repo = new Repo(new DynamoTable(TO.table, realTime(new DynamoDBClient({ region: "us-east-1" }))));
const dir = new CognitoDirectory(TO.pool);
const s3 = new S3Client({ region: "us-east-1" });
const LANE_TAG = (lane: string) => `case-${lane.replaceAll("_", "-")}`;

// Each case reads the whole table once and rewrites its own rows: about a cent of the month's replay budget
const PER_CASE = 0.01;
const held = hold("replays", PER_CASE * ids.length, `seed ${one ?? `${ids.length} cases`} on dev`);
let seeded = 0;
process.on("exit", () => held.settle(PER_CASE * seeded));

for (const id of ids) {
  seeded++;
  const c = await loadCase(id);
  await removeEarlier(id);
  const shifted = shift(await freshCase(c, repo), end);
  const storage = new MemoryStorage();
  const report = await replayCase(shifted, { repo, storage });
  // The stand-in bytes of every file the case uploaded, so downloads on dev work
  for (const [key, f] of storage.files) await s3.send(new PutObjectCommand({ Bucket: TO.docs, Key: key, Body: f.bytes, ContentType: f.type }));
  // The organization the replay made: the one named in the case, newest
  const made = (await repo.listTenants()).filter((t) => t.name === c.header.org.name && !t.test).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  if (!made) throw new Error(`${id}: the replay made no organization named ${c.header.org.name}`);
  const tags = ["test", LANE_TAG(c.header.lane)];
  await repo.saveTenant({ ...made, name: `[test] ${id} ${c.header.org.name}`, test: true, tags, version: made.version + 1, updatedAt: new Date().toISOString(), updatedBy: "cases" } as typeof made, made.version);
  for (const p of c.header.cast) if (p.access && p.email.toLowerCase() !== OPERATOR) await dir.ensureUser(p.email);
  const t = report.totals;
  console.log(`${id}: ${made.id} ${made.clientId ?? ""} [test] ${c.header.org.name}: ${t.events} events, ${t.native} native, ${t.workaround} workaround, ${t.gap} gap`);
  // Steps the case expected to work and didn't, so a half-made copy shows at once
  const missed = report.events.filter((e) => e.verdict === "gap" && e.authored === "native");
  if (missed.length) console.log(`${id}: ${missed.length} steps didn't go as written: ${missed.slice(0, 5).map((e) => `#${e.seq} ${e.reason}`).join("; ")}`);
}


/**
 * Sign this client's requests with the machine's own time. A replay sets Date to each event's moment, and AWS refuses a
 * request signed days away from now. The SDK corrects by the gap it last measured, which is wrong again at the next event
 */
function realTime<C extends { config: object }>(client: C): C {
  Object.defineProperty(client.config, "systemClockOffset", { get: () => performance.timeOrigin + performance.now() - Date.now(), set: () => {}, configurable: true });
  return client;
}

/** Every row of this case's earlier test organization, matched by its "[test] <ID> " name */
async function removeEarlier(id: string) {
  for (const t of (await repo.listTenants()).filter((x) => x.name.startsWith(`[test] ${id} `))) {
    const mine = (pk: string, sk: string) => pk === `T#${t.id}` || pk.startsWith(`T#${t.id}#`) || pk === `CHAT#${t.id}` || pk === `SLUG#${t.slug}` ||
      (["RECOMMISSION", "WATCH"].includes(pk) && sk.startsWith(`${t.id}#`)) || (pk === "COUNTER" && sk.startsWith(`ABUSE#${t.id}#`));
    const doomed: { PK: string; SK: string }[] = [];
    let start: Record<string, unknown> | undefined;
    do {
      const r = await db.send(new ScanCommand({ TableName: TO.table, ProjectionExpression: "PK, SK", ExclusiveStartKey: start }));
      for (const i of r.Items ?? []) if (mine(String(i.PK), String(i.SK))) doomed.push({ PK: String(i.PK), SK: String(i.SK) });
      start = r.LastEvaluatedKey;
    } while (start);
    for (let n = 0; n < doomed.length; n += 25) {
      // A throttled table hands some deletes back: they are sent again until none are left
      let left: BatchWriteCommandInput["RequestItems"] = { [TO.table]: doomed.slice(n, n + 25).map((Key) => ({ DeleteRequest: { Key } })) };
      for (let wait = 100; left && Object.keys(left).length; wait = Math.min(wait * 2, 5000)) {
        left = (await db.send(new BatchWriteCommand({ RequestItems: left }))).UnprocessedItems;
        if (left && Object.keys(left).length) await new Promise((done) => setTimeout(done, wait));
      }
    }
    console.log(`${id}: removed the earlier copy (${doomed.length} rows)`);
  }
}

/** The same case, moved in time so its last event falls on `endDay` at the same clock time */
function shift(c: Case, endDay: string): Case {
  const last = c.events.at(-1)?.at ?? `${c.header.span[1]}T12:00:00Z`;
  const by = Date.parse(`${endDay}T${last.slice(11)}`) - Date.parse(last);
  const move = (iso: string) => new Date(Date.parse(iso) + by).toISOString();
  const day = (d: string) => move(`${d}T12:00:00Z`).slice(0, 10);
  return { ...c, header: { ...c.header, span: [day(c.header.span[0]), day(c.header.span[1])] }, events: c.events.map((e) => ({ ...e, at: move(e.at) })) };
}
