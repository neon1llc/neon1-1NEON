// apps/api/src/scripts/archive-stale-tests.ts - Archive test organizations made more than a few hours ago, so the
// timed passes stop reading them. Age is by creation: a test organization's own clock moves its other dates. Each stays restorable from Clients > Archived until its days are up.
// Usage: TABLE_NAME=1neon-dev [IDLE_HOURS=3] [DAYS=7] [SINCE=2026-12-21] [APPLY=1] npx tsx src/scripts/archive-stale-tests.ts
// Without APPLY=1 it only lists what it would archive. Real organizations are never touched.
import { DynamoTable } from "../store/dynamo.ts";
import { Repo } from "../store/repo.ts";
import { archiveOrg } from "../routes/archive.ts";
import { hold } from "./budget.ts";

const table = process.env.TABLE_NAME || (console.error("TABLE_NAME is required"), process.exit(1));
if (!/-dev$/.test(table)) { console.error("dev tables only"); process.exit(1); }
const idleMs = Number(process.env.IDLE_HOURS ?? 3) * 36e5;
const days = Number(process.env.DAYS ?? 7);
const since = process.env.SINCE ?? "2026-12-21";
const apply = process.env.APPLY === "1";
const repo = new Repo(new DynamoTable(table));
const cut = new Date(Date.now() - idleMs).toISOString();

const stale = (await repo.listTenants()).filter((t) => t.test === true && !t.standing && !t.archive && !t.hold && !t.deletingAt && !t.prospect?.deletingAt
  && t.createdAt >= since && t.createdAt < cut);
console.log(`${stale.length} test organizations made from ${since} to ${cut}`);
const held = apply && stale.length ? hold("replays", Math.max(0.01, stale.length * 0.002), `archive ${stale.length} stale test organizations`) : undefined;
let done = 0, failed = 0;
for (const t of stale) {
  if (!apply) continue;
  try { await archiveOrg({ repo } as never, t, "system", { days }); done++; }
  catch (e) { failed++; console.error(t.id, (e as Error).message.slice(0, 120)); }
}
held?.settle();
console.log(apply ? `archived ${done}, failed ${failed}, restorable for ${days} days` : "dry run: set APPLY=1 to archive them");
