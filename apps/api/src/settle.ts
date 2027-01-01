// apps/api/src/settle.ts - What Stripe says about a payment, recorded once: from its notices (routes/billing.ts), and for
// notices that never came, from Stripe's own list, read every few minutes. Both go through settle(), and a payment's ID
// comes from Stripe's, so the same payment heard of twice is recorded once.


import { balanceOf, handReversal, money, todayIn, type Item, type PaymentFields } from "@1neon/domain";
import { UNREAD, recordCharge, saveMethod, savePayment, settling, stripePaymentId, writePayment } from "./charges.ts";
import { ConflictError } from "./store/types.ts";
import { settleRefund, showsRefund, sweepRefunds } from "./refunds.ts";
import { findUnheardDisputes, settleDispute, settleWaiting } from "./disputes.ts";
import { alertNeon1, type Alert } from "./lib/alert.ts";
import { adminNow } from "./lib/clients.ts";
import { factMail, subjectOf } from "@neon1llc/tokens/email/fact-mail";
import { now } from "./lib/http.ts";
import type { Kit } from "./lib/kit.ts";
import { isSettled, settledUntil } from "./lib/orgwork.ts";
import type { HeardPayment, PaymentEvent } from "./payments.ts";
import { paymentAlert, type About } from "./lib/paymentalert.ts";


type K = Pick<Kit, "repo" | "d" | "cfg">;

// Stripe's payment method types, in the words 1NEON stores
const METHOD: Record<string, PaymentFields["method"]> = { us_bank_account: "ach", card: "card" };


/**
 * Record what Stripe says about a Checkout session, once, however many times it sends the event.
 * A card is paid at once. A bank (ACH) transfer is recorded as started when the client finishes
 * Stripe's page, then marked received when the bank clears it days later, or failed if it refuses.
 * One that neon1 already recorded by hand isn't added, and neon1 is told when it's in doubt (matchByHand)
 */
export async function settle(k: K, e: PaymentEvent) {
  const { repo } = k;
  if (e.dispute) return settleDispute(k, e);
  if (e.refund) return settleRefund(k, e.refund);
  // A charge to a saved method: only 1NEON's own (marked autopay), never Checkout's intents
  const pi = e.intent;
  if (pi && pi.metadata.autopay === "1" && pi.metadata.tenantId && pi.metadata.projectId && pi.metadata.invoiceId) {
    const status = e.type === "payment_intent.succeeded" ? "succeeded" : e.type === "payment_intent.processing" ? "processing" : e.type === "payment_intent.payment_failed" ? "failed" : undefined;
    let hand: Awaited<ReturnType<typeof matchByHand>>;
    const today = await dayOf(k, pi.metadata.tenantId, e.paidAt);
    const made = status && await recordCharge(k, pi.metadata.tenantId, pi.metadata.projectId, pi.metadata.invoiceId, { intent: pi.id, status, amountCents: pi.amount, kind: pi.kind, code: pi.code, hold: pi.metadata.hold === "1" }, today, async (invoice) => {
      hand = await matchByHand(k, e, invoice);
      return leftOut(e, invoice, hand);
    });
    if (made && hand === "beside") await tellBeside(k, e);
    if (made && status === "succeeded" && !wentBack(e)) await tellVoid(k, e);
    if (status === "succeeded" && !made) await tellGone(k, e);
    return;
  }
  // A card or bank account saved: on Checkout's return, or later once a bank account is verified
  const setupId = e.setup?.id ?? (e.session?.mode === "setup" && e.type === "checkout.session.completed" ? e.session.setupIntent : undefined);
  if (setupId && (e.type === "setup_intent.succeeded" || e.type === "checkout.session.completed")) {
    await keepSaved(k, setupId);
    return;
  }
  const s = e.session;
  if (!s || s.mode === "setup") return;
  const { tenantId, projectId, invoiceId } = s.metadata;
  if (!tenantId || !projectId || !invoiceId) return;
  let gone = false, landed = false;
  const beside = await settling(async () => {
    const invoice = await repo.getItem(tenantId, projectId, invoiceId);
    if (!invoice) { gone = true; return; }
    if (invoice.kind !== "invoice") return;
    const p = await repo.getProject(tenantId, projectId);
    if (!p || s.amountTotal <= 0) return;
    // The payment's ID comes from the session, so each event finds what the earlier ones recorded
    const pid = stripePaymentId(tenantId, s.id);
    const had = await repo.getItem(tenantId, projectId, pid);
    const done = e.type === "checkout.session.async_payment_succeeded" || (e.type === "checkout.session.completed" && s.paymentStatus === "paid");
    const status = done ? "done" : e.type === "checkout.session.async_payment_failed" ? "failed" : e.type === "checkout.session.completed" && s.paymentStatus === "unpaid" ? "pending" : undefined;
    // Only a transfer still on its way moves on; a received or failed payment is a record and stays
    if (!status || (had && (had.status !== "pending" || status === "pending"))) return;
    const hand = !had && status !== "failed" ? await matchByHand(k, e, invoice) : undefined;
    if (leftOut(e, invoice, hand)) return;
    const today = await dayOf(k, tenantId, e.paidAt);
    // Checkout offers bank and card together, so the session doesn't say which was used. A bank
    // transfer never completes at once, so one paid on the spot was a card; one that waits is the bank
    const startedAt = had ? String(had.fields.startedAt ?? had.fields.receivedAt) : status === "done" ? undefined : today;
    await writePayment(k, p, invoice, { id: pid, status, was: had, amountCents: s.amountTotal, method: METHOD[s.method ?? ""] ?? (status !== "done" || had ? "ach" : s.methods?.includes("card") ? "card" : "other"), ref: s.paymentIntent ?? s.id, receivedAt: status === "failed" && had ? String(had.fields.receivedAt) : today, startedAt, by: "stripe", stripe: { session: s.id, intent: s.paymentIntent } });
    landed = status === "done";
    return hand === "beside";
  });
  if (beside) await tellBeside(k, e);
  if (landed && !wentBack(e)) await tellVoid(k, e);
  if (gone && stateOf(e) === "paid" && /(completed|succeeded)$/.test(e.type)) await tellGone(k, e);
}

/** Has Stripe refunded some of this payment, as its list says? */
const refundedSince = (e: PaymentEvent) => "refunded" in e && Boolean(e.refunded);
/** And all of it? */
const wentBack = (e: PaymentEvent) => "refundedWhole" in e && Boolean(e.refundedWhole);

/** The day a payment is dated: the day it was paid (now, unless Stripe says when) where its organization is, as an invoice's dates are */
const dayOf = async (k: K, tenantId: string, paidAt?: number) => todayIn((await k.repo.getTenant(tenantId))?.timeZone, paidAt === undefined ? new Date(now()) : new Date(paidAt * 1000));


/**
 * Money arrived on an invoice that was voided while its payment page was open, or while a charge's answer was lost. It is
 * recorded so the books show it, and neon1 hears once, because nothing is owed on a void invoice and it has to go back
 */
async function tellVoid(k: K, e: PaymentEvent) {
  const made = e.session ?? e.intent;
  const { tenantId, projectId, invoiceId } = made?.metadata ?? {};
  if (!made || !tenantId || !projectId || !invoiceId) return;
  const id = made.id;
  try {
    const [t, p, invoice] = await Promise.all([k.repo.getTenant(tenantId), k.repo.getProject(tenantId, projectId), k.repo.getItem(tenantId, projectId, invoiceId)]);
    if (!t || !p || invoice?.status !== "void") return;
    await alertNeon1(k.d, { ...await paymentAlert(k, { t, p, invoice, id, amountCents: e.session?.amountTotal ?? e.intent?.amount ?? 0, state: "void", title: "Payment on a void invoice", said: (amount, number) => `${amount} from Stripe arrived on ${number} after it was voided. 1NEON recorded it, and nothing is owed on a void invoice.`, why: `${refundedSince(e) ? "Some of it was refunded since. Give the rest back in Stripe." : "Give it back in Stripe."} To keep it instead, record it by hand on the invoice it should pay, with its Stripe number as the reference.` }), dedupeKey: `payment-void:${id}` }, AbortSignal.timeout(SEND_MS));
  } catch (x) {
    console.error(JSON.stringify({ level: "error", message: "payment alert failed", tenant: tenantId, invoice: invoiceId, payment: id, error: String(x).slice(0, 200) }));
  }
}


/** Money arrived for an organization deleted, or reset, since: there is no invoice to record it on, so neon1 hears of it. One
 * this environment never had (another's, on the same Stripe account) isn't its news */
async function tellGone(k: K, e: PaymentEvent) {
  const { tenantId, projectId, invoiceId } = (e.session ?? e.intent!).metadata, id = e.session?.id ?? e.intent!.id;
  if (!tenantId || await k.repo.getItem(tenantId, projectId!, invoiceId!)) return;
  const receipt = (await k.repo.table.query("DELETED", tenantId))[0] ?? (await k.repo.table.query("ARCHIVE", `${tenantId}#`))[0];
  if (!receipt) return;
  const amount = money(e.session?.amountTotal ?? e.intent!.amount), title = "Payment for deleted records";
  const said = `Stripe took ${amount} for an invoice whose records 1NEON has since deleted, so it isn't recorded. Return it in Stripe, or keep a note of it.`;
  const mail = factMail({ kicker: "payment", title, sub: String(receipt.name ?? tenantId), preheader: said, figure: { kind: "amount", value: amount, note: "Received after deletion", tone: "warn" }, intro: [said], facts: [{ k: "Stripe", v: id }, { k: "Organization", v: tenantId }], why: "You run 1NEON." });
  try {
    await alertNeon1(k.d, { dedupeKey: `payment-gone:${id}`, testRun: receipt.test === true, severity: "important", title, text: said, source: "payment-missed", to: k.cfg.operatorEmails, mail: { subject: subjectOf(title, amount), text: mail.text, html: mail.html, as: "alerts" } }, AbortSignal.timeout(SEND_MS));
  } catch (x) {
    console.error(JSON.stringify({ level: "error", message: "payment alert failed", tenant: tenantId, payment: id, error: String(x).slice(0, 200) }));
  }
}

/**
 * Keep what a finished save page saved. Who saved it and under which authorization travel in the
 * setup's metadata, set when the page was opened; a save without them isn't kept
 */
async function keepSaved(k: K, setupId: string) {
  const pay = k.d.payments;
  const m = await pay?.saved(setupId);
  if (!m?.by) return undefined;
  // Whoever opened Stripe's page may have been removed before finishing it: only an admin's method is kept
  const t = await k.repo.getTenant(m.tenantId), by = m.by.id;
  if (!t || !(await adminNow(k.repo, k.cfg, t, by))) {
    console.error(JSON.stringify({ level: "warn", message: "payment method not kept: not saved by a current admin", tenant: m.tenantId }));
    if (t?.payMethod?.id !== m.id) await pay?.detach(m.id).catch((e) => console.error(JSON.stringify({ level: "error", message: "detach failed", error: String(e).slice(0, 200) })));
    return undefined;
  }
  return saveMethod(k, m, m.by);
}


// How often Stripe is asked, how old a payment page is before its notice counts as missing, and how far back pages are read
// (a bank transfer can wait days for its account to be verified, then days to clear). What can't be recorded for
// ALERT_MINUTES is neon1's to look at. An alert that didn't go out is tried again after LEASE_MINUTES, then after twice as long each time, up to
// a day
const EVERY_MINUTES = 5, LOOK_BACK_DAYS = 21, ALERT_MINUTES = 60, LEASE_MINUTES = 10, SEND_MS = 8_000;
// How long a finished payment, or one of another environment's, goes without being looked up again
const SURE_MS = 60 * 60_000;

/**
 * Record the payments whose notice from Stripe never came. Stripe is asked for every payment made lately, and each one
 * missing here, or still on its way here and settled there, goes through settle() as its notice would have
 */
export async function sweepMissedPayments(k: K, at = new Date()) {
  const { repo } = k, pay = k.d.payments;
  if (!pay) return { recorded: 0 };
  const slot = Math.floor(at.getTime() / (EVERY_MINUTES * 60_000));
  // Each minute's run asks; a write that's refused is charged like one that lands
  if (isSettled(repo, `payments#${slot}`)) return { recorded: 0, skipped: true };
  try {
    await repo.table.write([{ put: { PK: "CONFIG", SK: `REMIND#payments#${slot}`, ttl: Math.floor(at.getTime() / 1000) + 86_400 }, guard: { create: true } }]);
  } catch (e) {
    if (e instanceof ConflictError) settledUntil(repo, `payments#${slot}`, Date.now() + EVERY_MINUTES * 60_000);
    return { recorded: 0, skipped: true };
  }
  settledUntil(repo, `payments#${slot}`, Date.now() + EVERY_MINUTES * 60_000);
  let recorded = 0, waiting = 0, alerted = 0;
  let heard: HeardPayment[];
  try {
    heard = await pay.recent(new Date(at.getTime() - LOOK_BACK_DAYS * 86_400_000));
  } catch (x) {
    const error = String(x).slice(0, 200);
    console.error(JSON.stringify({ level: "error", message: "couldn't read Stripe's payments", error }));
    return { recorded, waiting, alerted: Number(await alertOnce(k, "list", at, () => unreadable(k)).catch((e) => { console.error(JSON.stringify({ level: "error", message: "payment alert failed", error: String(e).slice(0, 200) })); return false; })), error };
  }
  // Read again, so the next time it can't be is news
  if (await repo.table.get("CONFIG", UNREAD)) await repo.table.write([{ delete: { PK: "CONFIG", SK: UNREAD } }]);
  const refunded: HeardPayment[] = [];
  for (const e of heard) {
    const { tenantId, projectId, invoiceId } = (e.session ?? e.intent!).metadata;
    const id = e.session?.id ?? e.intent!.id, state = stateOf(e);
    // Its own notice can still be on the way
    if (!tenantId || !projectId || !invoiceId || at.getTime() - e.created * 1000 < EVERY_MINUTES * 60_000) continue;
    // Every payment of the last three weeks is heard of each time. One recorded and finished stays so, unless Stripe has
    // refunded it since: that is looked at each time, until the invoice shows it or neon1 is told
    if (!e.refunded && isSettled(repo, `payment#${id}#${state}`)) continue;
    const settled = async () => {
      const p = await repo.getItem(tenantId, projectId, stripePaymentId(tenantId, id));
      return p ? (p.status !== "pending" || state === "on its way" ? "yes" : "pending") : "no";
    };
    try {
      const before = await settled();
      const sure = () => settledUntil(repo, `payment#${id}#${state}`, Date.now() + SURE_MS);
      if (before === "yes" && state !== "on its way") sure();
      // A saved card or bank account's refused try, or a hold let go, took nothing (charges.ts tries again by itself)
      if (before === "yes" && e.refunded) refunded.push(e);
      if (before === "yes" || (e.intent && before === "no" && state === "refused")) continue;
      const [t, p, invoice] = await Promise.all([repo.getTenant(tenantId), repo.getProject(tenantId, projectId), repo.getItem(tenantId, projectId, invoiceId)]);
      // Another environment's payment on the same Stripe account, or records since deleted or reset
      if (!t || !p || !invoice) { sure(); continue; }
      // Nobody waits on a refused transfer once its invoice is paid or void
      if (before === "no" && state === "refused" && invoice.status !== "issued") continue;
      const hand = before === "no" && state !== "refused" ? await matchByHand(k, e, invoice) : undefined;
      if (hand === "same") continue;
      const later = state === "on its way" ? " once it clears" : "";
      let why = hand === "maybe" ? `Another payment was recorded by hand on this invoice after this one was made, so 1NEON hasn't added it. If they are two payments, ${invoice.status === "issued" ? `record this one by hand too${later}, with its Stripe number as the reference.` : `the client paid twice, so give this one back in Stripe${later}.`}`
        : undefined;
      if (!why) {
        await settle(k, e).catch((x) => { why = `The error: ${String(x).slice(0, 200)}`; });
        if ((await settled()) === "yes") {
          recorded++;
          if (e.refunded) refunded.push(e);
          console.log(JSON.stringify({ level: "info", message: "payment recorded from Stripe's list", tenant: tenantId, invoice: invoiceId, payment: id }));
          continue;
        }
      }
      waiting++;
      // Money for work that was put away since is still recorded when it can be, but isn't news, unless it may have been paid twice
      if (!hand && (p.deletedAt || t.status === "archived")) continue;
      if (await alertOnce(k, `${id}#${state === "on its way" ? "started" : "final"}`, at, () => notRecorded(k, { t, p, invoice, id, state, amountCents: e.session?.amountTotal ?? e.intent!.amount, why: why ?? "Stripe's answer couldn't be matched to the invoice." }))) alerted++;
    } catch (x) {
      console.error(JSON.stringify({ level: "error", message: "missed payment check failed", tenant: tenantId, invoice: invoiceId, payment: id, error: String(x).slice(0, 200) }));
    }
  }
  // A payment recorded just now can have a refund or a dispute waiting for it
  for (const look of [async () => { await sweepRefunds(k, at); for (const e of refunded) if (await tellRefunded(k, e, at)) alerted++; }, () => settleWaiting(k), () => findUnheardDisputes(k, at)]) {
    await look().catch((x) => console.error(JSON.stringify({ level: "error", message: "payment check failed: refunds or disputes", error: String(x).slice(0, 200) })));
  }
  return { recorded, waiting, alerted };
}

/**
 * A recorded payment that Stripe has since refunded, in part or in full, while the record shows no refund and no money
 * sent back (refunds.ts couldn't read them): the invoice would go on saying it is paid. So neon1 hears once, after the
 * usual hour to record it. A void invoice's money is meant to go back, and a credit marked as sent is the record
 */
async function tellRefunded(k: K, e: HeardPayment, at: Date) {
  const from = e.session ?? e.intent;
  const { tenantId, projectId, invoiceId } = from?.metadata ?? {};
  if (!from || !tenantId || !projectId) return false;
  const id = from.id;
  const [t, p, items] = await Promise.all([k.repo.getTenant(tenantId), k.repo.getProject(tenantId, projectId), k.repo.listItems(tenantId, projectId)]);
  const invoice = items.find((i) => i.id === invoiceId);
  if (!t || !p || !invoice || invoice.status === "void" || showsRefund(items, invoice.id, e.session?.paymentIntent ?? e.intent?.id)) return false;
  if (items.some((i) => i.kind === "invoice" && i.fields.type === "credit" && i.fields.appliesTo === invoice.id && i.fields.sent)) return false;
  return alertOnce(k, `${id}#refunded`, at, () => paymentAlert(k, { t, p, invoice, id, state: "refunded at Stripe", amountCents: e.session?.amountTotal ?? e.intent?.amount ?? 0, title: "Refund at Stripe isn't on the invoice",
    said: (amount, number) => `Stripe has refunded some or all of the ${amount} paid on ${number}, and the invoice shows no money sent back.`,
    why: "1NEON couldn't read the refund from Stripe. It tries again every few minutes. If it still isn't on the invoice tomorrow, issue a credit for what went back and record it as sent." }));
}

/** How a payment stands at Stripe */
function stateOf(e: PaymentEvent): "paid" | "refused" | "on its way" {
  if (/failed$/.test(e.type)) return "refused";
  return e.session?.paymentStatus === "unpaid" ? "on its way" : "paid";
}

// Stripe's page and payment numbers, however they were typed around
const STRIPE_IDS = /(?:cs|pi)_(?:(?:test|live)_)?[A-Za-z0-9]+/g;
// Ways of paying that never go through Stripe
const OFF_STRIPE = ["check", "zelle", "wire"];

/**
 * Whether neon1 recorded this payment by hand while its notice was missing. "same": its reference is Stripe's number, for
 * the same amount, or the record is tied to this payment, or has just been raised to it. "maybe": one that names it, or
 * was recorded after this one's page or charge was made, settled the invoice or is for the same amount. "beside": there
 * is such a payment, but the invoice is still open. Then this one is added all the same, since what is left could
 * otherwise be charged to the client again, and neon1 is told. A single record typed too low is raised here (correct)
 */
async function matchByHand(k: K, e: PaymentEvent, invoice: Item) {
  const names = [e.session?.id, e.session?.paymentIntent, e.intent?.id].filter((x): x is string => Boolean(x));
  const amount = e.session?.amountTotal ?? e.intent?.amount, since = e.created === undefined ? undefined : new Date(e.created * 1000).toISOString();
  const payments = (await k.repo.listItems(invoice.tenantId, invoice.projectId)).filter((i) => i.kind === "payment" && i.fields.invoiceId === invoice.id);
  if (payments.some((i) => Object.values((i.fields.stripe ?? {}) as Record<string, string>).some((x) => names.includes(x)))) return "same" as const;
  const named = (i: Item) => names.some((n) => String(i.fields.ref ?? "").includes(n));
  // One neon1 reversed since says that money never came, so what Stripe has is another payment
  const hand = payments.filter((i) => !i.fields.stripe && !handReversal(i) && (named(i) || (since !== undefined && i.createdAt >= since)));
  const [only] = hand;
  if (!only) return undefined;
  if (hand.filter(named).reduce((sum, i) => sum + Number(i.fields.amountCents), 0) === amount) return "same" as const;
  // Typed too low: raised only when there is nothing else it could be. A Checkout payment that has arrived, one record by
  // hand (not a check, Zelle, or wire) whose reference is only its Stripe number, and no more than the invoice is short by
  // in payments. Anything less certain is left as it is below
  const refs = String(only.fields.ref ?? "").match(STRIPE_IDS) ?? [];
  // A reference that says anything besides the number ("check 4411, rest after pi_…") can be other money
  const bare = !/[a-z0-9]/i.test(String(only.fields.ref ?? "").replace(STRIPE_IDS, "").replace(/stripe/gi, ""));
  const more = (amount ?? 0) - Number(only.fields.amountCents);
  if (e.session && stateOf(e) === "paid" && !refundedSince(e) && invoice.status === "issued" && hand.length === 1
    && bare && !OFF_STRIPE.includes(String(only.fields.method)) && refs.length > 0 && refs.every((x) => names.includes(x)) && more > 0 && more <= balanceOf(invoice, payments)) {
    await correct(k, e.session, invoice, only, more);
    return "same" as const;
  }
  if (invoice.status !== "issued") return "maybe" as const;
  // A card hold is taken by 1NEON itself, days after it was made, so on an open invoice only Stripe's number says something
  if (e.intent?.metadata.hold === "1") return hand.some(named) ? "beside" as const : undefined;
  return hand.some((i) => i.fields.amountCents === amount) ? "maybe" as const : "beside" as const;
}


/**
 * Raise a payment recorded by hand by `more` cents, to what Stripe says it took under the number the record names, tie it
 * to that payment, and mark the invoice paid when nothing is left, in one write. The activity line and neon1's alert keep
 * what was typed
 */
async function correct(k: K, session: NonNullable<PaymentEvent["session"]>, invoice: Item, was: Item, more: number) {
  const { repo } = k;
  const id = session.id, ts = now();
  const [t, p, items] = await Promise.all([repo.getTenant(invoice.tenantId), repo.getProject(invoice.tenantId, invoice.projectId), repo.listItems(invoice.tenantId, invoice.projectId)]);
  if (!t || !p) throw new Error("the payment's organization or project can't be read");
  const typed = Number(was.fields.amountCents), cents = typed + more;
  const stripe = { session: id, intent: session.paymentIntent };
  const changed: Item = { ...was, fields: { ...was.fields, amountCents: cents, stripe }, version: was.version + 1, updatedAt: ts, updatedBy: "stripe" };
  const number = String(invoice.fields.number);
  await savePayment(k, invoice, { payment: changed, was, items, by: "stripe", copy: `${was.id}-v${changed.version}`, line: (left) =>
    ({ action: "payment.received", summary: `${p.key}: ${money(cents)} received on ${number}, first recorded as ${money(typed)}${left === 0 ? ", paid in full" : `, ${money(left)} left`}` }) });
  try {
    await alertNeon1(k.d, await paymentAlert(k, { t, p, invoice, id, amountCents: cents, state: "paid", title: "Payment record corrected", said: (amount) => `A payment on ${number} was recorded by hand as ${money(typed)}. Stripe took ${amount}, so 1NEON raised the record to match.`, why: "Nothing else was changed." }), AbortSignal.timeout(SEND_MS));
  } catch (x) {
    console.error(JSON.stringify({ level: "error", message: "payment alert failed", tenant: invoice.tenantId, invoice: invoice.id, payment: id, error: String(x).slice(0, 200) }));
  }
}


/** Whether settle() leaves this one out, which is logged. The list check tells neon1 about a "maybe" */
function leftOut(e: PaymentEvent, invoice: Item, hand: Awaited<ReturnType<typeof matchByHand>>) {
  if (hand !== "same" && hand !== "maybe") return false;
  console.log(JSON.stringify({ level: "warn", message: "payment not added: recorded by hand", sure: hand === "same", tenant: invoice.tenantId, invoice: invoice.id, payment: e.session?.id ?? e.intent?.id }));
  return true;
}

/** Tell neon1 that a payment was added beside one recorded by hand that may be the same. The money is recorded either way, so a failed alert is only logged */
async function tellBeside(k: K, e: PaymentEvent) {
  const { tenantId, projectId, invoiceId } = (e.session ?? e.intent!).metadata, id = e.session?.id ?? e.intent!.id;
  try {
    const [t, p, invoice] = await Promise.all([k.repo.getTenant(tenantId!), k.repo.getProject(tenantId!, projectId!), k.repo.getItem(tenantId!, projectId!, invoiceId!)]);
    if (t && p && invoice) await alertNeon1(k.d, await paymentAlert(k, { t, p, invoice, id, amountCents: e.session?.amountTotal ?? e.intent!.amount, state: stateOf(e), title: "Payment may be recorded twice", said: (amount, number) => `${amount} from Stripe was added to ${number}, which also has a payment recorded by hand after this one was made.`, why: "If they are the same payment, the invoice shows too much received." }), AbortSignal.timeout(SEND_MS));
  } catch (x) {
    console.error(JSON.stringify({ level: "error", message: "payment alert failed", tenant: tenantId, invoice: invoiceId, payment: id, error: String(x).slice(0, 200) }));
  }
}


const missKey = (what: string) => `PAYMISS#${what}`;

/**
 * Send neon1 one alert about something that has been wrong for an hour. It counts as sent only once it was: a pass cut
 * off while sending, or a send that fails, leaves it to a later one
 */
async function alertOnce(k: K, what: string, at: Date, build: () => Promise<Alert>) {
  const { table } = k.repo;
  const key = { PK: "CONFIG", SK: missKey(what) };
  const row = await table.get(key.PK, key.SK);
  let version = Number(row?.version ?? 0);
  const tries = Number(row?.tries ?? 0) + 1;
  const save = (x: { alerted?: boolean; sendingUntil?: string; tries?: number }) => {
    version++;
    return table.write([{ put: { ...key, since: row?.since ?? at.toISOString(), ...x, version, ttl: Math.floor(at.getTime() / 1000) + 40 * 86_400 }, guard: version === 1 ? { create: true } : { version: version - 1 } }]);
  };
  if (!row) { await save({}); return false; }
  if (row.alerted || at.getTime() - Date.parse(String(row.since)) < ALERT_MINUTES * 60_000) return false;
  if (typeof row.sendingUntil === "string" && row.sendingUntil > at.toISOString()) return false;
  const alert = await build();
  await save({ sendingUntil: new Date(at.getTime() + Math.min(LEASE_MINUTES * 2 ** (tries - 1), 1440) * 60_000).toISOString(), tries });
  await alertNeon1(k.d, alert, AbortSignal.timeout(SEND_MS));
  await save({ alerted: true });
  return true;
}

/** The alert about one payment that isn't recorded: how it stands at Stripe, and why */
const notRecorded = (k: K, x: Omit<About, "title" | "said">) =>
  paymentAlert(k, { ...x, title: "Payment not recorded", said: (amount, number) => `${amount} on ${number} is ${x.state} at Stripe, and 1NEON hasn't recorded it for over an hour.` });


/** The alert that Stripe's list of payments can't be read, so a missed notice would go unseen */
async function unreadable(k: K): Promise<Alert> {
  const { cfg } = k;
  const said = "1NEON hasn't been able to read its payments from Stripe for over an hour. Payments still arrive through Stripe's notices, but one that was missed, or left out because it may be recorded by hand already, wouldn't be found. Automatic charges are paused until the payments can be read again.";
  const url = "https://status.stripe.com";
  const mail = factMail({
    kicker: "payment", title: "Stripe's payments can't be read", preheader: said, intro: [said, "Check Stripe's status, then that 1NEON's key may read Checkout Sessions, PaymentIntents, and Charges."],
    facts: [], action: { label: "See Stripe's status", url }, why: "You run 1NEON.",
  });
  return { testRun: false, severity: "important", title: "Stripe's payments can't be read", text: said, source: "payment-missed", url, to: cfg.operatorEmails, mail: { subject: "Stripe's payments can't be read", text: mail.text, html: mail.html, as: "alerts" } };
}
