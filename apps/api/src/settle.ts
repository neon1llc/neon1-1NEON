// apps/api/src/settle.ts - What Stripe says about a payment, recorded once: from its notices (routes/billing.ts), and for
// notices that never came, from Stripe's own list, read every few minutes. Both go through settle(), and a payment's ID
// comes from Stripe's, so the same payment heard of twice is recorded once.


import { money, type Item, type PaymentFields, type Project, type Tenant } from "@1neon/domain";
import { recordCharge, saveMethod, settling, stripePaymentId, writePayment } from "./charges.ts";
import { isDev, testActor, testRun } from "./dev-guard.ts";
import { alertNeon1, type Alert } from "./lib/alert.ts";
import { bookSession } from "./lib/credits.ts";
import { factMail, subjectOf } from "./lib/factmail.ts";
import { now } from "./lib/http.ts";
import type { Kit } from "./lib/kit.ts";
import type { HeardPayment, PaymentEvent } from "./payments.ts";


type K = Pick<Kit, "repo" | "d" | "cfg">;

// Stripe's payment method types, in the words 1NEON stores
const METHOD: Record<string, PaymentFields["method"]> = { us_bank_account: "ach", card: "card" };


/**
 * Record what Stripe says about a Checkout session, once, however many times it sends the event.
 * A card is paid at once. A bank (ACH) transfer is recorded as started when the client finishes
 * Stripe's page, then marked received when the bank clears it days later, or failed if it refuses.
 * One that neon1 recorded by hand, or may have, isn't added: the list check below tells neon1 when it's in doubt
 */
export async function settle(k: K, e: PaymentEvent) {
  const { repo } = k;
  // A charge to a saved method: only 1NEON's own (marked autopay), never Checkout's intents
  const pi = e.intent;
  if (pi && pi.metadata.autopay === "1" && pi.metadata.tenantId && pi.metadata.projectId && pi.metadata.invoiceId) {
    const status = e.type === "payment_intent.succeeded" ? "succeeded" : e.type === "payment_intent.processing" ? "processing" : e.type === "payment_intent.payment_failed" ? "failed" : undefined;
    if (status) await recordCharge(k, pi.metadata.tenantId, pi.metadata.projectId, pi.metadata.invoiceId, { intent: pi.id, status, amountCents: pi.amount, kind: pi.kind, code: pi.code, hold: pi.metadata.hold === "1" }, e.on ?? now().slice(0, 10), (invoice) => leftToHand(k, e, invoice));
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
  // Added AI credit (routes/credits.ts): booked on the shared ledger, once per session, whoever sees the event first
  if (s.metadata.kind === "ai_credits") {
    const credits = k.d.credits;
    if (credits?.checkout && /^checkout\.session\.(completed|async_payment_succeeded)$/.test(e.type)) {
      const paid = await credits.checkout.read(s.id);
      if (paid?.status === "paid") {
        await bookSession(credits.ledger, paid.accountId, paid);
        await repo.table.write([{ delete: { PK: `CREDITPEND#${paid.accountId}`, SK: paid.id } }]);
      }
    }
    return;
  }
  const { tenantId, projectId, invoiceId } = s.metadata;
  if (!tenantId || !projectId || !invoiceId) return;
  await settling(async () => {
    const invoice = await repo.getItem(tenantId, projectId, invoiceId);
    if (!invoice || invoice.kind !== "invoice") return;
    const p = await repo.getProject(tenantId, projectId);
    if (!p || s.amountTotal <= 0) return;
    // The payment's ID comes from the session, so each event finds what the earlier ones recorded
    const pid = stripePaymentId(tenantId, s.id);
    const had = await repo.getItem(tenantId, projectId, pid);
    const done = e.type === "checkout.session.async_payment_succeeded" || (e.type === "checkout.session.completed" && s.paymentStatus === "paid");
    const status = done ? "done" : e.type === "checkout.session.async_payment_failed" ? "failed" : e.type === "checkout.session.completed" && s.paymentStatus === "unpaid" ? "pending" : undefined;
    // Only a transfer still on its way moves on; a received or failed payment is a record and stays
    if (!status || (had && (had.status !== "pending" || status === "pending"))) return;
    if (!had && status !== "failed" && (await leftToHand(k, e, invoice))) return;
    const today = e.on ?? now().slice(0, 10);
    // Checkout offers bank and card together, so the session doesn't say which was used. A bank
    // transfer never completes at once, so one paid on the spot was a card; one that waits is the bank
    const startedAt = had ? String(had.fields.startedAt ?? had.fields.receivedAt) : status === "done" ? undefined : today;
    await writePayment(k, p, invoice, { id: pid, status, was: had, amountCents: s.amountTotal, method: METHOD[s.method ?? ""] ?? (status !== "done" || had ? "ach" : s.methods?.includes("card") ? "card" : "other"), ref: s.paymentIntent ?? s.id, receivedAt: status === "failed" && had ? String(had.fields.receivedAt) : today, startedAt, by: "stripe", stripe: { session: s.id, intent: s.paymentIntent } });
  });
}

/**
 * Keep what a finished save page saved. Who saved it and under which authorization travel in the
 * setup's metadata, set when the page was opened; a save without them isn't kept
 */
async function keepSaved(k: K, setupId: string) {
  const pay = k.d.payments;
  const m = await pay?.saved(setupId);
  if (!m?.by) return undefined;
  return saveMethod(k, m, m.by);
}


// How often Stripe is asked, how old a payment page is before its notice counts as missing, and how far back pages are read
// (a bank transfer can wait days for its account to be verified, then days to clear). What can't be recorded for
// ALERT_MINUTES is neon1's to look at. An alert that didn't go out is tried again after LEASE_MINUTES, then after twice as long each time, up to
// a day
const EVERY_MINUTES = 5, LOOK_BACK_DAYS = 21, ALERT_MINUTES = 60, LEASE_MINUTES = 10, SEND_MS = 8_000;

/**
 * Record the payments whose notice from Stripe never came. Stripe is asked for every payment made lately, and each one
 * missing here, or still on its way here and settled there, goes through settle() as its notice would have
 */
export async function sweepMissedPayments(k: K, at = new Date()) {
  const { repo } = k, pay = k.d.payments;
  if (!pay) return { recorded: 0 };
  const slot = Math.floor(at.getTime() / (EVERY_MINUTES * 60_000));
  try {
    await repo.table.write([{ put: { PK: "CONFIG", SK: `REMIND#payments#${slot}`, ttl: Math.floor(at.getTime() / 1000) + 86_400 }, guard: { create: true } }]);
  } catch {
    return { recorded: 0, skipped: true };
  }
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
  if (await repo.table.get("CONFIG", missKey("list"))) await repo.table.write([{ delete: { PK: "CONFIG", SK: missKey("list") } }]);
  for (const e of heard) {
    const { tenantId, projectId, invoiceId } = (e.session ?? e.intent!).metadata;
    const id = e.session?.id ?? e.intent!.id, state = stateOf(e);
    // Its own notice can still be on the way
    if (!tenantId || !projectId || !invoiceId || at.getTime() - e.created * 1000 < EVERY_MINUTES * 60_000) continue;
    const settled = async () => {
      const p = await repo.getItem(tenantId, projectId, stripePaymentId(tenantId, id));
      return p ? (p.status !== "pending" || state === "on its way" ? "yes" : "pending") : "no";
    };
    try {
      const before = await settled();
      // A saved card or bank account's refused try, or a hold let go, took nothing (charges.ts tries again by itself)
      if (before === "yes" || (e.intent && before === "no" && state === "refused")) continue;
      const [t, p, invoice] = await Promise.all([repo.getTenant(tenantId), repo.getProject(tenantId, projectId), repo.getItem(tenantId, projectId, invoiceId)]);
      // Another environment's payment on the same Stripe account, or records since deleted or reset
      if (!t || !p || !invoice) continue;
      // Nobody waits on a refused transfer once its invoice is paid or void
      if (before === "no" && state === "refused" && invoice.status !== "issued") continue;
      const hand = before === "no" && state !== "refused" ? await byHand(k, e, invoice) : undefined;
      if (hand === "same") continue;
      const later = state === "on its way" ? " once it clears" : "";
      let why = hand === "differs" ? "It was recorded by hand for another amount, so 1NEON hasn't added it, and what is left on the invoice may be wrong."
        : hand ? `Another payment was recorded by hand on this invoice after this one was made, so 1NEON hasn't added it. If they are two payments, ${invoice.status === "issued" ? `record this one by hand too${later}, with its Stripe number as the reference.` : `the client paid twice, so give this one back in Stripe${later}.`}`
        : e.refunded ? "Stripe has since refunded some or all of it, so 1NEON hasn't recorded it." : undefined;
      if (!why) {
        await settle(k, e).catch((x) => { why = `The error: ${String(x).slice(0, 200)}`; });
        if ((await settled()) === "yes") {
          recorded++;
          console.log(JSON.stringify({ level: "info", message: "payment recorded from Stripe's list", tenant: tenantId, invoice: invoiceId, payment: id }));
          continue;
        }
      }
      waiting++;
      // Money for work that was put away since is still recorded when it can be, but isn't news
      if (p.deletedAt || t.status === "archived") continue;
      if (await alertOnce(k, `${id}#${state === "on its way" ? "started" : "final"}`, at, () => notRecorded(k, { t, p, invoice, id, state, amountCents: e.session?.amountTotal ?? e.intent!.amount, why: why ?? "Stripe's answer couldn't be matched to the invoice." }))) alerted++;
    } catch (x) {
      console.error(JSON.stringify({ level: "error", message: "missed payment check failed", tenant: tenantId, invoice: invoiceId, payment: id, error: String(x).slice(0, 200) }));
    }
  }
  return { recorded, waiting, alerted };
}

/** How a payment stands at Stripe */
function stateOf(e: PaymentEvent): "paid" | "refused" | "on its way" {
  if (/failed$/.test(e.type)) return "refused";
  return e.session?.paymentStatus === "unpaid" ? "on its way" : "paid";
}

/**
 * Whether neon1 recorded this payment by hand while its notice was missing: surely ("same"), when the reference is
 * Stripe's number, though perhaps for another amount ("differs"). Without the number, "maybe", when one was recorded after
 * this one's page or charge was made, and it settled the invoice or is for the same amount. Otherwise this is another
 * payment: left out of an open invoice, it could be charged again
 */
async function byHand(k: K, e: PaymentEvent, invoice: Item) {
  const hand = (await k.repo.listItems(invoice.tenantId, invoice.projectId)).filter((i) => i.kind === "payment" && i.fields.invoiceId === invoice.id && !i.fields.stripe);
  const names = [e.session?.id, e.session?.paymentIntent, e.intent?.id].filter((x): x is string => Boolean(x));
  const amount = e.session?.amountTotal ?? e.intent?.amount;
  const named = hand.filter((i) => names.some((n) => String(i.fields.ref ?? "").includes(n)));
  if (named.length) return named.reduce((sum, i) => sum + Number(i.fields.amountCents), 0) === amount ? "same" as const : "differs" as const;
  if (e.created === undefined) return undefined;
  const since = new Date(e.created * 1000).toISOString();
  const after = hand.filter((i) => i.createdAt >= since);
  // A card hold is taken by 1NEON itself, days after it was made, so an equal amount since says nothing
  return after.length && (invoice.status !== "issued" || (e.intent?.metadata.hold !== "1" && after.some((i) => i.fields.amountCents === amount))) ? "maybe" as const : undefined;
}

/** byHand, for settle(): what it leaves out is logged */
async function leftToHand(k: K, e: PaymentEvent, invoice: Item) {
  const hand = await byHand(k, e, invoice);
  if (hand) console.log(JSON.stringify({ level: "warn", message: "payment not added: recorded by hand", sure: hand === "same", tenant: invoice.tenantId, invoice: invoice.id, payment: e.session?.id ?? e.intent?.id }));
  return Boolean(hand);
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

/** The alert about one payment: how it stands at Stripe, and why it isn't recorded */
async function notRecorded(k: K, x: { t: Tenant; p: Project; invoice: Item; id: string; state: ReturnType<typeof stateOf>; amountCents: number; why: string }): Promise<Alert> {
  const { cfg, repo } = k, { t, p, invoice } = x;
  const number = String(invoice.fields.number), amount = money(x.amountCents);
  const url = `${cfg.publicUrl}/1NEON/o/${t.slug}/projects/${p.key}/execute?invoice=${invoice.id}`;
  const said = `${amount} on ${number} is ${x.state} at Stripe, and 1NEON hasn't recorded it for over an hour.`;
  const mail = factMail({
    kicker: "payment", title: "A payment isn't recorded", sub: `${p.key} · ${t.name}`,
    preheader: said,
    figure: { kind: "amount", value: amount, note: `For ${number}, ${x.state}`, tone: "warn" },
    intro: [said, x.why],
    facts: [{ k: "Stripe", v: x.id }],
    action: { label: "Open the invoice", url },
    why: "You run 1NEON.",
  });
  // A test organization's alert is logged marked test and sent to nobody, as the reminders do (routes/reminders.ts)
  const test = testRun(cfg, t) || (isDev(cfg) && (await repo.listMembers(t.id)).every((m) => cfg.operatorEmails.includes(m.email.toLowerCase()) || testActor(m.email)));
  return {
    testRun: test, severity: "important", title: `Payment not recorded: ${t.name}`, text: said, source: "payment-missed",
    url, to: cfg.operatorEmails, mail: { subject: subjectOf("Payment not recorded", `${number} ${t.name}`), text: mail.text, html: mail.html, as: "alerts" },
  };
}

/** The alert that Stripe's list of payments can't be read, so a missed notice would go unseen */
async function unreadable(k: K): Promise<Alert> {
  const { cfg } = k;
  const said = "1NEON hasn't been able to read its payments from Stripe for over an hour. Payments still arrive through Stripe's notices, but one that was missed, or left out because it may be recorded by hand already, wouldn't be found.";
  const url = "https://status.stripe.com";
  const mail = factMail({
    kicker: "payment", title: "Stripe's payments can't be read", preheader: said, intro: [said, "Check Stripe's status, then that 1NEON's key may read Checkout Sessions, PaymentIntents, and Charges."],
    facts: [], action: { label: "See Stripe's status", url }, why: "You run 1NEON.",
  });
  return { testRun: false, severity: "important", title: "Stripe's payments can't be read", text: said, source: "payment-missed", url, to: cfg.operatorEmails, mail: { subject: "Stripe's payments can't be read", text: mail.text, html: mail.html, as: "alerts" } };
}
