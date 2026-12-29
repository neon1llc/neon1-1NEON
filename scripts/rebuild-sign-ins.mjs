// scripts/rebuild-sign-ins.mjs - After the user pool is lost: makes everyone's sign-in account again from 1NEON's and
// bright's tables, which are backed up daily. AWS has no backup for Cognito. It makes only the accounts that are
// missing, never deletes or changes one that exists, and sends no email. Safe to run again if it stops partway.
//
// Before --yes on restored tables, redo the account deletions made since the backup (docs/restore.md), or a person
// who was deleted gets an account back.
//
// Usage (admin AWS profile):
//   AWS_PROFILE=neon1 node scripts/rebuild-sign-ins.mjs --env dev|prod                  counts only, changes nothing
//   AWS_PROFILE=neon1 node scripts/rebuild-sign-ins.mjs --env dev|prod --yes            does it
//   ... --limit 5                                                                       only the first few people
//   ... --pool NAME --table NAME --bright-table NAME                                    a rehearsal, or restored tables

import { parseArgs } from "node:util";
import * as cognito from "@aws-sdk/client-cognito-identity-provider";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import * as dynamo from "@aws-sdk/lib-dynamodb";
import { adapter, findPool, plan, rebuild } from "./sign-ins/lib.mjs";

const { values: o } = parseArgs({ options: { env: { type: "string" }, yes: { type: "boolean" }, limit: { type: "string" }, pool: { type: "string" }, table: { type: "string" }, "bright-table": { type: "string" } } });
const limit = o.limit === undefined ? Infinity : Number(o.limit);
if (!["dev", "prod"].includes(o.env) || !(limit === Infinity || (Number.isInteger(limit) && limit > 0))) {
  console.error("Usage: node scripts/rebuild-sign-ins.mjs --env dev|prod [--yes] [--limit N] [--pool NAME] [--table NAME] [--bright-table NAME]");
  process.exit(2);
}

// New accounts in a rehearsal pool must never be linked into the live tables
const live = /(^|\/)(1neon|bright)-(dev|prod)$/;
if (o.pool && [o.table, o["bright-table"]].some((t) => !t || live.test(t))) {
  console.error("--pool needs --table and --bright-table too, and neither may be a live table.");
  process.exit(2);
}

const names = { pool: o.pool ?? `1neon-${o.env}`, table: o.table ?? `1neon-${o.env}`, bright: o["bright-table"] ?? `bright-${o.env}` };
const sdk = { ...cognito, ...dynamo };
const idp = new cognito.CognitoIdentityProviderClient({ region: "us-east-1" });
const db = dynamo.DynamoDBDocumentClient.from(new DynamoDBClient({ region: "us-east-1" }));
const store = adapter({ idp, db, sdk, pool: await findPool(idp, sdk, names.pool), table: names.table, bright: names.bright });

const p = await plan(store);
console.log(`Pool ${names.pool}, tables ${names.table} and ${names.bright}: ${p.people} people, ${p.accounts} accounts.`);
console.log(`To make: ${p.missing.length}. To connect to bright again: ${p.unlinked.length}. Accounts with no record: ${p.extra}, left alone.`);
// The only lines that name anyone, since someone has to look at them
for (const c of p.check) console.log(`Look at ${c.email}: ${c.why}. Skipped.`);
if (!o.yes) { console.log("Nothing changed. Add --yes to do it."); process.exit(0); }

const done = await rebuild(store, p, { limit, say: console.log });
console.log(`Made ${done.made} accounts and connected ${done.linked} to bright. Each person signs in with an emailed code and adds a passkey again.`);
if (p.check.length) process.exitCode = 1;
