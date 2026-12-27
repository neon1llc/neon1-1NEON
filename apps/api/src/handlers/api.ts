// apps/api/src/handlers/api.ts - Lambda entry for the API (behind API Gateway HTTP API, routed from
// CloudFront /1NEON/api/*).


import { handle } from "hono/aws-lambda";
import { createApp } from "../app.ts";
import type { Deps } from "../lib/kit.ts";
import { CognitoAuth } from "../auth.ts";
import { loadConfig, type Config } from "../config.ts";
import { GetParametersCommand, SSMClient } from "@aws-sdk/client-ssm";
import { AwsTexter, CognitoDirectory, LambdaNotifier, LambdaPass, PushoverPusher, S3Records, S3Storage, SesMailer, TurnstileCheck } from "../services.ts";
import { LambdaVerifier } from "../lib/verify.ts";
import { sweepSignups } from "../routes/signup.ts";
import { finishPurges, sweepQuietProspects } from "../routes/prospects.ts";
import { sweepArchives, sweepTestOrgs } from "../routes/archive.ts";
import { sweepDormant } from "../routes/suspensions.ts";
import { liftDue } from "../routes/clients.ts";
import { sweepOutlineNudges } from "../routes/nudges.ts";
import { sweepWorkDue } from "../routes/workdue.ts";
import { sweepDecisionReminders, sweepOverdueInvoices } from "../routes/reminders.ts";
import { sweepRequests } from "../routes/requests.ts";
import { StripePayments } from "../payments.ts";
import { StripeCheckout } from "../credits-checkout.ts";
import { sweepAutopay } from "../charges.ts";
import { sweepMissedPayments } from "../settle.ts";
import { beforeDeadline, drainOutbox } from "../outbox.ts";
import { sweepFiles } from "../files.ts";
import { sweepBugs } from "../routes/bug.ts";
import { chatReplyByEmail } from "../routes/chat.ts";
import { oncePerMail } from "../lib/reply.ts";
import { projectReplyByEmail } from "../routes/stream.ts";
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
import { useClockStore } from "../lib/time.ts";


// Built once per cold start and reused across invocations
const cfg = await loadMonitoringSecret(await loadSmsAllowlist(loadConfig()));
// Fail at cold start, loudly, rather than on the first request
if (!cfg.table || !cfg.userPoolId || !cfg.clientId || !cfg.authDomain || !cfg.mailFrom || !cfg.docsBucket) {
  throw new Error("Missing configuration: TABLE_NAME, USER_POOL_ID, USER_POOL_CLIENT_ID, AUTH_DOMAIN, MAIL_FROM, DOCS_BUCKET");
}


// Production wiring: DynamoDB, Cognito, SES, and S3 behind the same interfaces tests use
const repo = new Repo(new DynamoTable(cfg.table));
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
    const result = await new SSMClient({}).send(new GetParametersCommand({ Names: [base.smsAllowlistParameter], WithDecryption: true }));
    const value = result.Parameters?.find((parameter) => parameter.Name === base.smsAllowlistParameter)?.Value;
    const entries = value?.split(",").map((entry) => e164(entry.trim()));
    if (!entries?.length || entries.some((entry) => !entry) || result.InvalidParameters?.length) throw new Error("InvalidAllowlist");
    return { ...base, smsAllowedDestinations: [...new Set(entries as string[])] };
  } catch (error) {
    console.error(JSON.stringify({ level: "error", message: "SMS allowlist unreadable; SMS disabled for this deployment", error: (error as Error).name || "Error" }));
    return { ...base, smsAllowedDestinations: [] };
  }
}


/** Read the bridge key once at cold start; an unavailable value disables only signed-in monitoring */
async function loadMonitoringSecret(base: Config): Promise<Config> {
  if (!base.monitoringSecretParameter) return base;
  try {
    const result = await new SSMClient({}).send(new GetParametersCommand({ Names: [base.monitoringSecretParameter], WithDecryption: true }));
    const secret = result.Parameters?.find((parameter) => parameter.Name === base.monitoringSecretParameter)?.Value;
    if (!secret || secret === "unset" || result.InvalidParameters?.length) throw new Error("MonitoringSecretMissing");
    return { ...base, monitoringSecret: secret };
  } catch (error) {
    console.error(JSON.stringify({ level: "error", message: "site monitoring bridge unavailable", error: (error as Error).name || "Error" }));
    return base;
  }
}

// Stripe's keys stay in SSM (SecureString), read once at cold start; never in the environment or the repo.
// Without both parameters, invoices are still issued and paid by check, Zelle, or wire
async function stripe() {
  if (!cfg.stripeKeyParam || !cfg.stripeWebhookParam) return undefined;
  // A read that fails (say, access not granted yet) leaves online payment off rather than the whole API down
  const r = await new SSMClient({}).send(new GetParametersCommand({ Names: [cfg.stripeKeyParam, cfg.stripeWebhookParam], WithDecryption: true })).catch((e: unknown) => {
    console.error(JSON.stringify({ level: "error", message: "stripe keys unreadable; online payment off", error: (e as Error).name || "Error" }));
    return undefined;
  });
  if (!r) return undefined;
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
const stripes = await stripe();
const payments = stripes?.payments;

// Turnstile's secret for the sign-up form, read once at cold start from SSM. Without it sign-up stays
// shut (signup.ts refuses deployed sign-ups with no bot check), and the rest of the API runs as usual
async function turnstile() {
  if (!cfg.signup || !cfg.turnstileSecretParam) return undefined;
  const r = await new SSMClient({}).send(new GetParametersCommand({ Names: [cfg.turnstileSecretParam], WithDecryption: true })).catch((e: unknown) => {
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
  const r = await new SSMClient({}).send(new GetParametersCommand({ Names: [cfg.pushoverTokenParam, cfg.pushoverUserParam], WithDecryption: true })).catch((e: unknown) => {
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
  const r = await new SSMClient({}).send(new GetParametersCommand({ Names: [cfg.replySecretParam], WithDecryption: true })).catch((e: unknown) => {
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
  auth: new CognitoAuth({ userPoolId: cfg.userPoolId, clientId: cfg.clientId, authDomain: cfg.authDomain, publicUrl: cfg.publicUrl }),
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
  // The shared AI credit ledger, the same table Bright and admin use, so one account has one balance
  credits: cfg.creditsTable ? { ledger: new Credits(new KvCreditStore(new CreditsTable(cfg.creditsTable)), { freeMonthly: cfg.aiFreeMonthlyMicro!, freePool: cfg.aiFreePoolMicro!, enabled: cfg.aiEnabled, topUpUrl: "/1NEON/me#credits" }), topUpUrl: "/1NEON/me#credits", checkout: stripes?.credits } : undefined,
  trin: cfg.trinModel ? { model: bedrockTrin(cfg.trinModel, cfg.trinEmbed ?? "amazon.titan-embed-text-v2:0"), modelId: cfg.trinModel, monthlyUsd: cfg.trinMonthlyUsd ?? 5 } : undefined,
};
const app = createApp(deps);


// API Gateway HTTP API (payload 2.0) events in, responses out
const http = handle(app);


/**
 * One function, two callers: API Gateway requests, and the EventBridge schedule that runs the outbox
 * worker and the file sweep once a minute. A schedule event has source "aws.events"; nothing from the internet reaches
 * this function except through API Gateway, so that shape can't be forged by a visitor
 */
export const handler = async (event: Parameters<typeof http>[0] | { source?: string }, context: Parameters<typeof http>[1]) => {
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
  // neon1-notify posting an emailed reply into a chat. A direct invoke needs IAM permission on this function, and no
  // browser request has this top-level shape, so it cannot be forged from the internet
  if ((event as { source?: string }).source === "neon1-notify") {
    const e = event as unknown as { op?: string; tenantId?: string; ref?: string; text?: string; from?: string; id?: string };
    // Lambda may run the same mail again, so each message posts once
    return oncePerMail(repo, e.id, async () => {
      // A reply to a project message's email posts in that project's Updates, as the person it was sent to
      if (e.op === "project-reply" && e.ref && e.text && e.from) {
        const result = await projectReplyByEmail({ repo }, e.ref, e.text, e.from);
        console.log(JSON.stringify({ level: "info", message: "project reply by email", posted: result.posted, ...(result.posted ? {} : { reason: result.reason }) }));
        return result;
      }
      if (e.op !== "chat-reply" || !e.tenantId || !e.text || !e.from) throw new Error("bad neon1-notify event");
      const result = await chatReplyByEmail({ repo, d: deps, cfg, drainNow: async () => undefined }, e.tenantId, e.text, e.from);
      console.log(JSON.stringify({ level: "info", message: "chat reply by email", posted: result.posted, ...(result.posted ? {} : { reason: result.reason }) }));
      return result;
    });
  }
  if ((event as { source?: string }).source === "aws.events") {
    // One absolute end for the whole pass, from the time Lambda says is left (less room to log and
    // return). The outbox gets up to seven seconds of it and the file sweep the rest
    const left = typeof context?.getRemainingTimeInMillis === "function" ? context.getRemainingTimeInMillis() : 15_000;
    const end = Date.now() + Math.max(0, left - 2_000);
    const result = await drainOutbox({ repo, mailer, texter, pusher, notifier, replies, cfg }, { deadline: Math.min(end - 2_000, Date.now() + 7_000) });
    // Then files whose scan finished since the last pass become ready (or rejected) without a re-upload
    const files = await beforeDeadline(sweepFiles({ repo, storage }, { deadline: end - 500 }), end).catch((e) => ({ watched: 0, settled: 0, error: (e as Error).name }));
    // Bug reports waiting for their screenshots to scan go out, with the clean ones attached
    const bugs = await beforeDeadline(sweepBugs({ repo, storage, mailer, notifier, cfg }, { deadline: end - 400 }), end).catch((e) => {
      // The reason too (no report text or addresses are in these messages), so a held report that never goes out can be traced
      console.error(JSON.stringify({ level: "error", message: "bug report sweep failed", error: (e as Error).name || "Error" }));
      return { held: 0, sent: 0, error: (e as Error).name };
    });
    // Assessment requests half an hour past their last change (and an hour past the last email) go to neon1
    const requests = await beforeDeadline(sweepRequests({ repo, d: deps, cfg }, { deadline: end - 350 }), end).catch((e) => ({ waiting: 0, sent: 0, error: (e as Error).name }));
    // Sign-ups never confirmed lose their sign-in account after a day; quiet prospects get their emails
    // (and, at the end, deletion) once a day. Neither may hold up the next pass
    const signups = await beforeDeadline(sweepSignups({ repo, d: deps }, { deadline: end - 300 }), end).catch((e) => ({ removed: 0, error: (e as Error).name }));
    const quiet = Date.now() < end - 1_000 ? await beforeDeadline(sweepQuietProspects({ repo, d: deps, cfg }), end).catch((e) => ({ error: (e as Error).name })) : undefined;
    // Organizations nobody has opened in a long while get their reminders, then a suspension, once a day
    const dormant = Date.now() < end - 1_000 ? await beforeDeadline(sweepDormant({ repo, d: deps, cfg }), end).catch((e) => ({ error: (e as Error).name })) : undefined;
    // Suspensions and turn-offs set to end are lifted, once an hour (routes/clients.ts)
    const lifts = Date.now() < end - 1_000 ? await beforeDeadline(liftDue({ repo }), end).catch((e) => ({ error: (e as Error).name })) : undefined;
    // Unfinished outlines get their tips once a day, after the check-ins so the two never land together
    const nudges = Date.now() < end - 1_000 ? await beforeDeadline(sweepOutlineNudges({ repo, d: deps, cfg }), end).catch((e) => ({ error: (e as Error).name })) : undefined;
    // Free-account deletions under way go on every minute until each is done and checked
    // Archives whose days are up: a deleted organization starts its purge, a reset's copy goes (routes/archive.ts)
    const archives = Date.now() < end - 1_000 ? await beforeDeadline(sweepArchives({ repo, d: deps, cfg }, { deadline: end - 600 }), end).catch((e) => ({ error: (e as Error).name })) : undefined;
    // Machine-made test organizations past their time are archived, once an hour
    const testOrgs = new Date().getUTCMinutes() === 7 && Date.now() < end - 1_000 ? await beforeDeadline(sweepTestOrgs({ repo, d: deps, cfg }, { deadline: end - 600 }), end).catch((e) => ({ error: (e as Error).name })) : undefined;
    const purges = Date.now() < end - 1_000 ? await beforeDeadline(finishPurges({ repo, d: deps, cfg }, { deadline: end - 500 }), end).catch((e) => ({ error: (e as Error).name })) : undefined;
    // One line per pass in CloudWatch's embedded metric format: counts and queue age only, never
    // addresses or bodies. Written to stdout directly, because the JSON log wrapper would hide the
    // metric directive inside its message field
    // Decisions waiting on a client get their reminders once an hour
    const reminders = Date.now() < end - 1_000 ? await beforeDeadline(sweepDecisionReminders({ repo, d: deps, cfg }), end).catch((e) => ({ error: (e as Error).name })) : undefined;
    // Payments whose notice from Stripe never came are recorded, before anything is called overdue or charged
    const missed = Date.now() < end - 1_000 ? await beforeDeadline(sweepMissedPayments({ repo, d: deps, cfg }), end).catch((e) => ({ error: (e as Error).name })) : undefined;
    // Overdue invoices get their one reminder, checked once an hour
    const overdue = Date.now() < end - 1_000 ? await beforeDeadline(sweepOverdueInvoices({ repo }), end).catch((e) => ({ error: (e as Error).name })) : undefined;
    // Work due tomorrow or overdue gets its one email a day, checked once an hour
    const workdue = Date.now() < end - 1_000 ? await beforeDeadline(sweepWorkDue({ repo, d: deps, cfg }), end).catch((e) => ({ error: (e as Error).name })) : undefined;
    // Invoices due for their automatic charge to a saved card or bank account, checked once an hour
    // Not after a pass over missed payments that failed: one of them could be for the same invoice
    const autopay = Date.now() < end - 1_000 && missed && !("error" in missed) ? await beforeDeadline(sweepAutopay({ repo, d: deps, cfg }), end).catch((e) => ({ error: (e as Error).name })) : undefined;
    process.stdout.write(`${JSON.stringify({ ...outboxMetrics(result, cfg.env), files, bugs, requests, signups, quiet, dormant, lifts, nudges, archives, testOrgs, purges, reminders, missed, overdue, workdue, autopay })}\n`);
    return { ...result, files, bugs, requests, signups, quiet, dormant, lifts, nudges, archives, testOrgs, purges, reminders, missed, overdue, workdue, autopay };
  }
  return http(event as Parameters<typeof http>[0], context);
};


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
