// apps/api/src/scripts/open-restored.ts - Run the API's own code over a restored table and compare its answers with
// the live table's, before anything is pointed at the restored one. It writes to neither: requests go through the
// page check's read-only app (inspect.ts), which opens neon1's own and test organizations only.
// Usage: TABLE_NAME=1neon-dev RESTORED=1neon-dev-drill-<stamp> OPERATOR_EMAILS=<as the API has them> npx tsx src/scripts/open-restored.ts [organizations]


import { createApp } from "../app.ts";
import { loadConfig } from "../config.ts";
import { readOnly } from "../inspect.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "../services.ts";
import { DynamoTable } from "../store/dynamo.ts";
import { InspectTable } from "../store/inspect.ts";
import { Repo } from "../store/repo.ts";


const { TABLE_NAME: live, RESTORED: restored } = process.env;
const count = Number(process.argv[2] ?? 10);
if (!live || !restored || live === restored || !(count > 0)) {
  console.error("Usage: TABLE_NAME=<live> RESTORED=<restored> OPERATOR_EMAILS=... tsx src/scripts/open-restored.ts [organizations]");
  process.exit(1);
}

const cfg = { ...loadConfig(), env: "dev" as const, devAuth: false, originLock: false };

/** GET one address from the app standing on a table: its status and body */
function reader(name: string) {
  const table = new DynamoTable(name);
  const deps = { cfg, repo: new Repo(table), directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage() };
  return async (path: string) => {
    const app = createApp(readOnly(deps, new InspectTable(table, cfg.operatorEmails)));
    const res = await app.fetch(new Request(`${cfg.publicUrl}/1NEON/api${path}`));
    return { status: res.status, body: await res.text() };
  };
}

const fromLive = reader(live), fromRestored = reader(restored);
const tally = { opened: 0, same: 0, differ: 0, failed: 0 };

/** An answer with every object's fields in one order: two tables can give the same values in a different one */
function settled(body: string) {
  const sort = (v: unknown): unknown => Array.isArray(v) ? v.map(sort) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1)).map(([k, x]) => [k, sort(x)])) : v;
  try { return JSON.stringify(sort(JSON.parse(body))); } catch { return body; }
}

/** Open one address on both; only its kind and the statuses are printed, never what it said */
async function compare(kind: string, path: string) {
  const [a, b] = [await fromLive(path), await fromRestored(path)];
  const same = settled(a.body) === settled(b.body);
  tally.opened++;
  if (b.status !== 200) tally.failed++;
  else if (same) tally.same++;
  else tally.differ++;
  if (b.status !== 200 || !same) console.log(`${kind}: live ${a.status} (${a.body.length} characters), restored ${b.status} (${b.body.length} characters)`);
  return b;
}

await compare("me", "/me");
await compare("clients", "/clients");

// The same organizations every run, taken from the restored table, with each one's first two projects
const repo = new Repo(new InspectTable(new DynamoTable(restored), cfg.operatorEmails));
const orgs = (await repo.listTenants()).sort((a, b) => a.id.localeCompare(b.id));
const step = Math.max(1, Math.floor(orgs.length / count));
for (const t of orgs.filter((_, i) => i % step === 0).slice(0, count)) {
  for (const part of ["", "/members", "/projects", "/docs", "/activity"]) await compare(`organization${part}`, `/t/${t.id}${part}`);
  for (const p of (await repo.listProjects(t.id)).slice(0, 2)) await compare("project", `/t/${t.id}/projects/${p.id}`);
}

console.log(JSON.stringify({ organizations: orgs.length, ...tally }));
// A difference can be an edit made since the backup, so only a page that doesn't open fails
process.exit(tally.failed || tally.opened < 3 ? 1 : 0);
