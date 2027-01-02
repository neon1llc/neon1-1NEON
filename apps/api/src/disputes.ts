// apps/api/src/disputes.ts - Chargebacks and bank returns (Stripe's charge.dispute.* notices). The payment keeps a record
// of what its bank took back, so the invoice shows what is really paid, the client's history says so, and neon1 is told
// at each turn. A card issuer's inquiry moves no money, so only neon1 hears of it.


import { PaymentFields, balanceOf, money, plusDays, todayIn, zoned, type Item, type PaymentReversal, type Project, type Tenant } from "@1neon/domain";
import { settling } from "./charges.ts";
import { alertNeon1, type Alert } from "./lib/alert.ts";
import { factMail } from "@neon1llc/tokens/email/fact-mail";
import { now } from "./lib/http.ts";
import type { Kit } from "./lib/kit.ts";
import type { PaymentEvent } from "./payments.ts";
import { remindAgain } from "./lib/remind-key.ts";
import { paymentAlert } from "./lib/paymentalert.ts";
import { owedAgain } from "./reversals.ts";


type K = Pick<Kit, "repo" | "d" | "cfg">;
type Dispute = NonNullable<PaymentEvent["dispute"]>;

// How long sending one alert may take
const SEND_MS = 8_000;

// How long a dispute waits for the payment it is about to be recorded, and how far back a dispute nobody announced is
// looked for: a cardholder and a bank both have about four months
const WAIT_DAYS = 60, LOOK_BACK_DAYS = 125;

const daysOn = (days: number, from = now()) => Math.floor(Date.parse(from) / 1000) + days * 86_400;
const waitKey = (id: string) => ({ PK: "CONFIG", SK: `DISPUTEWAIT#${id}` });
const toldKey = (id: string, state: string) => ({ PK: "CONFIG", SK: `DISPUTE#${id}#${state}` });
const heardKey = (intent: string) => ({ PK: "CONFIG", SK: `DISPUTED#${intent}` });

// Stripe's statuses: an inquiry's begin with "warning_"; a bank's return of a debit arrives already lost
const stateOf = (status: string): PaymentReversal["state"] | "inquiry" | "closed" =>
  status === "warning_closed" ? "closed" : status.startsWith("warning_") ? "inquiry" : status === "lost" ? "lost" : status === "won" || status === "prevented" ? "won" : "held";


/** The payment on an invoice that Stripe made under this number */
export const paymentOf = (items: Item[], invoiceId: string, intent: string | undefined) =>
  intent === undefined ? undefined : items.find((i) => i.kind === "payment" && i.fields.invoiceId === invoiceId && ((i.fields.stripe as { intent?: string } | undefined)?.intent === intent || String(i.fields.ref ?? "").includes(intent)));

/** Record one notice about a disputed payment. Told twice, or out of order, it changes nothing more */
export async function settleDispute(k: K, e: PaymentEvent) {
  const d = e.dispute!, state = stateOf(d.status);
  if (state === "closed" || d.amount <= 0) return;
  const meta = d.intent ? await k.d.payments!.metadataOf(d.intent) : {};
  const { tenantId, projectId, invoiceId } = meta;
  if (!tenantId || !projectId || !invoiceId) return tell(k, d, state, () => loose(k, d, "A disputed payment isn't matched to an invoice", "Stripe's record of the payment names no invoice. Find it in Stripe and check the books."));

  const found = await settling(async () => {
    const [t, p, invoice] = await Promise.all([k.repo.getTenant(tenantId), k.repo.getProject(tenantId, projectId), k.repo.getItem(tenantId, projectId, invoiceId)]);
    // Another environment's payment on the same Stripe account, or records since deleted or reset
    if (!t || !p || !invoice) return undefined;
    const items = await k.repo.listItems(tenantId, projectId);
    const payment = paymentOf(items, invoiceId, d.intent);
    if (!payment) {
      if (state !== "inquiry") await wait(k, d, state);
      return { t, p, invoice, matched: false };
    }
    if (state !== "inquiry") {
      await record(k, d, state, t, p, invoice, payment, items);
      if (await k.repo.table.get(waitKey(d.id).PK, waitKey(d.id).SK)) await k.repo.table.write([{ delete: waitKey(d.id) }]);
    }
    return { t, p, invoice, matched: true };
  });
  if (!found) return;
  const { t, p, invoice, matched } = found;
  const number = String(invoice.fields.number);
  const words = state === "held" ? "disputed, and the bank is holding it" : state === "lost" ? "taken back by the bank" : state === "won" ? "returned to you" : "questioned by the card issuer";
  const next = state === "held" || state === "inquiry" ? "Answer it in Stripe before its deadline." : state === "lost" ? "The invoice is open for that amount again." : "The invoice counts the payment again.";
  await tell(k, d, state, async () => ({ ...await paymentAlert(k, {
    t, p, invoice, id: d.id, amountCents: d.amount, state: words,
    title: state === "won" ? "Disputed payment returned" : state === "inquiry" ? "Question about a payment" : "Payment disputed",
    said: (amount) => `${amount} on ${number} is ${words} (${d.reason.replace(/_/g, " ")}).`,
    why: matched ? next : `1NEON has no record of that payment on the invoice yet, so the invoice is unchanged. ${state === "won" ? "Check the books." : `It changes once the payment is recorded${next.startsWith("Answer") ? `. ${next}` : "."}`}`,
  }), source: "payment-disputed" }));
}


/**
 * A dispute can be heard of before its payment is recorded (the payment's own notice was lost). It is kept until the
 * payment is there, and `settleWaiting` applies it then. One decided stays decided, and one that was won took nothing
 */
async function wait(k: K, d: Dispute, state: PaymentReversal["state"]) {
  const { table } = k.repo, key = waitKey(d.id);
  if (state === "won") return table.write([{ delete: key }]);
  const had = await table.get(key.PK, key.SK), was = had?.dispute as Dispute | undefined;
  if (state === "held" && (had || (await decided(k, d.id)))) return;
  // Looked at again every few minutes, and that doesn't make it wait longer
  if (was && was.status === d.status && was.amount === d.amount) return;
  await table.write([{ put: { ...key, dispute: d, ttl: had?.ttl ?? daysOn(WAIT_DAYS) }, guard: { always: true } }]);
}

/** Whether neon1 has already heard how this dispute ended */
const decided = async (k: K, id: string) => (await Promise.all(["won", "lost"].map((s) => k.repo.table.get("CONFIG", toldKey(id, s).SK)))).some(Boolean);

/** Apply the disputes that came before their payment was recorded, where it is by now */
export async function settleWaiting(k: K) {
  for (const row of await k.repo.table.query("CONFIG", "DISPUTEWAIT#")) {
    const d = row.dispute as Dispute;
    try {
      await settleDispute(k, { id: `wait_${d.id}`, type: "charge.dispute.updated", dispute: d });
    } catch (e) {
      console.error(JSON.stringify({ level: "error", message: "payment check failed: waiting dispute", dispute: d.id, error: String(e).slice(0, 200) }));
    }
  }
}

/**
 * Once a day, look for a disputed payment no notice ever named. Stripe's charges say that they are disputed but not how
 * it stands, which only a key that may read disputes can see. So neon1 is told once and nothing on the invoice changes
 */
export async function findUnheardDisputes(k: K, at = new Date()) {
  const { table } = k.repo, pay = k.d.payments;
  if (!pay) return 0;
  const mark = { PK: "CONFIG", SK: `REMIND#disputes#${at.toISOString().slice(0, 10)}` };
  const last = await table.get(mark.PK, mark.SK);
  if (last?.done || (last && at.getTime() - Date.parse(String(last.at)) < 3_600_000)) return 0;
  // Marked first, so a look that fails or is cut off is tried again in an hour, not at every pass
  const marked = (done: boolean) => table.write([{ put: { ...mark, at: at.toISOString(), done, ttl: daysOn(2, at.toISOString()) }, guard: { always: true } }]);
  await marked(false);
  let told = 0, failed = false;
  for (const e of await pay.recent(new Date(at.getTime() - LOOK_BACK_DAYS * 86_400_000))) {
    const { tenantId, projectId, invoiceId } = (e.session ?? e.intent)?.metadata ?? {}, intent = e.session?.paymentIntent ?? e.intent?.id;
    if (!e.disputed || !intent || !tenantId || !projectId || !invoiceId) continue;
    try {
      if (await table.get("CONFIG", heardKey(intent).SK)) continue;
      const [t, p, items] = await Promise.all([k.repo.getTenant(tenantId), k.repo.getProject(tenantId, projectId), k.repo.listItems(tenantId, projectId)]);
      const invoice = items.find((i) => i.id === invoiceId), payment = paymentOf(items, invoiceId, intent);
      if (!t || !p || !invoice) continue;
      // Its notice came before 1NEON kept a mark for each payment
      const known = payment && PaymentFields.parse(payment.fields).reversals?.length;
      if (!known) {
        await alertNeon1(k.d, { ...await paymentAlert(k, {
          t, p, invoice, id: intent, amountCents: e.session?.amountTotal ?? e.intent?.amount ?? 0, state: "disputed",
          title: "Payment disputed", said: (amount, number) => `The payment of ${amount} on ${number} is disputed at Stripe, and 1NEON has nothing on it.`,
          why: "The invoice is unchanged. Open the payment in Stripe. If the dispute is still open, answer it before its deadline, then send its notice again from Stripe's webhook page.",
        }), source: "payment-disputed" }, AbortSignal.timeout(SEND_MS));
        told++;
      }
      await table.write([{ put: { ...heardKey(intent), at: now(), ttl: daysOn(400) }, guard: { always: true } }]);
    } catch (x) {
      failed = true;
      console.error(JSON.stringify({ level: "error", message: "payment check failed: unheard dispute", payment: intent, error: String(x).slice(0, 200) }));
    }
  }
  if (!failed) await marked(true);
  return told;
}


/** Write what the bank took or gave back on the payment, and move the invoice between paid and open */
async function record(k: K, d: Dispute, state: PaymentReversal["state"], t: Tenant, p: Project, invoice: Item, payment: Item, items: Item[]) {
  const { repo } = k;
  const f = PaymentFields.parse(payment.fields);
  const had = f.reversals?.find((r) => r.id === d.id);
  // A decided dispute isn't reopened by an earlier notice arriving late
  if (had && (had.state === state && had.cents === d.amount || state === "held" && had.state !== "held")) return;
  // Won before 1NEON ever heard it was held: nothing was taken from the books
  if (!had && state === "won") return;
  if (!had && state === "held" && (await decided(k, d.id))) return;
  const ts = now();
  // A dispute kept by a release that didn't note the moment goes by its day, and a refund that day comes before it
  const taken = had ? had.taken ?? zoned(plusDays(had.at, 1), "00:00", t.timeZone).toISOString() : ts;
  const reversal: PaymentReversal = { id: d.id, cents: d.amount, state, reason: d.reason, at: todayIn(t.timeZone, new Date(ts)), taken };
  const changed: Item = { ...payment, fields: { ...payment.fields, reversals: [...(f.reversals ?? []).filter((r) => r.id !== d.id), reversal] }, version: payment.version + 1, updatedAt: ts, updatedBy: "stripe" };
  const after = items.map((i) => (i.id === payment.id ? changed : i));
  const left = balanceOf(invoice, after);
  const status = invoice.status === "paid" && left > 0 ? "issued" : invoice.status === "issued" && left === 0 ? "paid" : invoice.status;
  const number = String(invoice.fields.number), amount = money(d.amount);
  // Counted without this dispute: money it held was already off the balance, and only now is it asked for
  const without = balanceOf(invoice, items.map((i) => (i.id === payment.id ? { ...payment, fields: { ...payment.fields, reversals: (f.reversals ?? []).filter((r) => r.id !== d.id) } } : i)));
  const lost = state === "lost" ? await owedAgain(k, t, p, invoice, after, { again: left - without, settled: without === 0, today: reversal.at, ts, by: "stripe" }) : undefined;
  const next: Item = lost?.next ?? { ...invoice, status, completedAt: status === "paid" ? invoice.completedAt ?? ts : status === "issued" ? undefined : invoice.completedAt, version: invoice.version + 1, updatedAt: ts, updatedBy: "stripe" };
  const summary = state === "held" ? `${p.key}: the payment of ${amount} on ${number} is disputed with the bank, which holds it until it decides`
    : lost ? `${p.key}: the bank took back ${amount} paid on ${number}${lost.owed}`
    : `${p.key}: the dispute on ${number} was decided for neon1, and ${amount} counts as paid again`;
  await repo.table.write([
    repo.itemOp(changed, { version: payment.version }),
    repo.itemOp(next, { version: invoice.version }),
    // Given a new day, the invoice can be missed afresh
    ...(lost?.moved ? remindAgain(invoice.tenantId, invoice.id, [false]) : []),
    repo.auditOp({ tenantId: invoice.tenantId, actorId: "stripe", action: state === "won" ? "payment.restored" : "payment.reversed", target: invoice.id, summary }),
  ]);
}


/** Send neon1 one alert per turn of a dispute. A send that fails throws, so Stripe sends its notice again */
async function tell(k: K, d: Dispute, state: string, build: () => Promise<Alert>) {
  const key = toldKey(d.id, state);
  if (await k.repo.table.get(key.PK, key.SK)) return;
  await alertNeon1(k.d, await build(), AbortSignal.timeout(SEND_MS));
  const kept = { at: now(), ttl: daysOn(400) };
  await k.repo.table.write([{ put: { ...key, ...kept }, guard: { always: true } }, ...(d.intent ? [{ put: { ...heardKey(d.intent), ...kept }, guard: { always: true as const } }] : [])]);
}


/** An alert about a dispute with no invoice to open */
async function loose(k: K, d: Dispute, title: string, why: string): Promise<Alert> {
  const said = `${money(d.amount)} is in a dispute at Stripe (${d.reason.replace(/_/g, " ")}).`;
  const url = "https://dashboard.stripe.com/disputes";
  const mail = factMail({ kicker: "payment", title, preheader: said, intro: [said, why], facts: [{ k: "Stripe", v: d.id }], action: { label: "Open Stripe", url }, why: "You run 1NEON." });
  return { testRun: false, severity: "important", title, text: `${said} ${why}`, source: "payment-disputed", url, to: k.cfg.operatorEmails, mail: { subject: title, text: mail.text, html: mail.html, as: "alerts" } };
}
