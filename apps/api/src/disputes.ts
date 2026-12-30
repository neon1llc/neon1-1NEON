// apps/api/src/disputes.ts - Chargebacks and bank returns (Stripe's charge.dispute.* notices). The payment keeps a record
// of what its bank took back, so the invoice shows what is really paid, the client's history says so, and neon1 is told
// at each turn. A card issuer's inquiry moves no money, so only neon1 hears of it.


import { InvoiceFields, PaymentFields, balanceOf, money, longDay, plusDays, todayIn, type Item, type PaymentReversal } from "@1neon/domain";
import { settling } from "./charges.ts";
import { alertNeon1, type Alert } from "./lib/alert.ts";
import { factMail } from "@neon1llc/tokens/email/fact-mail";
import { now } from "./lib/http.ts";
import type { Kit } from "./lib/kit.ts";
import type { PaymentEvent } from "./payments.ts";
import { paymentAlert } from "./lib/paymentalert.ts";
import { disputedTopUp } from "./topups.ts";


type K = Pick<Kit, "repo" | "d" | "cfg">;
type Dispute = NonNullable<PaymentEvent["dispute"]>;

// How long sending one alert may take
const SEND_MS = 8_000;

// Stripe's statuses: an inquiry's begin with "warning_"; a bank's return of a debit arrives already lost
const stateOf = (status: string): PaymentReversal["state"] | "inquiry" | "closed" =>
  status === "warning_closed" ? "closed" : status.startsWith("warning_") ? "inquiry" : status === "lost" ? "lost" : status === "won" || status === "prevented" ? "won" : "held";


/** Record one notice about a disputed payment. Told twice, or out of order, it changes nothing more */
export async function settleDispute(k: K, e: PaymentEvent) {
  const d = e.dispute!, state = stateOf(d.status);
  if (state === "closed" || d.amount <= 0) return;
  const meta = d.intent ? await k.d.payments!.metadataOf(d.intent) : {};
  const { tenantId, projectId, invoiceId } = meta;
  if (meta.kind === "ai_credits") {
    const done = state === "inquiry" ? "Its credit is unchanged: no money has moved." : await disputedTopUp(k, d.intent!, d.id, d.amount * 10_000, state === "won");
    return tell(k, d, state, () => loose(k, d, state === "won" ? "A dispute over AI credit was won" : "A payment for AI credit is disputed", `The account is ${meta.accountId ?? "unknown"}. ${done}`));
  }
  if (!tenantId || !projectId || !invoiceId) return tell(k, d, state, () => loose(k, d, "A disputed payment isn't matched to an invoice", "Stripe's record of the payment names no invoice. Find it in Stripe and check the books."));

  const found = await settling(async () => {
    const [t, p, invoice] = await Promise.all([k.repo.getTenant(tenantId), k.repo.getProject(tenantId, projectId), k.repo.getItem(tenantId, projectId, invoiceId)]);
    // Another environment's payment on the same Stripe account, or records since deleted or reset
    if (!t || !p || !invoice) return undefined;
    const items = await k.repo.listItems(tenantId, projectId);
    const payment = items.find((i) => i.kind === "payment" && i.fields.invoiceId === invoiceId && ((i.fields.stripe as { intent?: string } | undefined)?.intent === d.intent || String(i.fields.ref ?? "").includes(d.intent!)));
    if (!payment) return { t, p, invoice, matched: false };
    if (state !== "inquiry") await record(k, d, state, t.timeZone, invoice, payment, items);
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
    why: matched ? next : `1NEON has no record of that payment on the invoice, so the invoice is unchanged. ${next.startsWith("Answer") ? next : "Check the books."}`,
  }), source: "payment-disputed" }));
}


/** Write what the bank took or gave back on the payment, and move the invoice between paid and open */
async function record(k: K, d: Dispute, state: PaymentReversal["state"], timeZone: string | undefined, invoice: Item, payment: Item, items: Item[]) {
  const { repo } = k;
  const f = PaymentFields.parse(payment.fields);
  const had = f.reversals?.find((r) => r.id === d.id);
  // A decided dispute isn't reopened by an earlier notice arriving late
  if (had && (had.state === state && had.cents === d.amount || state === "held" && had.state !== "held")) return;
  // Won before 1NEON ever heard it was held: nothing was taken from the books
  if (!had && state === "won") return;
  const ts = now();
  const reversal: PaymentReversal = { id: d.id, cents: d.amount, state, reason: d.reason, at: todayIn(timeZone, new Date(ts)) };
  const changed: Item = { ...payment, fields: { ...payment.fields, reversals: [...(f.reversals ?? []).filter((r) => r.id !== d.id), reversal] }, version: payment.version + 1, updatedAt: ts, updatedBy: "stripe" };
  const after = items.map((i) => (i.id === payment.id ? changed : i));
  const left = balanceOf(invoice, after);
  const status = invoice.status === "paid" && left > 0 ? "issued" : invoice.status === "issued" && left === 0 ? "paid" : invoice.status;
  // Money taken back from a settled invoice wasn't late on its old date, so it gets the invoice's terms again
  const settled = balanceOf(invoice, items.map((i) => (i.id === payment.id ? { ...payment, fields: { ...payment.fields, reversals: (f.reversals ?? []).filter((r) => r.id !== d.id) } } : i))) === 0;
  const terms = InvoiceFields.parse(invoice.fields);
  const redue = plusDays(todayIn(timeZone), terms.termsDays || 15);
  const dueDate = state === "lost" && settled && left > 0 && (!terms.dueDate || terms.dueDate < redue) ? redue : undefined;
  const next: Item = { ...invoice, ...(dueDate ? { fields: { ...invoice.fields, dueDate } } : {}), status, completedAt: status === "paid" ? invoice.completedAt ?? ts : status === "issued" ? undefined : invoice.completedAt, version: invoice.version + 1, updatedAt: ts, updatedBy: "stripe" };
  const number = String(invoice.fields.number), amount = money(d.amount), key = (await repo.getProject(invoice.tenantId, invoice.projectId))!.key;
  const summary = state === "held" ? `${key}: the payment of ${amount} on ${number} is disputed with the bank, which holds it until it decides`
    : state === "lost" ? `${key}: the bank took back ${amount} paid on ${number}. ${money(left)} is owed${dueDate ? `, due ${longDay(dueDate)}` : ""}`
    : `${key}: the dispute on ${number} was decided for neon1, and ${amount} counts as paid again`;
  await repo.table.write([
    repo.itemOp(changed, { version: payment.version }),
    repo.itemOp(next, { version: invoice.version }),
    // A new due date can be missed afresh, so it gets its own reminder
    ...(dueDate ? [{ delete: { PK: `T#${invoice.tenantId}`, SK: `REMIND#inv#${invoice.id}` } }] : []),
    repo.auditOp({ tenantId: invoice.tenantId, actorId: "stripe", action: state === "won" ? "payment.restored" : "payment.reversed", target: invoice.id, summary }),
  ]);
}


/** Send neon1 one alert per turn of a dispute. A send that fails throws, so Stripe sends its notice again */
async function tell(k: K, d: Dispute, state: string, build: () => Promise<Alert>) {
  const key = { PK: "CONFIG", SK: `DISPUTE#${d.id}#${state}` };
  if (await k.repo.table.get(key.PK, key.SK)) return;
  await alertNeon1(k.d, await build(), AbortSignal.timeout(SEND_MS));
  await k.repo.table.write([{ put: { ...key, at: now(), ttl: Math.floor(Date.parse(now()) / 1000) + 400 * 86_400 }, guard: { always: true } }]);
}


/** An alert about a dispute with no invoice to open */
async function loose(k: K, d: Dispute, title: string, why: string): Promise<Alert> {
  const said = `${money(d.amount)} is in a dispute at Stripe (${d.reason.replace(/_/g, " ")}).`;
  const url = "https://dashboard.stripe.com/disputes";
  const mail = factMail({ kicker: "payment", title, preheader: said, intro: [said, why], facts: [{ k: "Stripe", v: d.id }], action: { label: "Open Stripe", url }, why: "You run 1NEON." });
  return { testRun: false, severity: "important", title, text: `${said} ${why}`, source: "payment-disputed", url, to: k.cfg.operatorEmails, mail: { subject: title, text: mail.text, html: mail.html, as: "alerts" } };
}
