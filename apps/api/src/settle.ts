// apps/api/src/settle.ts - What Stripe says about a payment, recorded once: from its notices (routes/billing.ts), and for
// notices that never came, from Stripe's own list, read every few minutes. Both go through settle(), and a payment's ID
// comes from Stripe's, so the same payment heard of twice is recorded once.


import { InvoiceFields, money, type PaymentFields, type Tenant } from "@1neon/domain";
import { recordCharge, saveMethod, settling, stripePaymentId, writePayment } from "./charges.ts";
import { testRun } from "./dev-guard.ts";
import { alertNeon1 } from "./lib/alert.ts";
import { bookSession } from "./lib/credits.ts";
import { factMail, subjectOf } from "./lib/factmail.ts";
import { now } from "./lib/http.ts";
import type { Kit } from "./lib/kit.ts";
import type { PaymentEvent } from "./payments.ts";


type K = Pick<Kit, "repo" | "d" | "cfg">;

// Stripe's payment method types, in the words 1NEON stores
const METHOD: Record<string, PaymentFields["method"]> = { us_bank_account: "ach", card: "card" };


/**
 * Record what Stripe says about a Checkout session, once, however many times it sends the event.
 * A card is paid at once. A bank (ACH) transfer is recorded as started when the client finishes
 * Stripe's page, then marked received when the bank clears it days later, or failed if it refuses
 */
export async function settle(k: K, e: PaymentEvent) {
  const { repo } = k;
  // A charge to a saved method: only 1NEON's own (marked autopay), never Checkout's intents
  const pi = e.intent;
  if (pi && pi.metadata.autopay === "1" && pi.metadata.tenantId && pi.metadata.projectId && pi.metadata.invoiceId) {
    const status = e.type === "payment_intent.succeeded" ? "succeeded" : e.type === "payment_intent.processing" ? "processing" : e.type === "payment_intent.payment_failed" ? "failed" : undefined;
    if (status) await recordCharge(k, pi.metadata.tenantId, pi.metadata.projectId, pi.metadata.invoiceId, { intent: pi.id, status, amountCents: pi.amount, kind: pi.kind, code: pi.code, hold: pi.metadata.hold === "1" }, now().slice(0, 10));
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
    const today = now().slice(0, 10);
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


// How often Stripe is asked, how old a payment page is before its notice counts as missing, and how far back pages are
// read (a bank transfer takes days to clear). A payment that can't be recorded for ALERT_MINUTES is neon1's to look at
const EVERY_MINUTES = 5, LOOK_BACK_DAYS = 14, ALERT_MINUTES = 60;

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
  const heard = await pay.recent(new Date(at.getTime() - LOOK_BACK_DAYS * 86_400_000));
  for (const e of heard) {
    const id = e.session?.id ?? e.intent!.id;
    const { tenantId, projectId, invoiceId } = (e.session ?? e.intent!).metadata;
    // Its own notice is still on the way
    if (!tenantId || !projectId || !invoiceId || at.getTime() - e.created * 1000 < EVERY_MINUTES * 60_000) continue;
    const final = !(e.type === "checkout.session.completed" && e.session!.paymentStatus === "unpaid");
    const had = () => repo.getItem(tenantId, projectId, stripePaymentId(tenantId, id));
    const settled = (p: Awaited<ReturnType<typeof had>>) => Boolean(p && (p.status !== "pending" || !final));
    try {
      const before = await had();
      // A charge to a saved method is found by its own lookup when its answer is lost (charges.ts): only one on its way is moved on here
      if (settled(before) || (e.intent && !before)) continue;
      // Another environment's payment on the same Stripe account, or an organization since deleted
      if (!(await repo.getTenant(tenantId))) continue;
      let why: unknown;
      await settle(k, e).catch((x) => { why = x; });
      if (settled(await had())) {
        recorded++;
        console.log(JSON.stringify({ level: "warn", message: "payment recorded without Stripe's notice", tenant: tenantId, invoice: invoiceId, payment: id }));
        continue;
      }
      waiting++;
      console.error(JSON.stringify({ level: "error", message: "payment at Stripe can't be recorded", tenant: tenantId, invoice: invoiceId, payment: id, error: String(why ?? "not saved").slice(0, 200) }));
      if (await alertOnce(k, e, id, at)) alerted++;
    } catch (x) {
      console.error(JSON.stringify({ level: "error", message: "missed payment check failed", tenant: tenantId, invoice: invoiceId, payment: id, error: String(x).slice(0, 200) }));
    }
  }
  return { recorded, waiting, alerted };
}

/** Tell neon1, once, about a payment at Stripe that couldn't be recorded for an hour */
async function alertOnce(k: K, e: PaymentEvent, id: string, at: Date) {
  const { repo, d, cfg } = k;
  const { tenantId, projectId, invoiceId } = (e.session ?? e.intent!).metadata as Record<string, string>;
  const key = { PK: "CONFIG", SK: `PAYMISS#${id}` };
  const row = await repo.table.get(key.PK, key.SK);
  const save = (alerted: boolean, version: number) => repo.table.write([{ put: { ...key, since: row?.since ?? at.toISOString(), alerted, version, ttl: Math.floor(at.getTime() / 1000) + 30 * 86_400 }, guard: version === 1 ? { create: true } : { version: version - 1 } }]);
  if (!row) { await save(false, 1); return false; }
  if (row.alerted || at.getTime() - Date.parse(String(row.since)) < ALERT_MINUTES * 60_000) return false;
  const [t, p, invoice] = await Promise.all([repo.getTenant(tenantId!) as Promise<Tenant | undefined>, repo.getProject(tenantId!, projectId!), repo.getItem(tenantId!, projectId!, invoiceId!)]);
  if (!t) return false;
  const version = Number(row.version);
  await save(true, version + 1);
  const number = invoice ? String(InvoiceFields.parse(invoice.fields).number) : "an invoice that isn't there";
  const amount = money(e.session?.amountTotal ?? e.intent!.amount);
  const url = `${cfg.publicUrl}/1NEON/o/${t.slug}${p ? `/projects/${p.key}/execute${invoice ? `?invoice=${invoice.id}` : ""}` : "/workspace"}`;
  const mail = factMail({
    kicker: "payment", title: "A payment isn't recorded", sub: [p?.key, t.name].filter(Boolean).join(" · "),
    preheader: `${amount} on ${number}, ${t.name}.`,
    figure: { kind: "amount", value: amount, note: `For ${number}`, tone: "warn" },
    intro: ["Stripe has this payment, and 1NEON has tried to record it for an hour. Until it's recorded, the invoice can't be paid, voided, credited, or disputed."],
    facts: [{ k: "Stripe", v: id }],
    action: { label: "Open the invoice", url },
    why: "You run 1NEON.",
  });
  try {
    await alertNeon1(d, {
      testRun: testRun(cfg, t), severity: "important", title: `Payment not recorded: ${t.name}`, text: `${amount} on ${number} is paid at Stripe, and 1NEON couldn't record it for an hour.`, source: "payment-missed",
      url, to: cfg.operatorEmails, mail: { subject: subjectOf("Payment not recorded", `${number} ${t.name}`), text: mail.text, html: mail.html, as: "alerts" },
    });
    return true;
  } catch (x) {
    // Nobody heard, so the next pass tries again
    await save(false, version + 2);
    throw x;
  }
}
