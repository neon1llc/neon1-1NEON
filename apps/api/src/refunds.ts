// apps/api/src/refunds.ts - Refunds neon1 makes in Stripe, kept on the payment they came from. A refund isn't owed again:
// the balance stays as it was (refundsOn). Stripe is asked how the payment's refunds stand now each time, whatever its
// notice said, so one that is late, repeated, or out of order changes nothing. 1NEON only records. It moves no money.


import { PaymentFields, balanceOf, longDay, money, todayIn, type Item, type PaymentRefund } from "@1neon/domain";
import { keep, settling } from "./charges.ts";
import { paymentOf } from "./disputes.ts";
import { alertNeon1, type Alert } from "./lib/alert.ts";
import { now } from "./lib/http.ts";
import type { Kit } from "./lib/kit.ts";
import { isSettled, settledUntil } from "./lib/orgwork.ts";
import { paymentAlert } from "./lib/paymentalert.ts";
import type { HeardRefund, PaymentEvent } from "./payments.ts";


type K = Pick<Kit, "repo" | "d" | "cfg">;

// How long sending one alert may take, and how long one looked up and found unchanged goes without being looked up again
const SEND_MS = 8_000, SURE_MS = 60 * 60_000;
// A refund can wait 45 days for money in the Stripe balance, and can then be returned by its bank for 30 more
const LOOK_BACK_DAYS = 80;

// Stripe's statuses. One that waits for the client's bank details (requires_action) is still on its way
const stateOf = (status: string): PaymentRefund["state"] => (status === "succeeded" || status === "failed" || status === "canceled" ? status : "pending");
const counts = (r: Pick<PaymentRefund, "state"> | undefined) => r?.state === "pending" || r?.state === "succeeded";
const toldKey = (id: string, state: string) => ({ PK: "CONFIG", SK: `REFUND#${id}#${state}` });


/** Record what a notice about a refund is about */
export async function settleRefund(k: K, r: NonNullable<PaymentEvent["refund"]>) {
  if (!r.intent || (await recordRefunds(k, r.intent)) !== "unread") return;
  // The key may not read refunds, so the notice is all there is. It may be an old one, so neon1 is told and nothing changes
  const meta = await k.d.payments!.metadataOf(r.intent), { tenantId, projectId, invoiceId } = meta;
  if (!tenantId || !projectId || !invoiceId) return;
  const [t, p, invoice] = await Promise.all([k.repo.getTenant(tenantId), k.repo.getProject(tenantId, projectId), k.repo.getItem(tenantId, projectId, invoiceId)]);
  if (!t || !p || !invoice) return;
  await tell(k, toldKey(r.id, `unread-${stateOf(r.status)}`), () => paymentAlert(k, { t, p, invoice, id: r.id, amountCents: r.amount, state: `${stateOf(r.status)} at Stripe`, title: "Refund at Stripe isn't on the invoice",
    said: (amount, number) => `Stripe says a refund of ${amount} on ${number} is ${stateOf(r.status)}. 1NEON's Stripe key may not read refunds, so the invoice is unchanged.`,
    why: "Give the key read access to charges in Stripe. 1NEON then records it by itself." }));
}


/**
 * Bring the refunds kept on a payment up to what Stripe has now, with an activity line for each one made, or failed
 * since it was counted. The payment is read before Stripe is asked, so an older answer never lands on a newer one: the
 * write is refused, and Stripe is asked again. "absent" means that the payment
 * isn't recorded (yet), and "foreign" that it isn't for an invoice here
 */
export async function recordRefunds(k: K, intent: string, metadata?: Record<string, string>): Promise<"recorded" | "unchanged" | "absent" | "foreign" | "unread"> {
  const { repo } = k, { tenantId, projectId, invoiceId } = metadata ?? (await k.d.payments!.metadataOf(intent));
  if (!tenantId || !projectId || !invoiceId) return "foreign";
  const found = await settling(async () => {
    const [t, p, invoice] = await Promise.all([repo.getTenant(tenantId), repo.getProject(tenantId, projectId), repo.getItem(tenantId, projectId, invoiceId)]);
    // Another environment's payment on the same Stripe account, or records since deleted or reset
    if (!t || !p || !invoice) return "foreign" as const;
    const items = await repo.listItems(tenantId, projectId), payment = paymentOf(items, invoiceId, intent);
    if (!payment || payment.status === "pending" || payment.status === "failed") return "absent" as const;
    const heard = await k.d.payments!.refunds({ intent });
    if (!heard) return "unread" as const;
    const had = PaymentFields.parse(payment.fields).refunds ?? [];
    const read = heard.filter((r) => r.amount > 0).sort((a, b) => a.created - b.created || a.id.localeCompare(b.id))
      .map((r): PaymentRefund => ({ id: r.id, cents: r.amount, state: stateOf(r.status), at: todayIn(t.timeZone, new Date(r.created * 1000)), made: new Date(r.created * 1000).toISOString() }));
    // One kept before and missing from this answer stays
    const refunds = [...had.filter((r) => !read.some((x) => x.id === r.id)), ...read];
    const was = (r: PaymentRefund) => had.find((x) => x.id === r.id);
    const changed = refunds.filter((r) => was(r)?.state !== r.state || was(r)?.cents !== r.cents);
    if (!changed.length) return { t, p, invoice, refunds, heard, recorded: false };
    const ts = now(), number = String(invoice.fields.number);
    const next: Item = { ...payment, fields: { ...payment.fields, refunds }, version: payment.version + 1, updatedAt: ts, updatedBy: "stripe" };
    const after = items.map((i) => (i.id === payment.id ? next : i)), left = balanceOf(invoice, after);
    // The balance moves only where a bank took money back too (refundsOn)
    const status = invoice.status === "paid" && left > 0 ? "issued" : invoice.status === "issued" && left === 0 ? "paid" : invoice.status;
    const moved: Item = { ...invoice, status, completedAt: status === invoice.status ? invoice.completedAt : status === "paid" ? ts : undefined, version: invoice.version + 1, updatedAt: ts, updatedBy: "stripe" };
    const from = payment.fields.method === "card" ? "the card" : payment.fields.method === "ach" ? "the bank account" : "the account";
    const lines = changed.flatMap((r) => {
      const amount = money(r.cents);
      if (counts(r)) return counts(was(r)) && was(r)!.cents === r.cents ? [] : [{ action: "payment.refunded", summary: `${p.key}: ${amount} paid on ${number} was refunded on ${longDay(r.at)} to ${from} it came from. It isn't owed again` }];
      return counts(was(r)) ? [{ action: "payment.refund_failed", summary: `${p.key}: the refund of ${amount} on ${number} ${r.state === "canceled" ? "was canceled" : "didn't go through"}, so that money hasn't been sent back` }] : [];
    });
    await repo.table.write([
      repo.itemOp(next, { version: payment.version }),
      repo.itemOp(moved, { version: invoice.version }),
      ...lines.slice(0, 90).map((l) => repo.auditOp({ tenantId, actorId: "stripe", target: invoice.id, ...l })),
    ]);
    await keep(k, `t/${tenantId}/p/${projectId}/payments/${payment.id}-refunds-v${next.version}.json`, next);
    return { t, p, invoice: moved, refunds, heard, recorded: true };
  });
  if (typeof found === "string") return found;
  // Told after the record is saved, and again by Stripe's next try or the next look when sending fails
  for (const r of found.refunds.filter((x) => !counts(x))) await tellBack(k, found, r, found.heard.find((x) => x.id === r.id));
  return found.recorded ? "recorded" : "unchanged";
}


/** neon1 hears once that a refund gave nothing back, because the client still waits for that money */
async function tellBack(k: K, x: Pick<Parameters<typeof paymentAlert>[1], "t" | "p" | "invoice">, r: PaymentRefund, heard: HeardRefund | undefined) {
  const disputed = heard?.reason === "charge_for_pending_refund_disputed", canceled = r.state === "canceled";
  await tell(k, toldKey(r.id, r.state), async () => {
    const items = await k.repo.listItems(x.p.tenantId, x.p.id), number = String(x.invoice.fields.number);
    const credit = items.find((i) => i.kind === "invoice" && i.status === "issued" && i.fields.type === "credit" && i.fields.appliesTo === x.invoice.id);
    const marked = Boolean(credit?.fields.sent);
    return paymentAlert(k, { ...x, id: r.id, amountCents: r.cents, state: canceled ? "refund canceled" : "refund failed", title: canceled ? "Refund canceled" : "Refund failed",
      said: (amount) => `The refund of ${amount} on ${number} ${canceled ? "was canceled" : `failed${heard?.reason ? ` (${heard.reason.replace(/_/g, " ")})` : ""}`}. ${disputed ? "" : "The money is back in neon1's Stripe balance, and "}${disputed ? "The" : "the"} invoice no longer counts it as sent back.`,
      why: disputed ? "The client's bank disputed the payment while the refund was on its way. Answer the dispute in Stripe, and don't refund it again."
        : `${canceled ? "If it is still to go back" : "Stripe can't send it again by itself"}, ${canceled ? "refund it again, or send it" : "so send it"} another way, such as by check. ${marked ? `${String(credit!.fields.number)} already says that money was sent.` : credit ? `Then record it as sent on ${String(credit.fields.number)}.` : "Then issue a credit for it and record it as sent."} If the work was billed again since, check that invoice.` });
  });
}


/** Send neon1 one alert, once. A send that fails throws, so Stripe sends its notice again */
async function tell(k: K, key: { PK: string; SK: string }, build: () => Promise<Alert>) {
  if (await k.repo.table.get(key.PK, key.SK)) return;
  await alertNeon1(k.d, await build(), AbortSignal.timeout(SEND_MS));
  await k.repo.table.write([{ put: { ...key, at: now(), ttl: Math.floor(Date.parse(now()) / 1000) + 400 * 86_400 }, guard: { always: true } }]);
}


/** Record the refunds whose notice never came, or came before their payment was recorded, from Stripe's own list */
export async function sweepRefunds(k: K, at = new Date()) {
  const heard = await k.d.payments?.refunds({ since: new Date(at.getTime() - LOOK_BACK_DAYS * 86_400_000) });
  let recorded = 0;
  const seen = (r: HeardRefund) => `refund#${r.id}#${r.status}#${r.amount}`;
  const byIntent = new Map<string, HeardRefund[]>();
  for (const r of heard ?? []) if (!isSettled(k.repo, seen(r))) byIntent.set(r.intent, [...(byIntent.get(r.intent) ?? []), r]);
  for (const [intent, of] of byIntent) {
    try {
      const went = await recordRefunds(k, intent, of[0]!.metadata);
      if (went === "recorded") recorded++;
      // One whose payment isn't recorded yet is looked at again next time
      if (went === "unread" || went === "absent") continue;
      for (const r of of) settledUntil(k.repo, seen(r), Date.now() + SURE_MS);
    } catch (x) {
      console.error(JSON.stringify({ level: "error", message: "payment check failed: refund", payment: intent, error: String(x).slice(0, 200) }));
    }
  }
  return recorded;
}


/** Does the record show this payment's refunds? */
export const showsRefund = (items: Item[], invoiceId: string, intent: string | undefined) => Boolean(PaymentFields.safeParse(paymentOf(items, invoiceId, intent)?.fields).data?.refunds?.length);
