// apps/api/src/refunds.ts - Refunds neon1 makes in Stripe, kept on the payment they came from. A refund isn't owed again:
// the balance stays as it was (refundsOn). Stripe is asked how the payment's refunds stand now each time, whatever its
// notice said, so one that is late, repeated, or out of order changes nothing. 1NEON only records. It moves no money.


import { must } from "@1neon/domain";
import { InvoiceFields, PaymentFields, balanceOf, dueUncharged, invoiceTotal, longDay, money, phaseFor, refundCredit, todayIn, workAccount, type Item, type PaymentRefund, type Project, type Tenant } from "@1neon/domain";
import { freeHold, keep, settling } from "./charges.ts";
import { paymentOf } from "./disputes.ts";
import { alertNeon1, type Alert } from "./lib/alert.ts";
import { now } from "./lib/http.ts";
import type { Kit } from "./lib/kit.ts";
import { isSettled, settledUntil } from "./lib/orgwork.ts";
import { paymentAlert } from "./lib/paymentalert.ts";
import { remindAgain } from "./lib/remind-key.ts";
import type { HeardRefund, PaymentEvent } from "./payments.ts";
import { owedAgain } from "./reversals.ts";


type K = Pick<Kit, "repo" | "d" | "cfg">;

// How long sending one alert may take, and how long one looked up and found unchanged goes without being looked up again
const SEND_MS = 8_000, SURE_MS = 60 * 60_000;
// A refund can wait 45 days for money in the Stripe balance, and can then be returned by its bank for 30 more
const LOOK_BACK_DAYS = 80;

// Stripe's statuses. One that waits for the client's bank details (requires_action) is still on its way
const stateOf = (status: string): PaymentRefund["state"] => (status === "succeeded" || status === "failed" || status === "canceled" ? status : "pending");
/** Stripe, which every caller here has already heard from */
const stripe = (k: K) => must(k.d.payments, "Stripe's settings");
const counts = (r: Pick<PaymentRefund, "state"> | undefined) => r?.state === "pending" || r?.state === "succeeded";
const toldKey = (id: string, state: string) => ({ PK: "CONFIG", SK: `REFUND#${id}#${state}` });


/** Record what a notice about a refund is about */
export async function settleRefund(k: K, r: NonNullable<PaymentEvent["refund"]>) {
  if (!r.intent || (await recordRefunds(k, r.intent)) !== "unread") return;
  // The key may not read refunds, so the notice is all there is. It may be an old one, so neon1 is told and nothing changes
  const meta = await stripe(k).metadataOf(r.intent), { tenantId, projectId, invoiceId } = meta;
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
  const { repo } = k, { tenantId, projectId, invoiceId } = metadata ?? (await stripe(k).metadataOf(intent));
  if (!tenantId || !projectId || !invoiceId) return "foreign";
  const found = await settling(async () => {
    const [t, p, invoice] = await Promise.all([repo.getTenant(tenantId), repo.getProject(tenantId, projectId), repo.getItem(tenantId, projectId, invoiceId)]);
    // Another environment's payment on the same Stripe account, or records since deleted or reset
    if (!t || !p || !invoice) return "foreign" as const;
    const items = await repo.listItems(tenantId, projectId), payment = paymentOf(items, invoiceId, intent);
    if (!payment || payment.status === "pending" || payment.status === "failed") return "absent" as const;
    const heard = await stripe(k).refunds({ intent });
    if (!heard) return "unread" as const;
    const had = PaymentFields.parse(payment.fields).refunds ?? [];
    const read = heard.filter((r) => r.amount > 0).sort((a, b) => a.created - b.created || a.id.localeCompare(b.id))
      .map((r): PaymentRefund => ({ id: r.id, cents: r.amount, state: stateOf(r.status), at: todayIn(t.timeZone, new Date(r.created * 1000)), made: new Date(r.created * 1000).toISOString() }));
    // One kept before and missing from this answer stays
    const was = (r: PaymentRefund) => had.find((x) => x.id === r.id);
    let refunds = [...had.filter((r) => !read.some((x) => x.id === r.id)), ...read.map((r) => ({ ...r, ...(was(r)?.again ? { again: was(r)?.again } : {}) }))];
    const changed = refunds.filter((r) => was(r)?.state !== r.state || was(r)?.cents !== r.cents);
    if (!changed.length) return { t, p, invoice, refunds, heard, recorded: false };
    const ts = now(), today = todayIn(t.timeZone, new Date(ts)), number = String(invoice.fields.number), before = balanceOf(invoice, items);
    const raises = balanceOf(invoice, items.map((i) => (i.id === payment.id ? { ...payment, fields: { ...payment.fields, refunds } } : i))) - before;
    // More is owed than the client was told, so that part gives its time from today
    const by = raises > 0 ? changed.filter(counts).at(-1) : undefined;
    if (by) refunds = refunds.map((r) => (r.id === by.id ? { ...r, again: { cents: (r.again?.cents ?? 0) + raises, on: today } } : r));
    const next: Item = { ...payment, fields: { ...payment.fields, refunds }, version: payment.version + 1, updatedAt: ts, updatedBy: "stripe" };
    const after = items.map((i) => (i.id === payment.id ? next : i)), left = balanceOf(invoice, after);
    // The balance goes up only where a bank took money back too, or a credit had already taken the refund off (refundsOn)
    const again = raises > 0 ? await owedAgain(k, t, p, invoice, after, { again: left - before, settled: before === 0, today, ts, by: "stripe" }) : undefined;
    const final = await onFinal(k, { t, p, invoice, items, after, changed, today });
    const status = invoice.status === "paid" && left > 0 ? "issued" : invoice.status === "issued" && left === 0 ? "paid" : invoice.status;
    const moved: Item = again?.next ?? { ...invoice, status, completedAt: status === invoice.status ? invoice.completedAt : status === "paid" ? ts : undefined, version: invoice.version + 1, updatedAt: ts, updatedBy: "stripe" };
    const from = payment.fields.method === "card" ? "the card" : payment.fields.method === "ach" ? "the bank account" : "the account";
    const end = again ? `. With the credits and bank returns on it${again.owed.replace(/^, so/, ",")}` : final.missed ? ". It isn't owed on this invoice" : final.back ? ". It isn't owed on this invoice, and the final invoice doesn't take it off" : ". It isn't owed again";
    const lines = changed.flatMap((r) => {
      const amount = money(r.cents);
      if (counts(r)) return counts(was(r)) && was(r)?.cents === r.cents ? [] : [{ action: "payment.refunded", summary: `${p.key}: ${amount} paid on ${number} ${r.state === "pending" ? "is being refunded since" : "was refunded on"} ${longDay(r.at)} to ${from} it came from${end}` }];
      return counts(was(r)) ? [{ action: "payment.refund_failed", summary: `${p.key}: the refund of ${amount} on ${number} ${r.state === "canceled" ? "was canceled" : "didn't go through"}, so that money hasn't been sent back` }] : [];
    });
    await repo.table.write([
      repo.itemOp(next, { version: payment.version }),
      repo.itemOp(moved, { version: invoice.version }),
      ...(again?.moved ? remindAgain(tenantId, invoice.id, [false]) : []),
      ...final.ops(ts),
      ...lines.slice(0, 80).map((l) => repo.auditOp({ tenantId, actorId: "stripe", target: invoice.id, ...l })),
    ]);
    await keep(k, `t/${tenantId}/p/${projectId}/payments/${payment.id}-refunds-v${next.version}.json`, next);
    if (final.held) await freeHold(k, final.held);
    return { t, p, invoice: moved, refunds, heard, recorded: true };
  });
  if (typeof found === "string") return found;
  // Told after the record is saved, and again by Stripe's next try or the next look when sending fails
  for (const r of found.refunds.filter((x) => !counts(x))) if (!(await k.repo.table.get(toldKey(r.id, "twice").PK, toldKey(r.id, "twice").SK))) await tellBack(k, found, r, found.heard.find((x) => x.id === r.id));
  return found.recorded ? "recorded" : "unchanged";
}


/**
 * What a change to a deposit's refunds does to a final invoice that is already out. One issued before the refund was
 * heard of still takes the deposit off, and one that asked for it again, as a progress invoice can too, asks twice when
 * the refund then fails, so its automatic charge is turned off. neon1 hears of either before the change is saved, so a send that fails is tried again.
 * `back` says that the refund puts the deposit back on what is left to bill, and `missed` that a final out already took it off
 */
async function onFinal(k: K, x: { t: Tenant; p: Project; invoice: Item; items: Item[]; after: Item[]; changed: PaymentRefund[]; today: string }) {
  const { t, p, invoice, items } = x, none = { back: false, missed: false, held: undefined as Item | undefined, ops: (_: string): ReturnType<K["repo"]["itemOp"]>[] => [] };
  const phase = invoice.fields.type === "deposit" ? phaseFor(invoice, items) : undefined;
  if (!phase) return none;
  const unbilled = (of: Item[]) => workAccount(phase.decision as never, of).unbilled, more = unbilled(x.after) - unbilled(items);
  const first = x.changed.map((r) => r.made).sort()[0] ?? "", r = x.changed.find((c) => !counts(c)) ?? must(x.changed[0], "the refund that changed");
  // The final first, then the progress invoice that asked for the most of it
  const rank = (i: Item) => (i.fields.type === "final" ? Infinity : Math.min(-more, invoiceTotal(InvoiceFields.parse(i.fields))));
  // A progress invoice asks for a refunded deposit again too. It never takes one off, so it only counts when the refund fails
  const final = phase.items.filter((i) => i.kind === "invoice" && (i.fields.type === "final" || (more < 0 && i.fields.type === "progress")) && (i.status === "issued" || i.status === "paid") && String(i.fields.issuedAt ?? "") > first).sort((a, b) => (rank(a) === rank(b) ? 0 : rank(b) - rank(a)) || String(b.fields.issuedAt).localeCompare(String(a.fields.issuedAt)))[0];
  if (!more || !final) return { ...none, back: more > 0 };
  const name = String(final.fields.number), number = String(invoice.fields.number), paid = final.status === "paid", amount = money(Math.abs(more));
  if (more > 0) {
    await tell(k, toldKey(r.id, "missed"), () => paymentAlert(k, { t, p, invoice: final, id: r.id, amountCents: more, state: "not billed", title: "Final invoice takes off a refunded deposit",
      said: () => `The deposit on ${number} was refunded before ${name} was issued, and ${name} still takes it off. ${amount} of the work isn't billed.`,
      why: `To ask for it, ${paid ? "make another final invoice" : `void ${name} and make the final invoice again, or make another for the rest`}. To give it up, do nothing.` }));
    return { ...none, missed: true };
  }
  // A final issued before 1NEON heard of the refund never asked for the money again
  const over = refundCredit(phase.decision as never, x.after);
  if (!over) return none;
  // A progress invoice may have asked for only part of it
  const f = InvoiceFields.parse(final.fields), twice = Math.min(-more, invoiceTotal(f)), both = money(twice), ap = f.autopay, off = !paid && ap?.status === "scheduled" && !ap.off ? ap : undefined;
  // One being charged now can't be stopped, and isn't tried again if it is refused
  const going = !paid && !ap?.off && (ap?.status === "charging" || ap?.status === "started") ? ap : undefined;
  await tell(k, toldKey(r.id, "twice"), () => paymentAlert(k, { t, p, invoice: final, id: r.id, amountCents: twice, state: "asked for twice", title: "Deposit billed twice",
    said: () => `The refund of the deposit on ${number} didn't go through, and ${name} asks for ${twice < -more ? "part of " : ""}that money again. neon1 holds ${both} that ${name} bills too.${off ? " Its automatic charge is off." : going ? " It is being charged now, and isn't tried again if that is refused." : ""}`,
    why: `Don't send the refund again. Issue a credit for ${both} on ${name}${paid ? " and send that money back" : off ? ", then charge the rest from the project's invoices" : ""}.` }));
  // Said once for all that failed together, so no second alert asks for the same money to be sent
  for (const o of x.changed.filter((c) => !counts(c) && c.id !== r.id)) await k.repo.table.write([toldOp(toldKey(o.id, "twice"))]);
  if (going) return { ...none, ops: (ts: string) => [k.repo.itemOp({ ...final, fields: { ...final.fields, autopay: { ...going, off: { by: "system", name: "1NEON", at: ts, why: "removed" } } }, version: final.version + 1, updatedAt: ts, updatedBy: "system" }, { version: final.version })] };
  if (!off) return none;
  const held = (ts: string): Item => ({ ...final, fields: { ...final.fields, dueDate: dueUncharged(f, t.timeZone), autopay: { ...off, status: "off", off: { by: "system", name: "1NEON", at: ts, why: "disputed" } } }, version: final.version + 1, updatedAt: ts, updatedBy: "system" });
  return { ...none, held: held(now()), ops: (ts: string) => [
    k.repo.itemOp(held(ts), { version: final.version }),
    k.repo.auditOp({ tenantId: t.id, actorId: "system", action: "invoice.autopay_off", target: final.id, summary: `${p.key}: ${name} won't be charged automatically: it also asks for the deposit on ${number}, whose refund didn't go through. neon1 corrects it first` }),
  ] };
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
        : `${canceled ? "If it is still to go back" : "Stripe can't send it again by itself"}, ${canceled ? "refund it again, or send it" : "so send it"} another way, such as by check. ${marked ? `${String(credit?.fields.number)} already says that money was sent.` : credit ? `Then record it as sent on ${String(credit.fields.number)}.` : "Then issue a credit for it and record it as sent."}` });
  });
}


/** Send neon1 one alert, once. A send that fails throws, so Stripe sends its notice again */
async function tell(k: K, key: { PK: string; SK: string }, build: () => Promise<Alert>) {
  if (await k.repo.table.get(key.PK, key.SK)) return;
  await alertNeon1(k.d, await build(), AbortSignal.timeout(SEND_MS));
  await k.repo.table.write([toldOp(key)]);
}
const toldOp = (key: { PK: string; SK: string }) => ({ put: { ...key, at: now(), ttl: Math.floor(Date.parse(now()) / 1000) + 400 * 86_400 }, guard: { always: true as const } });


/** Record the refunds whose notice never came, or came before their payment was recorded, from Stripe's own list */
export async function sweepRefunds(k: K, at = new Date()) {
  const heard = await k.d.payments?.refunds({ since: new Date(at.getTime() - LOOK_BACK_DAYS * 86_400_000) });
  let recorded = 0;
  const seen = (r: HeardRefund) => `refund#${r.id}#${r.status}#${r.amount}`;
  const byIntent = new Map<string, HeardRefund[]>();
  for (const r of heard ?? []) if (!isSettled(k.repo, seen(r))) byIntent.set(r.intent, [...(byIntent.get(r.intent) ?? []), r]);
  for (const [intent, of] of byIntent) {
    try {
      const went = await recordRefunds(k, intent, of[0]?.metadata);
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
