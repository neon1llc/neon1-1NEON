// apps/api/src/offline/passes.ts - The scheduled work the deployed function does every minute (queueRun and sweepRun in
// handlers/api.ts), in the same order. passes.test.ts fails when the two lists differ.


import { sweepAutopay } from "../charges.ts";
import type { Config } from "../config.ts";
import { sweepFiles } from "../files.ts";
import { sweepCreditRecords } from "../lib/credits.ts";
import type { Deps } from "../lib/kit.ts";
import { sweepPassForgets } from "../lib/passforget.ts";
import { recordRefusals } from "../lib/refusals.ts";
import { drainOutbox } from "../outbox.ts";
import { sweepArchives, sweepTestOrgs } from "../routes/archive.ts";
import { sweepBugs } from "../routes/bug.ts";
import { liftDue } from "../routes/clients.ts";
import { sweepDeletionAnswers } from "../routes/mydata.ts";
import { sweepOutlineNudges } from "../routes/nudges.ts";
import { finishPurges, sweepQuietProspects } from "../routes/prospects.ts";
import { sweepDecisionReminders, sweepOverdueInvoices } from "../routes/reminders.ts";
import { sweepRequests } from "../routes/requests.ts";
import { sweepSignups } from "../routes/signup.ts";
import { sweepDormant } from "../routes/suspensions.ts";
import { sweepWorkDue } from "../routes/workdue.ts";
import { sweepMissedPayments } from "../settle.ts";
import { sweepTopUps } from "../topups.ts";


type K = { repo: Deps["repo"]; d: Deps; cfg: Config };

/** What people are waiting on: mail and texts to send, files to finish */
export const QUEUE: [string, (k: K) => Promise<unknown>][] = [
  ["drainOutbox", (k) => drainOutbox({ repo: k.repo, mailer: k.d.mailer, texter: k.d.texter, pusher: k.d.pusher, notifier: k.d.notifier, replies: k.d.replies, records: k.d.records, cfg: k.cfg }, {})],
  ["sweepFiles", (k) => sweepFiles({ repo: k.repo, storage: k.d.storage }, {})],
  ["sweepBugs", (k) => sweepBugs({ repo: k.repo, storage: k.d.storage, mailer: k.d.mailer, notifier: k.d.notifier, cfg: k.cfg }, {})],
  ["sweepRequests", (k) => sweepRequests(k, {})],
  ["sweepSignups", (k) => sweepSignups(k, {})],
  ["finishPurges", (k) => finishPurges(k, {})],
  ["recordRefusals", (k) => recordRefusals(k, {})],
  ["sweepPassForgets", (k) => sweepPassForgets(k, {})],
];

/** The passes over every organization, money first */
export const SWEEPS: [string, (k: K) => Promise<unknown>][] = [
  ["liftDue", (k) => liftDue(k, new Date())],
  ["sweepMissedPayments", (k) => sweepMissedPayments(k)],
  ["sweepTopUps", (k) => sweepTopUps(k)],
  ["sweepAutopay", (k) => sweepAutopay(k, new Date())],
  ["sweepOverdueInvoices", (k) => sweepOverdueInvoices(k, new Date())],
  ["sweepDecisionReminders", (k) => sweepDecisionReminders(k, new Date())],
  ["sweepWorkDue", (k) => sweepWorkDue(k, new Date())],
  ["sweepQuietProspects", (k) => sweepQuietProspects(k, new Date())],
  ["sweepDeletionAnswers", (k) => sweepDeletionAnswers(k)],
  ["sweepDormant", (k) => sweepDormant(k, new Date())],
  ["sweepOutlineNudges", (k) => sweepOutlineNudges(k, new Date())],
  ["sweepArchives", (k) => sweepArchives(k, {})],
  ["sweepTestOrgs", (k) => sweepTestOrgs(k, {})],
  ["sweepCreditRecords", (k) => sweepCreditRecords(k.d.credits, {})],
];


/** Run them in turn. One that fails is reported and doesn't stop the next, as on the deployed schedule */
export async function runPasses(k: K, passes: typeof SWEEPS): Promise<{ pass: string; error: string }[]> {
  const failed: { pass: string; error: string }[] = [];
  for (const [pass, run] of passes) {
    const out = await run(k).catch((e: unknown) => ({ error: (e as Error).stack ?? String(e) }));
    if (out && typeof out === "object" && "error" in out && out.error) failed.push({ pass, error: String(out.error) });
  }
  return failed;
}
