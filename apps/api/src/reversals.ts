// apps/api/src/reversals.ts - neon1 takes back a payment it recorded by hand: a check that bounced, or one typed on the
// wrong invoice. The payment stays on record as it was typed, with the reversal beside it, and the invoice owes the money
// again. What came through Stripe never goes this way: its refunds are made in Stripe (refunds.ts), and disputes.ts hears
// of returns. What a bank took back is owed again on the same terms (owedAgain).


import {
  ANSWER_DAYS, InvoiceFields, PaymentFields, awaitsAcceptance, balanceOf, duesOn, handReversal, longDay, money, plusDays, reversible, todayIn, undisputedOn,
  type Item, type Project, type ReversalWhy, type Tenant,
} from "@1neon/domain";
import { chargeLater, keep, nothingLost, resumedAt, withPagesClosed } from "./charges.ts";
import { fail, now } from "./lib/http.ts";
import type { Kit } from "./lib/kit.ts";
import { pauseSpans } from "./lib/pause.ts";
import { remindAgain } from "./lib/remind-key.ts";


/**
 * An invoice whose payment was taken back today: open again if that settled it, with its new day, or its charge moved on
 * to give its usual notice. `after` is the project's items with the payment as it is now, and `settled` says that the
 * invoice was settled but for this. Returns what to save, whether its day moved, and the words for what is owed
 */
export async function owedAgain(k: Pick<Kit, "repo">, t: Tenant, p: Project, invoice: Item, after: Item[], x: { again: number; settled: boolean; today: string; ts: string; by: string }) {
  const { today, ts, again } = x, terms = InvoiceFields.parse(invoice.fields);
  const reopened = x.settled && invoice.status !== "void" && balanceOf({ ...invoice, status: "issued" }, after) > 0;
  const open: Item = { ...invoice, ...(reopened ? { status: "issued", completedAt: undefined } : {}), version: invoice.version + 1, updatedAt: ts, updatedBy: x.by };
  // A pause held its charge only if the invoice was still open on its charge day: one settled before then had nothing to hold
  const before = reopened && terms.autopay && todayIn(t.timeZone, new Date(invoice.completedAt ?? ts)) < terms.autopay.on;
  const waits = awaitsAcceptance(p, after, terms.type, open), day = plusDays(today, ANSWER_DAYS);
  const moving = again > 0 ? chargeLater(t, open, today, before ? undefined : resumedAt(t, (await pauseSpans(k, ts)).at(-1)?.to), ts) : undefined;
  // Work still to be accepted isn't charged for yet. Its charge then waits for the day the client is told, so accepting sooner takes nothing early
  const held = waits && moving?.on && moving.on < day ? InvoiceFields.parse(moving.invoice.fields) : undefined;
  const later = held?.autopay && moving ? { ...moving, on: day, invoice: { ...moving.invoice, fields: { ...moving.invoice.fields, ...(held.autopay.tries ? {} : { dueDate: day }), autopay: { ...held.autopay, on: day } } } } : moving;
  const charged = later?.invoice ?? open, own = InvoiceFields.parse(charged.fields).dueDate;
  const next: Item = reopened && !later?.on && (!own || own < day) ? { ...charged, fields: { ...charged.fields, dueDate: day } } : charged, moved = next.fields.dueDate !== invoice.fields.dueDate;
  // What is in dispute, or waits for the work to be accepted, isn't said to be charged that day
  const asked = undisputedOn(next, after), dues = duesOn(next, after);
  const charge = later?.on && asked > 0 && !waits ? `charged to ${later.method} on ${longDay(later.on)}, unless you choose to pay another way` : undefined;
  const due = (dues.find((d) => d.reversed && d.due === day) ?? dues[0])?.due;
  const owed = again <= 0 ? ". Nothing more is owed for it" : `, so ${money(again)} is owed again${charge ? (asked === again ? ` and is ${charge}` : `, and ${money(asked)} in all is ${charge}`) : due ? `, due ${longDay(due)}` : ""}`;
  return { next, moved, owed };
}


/**
 * Reverse one payment, whole, in one write with its invoice and the activity line. What it paid is due again ANSWER_DAYS
 * from `today` (duePartsOn), and a charge still to come gives its usual notice. An invoice that was settled wasn't late on
 * its old day, so it gets the new one itself too, which an older release also reads. `invoice` is read before the items, as in
 * writePayment, so a payment or credit saved meanwhile refuses this one
 */
export async function reversePayment(k: Pick<Kit, "repo" | "d" | "cfg">, t: Tenant, p: Project, invoice: Item, x: { paymentId: string; version: number; reason: string; why?: ReversalWhy; by: { id: string; name: string }; today: string }) {
  const { repo } = k;
  await nothingLost(k, invoice, x.today);
  const items = await repo.listItems(p.tenantId, p.id);
  const payment = items.find((i) => i.id === x.paymentId && i.kind === "payment" && i.fields.invoiceId === invoice.id);
  if (!payment) return fail(404, "not_found", "That payment isn't on this invoice.");
  if (handReversal(payment)) fail(409, "already_reversed", "This payment is already reversed.");
  if (!reversible(payment)) fail(409, "not_by_hand", "Only a payment recorded by hand can be reversed here. Give back one made through Stripe in Stripe. 1NEON hears of a bank's return by itself.");
  if (payment.version !== x.version) fail(409, "conflict", "This payment changed since you opened it.", payment);
  const ts = now(), f = PaymentFields.parse(payment.fields), number = String(invoice.fields.number);
  const changed: Item = { ...payment, fields: { ...payment.fields, reversals: [...(f.reversals ?? []), { id: `hand-${payment.id}`, cents: f.amountCents, state: "lost", reason: "reversed", at: x.today, hand: { by: x.by.id, name: x.by.name, at: ts, note: x.reason, ...(x.why ? { why: x.why } : {}) } }] }, version: payment.version + 1, updatedAt: ts, updatedBy: x.by.id };
  const after = items.map((i) => (i.id === payment.id ? changed : i));
  const again = balanceOf(invoice, after) - balanceOf(invoice, items);
  // A credit can have covered it, and then the invoice stays settled
  const { next, moved, owed } = await owedAgain(k, t, p, invoice, after, { again, settled: invoice.status === "paid", today: x.today, ts, by: x.by.id });
  await withPagesClosed(k, invoice, items, () => repo.table.write([
    repo.itemOp(changed, { version: payment.version }),
    repo.itemOp(next, { version: invoice.version }),
    // Given a new day, the invoice can be missed afresh
    ...(moved ? remindAgain(p.tenantId, invoice.id, [false]) : []),
    repo.auditOp({ tenantId: p.tenantId, actorId: x.by.id, action: "payment.reversed", target: invoice.id, summary: `${p.key}: ${money(f.amountCents)} recorded on ${number} as received ${longDay(f.receivedAt)} was reversed${owed}: ${x.reason}` }),
  ]));
  await keep(k, `t/${p.tenantId}/p/${p.id}/payments/${payment.id}-reversed.json`, changed);
  return { payment: changed, invoice: next };
}
