// apps/api/src/scripts/retire-legacy.ts - Run retire.ts over every organization: Workbench projects move to the
// Core workflow, milestones become deliverables, and the Build rule says planned work. Safe to run again; prints what it changed.
// Usage: TABLE_NAME=1neon-dev npx tsx src/scripts/retire-legacy.ts


import { retireLegacy } from "../retire.ts";
import { DynamoTable } from "../store/dynamo.ts";
import { Repo } from "../store/repo.ts";


if (!process.env.TABLE_NAME) { console.error("Usage: TABLE_NAME=... tsx src/scripts/retire-legacy.ts"); process.exit(1); }
const repo = new Repo(new DynamoTable(process.env.TABLE_NAME));
for (const t of await repo.listTenants()) {
  const r = await retireLegacy(repo, t);
  if (r.benches || r.milestones || r.rules || r.skipped.length) console.log(`${t.slug}: ${r.benches} Workbench projects, ${r.milestones} milestones, ${r.rules} lane rules`, ...r.skipped.map((s) => `\n  skipped ${s}`));
}
