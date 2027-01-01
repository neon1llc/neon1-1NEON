// apps/api/src/handlers/api.ts - Lambda entry for the API (behind API Gateway HTTP API, routed from
// CloudFront /1NEON/api/*).


import { handle } from "hono/aws-lambda";
import { createApp } from "../app.ts";
import type { Deps } from "../lib/kit.ts";
import { CognitoAuth } from "../auth.ts";
import { loadConfig, type Config } from "../config.ts";
import { GetParametersCommand, SSMClient } from "@aws-sdk/client-ssm";
import { AwsTexter, CognitoDirectory, LambdaNotifier, LambdaPass, PushoverPusher, S3Records, S3Storage, SesMailer, TurnstileCheck, LambdaWorker } from "../services.ts";
import { LambdaVerifier } from "../lib/verify.ts";
import { counted } from "../lib/signs.ts";
import { recordRefusals, type RefusalMetric } from "../lib/refusals.ts";
import { sweepPassForgets } from "../lib/passforget.ts";
import { sweepCreditRecords } from "../lib/credits.ts";
import { sweepSignups } from "../routes/signup.ts";
import { finishPurges, sweepQuietProspects } from "../routes/prospects.ts";
import { runArchiveJob, sweepArchives, sweepTestOrgs } from "../routes/archive.ts";
import { sweepDormant } from "../routes/suspensions.ts";
import { liftDue } from "../routes/clients.ts";
import { sweepOutlineNudges } from "../routes/nudges.ts";
import { sweepWorkDue } from "../routes/workdue.ts";
import { sweepDecisionReminders, sweepOverdueInvoices } from "../routes/reminders.ts";
import { sweepDeletionAnswers } from "../routes/mydata.ts";
import { sweepRequests } from "../routes/requests.ts";
import { UNREAD, untilRead } from "../lib/reread.ts";
import { StripePayments } from "../payments.ts";
import { StripeCheckout } from "../credits-checkout.ts";
import { sweepAutopay } from "../charges.ts";
import { sweepMissedPayments } from "../settle.ts";
import { sweepTopUps } from "../topups.ts";
import { beforeDeadline, drainOutbox } from "../outbox.ts";
import { sweepFiles } from "../files.ts";
import { sweepBugs } from "../routes/bug.ts";
import { mailReply, type MailReply } from "../mail-reply.ts";
import { brightErased } from "../lib/bright-erased.ts";
import { DynamoTable } from "../store/dynamo.ts";
import { Repo } from "../store/repo.ts";
import { Credits, KvCreditStore } from "@neon1llc/credits";
import { CreditsTable } from "./credits-table.ts";
import { bedrockTrin } from "../trin/bedrock.ts";
import { RealVetting } from "../vetting/real.ts";
import { signupGuard } from "../lib/guard.ts";
import { guardDirectory, guardMailer } from "../dev-guard.ts";
import { sinkMailer } from "../devmail.ts";
import { handleInboundSms, type InboundSms } from "../sms-inbound.ts";
import { e164 } from "../sms.ts";
import { AsyncLocalStorage } from "node:async_hooks";
import { closeInspection, openInspection, withInspector } from "../inspect.ts";
import { Vault } from "../lib/vault.ts";
import { withSecrets } from "../lib/secrets.ts";
import { useClockStore } from "../lib/time.ts";
import { withLimits } from "../lib/limits.ts";


// Built once per cold start and reused across invocations
const cfg = await withSecrets(await loadSmsAllowlist(loadConfig()), async (names) =>
  (await new SSMClient(withLimits()).send(new GetParametersCommand({ Names: names, WithDecryption: true }))).Parameters ?? []);
// Fail at cold start, loudly, rather than on the first request
if (!cfg.table || !cfg.userPoolId || !cfg.clientId || !cfg.authDomain || !cfg.mailFrom || !cfg.docsBucket) {
  throw new Error("Missing configuration: TABLE_NAME, USER_POOL_ID, USER_POOL_CLIENT_ID, AUTH_DOMAIN, MAIL_FROM, DOCS_BUCKET");
}


// Production wiring: DynamoDB, Cognito, SES, and S3 behind the same interfaces tests use
// The authenticator key is read when first needed, and again after a failure
const { totpKeyParam } = cfg;
const vault = totpKeyParam ? new Vault(async () => (await new SSMClient(withLimits()).send(new GetParametersCommand({ Names: [totpKeyParam], WithDecryption: true }))).Parameters?.[0]?.Value, cfg.totpSeal === true) : undefined;
const repo = new Repo(new DynamoTable(cfg.table), vault);
// In dev (made-up sample data) mail reaches neon1 only; see dev-guard.ts. Dev builds also keep mail to test
// aliases in the table for automation instead of sending it (devmail.ts); MACHINE_SIGNIN is a build literal
const ses = new SesMailer(cfg.mailFrom, cfg.sesConfigSet, cfg.env === "dev");
const mailer = guardMailer(cfg, process.env.MACHINE_SIGNIN === "1" && cfg.env === "dev" ? sinkMailer(repo.table, ses) : ses);
// Dev's test clock runs a machine session's requests in a test organization on that organization's time (clock.ts)
if (process.env.MACHINE_SIGNIN === "1" && cfg.env === "dev") useClockStore(new AsyncLocalStorage<number>());
// Texts only once the toll-free number is set up
const texter = cfg.smsFrom ? new AwsTexter(cfg.smsFrom) : undefined;
const storage = new S3Storage(cfg.docsBucket, cfg.malwareScan !== false);


/** Read the development recipient list from SecureString; invalid or missing data disables SMS */
async function loadSmsAllowlist(base: Config): Promise<Config> {
  if (!base.smsAllowlistParameter) return base;
  try {
    const result = await new SSMClient(withLimits()).send(new GetParametersCommand({ Names: [base.smsAllowlistParameter], WithDecryption: true }));
    const value = result.Parameters?.find((parameter) => parameter.Name === base.smsAllowlistParameter)?.Value;
    const entries = value?.split(",").map((entry) => e164(entry.trim()));
    if (!entries?.length || entries.some((entry) => !entry) || result.InvalidParameters?.length) throw new Error("InvalidAllowlist");
    return { ...base, smsAllowedDestinations: [...new Set(entries as string[])] };
  } catch (error) {
    console.error(JSON.stringify({ level: "error", message: "SMS allowlist unreadable; SMS disabled for this deployment", error: (error as Error).name || "Error" }));
    return { ...base, smsAllowedDestinations: [] };
  }
}

// Stripe's keys stay in SSM (SecureString), read once at cold start; never in the environment or the repo.
// Without both parameters, invoices are still issued and paid by check, Zelle, or wire
async function stripe(again = false) {
  if (!cfg.stripeKeyParam || !cfg.stripeWebhookParam) return undefined;
  // A later try stands in front of a request, so it gets one short attempt and never holds that request up for long
  const brief = { maxAttempts: 1, requestHandler: { connectionTimeout: 1000, requestTimeout: 1500, throwOnRequestTimeout: true } };
  // A read that fails (say, access not granted yet) leaves online payment off rather than the whole API down
  const r = await new SSMClient(again ? brief : withLimits()).send(new GetParametersCommand({ Names: [cfg.stripeKeyParam, cfg.stripeWebhookParam], WithDecryption: true })).catch((e: unknown) => {
    // Only the start's own failure is logged here; a fault that lasts says so every ten minutes (stripeAgain)
    if (!again) console.error(JSON.stringify({ level: "error", message: "stripe keys unreadable; online payment off", error: (e as Error).name || "Error" }));
    return undefined;
  });
  if (!r) return UNREAD;
  const value = (name: string) => r.Parameters?.find((x) => x.Name === name)?.Value;
  const key = value(cfg.stripeKeyParam), hook = value(cfg.stripeWebhookParam);
  // Dev runs on made-up data and must never move real money: it takes Stripe test-mode keys only, and a
  // live key put there by mistake leaves online payment off (and says so) instead of charging anyone
  if (cfg.env === "dev" && key && /^(sk|rk)_live_/.test(key)) {
    console.error(JSON.stringify({ level: "error", message: "dev has a live Stripe key; online payment off. Use test-mode keys on dev" }));
    return undefined;
  }
  // A placeholder value (set by Terraform before the real key is put in) leaves online payment off. A restricted key (rk_) needs write on Checkout Sessions, PaymentIntents, SetupIntents, Customers, and PaymentMethods, and read on Charges and Balance (the fee on AI credit)
  return key && /^(sk|rk)_/.test(key) && hook?.startsWith("whsec_") ? { payments: new StripePayments(key, hook), credits: new StripeCheckout(async () => key) } : undefined;
}
const firstStripes = await stripe();
const stripes = firstStripes === UNREAD ? undefined : firstStripes;
const payments = stripes?.payments;

// Turnstile's secret for the sign-up form, read once at cold start from SSM. Without it sign-up stays
// shut (signup.ts refuses deployed sign-ups with no bot check), and the rest of the API runs as usual
async function turnstile() {
  if (!cfg.signup || !cfg.turnstileSecretParam) return undefined;
  const r = await new SSMClient(withLimits()).send(new GetParametersCommand({ Names: [cfg.turnstileSecretParam], WithDecryption: true })).catch((e: unknown) => {
    console.error(JSON.stringify({ level: "error", message: "turnstile secret unreadable; sign-up shut", error: (e as Error).name || "Error" }));
    return undefined;
  });
  const secret = r?.Parameters?.[0]?.Value;
  // Tokens must come from our own pages; dev uses Cloudflare's test keys, whose tokens name example.com
  const host = new URL(cfg.publicUrl).hostname;
  return secret && secret !== "unset" ? new TurnstileCheck(secret, secret.startsWith("1x0000") ? [] : [host]) : undefined;
}
const humanCheck = await turnstile();
const guard = signupGuard(cfg.guardTable);

// Pushover's app token and user key for neon1's chat alerts, read once at cold start from SSM. Without them
// (or when unreadable) chat alerts go by email only, and nothing else changes
async function pushover() {
  if (!cfg.pushoverTokenParam || !cfg.pushoverUserParam) return undefined;
  const r = await new SSMClient(withLimits()).send(new GetParametersCommand({ Names: [cfg.pushoverTokenParam, cfg.pushoverUserParam], WithDecryption: true })).catch((e: unknown) => {
    console.error(JSON.stringify({ level: "error", message: "pushover keys unreadable; chat alerts by email only", error: (e as Error).name || "Error" }));
    return undefined;
  });
  const value = (name: string) => r?.Parameters?.find((x) => x.Name === name)?.Value;
  const token = value(cfg.pushoverTokenParam), user = value(cfg.pushoverUserParam);
  return token && user ? new PushoverPusher(token, user) : undefined;
}
const pusher = await pushover();
// The reply-by-email secret for project messages, shared with neon1-notify, read once at cold start. Without
// it (or when unreadable) project message emails go out without a Reply-To
async function replySetup() {
  if (!cfg.replyDomain || !cfg.replySecretParam) return undefined;
  const r = await new SSMClient(withLimits()).send(new GetParametersCommand({ Names: [cfg.replySecretParam], WithDecryption: true })).catch((e: unknown) => {
    console.error(JSON.stringify({ level: "error", message: "reply secret unreadable; project emails without Reply-To", error: (e as Error).name || "Error" }));
    return undefined;
  });
  const secret = r?.Parameters?.[0]?.Value;
  return secret && secret !== "unset" ? { domain: cfg.replyDomain, secret } : undefined;
}
const replies = await replySetup();
// neon1's own alerts go through the neon1-notify function where one is set up
const notifier = cfg.notifyFunction ? new LambdaNotifier(cfg.notifyFunction) : undefined;

// Production wiring, shared by the API and the scheduled pass
const deps: Deps = {
  cfg,
  repo,
  count: countRefusal,
  directory: guardDirectory(cfg, new CognitoDirectory(cfg.userPoolId)),
  mailer,
  storage,
  texter,
  pusher,
  notifier,
  pass: cfg.verifyFunction ? new LambdaPass(cfg.verifyFunction) : undefined,
  // The site forms' human check, where neon1-verify is set up and the switch is on
  verify: cfg.humanCheck && cfg.verifyFunction ? new LambdaVerifier(cfg.verifyFunction) : undefined,
  replies,
  worker: cfg.workerFunction ? new LambdaWorker(cfg.workerFunction) : undefined,
  auth: new CognitoAuth({ userPoolId: cfg.userPoolId, clientId: cfg.clientId, authDomain: cfg.authDomain, publicUrl: cfg.publicUrl, originSecret: cfg.originSecret, sessionKey: cfg.sessionKey }),
  // Messages wait in the outbox for the scheduled worker below, never inside a request
  outbox: "worker",
  payments,
  // Locked copies of signed approvals, agreements, invoices, and payments
  records: cfg.recordsBucket ? new S3Records(cfg.recordsBucket) : undefined,
  // The bot check on the sign-up form
  humanCheck,
  // The form checks that look outside: mail domains, websites, and places
  vetting: new RealVetting(guard),
  // Blocked addresses and flagged domains, shared with Bright and admin
  guard,
  // The shared AI credit ledger, the same table admin uses, so one account has one balance
  credits: cfg.creditsTable ? { ledger: new Credits(new KvCreditStore(new CreditsTable(cfg.creditsTable)), { freeMonthly: cfg.aiFreeMonthlyMicro!, freePool: cfg.aiFreePoolMicro!, enabled: cfg.aiEnabled, topUpUrl: "/1NEON/me#credits" }), topUpUrl: "/1NEON/me#credits", checkout: stripes?.credits } : undefined,
  trin: cfg.trinModel ? { model: bedrockTrin(cfg.trinModel, cfg.trinEmbed ?? "amazon.titan-embed-text-v2:0"), modelId: cfg.trinModel, monthlyUsd: cfg.trinMonthlyUsd ?? 5 } : undefined,
};
const app = createApp(deps);


// API Gateway HTTP API (payload 2.0) events in, responses out
const http = handle(withInspector(app, deps) as unknown as typeof app);


// A failed read of Stripe's keys at start is tried again once a minute, on the next request or scheduled run, until it works.
// Every use reads deps.payments at the time, so a later read turns online payment on without a restart
const stripeAgain = untilRead(firstStripes, () => stripe(true), (found) => {
  deps.payments = found?.payments;
  if (deps.credits) deps.credits.checkout = found?.credits;
  console.log(JSON.stringify({ level: "info", message: "stripe keys read; online payment on", on: Boolean(found) }));
}, { still: (failures) => console.error(JSON.stringify({ level: "error", message: "stripe keys still unreadable; online payment off", minutes: failures - 1 })) });

/**
 * One function, two callers (the worker function runs it too, for jobs alone): API Gateway requests, and the EventBridge schedule that runs the outbox
 * worker and the timed passes once a minute. A schedule event has source "aws.events"; nothing from the internet reaches
 * this function except through API Gateway, so that shape can't be forged by a visitor.
 * Every web request is counted by how automated it looks, whichever route answers it (lib/signs.ts)
 */
export const handler = counted(cfg, async (event: Parameters<typeof http>[0] | { source?: string }, context: Parameters<typeof http>[1]) => {
  await stripeAgain();
  const records = (event as { Records?: { Sns?: { Message?: string } }[] }).Records;
  if (records?.length && records.every((record) => typeof record.Sns?.Message === "string")) {
    for (const record of records) {
      try {
        await handleInboundSms(repo, cfg, JSON.parse(record.Sns!.Message!) as InboundSms);
      } catch (error) {
        // Do not log phone numbers or message contents; SNS retries an unprocessed event
        console.error(JSON.stringify({ level: "error", message: "inbound text processing failed", error: (error as Error).name || "Error" }));
        throw error;
      }
    }
    return { statusCode: 200, body: "ok" };
  }
  // neon1-notify posting an emailed reply. A direct invoke needs IAM permission on this function, and no browser request has this
  // top-level shape, so it cannot be forged from the internet
  if ((event as { source?: string }).source === "neon1-notify") return mailReply({ repo, d: deps, cfg }, event as unknown as MailReply);
  // Opening or ending a read-only page check (inspect.ts). A direct invoke like the one above, so AWS decides who may
  if ((event as { source?: string }).source === "neon1-inspect") {
    const e = event as { op?: string; minutes?: number };
    if (e.op === "open") return openInspection(repo.table, cfg.env, e.minutes);
    if (e.op === "close") return closeInspection(repo.table);
    throw new Error("bad neon1-inspect event");
  }
  // A long job the API handed to this same code in the worker function (lib/jobs.ts). A direct invoke like those above
  if ((event as { source?: string }).source === "1neon-job") return runArchiveJob({ repo, d: deps, cfg }, String((event as { id?: unknown }).id));
  if ((event as { source?: string }).source === "aws.events") {
    // The rule has two targets, each its own run of this function with its own time, so slow mail never holds up a charge.
    // An event that names neither does both
    const { pass } = event as { pass?: string };
    // One absolute end for the run, from the time Lambda says is left (less room to log and return)
    const left = typeof context?.getRemainingTimeInMillis === "function" ? context.getRemainingTimeInMillis() : 15_000;
    const end = Date.now() + Math.max(0, left - 2_000);
    return { ...(pass === "sweeps" ? {} : await queueRun(end)), ...(pass === "queue" ? {} : await sweepRun(end)) };
  }
  return http(event as Parameters<typeof http>[0], context);
});


/** The 1neon-<env>-erased function's own way in: bright erased a person's data (lib/bright-erased.ts). bright's role may invoke
 * that function alone, and it takes this one event */
export const erased = async (event: { source?: unknown; sub?: unknown } | null) => {
  if (event?.source !== "bright-erased" || typeof event.sub !== "string" || Object.keys(event).length !== 2) throw new Error("bad bright-erased event");
  return brightErased({ repo, d: deps, cfg }, event.sub);
};


/** Run one scheduled step inside the time left. One that fails, or is left out for lack of time, is logged and never stops the next */
async function step<T>(name: string, end: number, run: () => Promise<T>): Promise<T | { error: string } | undefined> {
  if (Date.now() >= end - 1_000) return leftOut(name, "no time left");
  return beforeDeadline(run(), end).catch((e) => {
    // The name only: a message can carry an address
    const error = (e as Error).name || "Error";
    notRun += 1;
    console.error(JSON.stringify({ level: "error", message: "scheduled step failed", step: name, error }));
    return { error };
  });
}


// Steps of the run under way that failed or were left out, for the timed passes' own count below
let notRun = 0;

/** Say that a step didn't run this minute, so one that never gets its turn shows in the log */
function leftOut(name: string, why: string) {
  notRun += 1;
  console.log(JSON.stringify({ level: "warn", message: "scheduled step left out", step: name, why }));
  return undefined;
}


/** Each minute: what people are waiting on. The outbox gets up to seven seconds, and the rest share what is left */
async function queueRun(end: number) {
  const result = await step("outbox", end, () => drainOutbox({ repo, mailer, texter, pusher, notifier, replies, records: deps.records, cfg }, { deadline: Math.min(end - 2_000, Date.now() + 7_000) }));
  // Then files whose scan finished since the last pass become ready (or rejected) without a re-upload
  const files = await step("files", end, () => sweepFiles({ repo, storage }, { deadline: end - 500 }));
  // Bug reports waiting for their screenshots to scan go out, with the clean ones attached
  const bugs = await step("bugs", end, () => sweepBugs({ repo, storage, mailer, notifier, cfg }, { deadline: end - 400 }));
  // Assessment requests half an hour past their last change (and an hour past the last email) go to neon1
  const requests = await step("requests", end, () => sweepRequests({ repo, d: deps, cfg }, { deadline: end - 350 }));
  // Sign-ups never confirmed lose their sign-in account after a day
  const signups = await step("signups", end, () => sweepSignups({ repo, d: deps }, { deadline: end - 300 }));
  // Free-account deletions under way go on every minute until each is done and checked
  const purges = await step("purges", end, () => finishPurges({ repo, d: deps, cfg }, { deadline: end - 500 }));
  // Failed sign-ins and refused requests counted in the last quarter hour go on the audit trail
  const refusals = await step("refusals", end, () => recordRefusals({ repo, cfg }, { deadline: end - 500 }));
  // Browser passes a sign-out couldn't forget while neon1-verify was down. Last, so nothing waits on a service that isn't answering
  const passes = await step("passes", end, () => sweepPassForgets({ repo, d: deps }, { deadline: end - 7_000 }));
  // One line per pass in CloudWatch's embedded metric format: counts and queue age only, never
  // addresses or bodies. Written to stdout directly, because the JSON log wrapper would hide the
  // metric directive inside its message field
  process.stdout.write(`${JSON.stringify({ ...(result && !("error" in result) ? outboxMetrics(result, cfg.env) : { message: "outbox", Env: cfg.env, outbox: result }), files, bugs, requests, signups, purges, refusals, passes })}\n`);
  return { ...result, files, bugs, requests, signups, purges, refusals, passes };
}


/**
 * Each minute: the passes over every organization, money first. Each is done once an hour or a day, and one cut short goes
 * on from where it stopped the next minute (lib/pass.ts). `deadline` leaves the organization in hand time to finish
 */
async function sweepRun(end: number) {
  notRun = 0;
  const k = { repo, d: deps, cfg }, opts = { deadline: end - 4_000 };
  // Suspensions and turn-offs set to end are lifted, once an hour (routes/clients.ts)
  const lifts = await step("lifts", end, () => liftDue({ repo }, new Date(), opts));
  // Payments whose notice from Stripe never came are recorded, before anything is called overdue or charged
  const missed = await step("payment check", end, () => sweepMissedPayments(k));
  // AI credit paid for or refunded at Stripe and not yet in the ledger (topups.ts)
  const topUps = await step("topUps", end, () => sweepTopUps(k));
  // Invoices due for their automatic charge to a saved card or bank account, checked once an hour
  // Not after a pass over missed payments that failed: one of them could be for the same invoice
  const autopay = missed && !("error" in missed) ? await step("autopay", end, () => sweepAutopay(k, new Date(), opts)) : leftOut("autopay", "missed payments weren't read");
  // Overdue invoices get their one reminder, checked once an hour
  const overdue = await step("overdue", end, () => sweepOverdueInvoices({ repo }, new Date(), opts));
  // Decisions waiting on a client get their reminders once an hour
  const reminders = await step("reminders", end, () => sweepDecisionReminders(k, new Date(), opts));
  // Work due tomorrow or overdue gets its one email a day, checked once an hour
  const workdue = await step("workdue", end, () => sweepWorkDue(k, new Date(), opts));
  // Quiet prospects get their emails (and, at the end, deletion) once a day
  const quiet = await step("quiet", end, () => sweepQuietProspects(k, new Date(), opts));
  // neon1 is reminded before a deletion request's 30-day answer is due, once a day (routes/mydata.ts)
  const deletionAnswers = await step("deletionAnswers", end, () => sweepDeletionAnswers(k));
  // Organizations nobody has opened in a long while get their reminders, then a suspension, once a day
  const dormant = await step("dormant", end, () => sweepDormant(k, new Date(), opts));
  // Unfinished outlines get their tips once a day, after the check-ins so the two never land together
  const nudges = await step("nudges", end, () => sweepOutlineNudges(k, new Date(), opts));
  // Archives whose days are up: a deleted organization starts its purge, a reset's copy goes (routes/archive.ts)
  const archives = await step("archives", end, () => sweepArchives(k, { deadline: end - 600 }));
  // Machine-made test organizations past their time are archived, once an hour
  const testOrgs = new Date().getUTCMinutes() === 7 ? await step("testOrgs", end, () => sweepTestOrgs(k, { deadline: end - 600 })) : undefined;
  // AI credit entries past seven years are ended, once an hour (lib/credits.ts)
  const creditRecords = new Date().getUTCMinutes() === 23 ? await step("creditRecords", end, () => sweepCreditRecords(deps.credits, { deadline: end - 600 })) : undefined;
  const result = { lifts, missed, topUps, autopay, overdue, reminders, workdue, quiet, deletionAnswers, dormant, nudges, archives, testOrgs, creditRecords };
  console.log(JSON.stringify({ level: "info", message: "timed passes", ...result }));
  // The run's own sign of life, as an embedded metric: how many of its steps didn't run. An alarm on it treats silence as a
  // fault, so charges, overdue marks, and reminders that stop are noticed even when nothing fails loudly
  process.stdout.write(`${JSON.stringify({
    _aws: { Timestamp: Date.now(), CloudWatchMetrics: [{ Namespace: "1NEON", Dimensions: [["Env"]], Metrics: [{ Name: "TimedStepsNotRun", Unit: "Count" }] }] },
    message: "timed passes ran", Env: cfg.env, TimedStepsNotRun: notRun,
  })}\n`);
  return result;
}


/** One failed sign-in or refused request as an embedded metric, for the spike alarms. Straight to stdout, as above */
function countRefusal(metric: RefusalMetric, detail: object) {
  process.stdout.write(`${JSON.stringify({
    _aws: { Timestamp: Date.now(), CloudWatchMetrics: [{ Namespace: "1NEON", Dimensions: [["Env"]], Metrics: [{ Name: metric, Unit: "Count" }] }] },
    level: "warn", message: "refused", ...detail, Env: cfg.env, [metric]: 1,
  })}\n`);
}


/** A pass's counts as embedded metrics: the oldest message's age and how many gave up this pass.
 *  Labelled with the environment (Env), so production's alarms never see dev's queue */
function outboxMetrics(r: Awaited<ReturnType<typeof drainOutbox>>, env: string) {
  return {
    _aws: { Timestamp: Date.now(), CloudWatchMetrics: [{ Namespace: "1NEON", Dimensions: [["Env"]], Metrics: [{ Name: "OutboxOldestAgeSec", Unit: "Seconds" }, { Name: "OutboxFailed", Unit: "Count" }] }] },
    message: "outbox",
    Env: env,
    OutboxOldestAgeSec: r.oldestAgeSec,
    OutboxFailed: r.failed,
    deferred: r.deferred,
    possibleDuplicates: r.possibleDuplicates,
    processed: r.processed,
    sent: r.sent,
    retrying: r.retrying,
    pending: r.pending,
  };
}
