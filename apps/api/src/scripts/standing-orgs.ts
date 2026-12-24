// apps/api/src/scripts/standing-orgs.ts - Keep one showcase test organization per replay case on dev
// Usage: TABLE_NAME=1neon-dev OPERATOR_EMAILS=<as the dev API has them> [APPLY=1] npx tsx src/scripts/standing-orgs.ts <manifest.json>
// The manifest is [{case, tenantId, name}, ...]. Without APPLY=1 it only says what it would do. Dev tables only.
import { readFileSync } from "node:fs";
import { DynamoTable } from "../store/dynamo.ts";
import { Repo } from "../store/repo.ts";
import { pinStanding, type StandingPick } from "../cases/standing.ts";
import { hold } from "./budget.ts";

const table = process.env.TABLE_NAME || (console.error("TABLE_NAME is required"), process.exit(1));
if (!/-dev$/.test(table)) { console.error("dev tables only"); process.exit(1); }
const file = process.argv[2] || (console.error("name the manifest file"), process.exit(1));
const picks = JSON.parse(readFileSync(file, "utf8")) as StandingPick[];
const apply = process.env.APPLY === "1";
const operatorEmails = (process.env.OPERATOR_EMAILS ?? "").split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
if (!operatorEmails.length) { console.error("OPERATOR_EMAILS is required"); process.exit(1); }

const held = apply ? hold("replays", Math.max(0.01, picks.length * 0.002), `keep ${picks.length} standing test organizations`) : undefined;
const out = await pinStanding({ repo: new Repo(new DynamoTable(table)), cfg: { operatorEmails } } as never, picks, { apply });
held?.settle();
console.log(`${apply ? "" : "dry run: would have "}pinned ${out.pinned.length}, restored ${out.restored.length}, unpinned ${out.unpinned.length}, given 7 days to ${out.expiring.length} other copies, neon1 access given back on ${out.listed.length}`);
if (out.refused.length) console.log(`refused (missing, not a test organization, held, or being deleted): ${out.refused.join(" ")}`);
