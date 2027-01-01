// apps/api/src/outbox.ts - Durable notification and invitation delivery. Each audit event (and each
// invitation) writes an outbox row in the same transaction as the change itself, so a committed
// change always has its messages queued. A worker outside the request sends them within one
// absolute deadline, counts attempts, retries with backoff, and keeps failures visible.
//
// Delivery is at least once. A per-recipient receipt stops a resend once a provider has accepted a
// message and the receipt is saved, but a provider can accept a message and the receipt write can
// still fail, or a send can time out here and be accepted later; the next pass then sends again.
// "Accepted" means the provider took the message; it is not proof that it was delivered.


import { messageMail } from "./lib/messagemail.ts";
import { closingMail } from "./lib/closingmail.ts";
import { replyAddress, type Replies } from "./lib/reply.ts";
import { InvoiceFields, duesOn, longDay, replyOpen, actorHears, groupOf, isOwnOrg, isProspect, isQuickFix, accountNotice, reachesOff, hideMethod, noticeSummary, wants, isClosed, stagesFor, type AuditEvent, type Member, type User, askedToDecide, revisions, suspensionOf, unshared } from "@1neon/domain";
import { seenEvents } from "./store/seen.ts";
import type { Config } from "./config.ts";
import { inviteEmail, noticeEmail, orgFateEmail, phoneEmail, prospectFacts, refundFacts, reversalFacts, signInResetEmail } from "./emails.ts";
import { notMeToken, notMeUrl } from "./lib/devices.ts";
import { eventLinks, linkUrl } from "./lib/links.ts";
import type { Records } from "./payments.ts";
import type { Mailer, Notifier, Pusher, Texter } from "./services.ts";
import { alertNeon1, type Alert } from "./lib/alert.ts";
import { offNow } from "./lib/off.ts";
import { payers } from "./lib/clients.ts";
import { TEST_INBOXES, testRun } from "./dev-guard.ts";
import { payablesMail } from "./lib/payablesmail.ts";
import { chatAlertMail, chatFlagMail, chatReplyMail } from "./lib/chatmail.ts";
import { smsReady, smsSendAllowed, textNotice, shortCode, welcomeText, confirmedText, isOptOut } from "./sms.ts";
import { keys, type Repo } from "./store/repo.ts";
import { ConflictError, type Row, type WriteOp, THREAD } from "./store/types.ts";
import { optionsEmail } from "./lib/optionsmail.ts";


// --- Storage --------------------------------------------------------------

// Every pending outbox row lives in one small partition, read whole by the worker
const OUTBOX = "OUTBOX";
// One receipt per delivery (outbox row, recipient, channel). States: "submitting" is written just
// before the provider call, "accepted" once the provider took it ("sent" in receipts from before this
// distinction means the same). An accepted receipt stops a resend; a submitting one left by an earlier
// pass means the outcome is unknown, and the resend is logged as a possible duplicate
const DELIVERY = "OUTBOX#DELIVERY";
// Retry schedule after each failed pass, then the row is marked failed for an operator to look at
const BACKOFF_MS = [60_000, 5 * 60_000, 15 * 60_000, 60 * 60_000, 3 * 60 * 60_000];
// The most rows the worker reads in one pass; the rest wait for the next
const PAGE = 500;
// Where the next pass starts reading, kept only while the outbox is longer than a page
const CURSOR = { PK: "CONFIG", SK: "OUTBOX#CURSOR" };
// Rows delivered at once in a pass: the worker once did 25 a minute, which a busy night of replays outran
const CONCURRENCY = 8;
// A claimed row is left alone by other workers for this long
const LEASE_MS = 60_000;
// One provider call may take this long before it counts as a failed attempt
const SEND_TIMEOUT_MS = 5_000;
// Failed rows and delivery receipts are kept a month, then expire
const KEEP_S = 30 * 24 * 3600;
// How long a text's short link keeps working
const SHORT_S = 90 * 24 * 3600;
// Time kept back from the deadline for saving progress; no new recipient starts inside it
const RESERVE_MS = 1_000;


/** What an outbox row carries: an audit event to fan out, or one invitation email */
type OutboxPayload =
  | { kind: "event"; event: AuditEvent }
  | { kind: "sms-confirmation"; userId: string; to: string; consentAt: string }
  | { kind: "sms-confirmed"; userId: string; to: string; verifiedAt: string }
  // The security email for a number confirmed by replying YES
  | { kind: "phone-added"; userId: string; last4: string; at: string }
  // The security email after neon1 reset a lost sign-in. Written by scripts/sign-ins/lib.mjs, recordReset
  | { kind: "signin-reset"; userId: string; at: string }
  | { kind: "chat-owner"; tenantId: string; at: string }
  | { kind: "chat-members"; tenantId: string; at: string; userIds: string[] }
  | { kind: "chat-flag"; tenantId: string; at: string; reason: string; name: string; messageId?: string }
  // A locked copy that couldn't be saved with the change it records (charges.ts, keep)
  | { kind: "record"; tenantId: string; key: string; record: unknown }
  | { kind: "invite"; tenantId: string; userId: string; email: string; orgName: string; inviter: string; url: string }
  // A contact form message neon1's inbox doesn't have yet (keepUntilSent)
  | { kind: "contact"; alert: Alert };


/** The outbox row for a payload, to add to the transaction that makes the change */
export function outboxOp(id: string, payload: OutboxPayload, holdMs = 0): WriteOp {
  // A held row is due, and its age counted, from the end of its hold
  const at = new Date(Date.now() + holdMs).toISOString();
  return { put: { PK: OUTBOX, SK: id, type: "outbox", state: "pending", payload, createdAt: at, nextAt: at, attempts: 0, version: 1 }, guard: { create: true } };
}


// A contact message is left to the request that saved it for this long, longer than the function may run
const CONTACT_HOLD_MS = 60_000;
// The request's own try: the alert service's limit and then the direct email. After a slow human check the page may
// stop waiting first, and then says it couldn't confirm
const CONTACT_SAVE_MS = 3_000;
const CONTACT_SEND_MS = 8_000;


/**
 * Send a contact form message without being able to lose it: saved first, sent at once, and removed once the email is
 * taken. One that isn't taken stays queued, and the worker tries it until it is: it is never given up on or expired.
 * Returns whether it went out now. Throws only when it could be neither saved nor sent
 */
export async function keepUntilSent(d: Pick<OutboxDeps, "repo" | "mailer" | "pusher" | "notifier">, alert: Alert): Promise<boolean> {
  const id = `M#${crypto.randomUUID()}`;
  const logged = (message: string, e: unknown) => console.error(JSON.stringify({ level: "error", message, outbox: id, error: (e as Error).name || "Error" }));
  // No dedupe key: the alert service answers "deduped" even while an earlier try has sent nothing yet, and a
  // message counted as sent is removed. A second email is better than none
  let saved = true;
  // A store that refuses or hangs on the write still leaves the email to try. A conflict means the write had
  // already landed (the id is new) and only its answer was lost
  await beforeDeadline(d.repo.table.write([outboxOp(id, { kind: "contact", alert }, CONTACT_HOLD_MS)]), Date.now() + CONTACT_SAVE_MS)
    .catch((e) => { if (e instanceof ConflictError) return; saved = false; logged("contact message not saved", e); });
  try {
    await alertNeon1(d, alert, AbortSignal.timeout(CONTACT_SEND_MS));
  } catch (e) {
    if (!saved) throw e;
    logged("contact message kept for a later send", e);
    return false;
  }
  // Left behind, the worker would send it a second time, which is better than not at all
  // Tried even after a failed save, which may have landed late
  await beforeDeadline(d.repo.table.write([{ delete: { PK: OUTBOX, SK: id } }]), Date.now() + CONTACT_SAVE_MS).catch((e) => logged("sent contact message not removed", e));
  return true;
}


// Project, item, and invoice views stay in history even when an operator's view uses the audit tier.
// What an organization's accounts-payable address hears about
const PAYABLES = new Set(["invoice.issued", "invoice.voided", "invoice.autopay_set", "payment.failed", "payment.reversed", "payment.refunded", "payment.refund_failed"]);
// Page edits are history, not news: an entry is rewritten as its writer types, and nobody is told. Sign-outs and an admin's
// downloads are for looking back: people who asked to hear of sign-ins and file opens didn't ask for these
const silentViews = new Set(["project.viewed", "item.viewed", "invoice.opened", "billing.details", "page.edited", "page.renamed", "member.signedout", "export.downloaded", "calfeed.made", "calfeed.replaced", "calfeed.off"]);


/** How long a lane move waits before it is sent. A project often moves again within moments (neon1 setting it up, a
 * workflow change); by then the later move is on record, and the earlier one is dropped when its turn comes (eventTargets) */
const MOVE_HOLD_MS = 2 * 60_000;

/** Outbox rows for audit events that can notify people. */
export function outboxForAudit(ops: WriteOp[]): WriteOp[] {
  return ops.flatMap((o) => ("put" in o && o.put.type === "audit" && !silentViews.has(String(o.put.action))
    ? [outboxOp(`E#${String(o.put.id)}`, { kind: "event", event: o.put as unknown as AuditEvent }, o.put.action === "project.moved" ? MOVE_HOLD_MS : 0)] : []));
}


// --- Worker ---------------------------------------------------------------

/** What the worker needs from outside */
interface OutboxDeps {
  repo: Repo;
  mailer: Mailer;
  texter?: Texter;
  // Optional: push alerts to neon1's phone (chat only)
  pusher?: Pusher;
  // Optional: neon1's alert service, which then carries chat alerts to neon1
  notifier?: Notifier;
  // Optional: reply-by-email for project messages; without it their emails carry no Reply-To
  replies?: Replies;
  // Optional: where locked copies go. A row that waits for one stays queued without it
  records?: Records;
  cfg: Config;
  // Per-call provider time limit; tests shorten it
  sendTimeoutMs?: number;
}


/**
 * One pass's clock. `deadline` is absolute (epoch ms): every storage call and provider call is cut
 * off there. `soft` is the deadline less the bookkeeping reserve: nothing new starts after it
 */
interface Clock {
  deadline: number;
  soft: number;
}


/** The deadline passed while waiting on storage or a provider; the pass stops where it is */
class DeadlineError extends Error {
  override name = "Deadline";
}


/** One pass's counts, logged without message bodies or addresses */
interface DrainResult {
  processed: number;
  sent: number;
  retrying: number;
  failed: number;
  pending: number;
  oldestAgeSec: number;
  // Rows left part-way at the deadline, to resume on the next pass without counting a failed attempt
  deferred: number;
  // Resends where an earlier pass started the same delivery and its outcome is unknown
  possibleDuplicates: number;
}


/**
 * Send what's due. `ids` limits the pass to rows just written (the inline mode used locally and in
 * tests); without it every due row is considered. One absolute deadline (`deadline`, or now plus
 * `budgetMs`) bounds the whole pass: the outbox read, target lookups, receipts, and each provider
 * call. No new row or recipient starts within `reserveMs` of it, so progress can still be saved; a
 * row cut short keeps its receipts and resumes on the next pass.
 */
export async function drainOutbox(d: OutboxDeps, opts: { ids?: string[]; budgetMs?: number; deadline?: number; reserveMs?: number; max?: number } = {}): Promise<DrainResult> {
  const deadline = opts.deadline ?? Date.now() + (opts.budgetMs ?? 9_000);
  const clock: Clock = { deadline, soft: deadline - (opts.reserveMs ?? RESERVE_MS) };
  const io = <T>(p: Promise<T>) => beforeDeadline(p, clock.deadline);
  // Never the whole partition: it holds every queued row, and reading it for each write (inline mode) or
  // each minute (the worker) cost millions of read units a night once a backlog built up. Rows just written
  // are fetched by key; the worker reads one bounded page a pass and takes what is due from it. When there is more, the
  // next pass reads on from there and then starts over, so given-up and waiting rows never hide the ones behind them
  if (opts.ids && opts.ids.length === 0) return { processed: 0, sent: 0, retrying: 0, failed: 0, pending: 0, oldestAgeSec: 0, deferred: 0, possibleDuplicates: 0 };
  const from = opts.ids ? undefined : await io(d.repo.table.get(CURSOR.PK, CURSOR.SK));
  const page = opts.ids ? undefined : await io(d.repo.table.queryPage(OUTBOX, "", { limit: PAGE, ...(from ? { after: String(from.after) } : {}) }));
  // A place that can't be saved only means this page is read again
  if (page?.next || from) await io(d.repo.table.write([page?.next ? { put: { ...CURSOR, after: page.next }, guard: { always: true } } : { delete: CURSOR }]))
    .catch((e) => { if (e instanceof DeadlineError) throw e; console.error(JSON.stringify({ level: "error", message: "outbox place not saved", error: (e as Error).name || "Error" })); });
  const all = page?.rows ?? (await io(Promise.all(opts.ids!.map((id) => d.repo.table.get(OUTBOX, id))))).filter((r): r is Row => !!r);
  const pending = all.filter((r) => r.state === "pending");
  const due = pending
    .filter((r) => (opts.ids ? opts.ids.includes(r.SK) : Date.parse(String(r.nextAt)) <= Date.now() && !(typeof r.leaseUntil === "string" && Date.parse(r.leaseUntil) > Date.now())))
    .sort((a, b) => String(a.nextAt).localeCompare(String(b.nextAt)))
    .slice(0, opts.max ?? 200);
  const out: DrainResult = { processed: 0, sent: 0, retrying: 0, failed: 0, pending: pending.length, oldestAgeSec: ageOf(pending), deferred: 0, possibleDuplicates: 0 };
  let finished = 0;
  try {
    const handle = async (row: Row) => {
      if (Date.now() >= clock.soft) return;
      // Claim the row; a worker that loses the race skips it
      const claimed = { ...row, leaseUntil: new Date(Date.now() + LEASE_MS).toISOString(), version: Number(row.version) + 1 };
      try {
        await io(d.repo.table.write([{ put: claimed, guard: { version: Number(row.version) } }]));
      } catch (e) {
        if (e instanceof ConflictError) return;
        throw e;
      }
      out.processed++;
      // Recipients or receipts that can't be read count as a failed try of this row alone
      const result = await deliver(d, claimed, clock).catch((e) => {
        if (e instanceof DeadlineError) throw e;
        console.error(JSON.stringify({ level: "error", message: "outbox row failed", outbox: row.SK, error: (e as Error).name || "Error" }));
        return { sent: 0, open: 1, deferred: 0, ambiguous: 0 };
      });
      out.sent += result.sent;
      out.possibleDuplicates += result.ambiguous;
      if (result.open === 0 && result.deferred === 0) {
        // Everything accepted or given up: the row is done
        await io(d.repo.table.write([{ delete: { PK: OUTBOX, SK: row.SK }, guard: { version: claimed.version } }])).catch(ignoreConflict);
        finished++;
        return;
      }
      if (result.open === 0) {
        // Cut short by the deadline, not by a failure: release it for the next pass, attempts unchanged
        out.deferred++;
        await io(d.repo.table.write([{ put: { ...claimed, leaseUntil: undefined, nextAt: new Date().toISOString(), version: claimed.version + 1 }, guard: { version: claimed.version } }])).catch(ignoreConflict);
        return;
      }
      const attempts = Number(row.attempts ?? 0) + 1;
      // A visitor's message is tried for as long as it takes, at the longest interval. So is a record's locked copy: the
      // row is the only other place the copy exists, and a failed row is deleted after a month
      const give = attempts > BACKOFF_MS.length && !["contact", "record"].includes((row.payload as OutboxPayload).kind);
      if (give) out.failed++;
      else out.retrying++;
      const next: Row = give
        ? { ...claimed, state: "failed", attempts, leaseUntil: undefined, failedAt: new Date().toISOString(), ttl: Math.floor(Date.now() / 1000) + KEEP_S, version: claimed.version + 1 }
        : { ...claimed, attempts, leaseUntil: undefined, nextAt: new Date(Date.now() + BACKOFF_MS[Math.min(attempts, BACKOFF_MS.length) - 1]!).toISOString(), version: claimed.version + 1 };
      await io(d.repo.table.write([{ put: next, guard: { version: claimed.version } }])).catch(ignoreConflict);
      if (give) await settleInvite(d, claimed, "failed", clock);
    };
    // Rows are independent and each is claimed by version, so several go at once; the deadline still bounds the pass
    let at = 0;
    await Promise.all(Array.from({ length: Math.min(CONCURRENCY, due.length) }, async () => {
      while (at < due.length) {
        const row = due[at++]!;
        // A row that can't be claimed or settled waits out its lease; the others still go
        await handle(row).catch((e) => {
          if (e instanceof DeadlineError) throw e;
          console.error(JSON.stringify({ level: "error", message: "outbox row not saved", outbox: row.SK, error: (e as Error).name || "Error" }));
        });
      }
    }));
  } catch (e) {
    // Storage or a provider hung past the deadline: stop here. A claimed row's lease runs out and the
    // next pass picks it up; receipts already saved keep their recipients from a resend
    if (!(e instanceof DeadlineError)) throw e;
    console.error(JSON.stringify({ level: "error", message: "outbox pass hit its deadline" }));
    return out;
  }
  // Queue health for logs and alarms: the page read at the start, less the rows this pass finished
  out.pending = Math.max(0, pending.length - finished);
  return out;
}


/** Age in seconds of the oldest row in a list, or zero */
function ageOf(rows: Row[]) {
  return rows.length ? Math.round((Date.now() - Math.min(...rows.map((r) => Date.parse(String(r.createdAt))))) / 1000) : 0;
}


/** One recipient on one channel; `send` takes an abort signal the provider call should honor */
interface Target {
  key: string;
  channel: "email" | "sms" | "push" | "copy";
  send: (signal: AbortSignal) => Promise<void>;
  optedOut?: () => Promise<void>;
}


function unknownKind(payload: never): never {
  throw Object.assign(new Error("unknown outbox kind"), { name: `UnknownOutboxKind:${String((payload as { kind?: unknown }).kind).slice(0, 40)}` });
}


/**
 * Try every delivery a row implies, in order, until the clock's soft limit. Returns how many were
 * accepted now, how many failed (open), how many weren't started for lack of time (deferred), and how
 * many were resends of a delivery whose earlier outcome is unknown (ambiguous)
 */
async function deliver(d: OutboxDeps, row: Row, clock: Clock): Promise<{ sent: number; open: number; deferred: number; ambiguous: number }> {
  const io = <T>(p: Promise<T>) => beforeDeadline(p, clock.deadline);
  const payload = row.payload as OutboxPayload;
  const targets: Target[] = payload.kind === "invite"
    ? (await io(stillInvited(d, payload, String(row.createdAt)))) ? [{ key: payload.email, channel: "email", send: (signal) => sendInvite(d, payload, signal) }] : []
    : payload.kind === "contact" ? [{ key: "neon1", channel: "email", send: (signal) => alertNeon1(d, Number(row.attempts) ? { ...payload.alert, channels: ["email"] } : payload.alert, signal) }]
    : payload.kind === "signin-reset" ? [{ key: payload.userId, channel: "email", send: (signal) => sendSignInReset(d, payload, signal) }]
    : payload.kind === "phone-added" ? [{ key: payload.userId, channel: "email", send: (signal) => sendPhoneAdded(d, payload, signal) }]
    : payload.kind === "record" ? [{ key: payload.key, channel: "copy", send: async () => { if (!d.records) throw new Error("no records bucket"); await d.records.put(payload.key, payload.record); } }]
    : payload.kind === "event" ? await eventTargets(d, payload.event, clock)
    : payload.kind === "chat-owner" || payload.kind === "chat-members" ? await chatTargets(d, payload)
    : payload.kind === "chat-flag" ? await chatFlagTargets(d, payload)
    : payload.kind === "sms-confirmation" || payload.kind === "sms-confirmed" ? await smsSetupTarget(d, payload)
    // A kind this version doesn't know, written by a newer script or release: kept and tried again, then left as
    // failed for someone to see, never dropped as if it had been sent
    : unknownKind(payload);
  let sent = 0;
  let open = 0;
  let deferred = 0;
  let ambiguous = 0;
  for (const [i, t] of targets.entries()) {
    // Not enough time left to send and record one more: leave the rest for the next pass
    const room = clock.soft - Date.now();
    if (room <= 0) {
      deferred = targets.length - i;
      break;
    }
    const id = `${row.SK}#${t.key}#${t.channel}`;
    const receipt = await io(d.repo.table.get(DELIVERY, id));
    // Accepted before (a replay or a resumed pass): not again
    if (receipt?.state === "accepted" || receipt?.state === "sent") continue;
    // Started before with no recorded outcome: the provider may have taken it, so this may duplicate
    if (receipt?.state === "submitting") ambiguous++;
    const ttl = Math.floor(Date.now() / 1000) + KEEP_S;
    const limit = d.sendTimeoutMs ?? SEND_TIMEOUT_MS;
    // The call gets its normal limit, or less when the deadline is closer
    const cut = room < limit;
    try {
      await io(d.repo.table.write([{ put: { PK: DELIVERY, SK: id, state: "submitting", at: new Date().toISOString(), ttl }, guard: { always: true } }]));
      await bounded((signal) => t.send(signal), cut ? room : limit);
      await io(d.repo.table.write([{ put: { PK: DELIVERY, SK: id, state: "accepted", at: new Date().toISOString(), ttl }, guard: { always: true } }]));
      sent++;
    } catch (e) {
      if (e instanceof DeadlineError) throw e;
      // Timed out only because the pass ran short: not a provider failure. Its receipt stays
      // "submitting", so the resumed pass logs the resend as a possible duplicate
      if (cut && (e as Error).name === "Timeout") {
        deferred = targets.length - i;
        break;
      }
      // A carrier opt-out is final for that person: record it instead of retrying
      if (t.channel === "sms" && isOptOut(e)) {
        await io(t.optedOut?.() ?? Promise.resolve());
        continue;
      }
      open++;
      console.error(JSON.stringify({ level: "error", message: "outbox delivery failed", channel: t.channel, outbox: row.SK, error: (e as Error).name || "Error" }));
    }
  }
  if (payload.kind === "invite" && open === 0 && deferred === 0) await settleInvite(d, row, "sent", clock);
  return { sent, open, deferred, ambiguous };
}


// What neon1's admin feed is told about, by audit action (the feed titles each by its source)
const ADMIN_NEWS: Record<string, { source: string; title: string }> = {
  "prospect.promoted": { source: "client-converted", title: "New client" },
  "agreement.signed": { source: "agreement-signed", title: "Agreement signed" },
  "payment.received": { source: "payment-received", title: "Payment received" },
};


/** Who should hear about an event, on which channels, decided when the event is sent; every lookup
 * is bounded by the pass's deadline */
async function eventTargets(d: OutboxDeps, e: AuditEvent, clock: Clock): Promise<Target[]> {
  const { repo, cfg } = d;
  const io = <T>(p: Promise<T>) => beforeDeadline(p, clock.deadline);
  // A project already moved on by the time this is sent: the later move's notice says where it is
  if (e.action === "project.moved" && (await io(repo.listAudit(e.tenantId, 50))).some((x) => x.action === "project.moved" && x.target === e.target && x.at > e.at)) return [];
  const [joined, tenant, actor] = await io(Promise.all([repo.listMembers(e.tenantId), repo.getTenant(e.tenantId), repo.getUser(e.actorId)]));
  // An organization already restored, or archived again since, isn't said to be going on the old date. A test
  // organization that ran out of time goes quietly
  if (e.action === "org.archived" && (tenant?.archive?.at !== e.at || (tenant.test && e.actorId === "system"))) return [];
  // A reset can take away the memberships it tells of, so its archive says whose they were (routes/archive.ts).
  // One already undone has no archive, and nothing to tell
  const cleared = new Set<string>();
  let members = joined;
  if (e.action === "org.reset") {
    const archive = (await io(repo.table.query("ARCHIVE", `${e.tenantId}#`))).find((a) => a.clearedAt === e.at);
    if (!archive) return [];
    const gone = ((archive.people ?? []) as Pick<Member, "userId" | "access" | "off">[]).filter((p) => !joined.some((m) => m.userId === p.userId));
    for (const p of gone) cleared.add(p.userId);
    members = [...joined, ...gone.map((p) => ({ ...p, status: "joined" }) as Member)];
  }
  // Stripe's own events (a payment started, received, or failed) have no person behind them
  const by = e.actorId === "stripe" ? "The payment page (Stripe)" : actor?.name || actor?.email || "Someone";
  // A notice about an invoice or a payment opens that invoice, so its lines and Pay are one tap away.
  // Billing summaries begin with the project's key ("FLOW-1: ..."), and their target is the invoice
  const home = `${cfg.publicUrl}/1NEON/o/${tenant?.slug ?? ""}`;
  const key = /^([A-Z][A-Z0-9]*-\d+): /.exec(e.summary)?.[1];
  const invoiceUrl = key && (e.action.startsWith("invoice.") || e.action.startsWith("payment.")) ? `${home}/projects/${key}/invoices/${e.target}` : undefined;
  // Any other notice opens the thing it is about (the item on its layer's tab, the project, or the page), as the bell does
  // A deleted organization has no page of its own any more
  const opens = e.action === "org.archived" ? `${cfg.publicUrl}/1NEON/` : invoiceUrl ?? linkUrl(home, (await io(eventLinks(repo, e.tenantId, [e])))[0]) ?? `${home}/workspace`;
  // A quick fix's notices about its proposal revisions say "Quote"; the stored summary is unchanged
  const quick = key && e.action.startsWith("proposal.") ? (await io(repo.listProjects(e.tenantId))).some((p) => p.key === key && isQuickFix(p)) : false;
  const summary = noticeSummary(e.summary, quick);
  const targets: Target[] = [];
  // A test run alerts nobody at neon1, and on dev its events text nobody
  const tested = testRun(cfg, tenant, actor?.email);
  const automated = testRun(cfg, undefined, actor?.email);
  // neon1's admin hears when a client converts, signs, or pays: a line in its feed, sent nowhere else (neon1's own
  // email comes below, as a member). Named by the event, so a second pass over the same row adds nothing
  const admin = ADMIN_NEWS[e.action];
  if (admin && d.notifier && !isOwnOrg(tenant?.slug ?? "")) {
    await io(d.notifier.notify({ severity: "info", title: `${admin.title}: ${tenant?.name ?? "1NEON"}`, text: summary, source: admin.source, url: opens, dedupeKey: e.id, quiet: true, channels: [], ...(tested ? { test: true } : {}) }))
      .catch((err) => console.error(JSON.stringify({ level: "error", message: "admin notice not logged", source: admin.source, error: String(err).slice(0, 200) })));
  }
  const path = `/t/${await shortCode(e.id)}`;
  const who = e.actorId === "stripe" || e.actorId === "system" ? undefined : actor?.name || undefined;
  // The card or bank account is hidden before the text is made: a text drops the dots hideMethod looks for
  const text = (pays: boolean, link = `${cfg.publicUrl}/1NEON${path}`) => textNotice({ org: tenant?.name ?? "1NEON", action: e.action, summary: pays ? summary : hideMethod(summary), by: who, link });
  // The one who acted hears only of what they signed (a copy for their records), or, in neon1's own
  // organization, the billing a client would hear of
  const selfToo = actorHears(e.action, isOwnOrg(tenant?.slug ?? ""));
  // An issued proposal asks whoever decides, with what changed; everyone else gets the usual notice
  let review: { ids: string[]; named: boolean; mail: Omit<Parameters<typeof optionsEmail>[0], "named"> } | undefined;
  if (e.action === "proposal.issued" && key) {
    const project = (await io(repo.listProjects(e.tenantId))).find((p) => p.key === key);
    const all = project ? revisions(await io(repo.listItems(e.tenantId, project.id))) : [];
    const issued = all.find((r) => r.id === e.target);
    if (project && issued) {
      const asked = askedToDecide(members.filter((m) => !offNow(m.off) && !cfg.operatorEmails.includes(m.email.toLowerCase())), project.people);
      review = { ...asked, mail: { org: tenant?.name ?? "1NEON", projectKey: key, proposal: quick ? issued.title.replace("Proposal", "Quote") : issued.title, before: all.find((r) => r.p.rev === issued.p.rev - 1)?.p.snapshot.options, after: issued.p.snapshot.options, quick, url: `${home}/projects/${key}/needs#options`, settingsUrl: `${cfg.publicUrl}/1NEON/me#notifications` } };
    }
  }
  // An invoice asks one person to pay (askedToPay); the others' notices say who that is
  let payer: { userId: string; name: string; email: string } | undefined;
  if ((e.action === "invoice.issued" || e.action === "invoice.reminded" || e.action === "payment.reversed") && key && tenant && !isOwnOrg(tenant.slug)) {
    const project = (await io(repo.listProjects(e.tenantId))).find((p) => p.key === key);
    payer = project && (await io(payers(repo, cfg, tenant, members)))(project);
  }
  // A comment's notice carries the comment's own words. Everyone it reaches is a joined member, and every member may
  // read any comment in the portal (the comments route asks only for "read"); a draft invoice is hidden from clients,
  // so its comments stay out of their mail. The comment and its event carry one time; an event saved before they
  // did is a few milliseconds off, so the actor's nearest comment within a second counts. A deleted comment sends
  // the notice without a quote, never another comment's words
  let comment: { quote?: string; title?: string; hidden: boolean } | undefined;
  if (e.action === "comment.created" && key) {
    const project = (await io(repo.listProjects(e.tenantId))).find((p) => p.key === key);
    const item = project ? await io(repo.getItem(e.tenantId, project.id, e.target)) : undefined;
    if (project && item) {
      const at = Date.parse(e.at);
      const mine = (await io(repo.listComments(e.tenantId, project.id, item.id))).filter((c) => c.authorId === e.actorId && Math.abs(Date.parse(c.at) - at) <= 1_000);
      const nearest = mine.sort((a, b) => Math.abs(Date.parse(a.at) - at) - Math.abs(Date.parse(b.at) - at))[0];
      comment = { quote: nearest?.body, title: item.title, hidden: unshared(item) || Boolean(nearest?.neon1) };
    }
  }
  // The move that closes a client's delivered project: its people get the closing email (thanks, what was delivered,
  // the review link) in place of the move's notice. A project ended early, or closed with nothing approved, gets the notice
  let closing: Omit<Parameters<typeof closingMail>[0], "settingsUrl"> | undefined;
  if (e.action === "project.moved" && e.summary.startsWith("Moved ") && tenant && !isProspect(tenant) && !isOwnOrg(tenant.slug)) {
    const project = (await io(repo.listProjects(e.tenantId))).find((p) => p.id === e.target);
    // Said once: a project reopened and closed again gets the move's notice
    const before = (await io(repo.listAudit(e.tenantId, 50))).some((x) => x.action === "project.moved" && x.target === e.target && x.summary === e.summary && x.at < e.at);
    if (project && !before && !project.ended && isClosed(stagesFor(tenant, project), project.stageId)) {
      const delivered = (await io(repo.listItems(e.tenantId, project.id))).filter((i) => i.kind === "option" && i.status === "approved").map((i) => i.title);
      if (delivered.length) closing = { org: tenant.name, projectKey: project.key, projectName: project.name, delivered, handover: project.handover?.note, url: `${home}/projects/${project.key}` };
    }
  }
  // The organization itself was deleted, reset, or brought back: its people hear what that means, not the record's line
  const day = /\b[A-Z][a-z]+ \d{1,2}, \d{4}$/.exec(e.summary)?.[0];
  const fate = ["org.archived", "org.reset", "org.restored"].includes(e.action) ? {
    action: e.action, orgName: tenant?.name ?? "Your organization", until: day, undone: e.summary.includes("reset was undone"), url: opens, settingsUrl: `${cfg.publicUrl}/1NEON/me#notifications`,
  } : undefined;
  // Whether the portal would show a client this event (store/seen.ts), worked out once for all of them
  let seen: Promise<boolean> | undefined;
  // Asked outright, not by reading as a client: delivery can run beside another request, which must stay as it is
  const clientSees = () => (seen ??= io((async () => (await seenEvents(repo.raw, { userId: "", operators: cfg.operatorEmails, seen: new Map() }, e.tenantId, e))(e))()));
  for (const m of members) {
    if (m.status !== "joined" || (m.userId === e.actorId && !selfToo)) continue;
    // Someone who joins before this is sent has their invitation already
    if (e.action === "member.invited" && m.userId === e.target) continue;
    const u = await io(repo.getUser(m.userId));
    if (!u) continue;
    // neon1's working drafts reach neon1 only
    if (!cfg.operatorEmails.includes(u.email.toLowerCase()) && !(await clientSees())) continue;
    if (accountNotice(e.action) && m.userId !== e.target && m.access !== "admin") continue;
    if ((offNow(tenant?.off) || offNow(m.off)) && !cfg.operatorEmails.includes(u.email.toLowerCase()) && !reachesOff(e.action, m.userId === e.target)) continue;
    // Shut out of the organization (deleted, reset, or turned off), they have nothing to open there: a bill's email says
    // what is owed, and neon1 answers for the rest
    const contact = `${cfg.publicUrl}/#contact`;
    const shut = !cfg.operatorEmails.includes(u.email.toLowerCase())
      && (e.action === "org.archived" || cleared.has(u.id) || offNow(tenant?.off) || offNow(m.off));
    // A notice for one person (work assigned to them) reaches only them
    if (e.to && m.userId !== e.to) continue;
    // Options reach the client when the proposal is issued, in one email, not one per edit
    if (/^option\.(created|updated|deleted|quoted)$/.test(e.action) && !cfg.operatorEmails.includes(u.email.toLowerCase())) continue;
    // A project message carries its words and a Reply-To of this person's own, so answering the email posts back
    if (e.action === "message.created" && wants(u.notify, e.action, "email")) {
      // As with every notice, a test organization's messages stay out of neon1's inbox
      if (tested && cfg.operatorEmails.includes(u.email.toLowerCase())) continue;
      const project = key ? (await io(repo.listProjects(e.tenantId))).find((p) => p.key === key) : undefined;
      const msg = project ? (await io(repo.listComments(e.tenantId, project.id, THREAD))).find((c) => c.id === e.target) : undefined;
      if (project && msg) {
        const replyTo = d.replies ? await io(replyAddress(repo, d.replies, e.tenantId, project.id, u.id)) : undefined;
        const mail = messageMail({ by: msg.authorName, org: tenant?.name ?? "1NEON", projectKey: project.key, projectName: project.name, body: msg.body, url: `${home}/projects/${project.key}/updates`, replyTo, settingsUrl: `${cfg.publicUrl}/1NEON/me#notifications` });
        targets.push({ key: u.id, channel: "email", send: (signal) => d.mailer.send(u.email, mail.subject, mail.text, mail.html, mail.replyTo, signal, undefined, mail.as) });
      }
    } else if (wants(u.notify, e.action, "email")) {
      const operator = cfg.operatorEmails.includes(u.email.toLowerCase());
      // neon1 already got the request itself, with the person as Reply-To (routes/requests.ts)
      if (operator && e.action.startsWith("request.")) continue;
      // A test run's notices stay out of neon1's inbox
      if (operator && tested) continue;
      const mail = closing && !operator ? { ...closingMail({ ...closing, settingsUrl: `${cfg.publicUrl}/1NEON/me#notifications` }), replyTo: undefined } : fate && !operator ? orgFateEmail({ ...fate, ...(shut ? { contact } : {}), cleared: cleared.has(u.id), suspended: suspensionOf(tenant, m)?.scope }) : review?.ids.includes(u.id) ? optionsEmail({ ...review.mail, named: review.named }) : noticeEmail({
        orgName: tenant?.name ?? "1NEON", trial: Boolean(tenant && isProspect(tenant)), ref: tenant?.clientId,
        by: m.userId === e.actorId ? "You" : by, byEmail: e.actorId === "stripe" ? undefined : actor?.email,
        action: e.action, summary: operator || m.access === "admin" ? summary : hideMethod(summary), projectKey: key, projectUrl: key ? `${home}/projects/${key}` : undefined,
        ...(shut ? { url: contact, button: "Contact neon1" } : { url: opens, button: invoiceUrl ? "See the invoice" : undefined }),
        askedOf: payer && payer.userId !== u.id && !operator ? payer.name || payer.email : undefined,
        zone: u.timeZone, important: groupOf(e.action).level === "critical", operator, quick,
        // What neon1 knows of a free account goes into its alerts as facts, not into the sentence
        details: operator && tenant && isProspect(tenant) ? prospectFacts(tenant) : undefined, settingsUrl: `${cfg.publicUrl}/1NEON/me#notifications`, at: Number.isNaN(Date.parse(e.at)) ? undefined : new Date(e.at), changes: e.details,
        ...(e.action === "prospect.kept" && tenant?.prospect?.keptUntil ? { until: longDay(tenant.prospect.keptUntil) } : {}),
        ...(comment ? { itemTitle: comment.title, quote: comment.hidden && !operator ? undefined : comment.quote } : {}),
      });
      targets.push({ key: u.id, channel: "email", send: (signal) => d.mailer.send(u.email, mail.subject, mail.text, mail.html, mail.replyTo, signal, undefined, mail.as) });
    }
    // Texts only to a verified number the person still has, within the budgets
    if (d.texter && !automated && !(tested && cfg.operatorEmails.includes(u.email.toLowerCase())) && smsReady(u, cfg.smsAllowedDestinations) && wants(u.notify, e.action, "sms")) {
      const texter = d.texter;
      targets.push({
        key: u.id,
        channel: "sms",
        send: async (signal) => {
          if (!(await smsSendAllowed(repo, u.id, u.smsPhone!, cfg.smsAllowedDestinations))) throw Object.assign(new Error("text budget reached"), { name: "TextBudget" });
          await repo.table.write([{ put: { PK: `SHORT#${path.slice(3)}`, SK: "SHORT", path: opens.slice(`${cfg.publicUrl}/1NEON`.length), ttl: Math.floor(Date.now() / 1000) + SHORT_S }, guard: { always: true } }]);
          await texter.send(u.smsPhone!, text(m.access === "admin" || cfg.operatorEmails.includes(u.email.toLowerCase()), shut ? contact : undefined), signal);
        },
        optedOut: () => markOptedOut(repo, u),
      });
    }
  }
  // The payables team gets its copy of a bill, of its charge being set or failing, of a payment taken back or refunded, and of its voiding, unless this same notice already goes to that address. Outside
  // production it goes only to a test inbox's alias, so no real outside address hears from a test stack
  // Money a bank only holds while it decides isn't asked for, so that address isn't told
  const undone = e.action === "payment.reversed" ? reversalFacts(e.summary) : undefined, back = refundFacts(e.action, e.summary);
  if (key && invoiceUrl && tenant && PAYABLES.has(e.action) && (undone || e.action !== "payment.reversed")) {
    const to = (await io(repo.getBillDetails(e.tenantId))).payablesEmail.toLowerCase();
    const reachable = cfg.env === "prod" || (to.includes("+") && TEST_INBOXES.includes(to.replace(/\+[^@]*@/, "@")));
    if (to && reachable && !members.some((m) => m.email.toLowerCase() === to && targets.some((x) => x.channel === "email" && x.key === m.userId))) {
      const project = (await io(repo.listProjects(e.tenantId))).find((p) => p.key === key);
      const invoice = project ? await io(repo.getItem(e.tenantId, project.id, e.target)) : undefined;
      // A card hold that fails on a draft is neon1's alone until the invoice is issued
      if (invoice?.kind === "invoice" && invoice.status !== "draft") {
        const f = InvoiceFields.parse(invoice.fields), failed = e.action === "payment.failed";
        // After a failed charge, what neon1 answered a dispute on, or a payment taken back, is due on that part's own day
        const due = failed ? duesOn(invoice, await io(repo.listItems(e.tenantId, invoice.projectId)))[0]?.due : undefined;
        const mail = payablesMail(f, { due, org: tenant.name, voided: e.action === "invoice.voided", failed, undone, back, url: invoiceUrl });
        targets.push({ key: "payables", channel: "email", send: (signal) => d.mailer.send(to, mail.subject, mail.text, mail.html, undefined, signal, undefined, "portal") });
      }
    }
  }
  return targets;
}


/**
 * Chat alerts. To neon1 (every operator): an email with the member's message, and a push without it (a client's
 * words never go to a third party), quiet outside the reply hours. To members: an email with neon1's reply.
 * Each reads the chat as it is now and sends nothing once the other side has opened it
 */
async function chatTargets(d: OutboxDeps, p: Extract<OutboxPayload, { kind: "chat-owner" | "chat-members" }>): Promise<Target[]> {
  const { repo, cfg } = d;
  const [thread, recent] = await Promise.all([repo.getChat(p.tenantId), repo.chatMessages(p.tenantId, 10)]);
  if (!thread || !recent.length) return [];
  // Opens the organization's page with the chat panel already open (?chat=1)
  const url = `${cfg.publicUrl}/1NEON/o/${thread.orgSlug}/workspace?chat=1`;
  if (p.kind === "chat-members") {
    const reply = recent.find((m) => m.from === "neon1" && m.at === p.at);
    if (!reply) return [];
    const mail = chatReplyMail({ body: reply.body, url, private: Boolean(reply.privateWith) });
    const out: Target[] = [], tenant = await repo.getTenant(p.tenantId);
    for (const uid of p.userIds) {
      // Opened since the reply: the mark was cleared, so nothing is sent
      const seen = (await repo.chatSeen(p.tenantId)).find((s) => s.userId === uid);
      const [u, m] = await Promise.all([repo.getUser(uid), repo.getMember(p.tenantId, uid)]);
      // Removed or turned off since the reply: it isn't theirs to read any more
      if (m?.status !== "joined" || offNow(m.off) || offNow(tenant?.off)) continue;
      if (!u || seen?.mailedAt !== p.at) continue;
      out.push({ key: uid, channel: "email", send: (signal) => d.mailer.send(u.email, mail.subject, mail.text, mail.html, undefined, signal, undefined, mail.as) });
    }
    return out;
  }
  const last = recent[recent.length - 1]!;
  if (thread.ownerUnread === 0 || last.from !== "member") return [];
  const [author, tenant] = await Promise.all([repo.getUser(last.authorId), repo.getTenant(p.tenantId)]);
  // A test run's alert is only logged, marked test (lib/alert.ts)
  const test = testRun(cfg, tenant, author?.email);
  const mail = chatAlertMail({ name: last.authorName, email: author?.email ?? "", org: thread.orgName, free: thread.free, body: last.body, private: Boolean(last.privateWith), replyable: Boolean(d.notifier) && !last.privateWith, unread: thread.ownerUnread, url });
  // Through the alert service one call carries the email and the push, and the email gets a signed Reply-To so a reply
  // from the inbox lands in this chat. The push names who wrote, never what
  if (d.notifier) {
    const notifier = d.notifier;
    return [{
      key: "owner",
      channel: "email",
      send: (signal) => alertNeon1({ mailer: d.mailer, pusher: d.pusher, notifier }, { testRun: test, severity: "important", title: `Chat: ${thread.orgName}`, text: `${last.authorName}${thread.free ? " (free account)" : ""} wrote in 1NEON.`, source: "chat", url, quiet: !replyOpen(), to: cfg.operatorEmails, mail: { subject: mail.subject, text: mail.text, html: mail.html, as: mail.as, ...(last.privateWith ? {} : { replyThread: { kind: "chat" as const, ref: p.tenantId } }) } }, signal),
    }];
  }
  // With no alert service a test run has nowhere to be logged
  if (test) return [];
  const targets: Target[] = cfg.operatorEmails.map((to) => ({ key: to, channel: "email" as const, send: (signal: AbortSignal) => d.mailer.send(to, mail.subject, mail.text, mail.html, undefined, signal, undefined, mail.as) }));
  if (d.pusher) {
    const pusher = d.pusher;
    targets.push({ key: "owner", channel: "push", send: (signal) => pusher.send(`Chat: ${thread.orgName}`, `${last.authorName}${thread.free ? " (free account)" : ""} wrote in 1NEON.`, { url, quiet: !replyOpen(), signal }) });
  }
  return targets;
}


/** Send an opt-in confirmation only while the same consent and number are still pending */
async function smsSetupTarget(d: OutboxDeps, payload: Extract<OutboxPayload, { kind: "sms-confirmation" | "sms-confirmed" }>): Promise<Target[]> {
  if (!d.texter) return [];
  const user = await d.repo.getUser(payload.userId);
  if (!user) return [];
  const confirmation = payload.kind === "sms-confirmation";
  const stillCurrent = confirmation
    ? user.smsConsentAt === payload.consentAt && user.smsPendingPhone === payload.to && !user.smsVerifiedAt
    : user.smsVerifiedAt === payload.verifiedAt && user.smsPhone === payload.to && smsReady(user, d.cfg.smsAllowedDestinations);
  if (!stillCurrent) return [];
  return [{
    key: user.id,
    channel: "sms",
    send: async (signal) => {
      if (!(await smsSendAllowed(d.repo, user.id, payload.to, d.cfg.smsAllowedDestinations))) throw Object.assign(new Error("text budget reached"), { name: "TextBudget" });
      await d.texter!.send(payload.to, confirmation ? welcomeText() : confirmedText(), signal);
    },
    optedOut: () => markOptedOut(d.repo, user),
  }];
}


/** Withdrawn, or sent again since it was queued: this one isn't sent */
async function stillInvited(d: OutboxDeps, p: Extract<OutboxPayload, { kind: "invite" }>, queuedAt: string) {
  const m = await d.repo.getMember(p.tenantId, p.userId);
  return m !== undefined && m.status !== "deactivated" && m.invite?.queuedAt === queuedAt;
}


/** Send one invitation email */
async function sendInvite(d: OutboxDeps, p: Extract<OutboxPayload, { kind: "invite" }>, signal?: AbortSignal) {
  const mail = inviteEmail({ orgName: p.orgName, inviter: p.inviter, url: p.url });
  await d.mailer.send(p.email, mail.subject, mail.text, mail.html, mail.replyTo, signal, undefined, mail.as);
}


/** Tell the account's owner, by email, that a number was confirmed for its texts */
async function sendPhoneAdded(d: OutboxDeps, p: Extract<OutboxPayload, { kind: "phone-added" }>, signal?: AbortSignal) {
  const user = await d.repo.getUser(p.userId);
  if (!user) return;
  const mail = phoneEmail({ zone: user.timeZone, email: user.email, url: `${d.cfg.publicUrl}/1NEON/me#security`, notMe: notMeUrl(d.cfg.publicUrl, await notMeToken(d.repo, user.id)), last4: p.last4, at: new Date(p.at) });
  await d.mailer.send(user.email, mail.subject, mail.text, mail.html, mail.replyTo, signal, undefined, mail.as);
}


/** Tell the account's owner, by email, that neon1 reset their sign-in */
async function sendSignInReset(d: OutboxDeps, p: Extract<OutboxPayload, { kind: "signin-reset" }>, signal?: AbortSignal) {
  const user = await d.repo.getUser(p.userId);
  if (!user) return;
  const mail = signInResetEmail({ zone: user.timeZone, email: user.email, url: `${d.cfg.publicUrl}/1NEON/`, at: new Date(p.at) });
  await d.mailer.send(user.email, mail.subject, mail.text, mail.html, mail.replyTo, signal, undefined, mail.as);
}


/** Record an invitation's outcome on the membership, if it is still the latest one queued */
async function settleInvite(d: OutboxDeps, row: Row, state: "sent" | "failed", clock: Clock) {
  const p = row.payload as OutboxPayload;
  if (p.kind !== "invite") return;
  for (let tries = 0; tries < 3; tries++) {
    const m = await beforeDeadline(d.repo.getMember(p.tenantId, p.userId), clock.deadline);
    if (!m?.invite || m.invite.queuedAt !== row.createdAt) return;
    const next: Member = { ...m, invite: { ...m.invite, state, sentAt: state === "sent" ? new Date().toISOString() : undefined }, version: m.version + 1 };
    try {
      await beforeDeadline(d.repo.saveMember(next, { version: m.version }), clock.deadline);
      return;
    } catch (e) {
      if (!(e instanceof ConflictError)) throw e;
    }
  }
}


/** A STOP from the person's number: consent ends until they agree again, and the number is released */
async function markOptedOut(repo: Repo, u: User) {
  const cur = await repo.getUser(u.id);
  if (!cur) return;
  await repo.saveUser({ ...cur, smsConsentAt: undefined, smsPendingPhone: undefined, smsPhone: undefined, smsVerifiedAt: undefined, smsFactorAt: undefined, smsOptedOutAt: new Date().toISOString(), version: cur.version + 1 }, cur.version).catch(ignoreConflict);
  for (const phone of new Set([cur.smsPhone, cur.smsPendingPhone].filter(Boolean) as string[])) {
    const key = keys.smsOwner(phone);
    const owner = await repo.table.get(key.PK, key.SK);
    if (owner?.userId === u.id) await repo.table.write([{ delete: key, guard: { version: Number(owner.version) } }]).catch(ignoreConflict);
  }
}


// --- helpers --------------------------------------------------------------

/** Reject a provider call that runs past `ms`; the provider may still finish, which a retry tolerates */
function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return Promise.race([p, new Promise<T>((_, reject) => { timer = setTimeout(() => reject(Object.assign(new Error("send timed out"), { name: "Timeout" })), ms); })]).finally(() => clearTimeout(timer));
}


/**
 * Run a provider call with an abort signal that fires after `ms`, and reject at that point either
 * way. SDK clients that honor the signal cancel the request; one that ignores it may still be
 * accepted later, which is why delivery is at least once
 */
export function bounded<T>(call: (signal: AbortSignal) => Promise<T>, ms: number): Promise<T> {
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), ms);
  // A provider that rejects because of our abort reports it as our timeout, whatever it calls it
  const p = call(ctl.signal).catch((e) => {
    throw ctl.signal.aborted ? Object.assign(new Error("send timed out"), { name: "Timeout" }) : e;
  });
  return withTimeout(p, ms).finally(() => clearTimeout(timer));
}


/** Reject with DeadlineError if `p` hasn't settled by the absolute time `deadline` (epoch ms) */
export function beforeDeadline<T>(p: Promise<T>, deadline: number): Promise<T> {
  const ms = deadline - Date.now();
  if (ms <= 0) {
    p.catch(() => undefined);
    return Promise.reject(new DeadlineError("deadline passed"));
  }
  let timer: ReturnType<typeof setTimeout> | undefined;
  return Promise.race([p, new Promise<T>((_, reject) => { timer = setTimeout(() => reject(new DeadlineError("deadline passed")), ms); })]).finally(() => clearTimeout(timer));
}


// A lost race on bookkeeping is fine; the next pass sees the newer row
function ignoreConflict(e: unknown) {
  if (!(e instanceof ConflictError)) throw e;
}



/** A flagged or reported chat message, or an automatic mute: one alert to neon1, quiet on the phone, with the message in the email */
async function chatFlagTargets(d: OutboxDeps, p: Extract<OutboxPayload, { kind: "chat-flag" }>): Promise<Target[]> {
  const { repo, cfg } = d;
  // A person muted before they ever got a message through has no chat yet, so the organization itself says where
  const [thread, tenant] = await Promise.all([repo.getChat(p.tenantId), repo.getTenant(p.tenantId)]);
  const org = thread ? { name: thread.orgName, slug: thread.orgSlug, free: thread.free } : tenant ? { name: tenant.name, slug: tenant.slug, free: isProspect(tenant) } : undefined;
  if (!org) return [];
  // A flag names the person in its reason or name, so their address says whether this is a test
  const who = (await repo.listMembers(p.tenantId)).find((m) => m.name === p.name || m.email === p.name);
  const test = testRun(cfg, tenant, who?.email);
  const message = p.messageId ? await repo.getChatMessage(p.tenantId, p.messageId) : undefined;
  const url = `${cfg.publicUrl}/1NEON/o/${org.slug}/workspace?chat=1`;
  const mail = chatFlagMail({ name: p.name, org: org.name, free: org.free, reason: p.reason, body: message?.body, url });
  const notifier = d.notifier;
  return [{
    key: "owner",
    channel: "email",
    send: (signal) => alertNeon1({ mailer: d.mailer, pusher: d.pusher, notifier }, { testRun: test, severity: "important", title: `Chat flagged: ${org.name}`, text: `${p.name}: ${p.reason}`.replace(/\S+@\S+\.\w+/g, "an address"), source: "chat", url, quiet: true, to: cfg.operatorEmails, mail: { subject: mail.subject, text: mail.text, html: mail.html, as: mail.as } }, signal),
  }];
}
