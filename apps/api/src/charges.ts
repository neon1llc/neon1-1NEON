// apps/api/src/charges.ts - Payments written to invoices, invoices issued, and invoices charged to the
// organization's saved card or bank account (domain autopay.ts). The billing routes, a quick fix's
// handover acceptance, Stripe's webhook, and the scheduled pass all come through here, so a charge is
// recorded the same way whichever of them hears about it first.


import { must } from "@1neon/domain";
import {
  AUTOPAY_HOLD_DAYS, AUTOPAY_NOTICE_DAYS, AUTOPAY_RETRY_DAYS, AUTOPAY_TYPES, Autopay, answeredSince, duePartsOn, awaitsAcceptance, InvoiceFields, Item, PaymentFields,
  CHARGE_MINUTES, balanceOf, canonical, cardExpired, chargingNow, clearingOn, creditedLines, finalLines, mixesPhases, phaseFor, lineCents, offUnsaid, overBilled, overReceipt, changeBilledTwice, changeNotOwed, changesOnOneLine, unbilledChanges, spentAlready, creditRoomOn, creditCounts, failureWords, invoiceNumber, invoiceTotal, isOwnOrg, isProspect, longDay, methodLabel, money,
  PayHold, dueUncharged, payableOn, laterDay, plusBusinessDays, plusDays, priceOf, proposalNumber, releasedAt, workLines, refundedDeposit, retryable, revisions, sha256Hex, todayIn, undisputedOn, voidedSince,
  type PayMethod, type PriceTerms, type Project, type Tenant,
} from "@1neon/domain";
import { orgWork } from "./lib/orgwork.ts";
import { takePass, type PassOpts } from "./lib/pass.ts";
import { outboxOp } from "./outbox.ts";
import { alertNeon1 } from "./lib/alert.ts";
import { factMail, subjectOf } from "@neon1llc/tokens/email/fact-mail";
import { offNow } from "./lib/off.ts";
import { payers } from "./lib/clients.ts";
import { activePause, pauseSpans } from "./lib/pause.ts";
import { fail, now } from "./lib/http.ts";
import type { Kit } from "./lib/kit.ts";
import type { ChargeResult, PaymentPage, SavedMethod } from "./payments.ts";
import { ConflictError, StoreBusyError, type WriteOp } from "./store/types.ts";
import { inSendingHours } from "./lib/time.ts";
import { replayKey } from "./lib/once.ts";


// Each phase's deposit, price, and hours are checked on their own, so an invoice bills one of them
export const ONE_PHASE = "This bills more than one approved piece of work. Make one invoice for each, so each can be checked against its own price.";


type K = Pick<Kit, "repo" | "d" | "cfg">;


/** Keep a locked copy. The table is the source, so a copy that fails never undoes the change: it waits in the outbox, which
 * keeps trying and never gives up on a record (an alarm says so while one waits). Every key starts `t/<organization>/`, so an organization's
 * deletion finds the copies still waiting */
export async function keep(k: Pick<Kit, "d" | "repo">, key: string, record: unknown) {
  try {
    await k.d.records?.put(key, record);
  } catch (e) {
    console.error(JSON.stringify({ level: "error", message: "record copy failed; queued", key, error: (e as Error).name || "Error" }));
    await k.repo.table.write([outboxOp(`R#${key}`, { kind: "record", tenantId: key.split("/")[1]!, key, record })])
      .catch((x) => console.error(JSON.stringify({ level: "error", message: "record copy not queued", key, error: (x as Error).name || "Error" })));
  }
}


/**
 * Save a payment (or move a bank transfer from started to received or failed) and, when nothing is
 * left owing, mark the invoice paid, in one write. Received and failed payments get a locked copy.
 * `patch` changes the invoice's fields in the same write (its automatic charge), and `said` replaces
 * the activity line. Every payment and credit moves its invoice's version on, so two that land together never both count from the
 * same balance: the second is refused, and is worked out again from what the first left. `invoice` is therefore read before the
 * items here, or a payment saved between the two reads would be missed
 */
export async function writePayment(k: K, p: Project, invoice: Item, x: { id: string; status?: "done" | "pending" | "failed"; was?: Item; amountCents: number; method: PaymentFields["method"]; ref: string; receivedAt: string; startedAt?: string; by: string; stripe?: PaymentFields["stripe"]; patch?: Partial<InvoiceFields>; said?: string }) {
  const { repo } = k;
  const ts = now();
  const status = x.status ?? "done";
  const number = String(invoice.fields.number);
  const items = (await repo.listItems(p.tenantId, p.id)).filter((i) => i.id !== x.id);
  const payment = Item.parse({
    tenantId: p.tenantId, projectId: p.id, id: x.id, kind: "payment", title: `Payment on ${number}`, body: "", status, rank: x.was?.rank ?? ts,
    fields: PaymentFields.parse({ invoiceId: invoice.id, amountCents: x.amountCents, method: x.method, ref: x.ref, receivedAt: x.receivedAt, startedAt: x.startedAt, recordedBy: x.by, stripe: x.stripe }),
    completedAt: status === "done" ? ts : undefined, version: (x.was?.version ?? 0) + 1, createdAt: x.was?.createdAt ?? ts, updatedAt: ts, updatedBy: x.by,
  });
  return savePayment(k, invoice, { payment, was: x.was, items, by: x.by, patch: x.patch, copy: status === "pending" ? undefined : `${payment.id}${status === "failed" ? "-failed" : ""}`, line: (left) =>
    status === "pending" ? { action: "payment.started", summary: x.said ?? `${p.key}: a bank payment of ${money(x.amountCents)} was started on ${number}. It takes a few business days to clear` }
    : status === "failed" ? { action: "payment.failed", summary: x.said ?? `${p.key}: the bank payment of ${money(x.amountCents)} on ${number} didn't go through. ${money(payableOn(invoice, [...items, payment]))} is still owed` }
    : { action: "payment.received", summary: x.said ?? `${p.key}: ${money(x.amountCents)} received on ${number}${invoice.status === "void" ? ", which is void" : left === 0 ? ", paid in full" : `, ${money(left)} left`}` } });
}


/**
 * One write for a payment, its invoice, and the activity line, for a new payment or one corrected (settle.ts). An open
 * invoice with nothing left owing is marked paid, and what was held on the card for it is freed. `items` are the
 * project's items as read after the invoice, `line` gets what is left owing, and `copy` names the locked copy
 */
export async function savePayment(k: K, invoice: Item, x: { payment: Item; was?: Item | undefined; items: Item[]; by: string; patch?: Partial<InvoiceFields> | undefined; copy?: string | undefined; line: (left: number) => { action: string; summary: string } }) {
  const { repo } = k, { payment, by } = x, ts = payment.updatedAt;
  const left = balanceOf(invoice, [...x.items.filter((i) => i.id !== payment.id), payment]);
  const paid = payment.status === "done" && left === 0 && invoice.status === "issued";
  const next: Item = { ...invoice, ...(paid ? { status: "paid", completedAt: ts } : {}), fields: { ...invoice.fields, ...x.patch }, version: invoice.version + 1, updatedAt: ts, updatedBy: by };
  await repo.table.write([
    repo.itemOp(payment, x.was ? { version: x.was.version } : { create: true }),
    repo.itemOp(next, { version: invoice.version }),
    repo.auditOp({ tenantId: invoice.tenantId, actorId: by, target: invoice.id, ...x.line(left) }),
  ]);
  if (x.copy) await keep(k, `t/${invoice.tenantId}/p/${invoice.projectId}/payments/${x.copy}.json`, payment);
  return { payment, invoice: paid ? await freeHold(k, next) : next };
}


/** Can this invoice be charged to the organization's saved method? Returns the method when it can */
export function chargeable(t: Tenant, type: string, totalCents: number, day: string): PayMethod | undefined {
  const m = t.payMethod;
  if (!m || isOwnOrg(t.slug) || totalCents <= 0 || !AUTOPAY_TYPES.includes(type) || cardExpired(m, day)) return undefined;
  return m;
}


/**
 * While a saved method is being charged for an invoice, nothing else settles it: Stripe is already taking the balance
 * as it was, so a check, a credit, or a void now would leave the client having paid too much. It lasts seconds, or
 * CHARGE_MINUTES when the answer was lost
 */
export function notWhileCharging(invoice: Item) {
  if (chargingNow(invoice, now())) fail(409, "charging", `${String(invoice.fields.number)} is being charged to the saved payment method right now. Try again in ${CHARGE_MINUTES} minutes.`);
}


/** A discount is new money off. A line that names an earlier credit would only pass that one on, so it stops naming it */
export const asDiscount = <L extends { ref?: string | undefined }>(lines: L[], items: Item[]): L[] =>
  lines.map((l) => (items.some((i) => i.id === l.ref && i.kind === "invoice") ? { ...l, ref: undefined } : l));


/** Why a draft asks for too much on approved work, and the way on */
function overWords({ by, left, deposit }: NonNullable<ReturnType<typeof overBilled>>, typed: boolean): string {
  const first = by ? `${String(by.fields.number)} was issued for this work too, and this` : "This";
  if (deposit !== undefined) return `${first} draft would take it past the ${money(deposit)} deposit agreed. ${left > 0 ? `${money(left)} of it is left to ask for.` : "Delete this draft. What is left goes on a progress or final invoice."}`;
  if (!typed) return `${first} draft asks for more than is left to bill. Delete it and make a new one, with anything extra on its own line.`;
  return `${first} draft asks for more than the ${money(left)} left to bill at the approved price. Lines typed by hand count toward it. For an approved change, start its line with the change's title, then a comma if more follows. Purchases go on their own invoice. Anything else new needs the client's approval as a change first.`;
}


/** Refuse a line that takes money off without saying what it is, once the work was billed */
export function sayOff(draft: { id?: string; createdAt?: string; fields: Pick<InvoiceFields, "type" | "lines"> }, items: Item[], status: 400 | 409 = 400) {
  const line = offUnsaid(draft, items);
  if (line) fail(status, "say_what_is_off", status === 409 ? `"${line.text}" takes money off. Delete this draft, and on a new one say whether that is a discount or takes off earlier billing.` : `"${line.text}" takes money off. Say whether it is a discount or takes off earlier billing.`);
}


/** Refuse a typed line that bills approved changes without being kept against them: two on one line, or one it doesn't start with */
export function eachItsLine(draft: { id?: string; createdAt?: string; fields: Pick<InvoiceFields, "type" | "lines"> }, items: Item[], status: 400 | 409 = 400) {
  const two = changesOnOneLine(draft, items);
  if (two?.elsewhere) fail(status, "one_phase", `"${two.line.text}" names the approved change "${String((two.changes[0] as Item).title)}", which belongs to another phase. ${ONE_PHASE}`.slice(0, 400));
  if (two?.changes.length === 1) fail(status, "one_change_a_line", `"${two.line.text}" names the approved change "${String((two.changes[0] as Item).title)}". ${status === 409 ? "Delete this draft and make a new one. " : ""}Start that line with the change's title, so the invoice counts toward it. If the line is for something else, give it another name.`.slice(0, 400));
  if (two) fail(status, "one_change_a_line", `"${two.line.text}" bills more than one approved change: ${two.changes.map((c) => String((c as Item).title)).join("; ")}. ${status === 409 ? "Delete this draft and make a new one that gives" : "Give"} each its own line, starting with its title.`.slice(0, 400));
}

/** Why a change on a draft can't be billed, and the way on */
function notOwedWords({ change, why }: NonNullable<ReturnType<typeof changeNotOwed>>) {
  const title = `"${String((change as Item).title)}"`;
  return `${why === "dropped" ? `${title} was dropped, so it can't be billed.` : why === "waiting" ? `The client hasn't approved ${title} as it stands, so it can't be billed.` : why === "free" ? `${title} was approved at no added cost, so it can't be billed.` : `${title} was approved before the price in force, which counts it already.`} Delete this draft and make a new one without it${why === "waiting" ? ", or have it approved first" : ""}. If the line is for something else, give it another name.`.slice(0, 400);
}


/** Refuse a draft that shouldn't be issued as things stand: asked for already, over what is left to bill or credit, or out of date */
function refuseToIssue(t: Tenant, it: Item, f: InvoiceFields, { on, items, forPhase, answering }: { on: Item | undefined; items: Item[]; forPhase: ReturnType<typeof phaseFor>; answering: boolean }) {
  sayOff({ id: it.id, createdAt: it.createdAt, fields: f }, items, 409);
  // Lines typed by hand, named for what they bill. They are issued that way
  const read = { ...f, ...workLines({ id: it.id, createdAt: it.createdAt, fields: f }, items) };
  // A change is billed as the client approved it, and it can have been dropped or edited since this was drafted
  const notOwed = changeNotOwed({ id: it.id, createdAt: it.createdAt, fields: f }, items);
  if (notOwed) fail(409, "change_not_owed", notOwedWords(notOwed));
  eachItsLine({ id: it.id, createdAt: it.createdAt, fields: f }, items, 409);
  // A final drafted before a change was approved would settle the work without it. One made since leaves it off knowingly
  const late = f.type === "final" ? unbilledChanges((forPhase?.items ?? []) as Item[]).find((c) => String((c.fields.agreed as { at?: string }).at) > it.createdAt && !read.lines.some((l) => l.ref === c.id)) : undefined;
  if (late) fail(409, "change_since", `"${late.title}" was approved after this draft was made. Delete it and make a new one, with a line for that change or without it to bill it later.`.slice(0, 400));
  // Two drafts can ask for the same money (a double click, or a second request for a deposit or the
  // final); once one is issued, the same ask is never issued again. Another phase can ask for the same, and one credited in
  // full asks for nothing any more
  const plain = (l: InvoiceFields["lines"]) => canonical(l.map(({ ref: _, off: _off, ...rest }) => rest)), same = (a: InvoiceFields["lines"], b: InvoiceFields["lines"]) => plain(a) === plain(b);
  const twin = (f.type === "deposit" || f.type === "final") && items.find((i) => i.kind === "invoice" && i.id !== it.id && (i.status === "issued" || i.status === "paid") && i.fields.type === f.type && phaseFor(i, items)?.decision.id === forPhase?.decision.id && creditRoomOn(i, items, true) > 0 && same(InvoiceFields.parse(i.fields).lines, f.lines));
  // Unless that much is still left to bill: another invoice for it was voided, or the work grew by the same amount
  // What is left never excuses a change asked for twice
  const changes = twin && InvoiceFields.parse(twin.fields).lines.some((l) => items.some((i) => i.id === l.ref && i.kind === "change"));
  const decision = f.type === "final" && !changes ? forPhase?.decision : undefined;
  const stillOwed = decision && finalLines(decision as never, items).reduce((n, l) => n + lineCents(l), 0) >= f.lines.reduce((n, l) => n + lineCents(l), 0);
  if (twin && !stillOwed) fail(409, "duplicate", `${String(twin.fields.number)} already asks for exactly this. Delete this draft instead of issuing it.`);
  // A credit issued can't take its invoice below nothing, with the credits already issued counted
  if (f.type === "credit") {
    // Its invoice can have been voided since the credit was drafted
    if (on?.status === "void") fail(409, "not_open", `${String(on.fields.number)} is void, so there is nothing to credit. Delete this draft.`);
    if (on) notWhileCharging(on);
    // The bank payment on its way would leave the client having paid more than the invoice asks
    const onWay = on && !answering ? clearingOn(on, items) : 0;
    if (on && onWay > 0 && Math.abs(invoiceTotal(f)) > payableOn(on, items)) fail(409, "money_moving", `A bank payment of ${money(onWay)} is on its way for ${String(on.fields.number)}, so ${payableOn(on, items) > 0 ? `only ${money(payableOn(on, items))} can be credited now` : "it can't be credited now"}. Once it clears, issue this credit and send the money back.`);
    if (on && Math.abs(invoiceTotal(f)) > creditRoomOn(on, items, true)) fail(409, "over_credit", `${String(on.fields.number)} has ${money(creditRoomOn(on, items, true))} left to credit. This credit is more than that.`);
  }
  // An invoice asks for money. One that comes to nothing would sit open with nothing to pay, and one below nothing would
  // read as money given back while the next invoice for the work bills it again: that is a credit's job
  if (f.type !== "credit" && invoiceTotal(f) <= 0) fail(409, "nothing_due", `This comes to ${money(invoiceTotal(f))}, so there is nothing to pay on it. To take money off an issued invoice, make a credit.`);
  // A free account can't pay online or save a card, so an invoice there couldn't be settled from it
  if (f.type !== "credit" && isProspect(t)) fail(409, "promote_first", `${t.name} is a free account, which can't pay an invoice. Make it a client in Clients, then issue this.`);
  if (mixesPhases(f, items)) fail(409, "one_phase", ONE_PHASE);
  if (f.sourceHours) {
    const billed = f.sourceHours.some((source) => items.some((item) => item.id === source.id && Boolean(item.fields.invoiceId)));
    const changed = f.sourceHours.some((source) => !items.some((item) => item.id === source.id && item.version === source.version));
    const decisionNow = forPhase?.decision;
    const currentCents = decisionNow ? finalLines(decisionNow as never, items).reduce((n, line) => n + lineCents(line), 0) : -1;
    if (!billed && (changed || currentCents !== f.sourceCents)) fail(409, "stale_estimate", "The hours or estimate changed since this invoice was drafted. Delete it and make a new invoice.");
  }
  // A draft's lines count what was invoiced when it was made. Another invoice issued since, or in the seconds it was being
  // made, can leave less to bill than it asks for
  const over = overBilled(read, items.filter((i) => i.id !== it.id), new Date(Date.parse(it.createdAt) - 5_000).toISOString(), { id: it.id, createdAt: it.createdAt });
  if (over) fail(409, "already_billed", overWords(over, Boolean(read.typed)));
  // A deposit its lines call paid, whose payment was taken back since
  const unpaid = items.find((i) => i.kind === "invoice" && i.fields.number && balanceOf(i, items) > 0 && f.lines.some((l) => l.text.includes(`the deposit on ${String(i.fields.number)}, paid`)));
  if (unpaid) fail(409, "deposit_unpaid", `This draft says ${String(unpaid.fields.number)} was paid, and it's owed again. Delete this draft and make a new one.`);
  const receipt = overReceipt(f, items.filter((i) => i.id !== it.id));
  if (receipt) fail(409, "over_receipt", `"${String(receipt.purchase.title ?? "")}" cost ${money(receipt.costCents)} by its receipt, and with this draft ${money(receipt.billsCents)} is billed for it. A purchase is billed at what neon1 paid. Delete this draft and make a new one.`.slice(0, 400));
  const twice = changeBilledTwice(read, items.filter((i) => i.id !== it.id));
  if (twice && !twice.by) fail(409, "already_billed", `This asks for more on "${String((twice.change as Item).title)}" than the client agreed to. Lower that line, or have the client approve the new amount.`);
  if (twice) fail(409, "already_billed", `${String(twice.by?.fields.number)} already bills "${String((twice.change as Item).title)}". Take that line off this draft, then issue it.`);
  // A credit on a voided invoice comes off the invoice that bills that work again
  if (f.type !== "credit" && creditedLines(f.lines, items).length) fail(409, "credited", "Part of this was credited on an invoice voided since. Delete this draft and make a new one, which takes the credit off.");
  // The other way round, one voided since leaves more to bill than a draft that took it off asks for
  // A typed line that takes off what was billed is read as one 1NEON worked out
  const voided = voidedSince(f.lines.some((l) => l.off === "billed") ? { ...read, sawIssued: f.sawIssued } : f, items.filter((i) => i.id !== it.id), it.createdAt);
  const deposit = refundedDeposit(read, items.filter((i) => i.id !== it.id));
  if (deposit) fail(409, "under_billed", `The deposit on ${String(deposit.fields.number)} was refunded, and this draft asks for less than is left to bill. Delete it and make a new one. To charge less, take it off as a discount.`);
  if (voided) fail(409, "under_billed", `${String(voided.fields.number)} was voided after this draft was made, so this draft asks for less than is left to bill. Delete it and make a new one.`);
  if (spentAlready(f, items.filter((i) => i.id !== it.id))) fail(409, "already_given", "This is more than is owed back, or it was already refunded or taken off. Delete this draft, or make it a discount.");
  return read;
}


/**
 * Issue a draft: number it (INV-0039-01), address it, set the due date in the organization's time
 * zone, and hash what it says. From here it is a record; the client sees it and is told. With a saved
 * method, the invoice is charged to it AUTOPAY_NOTICE_DAYS business days later, or today when
 * `chargeNow` (a quick fix's handover), and that day is its due date.
 * A credit that answers something on its invoice (`answers`) is made, issued, and answered in one write, from the copy
 * of the invoice the answer was given on: all of it is saved or none is, so trying again can't credit twice.
 * When another invoice of the project took the same number first, it is worked out again (`again` counts the tries)
 */
export async function issueInvoice(k: K, t: Tenant, p: Project, it: Item, by: string, today: string, opts: { chargeNow?: boolean; answers?: { version: number; with: (invoice: Item, credit: Item, left: number) => { invoice: Item; audit: WriteOp } }; again?: number } = {}): Promise<Item> {
  const { repo, cfg } = k;
  const f = InvoiceFields.parse(it.fields);
  // The invoice a credit is on, read before the items its balance comes from (see writePayment)
  const on = f.type === "credit" && f.appliesTo ? await repo.getItem(p.tenantId, p.id, f.appliesTo) : undefined;
  const items = await repo.listItems(p.tenantId, p.id);
  // A draft from before discounts stopped naming other credits
  if (f.type === "credit" && !f.refund) f.lines = asDiscount(f.lines, items);
  // The phase it bills: the project's one decision, or with a further phase added, the one this invoice is for
  const forPhase = phaseFor(it, items);
  const read = refuseToIssue(t, it, f, { on, items, forPhase, answering: Boolean(opts.answers) });
  // Numbered under the project's proposal number, or its key when it has no proposal yet
  const first = revisions(items)[0];
  const base = first ? proposalNumber(first.p.number) : p.key;
  const seq = items.filter((i) => i.kind === "invoice" && i.fields.number).length + 1;
  // Billed to the party that signed the agreement: its legal name and address as given then
  const party = (t.agreements ?? []).filter((a) => a.party).at(-1)?.party;
  const bill = await repo.getBillDetails(p.tenantId);
  // Addressed to the one person asked to pay it
  const to = (await payers(repo, cfg, t))(p);
  const ts = now();
  const method = awaitsAcceptance(p, items, f.type, it) ? undefined : chargeable(t, f.type, invoiceTotal(f), today);
  const chargeOn = method ? (opts.chargeNow ? today : plusBusinessDays(today, AUTOPAY_NOTICE_DAYS)) : undefined;
  const autopay = method && chargeOn ? Autopay.parse({ on: chargeOn, method: methodLabel(method), pm: method.id, status: "scheduled", tries: 0 }) : undefined;
  const issued = InvoiceFields.parse({
    ...read, sawIssued: undefined, changesApart: read.type === "final" ? true : undefined, number: invoiceNumber(base, seq), issuedAt: ts, issuedBy: by, dueDate: chargeOn ?? plusDays(today, f.termsDays),
    billTo: { org: party?.legalName || t.name, address: party?.address || undefined, name: to?.name || undefined, email: bill.payablesEmail || to?.email, po: bill.poNumber || undefined }, autopay,
  });
  issued.hash = await sha256Hex(canonical({ ...issued, hash: undefined, total: invoiceTotal(issued) }));
  const next: Item = { ...it, title: `${issued.type === "credit" ? "Credit" : "Invoice"} ${issued.number}`, status: "issued", fields: issued, version: it.version + 1, updatedAt: ts, updatedBy: by };
  // Hours this invoice bills are a record from here on: each is marked with the invoice, and stays
  // as logged (an invoice for the work bills every hour logged so far, less what was asked before)
  const agreed = forPhase?.decision;
  const billsHours = (issued.type === "final" || issued.type === "progress") && Boolean(agreed) && priceOf((agreed!.fields.terms ?? {}) as PriceTerms)?.kind === "estimate";
  // Only hours logged by the draft's last edit: hours logged since aren't in its lines, so the next invoice bills them
  // Hours a voided invoice billed are free again, also when voiding couldn't unmark every one
  const gone = new Set(items.filter((i) => i.kind === "invoice" && i.status === "void").map((i) => i.id));
  const unbilled = (h: Item) => !h.fields.invoiceId || gone.has(String(h.fields.invoiceId));
  const hours = billsHours ? forPhase!.items.filter((i) => i.kind === "time" && unbilled(i) && !i.fields.noCharge && i.createdAt <= it.updatedAt) : [];
  const stamp = (h: Item): Item | undefined => (unbilled(h) ? { ...h, fields: { ...h.fields, invoiceId: it.id }, version: h.version + 1, updatedAt: ts, updatedBy: by } : undefined);
  // A credit moves its invoice on, as a payment does, and settles it when nothing is left owing
  const after = [...items.filter((i) => i.id !== it.id), next];
  if (opts.answers && (on?.status !== "issued" || on.version !== opts.answers.version || payableOn(on, items) < Math.abs(invoiceTotal(issued)))) fail(409, "conflict", "This invoice changed since you opened it.", on);
  const credited: Item | undefined = on && { ...on, ...(on.status === "issued" && balanceOf(on, after) === 0 ? { status: "paid", completedAt: ts } : {}), version: on.version + 1, updatedAt: ts, updatedBy: by };
  const answer = opts.answers && credited ? opts.answers.with(credited, next, payableOn(on!, after)) : undefined;
  const touched = answer?.invoice ?? credited;
  // What is left to bill rests on the credits that count toward it (creditCounts). Each moves on with this invoice, so one being voided meanwhile is refused
  const refunds = issued.type === "credit" ? [] : (forPhase?.items ?? []).filter((i) => i.kind === "invoice" && i.status === "issued" && i.fields.type === "credit" && creditCounts(i, items)).slice(0, 89);
  // So does a deposit: a refund of it recorded meanwhile, or one that fails, changes what is left to bill
  if (issued.type !== "credit") refunds.push(...(forPhase?.items ?? []).filter((i) => i.kind === "invoice" && i.id !== it.id && i.fields.type === "deposit" && (i.status === "issued" || i.status === "paid")).slice(0, 89 - refunds.length));
  // And a change it bills: dropped or edited meanwhile, it isn't owed as it was
  const changes = new Set(issued.type === "credit" ? [] : issued.lines.map((l) => l.ref));
  refunds.push(...items.filter((i) => i.kind === "change" && changes.has(i.id)).slice(0, 89 - refunds.length));
  const room = 89 - refunds.length;
  const total = money(invoiceTotal(issued));
  const charge = autopay ? (opts.chargeNow ? `. Charged to ${autopay.method} now` : `. ${autopay.method} is charged that day unless you choose to pay another way`) : "";
  // One transaction holds the invoice (and the invoice a credit is on, or the credits it counts) and its first hours, up to 89 in all; the rest follow (markHours)
  const number = must(issued.number, "the invoice's number");
  const save = () => repo.table.write([repo.itemOp(next, opts.answers ? { create: true } : { version: it.version }), repo.invoiceNumberOp(next, number), ...(touched && on ? [repo.itemOp(touched, { version: on.version })] : []), ...(answer ? [answer.audit] : []), ...refunds.map((r) => repo.itemOp({ ...r, version: r.version + 1 }, { version: r.version })), ...hours.slice(0, room).map((h) => repo.itemOp(must(stamp(h), "an hour still to be billed"), { version: h.version })), repo.auditOp({ tenantId: p.tenantId, actorId: by, action: "invoice.issued", target: it.id, summary: issued.type === "credit"
      // A credit takes money off an invoice: nothing is due on it, so it never reads as a bill
      ? `${p.key}: issued credit ${issued.number} for ${money(Math.abs(invoiceTotal(issued)))}${on ? ` against ${String(on.fields.number)}` : ""}`
      : `${p.key}: issued ${issued.number} for ${total}${issued.dueDate ? `, due ${longDay(issued.dueDate)}` : ""}${charge}` })]);
  try {
    await (on ? withPagesClosed(k, on, items, save) : save());
  } catch (e) {
    const again = (opts.again ?? 0) + 1;
    const moved = async () => (await Promise.all(refunds.map((r) => repo.getItem(r.tenantId, r.projectId, r.id)))).some((r, n) => r?.version !== refunds[n]?.version);
    const lost = e instanceof StoreBusyError || (e instanceof ConflictError && ((await repo.invoiceNumberTaken(next, number)) || (await moved())));
    // The same draft sent twice is issued once: the second is told, not worked out again
    if (!lost || again > 8 || (!opts.answers && (await repo.getItem(p.tenantId, p.id, it.id))?.version !== it.version)) throw e;
    await new Promise((r) => setTimeout(r, Math.random() * 20 * 2 ** Math.min(again, 5)));
    return issueInvoice(k, t, p, it, by, today, { ...opts, again });
  }
  await keep(k, `t/${p.tenantId}/p/${p.id}/invoices/${issued.number}.json`, next);
  await markHours(k, hours.slice(room), stamp);
  // Settled by this credit: what is held on the card for it isn't needed
  if (touched?.status === "paid") await freeHold(k, touched);
  // Not charged before acceptance, so a card hold from an earlier acceptance isn't kept either
  if (awaitsAcceptance(p, items, f.type, next)) return freeHold(k, next);
  return next;
}


/**
 * Mark or unmark the hours that don't fit in an invoice's own write. The invoice is saved by then, so one that can't be
 * saved is logged, never thrown: a write that fails is tried again hour by hour, each as it stands
 */
export async function markHours(k: K, hours: Item[], to: (h: Item) => Item | undefined) {
  const { repo } = k;
  const op = (h: Item) => { const next = to(h); return next ? [repo.itemOp(next, { version: h.version })] : []; };
  for (let at = 0; at < hours.length; at += 90) {
    const some = hours.slice(at, at + 90);
    try { await repo.table.write(some.flatMap(op)); } catch {
      for (const h of some) await settling(async () => {
        const now = await repo.getItem(h.tenantId, h.projectId, h.id);
        const ops = now ? op(now) : [];
        if (ops.length) await repo.table.write(ops);
      }).catch((e) => console.error(JSON.stringify({ level: "error", message: "hours not marked with their invoice", item: h.id, error: String(e).slice(0, 200) })));
    }
  }
}


/**
 * Record money Stripe already moved. `once` reads everything afresh and writes; when another payment, credit, or answer
 * reached the invoice first, it reads again and settles on what that left. Money is never dropped quietly: when every
 * try loses, it throws, so Stripe sends the event again
 */
export async function settling<T>(once: () => Promise<T>): Promise<T> {
  for (let attempt = 0; ; attempt++) {
    try { return await once(); } catch (e) {
      if (attempt >= 5 || !(e instanceof ConflictError || e instanceof StoreBusyError)) throw e;
      await new Promise((r) => setTimeout(r, Math.random() * 40 * 2 ** attempt));
    }
  }
}


// The payment item a charge's intent writes to, so the charge and Stripe's later events find the same one
export const stripePaymentId = (tenantId: string, intent: string) => `i_s${replayKey(`${tenantId}|${intent}`)}`;


/**
 * Record what a charge to a saved method did, once, from the charge itself or from Stripe's event,
 * whichever comes first: the payment (received, a bank debit on its way, or refused) and the invoice's
 * automatic charge moving on. A refused charge is tried again AUTOPAY_RETRY_DAYS business days later
 * when retryable says so; otherwise the invoice waits to be paid another way. `skip` is asked about a payment not
 * recorded here yet: true leaves it out. Returns the payment only when this call wrote it
 */
export async function recordCharge(k: K, tenantId: string, projectId: string, invoiceId: string, r: { intent: string; status: "succeeded" | "processing" | "failed"; amountCents: number; kind?: "card" | "ach"; code?: string; hold?: boolean }, today: string, skip?: (invoice: Item) => Promise<boolean>) {
  const { repo } = k;
  return settling(async () => {
    const p = await repo.getProject(tenantId, projectId);
    const invoice = await repo.getItem(tenantId, projectId, invoiceId);
    if (!p || !invoice || invoice.kind !== "invoice" || r.amountCents <= 0) return undefined;
    const pid = stripePaymentId(tenantId, r.intent);
    const had = await repo.getItem(tenantId, projectId, pid);
    const status = r.status === "succeeded" ? "done" : r.status === "processing" ? "pending" : "failed";
    // A received or refused payment is a record and stays; one on its way only moves on
    if (had && (had.status !== "pending" || status === "pending")) return undefined;
    if (!had && status !== "failed" && (await skip?.(invoice))) return undefined;
    const f = InvoiceFields.parse(invoice.fields);
    // A card hold that was refused took nothing and isn't the invoice's charge, which can be running now
    if (status === "failed" && (r.hold || f.hold?.intent === r.intent)) return undefined;
    const ap = f.autopay;
    const tries = Math.max(ap?.tries ?? 0, 1);
    const method = (had?.fields.method as PaymentFields["method"] | undefined) ?? r.kind ?? (ap?.method.includes("bank") ? "ach" : "card");
    const label = ap?.method ?? (method === "ach" ? "the bank account" : "the card");
    // A client who chose to pay another way meanwhile isn't charged again
    const off = status === "failed" && (ap?.status === "off" || ap?.off?.why === "removed");
    const retryOn = status === "failed" && !off && retryable(tries, r.code) ? plusBusinessDays(today, AUTOPAY_RETRY_DAYS) : undefined;
    const patch: Partial<InvoiceFields> | undefined = ap ? {
      ...(status === "done" && f.hold?.status === "held" && f.hold.intent === r.intent ? { hold: { ...f.hold, status: "captured" } } : {}),
      autopay: Autopay.parse({ ...ap, tries, status: status === "done" ? "done" : status === "pending" ? "started" : off ? "off" : retryOn ? "scheduled" : "failed", asked: undefined, since: undefined, on: retryOn ?? ap.on, last: { at: now(), intent: r.intent, reason: status === "failed" ? failureWords(r.code) : undefined } }),
    } : undefined;
    const number = String(f.number);
    // A dispute answered, or a payment reversed, while the charge was under way can leave more to take than it asked for
    const more = retryOn ? undisputedOn(invoice, (await repo.listItems(tenantId, projectId)).filter((i) => i.id !== pid)) : 0;
    const said = status === "pending" ? `${p.key}: a bank payment of ${money(r.amountCents)} on ${number} was started from ${label}. It takes a few business days to clear`
      : status === "failed" ? `${p.key}: the charge of ${money(r.amountCents)} to ${label} on ${number} didn't go through. ${failureWords(r.code)}. ${retryOn ? `It's tried again on ${longDay(retryOn)}${more > r.amountCents ? `, for ${money(more)} in all` : ""}, or you can pay another way` : "Pay it from the invoice another way"}`
      : undefined;
    return (await writePayment(k, p, invoice, {
      id: pid, status, was: had, amountCents: r.amountCents, method, ref: r.intent,
      receivedAt: status === "failed" && had ? String(had.fields.receivedAt) : today,
      startedAt: had ? String(had.fields.startedAt ?? had.fields.receivedAt) : status === "done" ? undefined : today,
      // v0.29.1 reads a session on every Stripe payment, so a rollback needs one here too
      by: "stripe", stripe: { session: r.intent, intent: r.intent }, patch, said,
    })).payment;
  });
}


/** What became of the last try on this invoice whose answer never came; undefined when Stripe never made it */
async function findLost(k: K, invoice: Item) {
  const f = InvoiceFields.parse(invoice.fields), pay = k.d.payments;
  if (!f.autopay?.asked || !pay) return undefined;
  // A hold once taken is marked so when it's recorded, and isn't found again
  const taken = f.hold?.status === "held" ? await pay.lookup({ intent: f.hold.intent }) : undefined;
  const was = taken?.status === "succeeded" ? taken : await pay.lookup(f.autopay.asked);
  return was?.intent && was.status !== "held" ? { intent: was.intent, status: was.status, amountCents: was.amountCents, code: was.code } : undefined;
}

/**
 * Before a person pays an invoice another way, records a payment, or voids it: not while it's being charged, and not
 * past a charge that went through (or is on its way) without its answer. Stripe out of reach doesn't hold up neon1's own
 * records, but a payment at Stripe waits (`paying`), since it could be the second. False when Stripe couldn't be asked
 */
export async function nothingLost(k: K, invoice: Item, today: string, paying = false) {
  notWhileCharging(invoice);
  let asked = true;
  const was = await findLost(k, invoice).catch((e) => {
    console.error(JSON.stringify({ level: "error", message: "autopay lookup failed to run", invoice: invoice.id, error: String(e).slice(0, 200) }));
    if (paying) fail(503, "stripe_unreachable", "Stripe can't be reached to check an earlier charge for this invoice, so it can't be paid yet. Try again in a few minutes.");
    asked = false;
    return undefined;
  });
  if (!was) return asked;
  await recordCharge(k, invoice.tenantId, invoice.projectId, invoice.id, was, today);
  fail(409, "charge_found", `The charge of ${money(was.amountCents)} to ${InvoiceFields.parse(invoice.fields).autopay!.method} ${was.status === "failed" ? "didn't go through" : was.status === "processing" ? "is on its way" : "went through"} after all. Check what is left on the invoice, then choose again.`);
}


/** The invoice's payment pages, without those whose payment is recorded here */
async function pagesOf(k: K, invoiceId: string, items: Item[]) {
  return (await k.d.payments!.pages(invoiceId)).filter((page) => !items.some((i) => i.kind === "payment" && (i.fields.stripe as { session?: string } | undefined)?.session === page.id));
}

/**
 * Close these payment pages. True when one was already paid on: Stripe has the money, and its event is on the way. One page
 * that fails doesn't hide the others: it throws only once every page was tried and none was paid on
 */
async function closePages(k: K, pages: PaymentPage[]) {
  const tried = await Promise.allSettled(pages.map(async (page) => page.status === "complete" || !(await k.d.payments!.closePage(page.id))));
  const paid = tried.some((r) => r.status === "fulfilled" && r.value), failed = tried.find((r) => r.status === "rejected");
  if (failed && !paid) throw failed.reason;
  return paid;
}

const paidOn = (invoice: Item) => fail(409, "payment_found", `A payment was just made on ${String(invoice.fields.number)}, and it isn't recorded yet. Check the invoice again in a few minutes.`);

/**
 * Leave the page just made as the invoice's only one, so it can't be paid twice: earlier pages are closed. The page isn't
 * handed over when an earlier one was paid on or can't be closed. Of two made at the same moment, the newest stays
 */
export async function onlyPage(k: K, invoice: Item, id: string, items: Item[]) {
  const pay = k.d.payments!;
  const drop = () => pay.closePage(id).catch(() => undefined);
  let paid = false, newer = false;
  try {
    const pages = (await pagesOf(k, invoice.id, items)).sort((a, b) => b.created - a.created || (a.id < b.id ? 1 : -1));
    const mine = pages.findIndex((x) => x.id === id);
    // A newer page belongs to a request that closes this one itself, and may have already
    newer = mine < 0 || pages.slice(0, mine).some((x) => x.status === "open");
    paid = pages.some((x) => x.status === "complete") || (!newer && (await closePages(k, pages.filter((x) => x.id !== id))));
  } catch (e) {
    console.error(JSON.stringify({ level: "error", message: "couldn't close the invoice's earlier payment page", invoice: invoice.id, error: String(e).slice(0, 200) }));
    await drop();
    fail(503, "stripe_unreachable", "An earlier payment page for this invoice couldn't be closed, so a new one can't open yet. Try again in a few minutes.");
  }
  if (!paid && !newer) return;
  await drop();
  if (paid) paidOn(invoice);
  fail(409, "page_replaced", "A payment page for this invoice was opened somewhere else at the same moment. Pay there, or choose Pay again here.");
}

/**
 * Before an invoice's record goes (a reset): nothing may be on its way to it, since money that arrives later would have
 * no invoice. Refuses while a payment, a charge, or a hold is open; closes its payment pages; and unlike withPagesClosed,
 * waits when Stripe can't be asked
 */
export async function nothingMoving(k: K, invoice: Item, items: Item[], today: string) {
  const number = String(invoice.fields.number ?? "A draft invoice");
  refuseHeld(invoice, today);
  if (invoice.status !== "issued") return;
  if (items.some((i) => i.kind === "payment" && i.status === "pending" && i.fields.invoiceId === invoice.id)) fail(409, "money_moving", `A bank payment is on its way for ${number}. Wait until it clears.`);
  await nothingLost(k, invoice, today, true);
  if (!k.d.payments) return;
  const paid = await pagesOf(k, invoice.id, items).then((pages) => closePages(k, pages)).catch((e) => {
    console.error(JSON.stringify({ level: "error", message: "couldn't close the invoice's payment page", invoice: invoice.id, error: String(e).slice(0, 200) }));
    return fail(503, "stripe_unreachable", `Stripe can't be reached to close the payment page of ${number}. Try again in a few minutes.`);
  });
  if (paid) paidOn(invoice);
}

/**
 * Save something that changes what an invoice asks for (a void, a payment recorded by hand, a credit, a dispute) with no
 * payment page left open for the old amount. Pages are closed before, so one just paid on stops the change, and once more after, for a
 * page opened in between. Stripe out of reach doesn't hold up neon1's own records: a payment that still comes is recorded
 */
export async function withPagesClosed<T>(k: K, invoice: Item, items: Item[], save: () => Promise<T>): Promise<T> {
  if (!k.d.payments) return save();
  const close = () => pagesOf(k, invoice.id, items).then((pages) => closePages(k, pages)).catch((e) => {
    console.error(JSON.stringify({ level: "error", message: "couldn't close the invoice's payment page", invoice: invoice.id, error: String(e).slice(0, 200) }));
    return false;
  });
  if (await close()) paidOn(invoice);
  const saved = await save();
  await close();
  return saved;
}


/** When charges could last run again: the end of a pause, or the organization turned back on or restored */
export const resumedAt = (t: Pick<Tenant, "off" | "reopenedAt">, pauseEnded: string | undefined) =>
  [pauseEnded, t.reopenedAt, t.off && !offNow(t.off) ? t.off.until : undefined].filter(Boolean).sort().at(-1);


/** Did this scheduled charge's day pass while nothing could be charged (`resumed`, when that ended)? */
export const heldByPause = (ap: { on: string; held?: string | undefined }, issuedAt: string | undefined, resumed: string | undefined, timeZone: Tenant["timeZone"]) =>
  Boolean(ap.held) || Boolean(resumed && ap.on <= todayIn(timeZone, new Date(resumed)) && !((issuedAt ?? "") > resumed));

/**
 * An invoice with its charge to the saved method no sooner than the usual notice from today, for when more of it is owed
 * than the client was told: neon1 answered a dispute, or voided the credit it answered with. Undefined when no charge is
 * to come (`resumed` as in heldByPause). A second try keeps the invoice's own due date. When the method is gone or has
 * expired, the charge is turned off, as it would be on its day, and there is no `on`
 */
export function chargeLater(t: Tenant, invoice: Item, today: string, resumed: string | undefined, at: string): { invoice: Item; on?: string; method?: string } | undefined {
  const f = InvoiceFields.parse(invoice.fields), ap = f.autopay, m = t.payMethod;
  if (ap?.status !== "scheduled" || ap.off || heldByPause(ap, f.issuedAt, resumed, t.timeZone)) return undefined;
  if (!m || cardExpired(m, today)) return { invoice: { ...invoice, fields: { ...invoice.fields, dueDate: dueUncharged(f, t.timeZone), autopay: { ...ap, status: "off", off: { by: "system", name: "1NEON", at, why: "removed" } } } } };
  const on = laterDay(ap.on, plusBusinessDays(today, AUTOPAY_NOTICE_DAYS)), method = methodLabel(m);
  return { invoice: { ...invoice, fields: { ...invoice.fields, ...(on === ap.on || ap.tries ? {} : { dueDate: on }), autopay: { ...ap, on, method, pm: m.id } } }, on, method };
}

/** Turned off, archived, on legal hold, being reset (its invoices are about to be put away), or 1NEON paused: no automatic charge is made */
export const chargesHeld = async (k: K, t: Tenant) => t.status === "archived" || Boolean(t.hold) || Boolean(t.resetting) || offNow(t.off) || Boolean(await activePause(k));


/**
 * Charge one invoice's undisputed balance to the organization's saved method, if its automatic charge
 * is due. The invoice is marked "charging" first, under its version, so two passes never ask Stripe
 * twice; the try's own idempotency key covers a pass that dies mid-way. Returns what happened
 */
export async function chargeInvoice(k: K, t: Tenant, p: Project, invoiceId: string, today: string, opts: { stale?: string } = {}): Promise<"charged" | "started" | "failed" | "waiting" | "off" | "skipped" | "error"> {
  const { repo, d } = k;
  const pay = d.payments;
  const invoice = await repo.getItem(t.id, p.id, invoiceId);
  if (!pay || !invoice || invoice.kind !== "invoice" || invoice.status !== "issued") return "skipped";
  const f = InvoiceFields.parse(invoice.fields);
  const ap = f.autopay;
  const stuck = ap?.status === "charging" && opts.stale && (ap.since ?? invoice.updatedAt) < opts.stale;
  if (!ap || (ap.status !== "scheduled" && !stuck) || ap.on > today) return "skipped";
  const ts = now();
  // What the client is told of a change (`told`) lands with it or not at all
  const write = (autopay: Autopay, from: Item, more: Record<string, unknown> = {}, told: WriteOp[] = []) => repo.table.write([repo.itemOp({ ...from, fields: { ...from.fields, ...more, autopay }, version: from.version + 1, updatedAt: ts, updatedBy: "system" }, { version: from.version }), ...told]);
  // The last answer never came: what Stripe did with that try counts before anything is asked again
  if (ap.asked) {
    try {
      const was = await findLost(k, invoice);
      if (was) await recordCharge(k, t.id, p.id, invoice.id, was, today);
      if (was) return was.status === "succeeded" ? "charged" : was.status === "processing" ? "started" : "failed";
    } catch (e) {
      console.error(JSON.stringify({ level: "error", message: "autopay lookup failed to run", invoice: invoice.id, error: String(e).slice(0, 200) }));
      return "error";
    }
  }
  // A stale claim can outlive the worker that would have returned it
  if (ap.off?.why === "removed") {
    await write({ ...ap, status: "off", asked: undefined, since: undefined }, invoice);
    return "off";
  }
  // Nothing new is taken while the organization is shut or 1NEON is paused: the charge waits, still scheduled
  if (await chargesHeld(k, t)) return "waiting";
  // A charge whose day passed during a pause, or while the organization was off or archived, doesn't run with all the others when it ends: neon1 releases each one
  const resumed = resumedAt(t, (await pauseSpans(k, ts)).at(-1)?.to);
  if (heldByPause(ap, f.issuedAt, resumed, t.timeZone)) {
    if (!ap.held) await repo.table.write([repo.itemOp({ ...invoice, fields: { ...invoice.fields, autopay: { ...ap, held: ts } }, version: invoice.version + 1, updatedAt: ts, updatedBy: "system" }, { version: invoice.version }), repo.auditOp({ tenantId: t.id, actorId: "system", action: "invoice.autopay_held", target: invoice.id, summary: `${p.key}: the charge on ${String(f.number)} came due while charges were stopped, so it waits until neon1 charges it` })]);
    return "waiting";
  }
  // The method was removed or has expired since: the invoice is paid another way
  const m = t.payMethod;
  if (!m || cardExpired(m, today)) {
    // Without its charge the invoice is due on the agreement's terms
    await write({ ...ap, status: "off", off: { by: "system", name: "1NEON", at: ts, why: "removed" } }, invoice, { dueDate: dueUncharged(f, t.timeZone) }, [repo.auditOp({ tenantId: t.id, actorId: "system", action: "invoice.autopay_off", target: invoice.id, summary: `${p.key}: ${String(f.number)} won't be charged automatically: ${m ? `${methodLabel(m)} has expired` : "no card or bank account is saved"}. Pay it from the invoice` })]);
    await freeHold(k, invoice);
    return "off";
  }
  const items = await repo.listItems(t.id, p.id);
  // Only the undisputed part, less a bank payment already on its way
  const amount = undisputedOn(invoice, items);
  if (balanceOf(invoice, items) <= 0) {
    await write({ ...ap, status: "done" }, invoice);
    await freeHold(k, invoice);
    return "skipped";
  }
  // A quick fix whose work isn't accepted (a handover step added since, say) waits
  if (awaitsAcceptance(p, items, f.type, invoice)) return "waiting";
  // Accepted, or its revised proposal approved, only after its day had passed: it shows a new day first, with the usual
  // notice. So does one whose dispute was answered on its day or after it, which the answer normally sees to (chargeLater),
  // and a try that never answered on an invoice given more days since (the credit that had settled it was voided)
  const released = releasedAt(p, items, f.type, invoice);
  if (amount > 0 && ((released && todayIn(t.timeZone, new Date(released)) > ap.on) || answeredSince(ap.on, duePartsOn(invoice, items)) || (stuck && f.dueDate && f.dueDate > today))) {
    const on = plusBusinessDays(today, AUTOPAY_NOTICE_DAYS);
    await repo.table.write([repo.itemOp({ ...invoice, fields: { ...invoice.fields, dueDate: on, autopay: { ...ap, on, ...(stuck ? { status: "scheduled", tries: ap.tries - 1, since: undefined, asked: undefined } : {}) } }, version: invoice.version + 1, updatedAt: ts, updatedBy: "system" }, { version: invoice.version }), repo.auditOp({ tenantId: t.id, actorId: "system", action: "invoice.autopay_set", target: invoice.id, summary: `${p.key}: ${money(amount)} on ${String(f.number)} is charged to ${methodLabel(m)} on ${longDay(on)}, unless you choose to pay another way` })]);
    return "waiting";
  }
  // Everything left is disputed (or already on its way): wait for the answer
  if (amount <= 0) {
    // A try that never answered gives way, and is made again once the dispute is answered
    if (stuck) await write({ ...ap, status: "scheduled", tries: ap.tries - 1, since: undefined, asked: undefined }, invoice);
    return "waiting";
  }
  const tries = stuck ? ap.tries : ap.tries + 1;
  const key = `ap-${invoice.id}-${ap.run ? `r${ap.run}-` : ""}${tries}`;
  const charging = Autopay.parse({ ...ap, held: undefined, status: "charging", tries, method: methodLabel(m), pm: m.id, since: ts, asked: { key, customer: m.customer } });
  try { await write(charging, invoice); } catch { return "skipped"; }
  // What the try came to, saved on the invoice as it stands by then: a payment can have reached it meanwhile
  // Stripe's own event can also have settled the charge first, and then what it said stays
  const after = (to: Partial<Autopay>, more?: Record<string, unknown>, told?: WriteOp[]) => settling(async () => {
    const on = await repo.getItem(t.id, p.id, invoice.id);
    const ap = on && InvoiceFields.parse(on.fields).autopay;
    if (!on || !ap) return;
    // A client can remove the method while this try is waiting for payment pages to close
    const next = ap.status === "charging" ? { ...ap, ...to } : ap;
    if (next.status === "scheduled" && next.off?.why === "removed") next.status = "off";
    await write(next, on, more, told);
  });
  // A payment page the client still has open is closed first, so it can't be paid as well. One already paid on, that Stripe
  // hasn't reported yet, is the payment: this waits for it
  try {
    if (await closePages(k, await pagesOf(k, invoice.id, items))) {
      await after({ status: "scheduled", tries: tries - 1, since: undefined, asked: undefined });
      return "waiting";
    }
  } catch (e) {
    // Nothing was asked for yet, so the next pass starts over
    console.error(JSON.stringify({ level: "error", message: "autopay couldn't close the invoice's payment page", invoice: invoice.id, error: String(e).slice(0, 200) }));
    await after({ status: "scheduled", tries: tries - 1, since: undefined, asked: undefined }).catch(() => undefined);
    return "error";
  }
  // Closing payment pages or releasing a card hold can outlast a change to access or consent.
  // Give back the unspent try before waiting for the next pass.
  const canTake = async () => {
    const current = await repo.getTenant(t.id);
    if (current && current.payMethod?.id === m.id && !(await chargesHeld(k, current))
      && !(await repo.table.get("CONFIG", UNREAD))
      && !heldByPause(ap, f.issuedAt, resumedAt(current, (await pauseSpans(k, now())).at(-1)?.to), current.timeZone)) return true;
    await after({ status: "scheduled", tries: tries - 1, since: undefined, asked: undefined });
    return false;
  };
  let r: ChargeResult | undefined;
  // A quick fix's card hold covers the reviewed total when it still stands: take that much from it.
  // A total over the hold, or a hold that lapsed, frees it and charges the invoice afresh
  const hold = f.hold?.status === "held" ? f.hold : undefined;
  if (hold) {
    const fits = amount <= hold.amountCents && today <= hold.until && hold.pm === m.id;
    try {
      if (fits && !(await canTake())) return "waiting";
      if (fits) r = await pay.capture(hold.intent, amount);
      if (!r || r.status !== "succeeded") {
        await pay.release(hold.intent);
        r = undefined;
      }
    } catch (e) {
      console.error(JSON.stringify({ level: "error", message: "autopay hold capture failed to run", invoice: invoice.id, error: String(e).slice(0, 200) }));
      return "error";
    }
    // A hold taken is marked so with its payment (recordCharge), never before: until then, a later pass finds the money by it
    if (!r) await after({}, { hold: { ...hold, status: fits ? "lapsed" : "released" } satisfies PayHold }).catch(() => undefined);
  }
  if (r) {
    await recordCharge(k, t.id, p.id, invoice.id, { intent: r.intent!, status: "succeeded", amountCents: amount, kind: "card" }, today);
    return "charged";
  }
  if (!(await canTake())) return "waiting";
  try {
    r = await pay.charge({ customer: m.customer, paymentMethod: m.id, mandate: m.mandate, kind: m.kind, amountCents: amount, invoiceNumber: String(f.number), description: `${t.name}, ${p.key} ${p.name}`, key, metadata: { tenantId: t.id, projectId: p.id, invoiceId: invoice.id } });
  } catch (e) {
    // Without an answer, Stripe can have taken the money all the same, so the invoice stays "charging" for its event to
    // settle; without one, a pass after CHARGE_MINUTES looks up what became of it. A request Stripe refused outright took
    // nothing (an earlier try of the same key was looked up above): the next pass asks afresh
    const status = (e as { status?: number }).status ?? 0;
    const refused = status >= 400 && status < 500 && status !== 409 && status !== 429;
    // 401 and 403 are neon1's own key, not the client's card: the charge waits, and neon1 is told
    const ours = status === 401 || status === 403;
    const refusals = refused && !ours ? (ap.refusals ?? 0) + 1 : ap.refusals;
    // Refused outright twice, it won't work a third time: the invoice is paid another way
    const over = refused && !ours && refusals! >= 2;
    const told = over ? [repo.auditOp({ tenantId: t.id, actorId: "stripe", action: "payment.failed", target: invoice.id, summary: `${p.key}: the charge of ${money(amount)} to ${methodLabel(m)} on ${String(f.number)} didn't go through. ${failureWords(undefined)}. Pay it from the invoice another way` })] : undefined;
    if (refused) await after({ status: over ? "failed" : "scheduled", tries: tries - 1, since: undefined, asked: undefined, run: (ap.run ?? 0) + 1, refusals, ...(over ? { last: { at: ts, reason: failureWords(undefined) } } : {}) }, undefined, told).catch(() => undefined);
    if (ours || over) await tellRefused(k, t, p, String(f.number), amount, ours);
    console.error(JSON.stringify({ level: "error", message: "autopay charge failed to run", invoice: invoice.id, error: String(e).slice(0, 200) }));
    return over ? "failed" : "error";
  }
  if (!r.intent) {
    // Refused before Stripe made an intent: record it on the invoice alone
    const retryOn = retryable(tries, r.code) ? plusBusinessDays(today, AUTOPAY_RETRY_DAYS) : undefined;
    await after({ asked: undefined, since: undefined, status: retryOn ? "scheduled" : "failed", on: retryOn ?? charging.on, last: { at: ts, reason: failureWords(r.code) } }, undefined, [repo.auditOp({ tenantId: t.id, actorId: "stripe", action: "payment.failed", target: invoice.id, summary: `${p.key}: the charge of ${money(amount)} to ${methodLabel(m)} on ${String(f.number)} didn't go through. ${failureWords(r.code)}. ${retryOn ? `It's tried again on ${longDay(retryOn)}, or you can pay another way` : "Pay it from the invoice another way"}` })]);
    return "failed";
  }
  // A charge is never asked to hold, so "held" can't come back here
  const status = r.status === "held" ? "failed" : r.status;
  await recordCharge(k, t.id, p.id, invoice.id, { intent: r.intent, status, amountCents: amount, kind: m.kind, code: r.code }, today);
  return r.status === "succeeded" ? "charged" : r.status === "processing" ? "started" : "failed";
}


/** Tell neon1 that Stripe refused a charge outright: its own key (once a day), or a saved method that can't be charged at all */
async function tellRefused(k: K, t: Tenant, p: Project, number: string, cents: number, key: boolean) {
  const url = `${k.cfg.publicUrl}/1NEON/o/${t.slug}/projects/${p.key}/execute`;
  const title = key ? "Stripe refuses 1NEON's key" : "Charge refused by Stripe";
  const text = key ? `Stripe refused 1NEON's key, so the charge of ${money(cents)} on ${number} (${t.name}) didn't run. It's tried again each hour. Check the key's permissions in Stripe.`
    : `Stripe refused the charge of ${money(cents)} on ${number} (${t.name}) twice, so 1NEON stopped trying. The saved payment method may have been removed at Stripe. Ask them to save it again or pay from the invoice.`;
  const mail = factMail({ kicker: "follow up", title, sub: t.name, preheader: text, intro: [text], facts: [], action: { label: "Open the invoice", url }, why: "You run 1NEON." });
  await alertNeon1(k.d, { dedupeKey: key ? `stripe-key:${now().slice(0, 10)}` : `charge-refused:${t.id}:${number}`, testRun: Boolean(t.test), severity: "important", title, text, source: "payments", url, to: k.cfg.operatorEmails, mail: { subject: subjectOf(title, t.name), text: mail.text, html: mail.html, as: "alerts" } })
    .catch((e) => console.error(JSON.stringify({ level: "error", message: "charge refusal alert failed", tenant: t.id, error: String(e).slice(0, 200) })));
}


/** There while Stripe's list of payments can't be read (settle.ts, sweepMissedPayments) */
export const UNREAD = "PAYMISS#list";

/**
 * The scheduled pass, once an hour: every issued invoice whose automatic charge is due is charged,
 * on a weekday in working hours where the organization is. A try left "charging" past
 * CHARGE_MINUTES (a pass that died, or an answer that was lost) is looked up at Stripe, and runs again when nothing came of it
 */
export async function sweepAutopay(k: K, at = new Date(), opts: PassOpts = {}) {
  const { repo } = k;
  if (!k.d.payments) return { charged: 0 };
  // While Stripe's payments can't be read, one it already has could be missing here: nothing is charged until they can
  if (!opts.only && (await repo.table.get("CONFIG", UNREAD))) return { charged: 0, unread: true };
  const pass = await takePass(repo, `REMIND#autopay#${at.toISOString().slice(0, 13)}`, at, opts);
  if (!pass) return { charged: 0, skipped: true };
  const stale = new Date(at.getTime() - CHARGE_MINUTES * 60_000).toISOString();
  const counts: Record<string, number> = {};
  for await (const t of pass.each()) {
    // A showcase organization sits idle unless its own test clock is moved
    if (t.standing && !opts.only) continue;
    if (isOwnOrg(t.slug) || isProspect(t) || t.status === "archived" || (!opts.only && !inSendingHours(at, t.timeZone))) continue;
    const today = todayIn(t.timeZone, at);
    try {
      // A kept copy says which invoices to look at. chargeInvoice reads the invoice again before anything is taken
      const work = await orgWork(repo, t.id);
      for (const p of work.projects) {
        if (p.deletedAt) continue;
        for (const i of await work.items(p.id)) {
          const ap = i.kind === "invoice" && i.status === "issued" ? (i.fields as InvoiceFields).autopay : undefined;
          if (!ap || ap.on > today || (ap.status !== "scheduled" && ap.status !== "charging")) continue;
          const r = await chargeInvoice(k, t, p, i.id, today, { stale });
          counts[r] = (counts[r] ?? 0) + 1;
        }
      }
    } catch (e) {
      console.error(JSON.stringify({ level: "error", message: "autopay pass failed", tenant: t.id, error: String(e).slice(0, 200) }));
    }
  }
  return counts;
}


/** A delayed setup event must never undo a removal or detach the replacement */
export const retiredMethod = (tid: string, id: string) => ({ PK: `T#${tid}`, SK: `RETIREDPM#${id}` });


/**
 * Keep a method a client saved on Stripe's page as the organization's way to pay, with who saved it and
 * the authorization they agreed to. The same method saved twice changes nothing; a new one replaces the
 * old (which Stripe forgets), and invoices waiting for their charge use the new one
 */
export async function saveMethod(k: K, s: SavedMethod, who: { id: string; name: string; email: string; edition: string; hash: string }) {
  const { repo, d } = k;
  const t = await repo.getTenant(s.tenantId);
  if (!t) return undefined;
  const retired = retiredMethod(t.id, s.id);
  if (t.payMethod?.id === s.id || await repo.table.get(retired.PK, retired.SK)) return t.payMethod;
  const ts = now();
  const payMethod: PayMethod = { customer: s.customer, id: s.id, mandate: s.mandate, kind: s.kind, brand: s.brand, last4: s.last4, expMonth: s.expMonth, expYear: s.expYear, by: who.id, name: who.name, email: who.email, at: ts, edition: who.edition, hash: who.hash };
  const was = t.payMethod;
  try { await repo.table.write([
    ...(was ? [{ put: retiredMethod(t.id, was.id), guard: { create: true } as const }] : []),
    repo.tenantOp({ ...t, payMethod, version: t.version + 1, updatedAt: ts, updatedBy: who.id }, { version: t.version }),
    repo.auditOp({ tenantId: t.id, actorId: who.id, action: "billing.method_saved", target: t.id, summary: `${who.name} saved ${methodLabel(payMethod)}${was ? `, replacing ${methodLabel(was)},` : ""} for invoices under the payment authorization, edition ${who.edition}` }),
  ]); } catch (e) {
    // Stripe's event and the client's return to 1NEON can both save the same method; the second finds it saved
    const again = await repo.getTenant(s.tenantId);
    if (again?.payMethod?.id === s.id) return again.payMethod;
    throw e;
  }
  await repo.securityEvent(who.id, "payment.saved", `You saved ${methodLabel(payMethod)} for ${t.name}`, 90).catch((e) => console.error(JSON.stringify({ level: "error", message: "security record failed", name: (e as Error).name })));
  await keep(k, `t/${t.id}/pay-method/${ts}.json`, payMethod);
  if (was && was.id !== s.id) await d.payments?.detach(was.id).catch((e) => console.error(JSON.stringify({ level: "error", message: "detach failed", error: String(e).slice(0, 200) })));
  return payMethod;
}


/**
 * A quick fix's handover accepted: hold its final draft's total on the saved card, so neon1 can review
 * the invoice (sales tax, approved extra hours) before anything is taken. Issuing the reviewed invoice
 * then takes it from the hold (chargeInvoice). A bank account can't be held; it is charged when the
 * invoice is issued. Returns what happened
 */
export async function holdQuickFix(k: K, t: Tenant, p: Project, draft: Item, today: string): Promise<"held" | "failed" | "skipped" | "error"> {
  const { repo, d } = k;
  const f = InvoiceFields.parse(draft.fields);
  const total = invoiceTotal(f);
  const m = chargeable(t, f.type, total, today);
  if (!d.payments || !m || m.kind !== "card" || draft.status !== "draft" || f.hold) return "skipped";
  let r: ChargeResult;
  try {
    r = await d.payments.charge({ customer: m.customer, paymentMethod: m.id, kind: "card", amountCents: total, invoiceNumber: p.key, description: `${t.name}, ${p.key} ${p.name}`, key: `hold-${draft.id}`, metadata: { tenantId: t.id, projectId: p.id, invoiceId: draft.id }, hold: true });
  } catch (e) {
    console.error(JSON.stringify({ level: "error", message: "quick fix hold failed to run", project: p.id, error: String(e).slice(0, 200) }));
    return "error";
  }
  const label = methodLabel(m);
  if (r.status !== "held" || !r.intent) {
    await repo.table.write([repo.auditOp({ tenantId: t.id, actorId: "stripe", action: "payment.failed", target: draft.id, summary: `${p.key}: ${money(total)} couldn't be held on ${label}. ${failureWords(r.code)}. The final invoice is charged to the card when neon1 issues it, or you can pay it another way` })]);
    return "failed";
  }
  const hold = PayHold.parse({ intent: r.intent, amountCents: total, method: label, pm: m.id, at: now(), until: plusDays(today, AUTOPAY_HOLD_DAYS), status: "held" });
  const ts = now();
  // Money held with no record of it would sit on the card beside the invoice's own charge, so it's saved on the draft as it
  // stands by now, or let go
  const saved = await settling(async () => {
    const on = await repo.getItem(t.id, p.id, draft.id);
    if (on?.status !== "draft" || on.fields.hold) return false;
    await repo.table.write([
      repo.itemOp({ ...on, fields: { ...on.fields, hold }, version: on.version + 1, updatedAt: ts, updatedBy: "system" }, { version: on.version }),
      repo.auditOp({ tenantId: t.id, actorId: "stripe", action: "payment.held", target: draft.id, summary: `${p.key}: ${money(total)} held on ${label}, not taken. neon1 reviews the final invoice and charges it from the hold` }),
    ]);
    return true;
  }).catch((e) => {
    console.error(JSON.stringify({ level: "error", message: "quick fix hold not saved", project: p.id, error: String(e).slice(0, 200) }));
    return false;
  });
  if (saved) return "held";
  await releaseHold(k, { ...draft, fields: { ...draft.fields, hold } });
  return "error";
}


/** A draft deleted while it holds money on a card: free the hold */
export async function releaseHold(k: K, draft: Item) {
  const hold = cardHold(draft);
  if (!hold || !k.d.payments) return false;
  try { await k.d.payments.release(hold.intent); return true; } catch (e) {
    console.error(JSON.stringify({ level: "error", message: "hold release failed", invoice: draft.id, error: String(e).slice(0, 200) }));
    return false;
  }
}

/** Refuse while an invoice holds money on a card. Past its last day the hold has lapsed, whatever the invoice still says */
export function refuseHeld(invoice: Item, today: string) {
  const hold = cardHold(invoice);
  if (!hold || hold.until < today) return;
  const number = String(invoice.fields.number ?? "A draft invoice");
  fail(409, "money_moving", `${number} holds money on the client's card. ${invoice.status === "draft" ? "Issue it, or delete the draft, first." : `Wait until it's charged or let go, by ${longDay(hold.until)}.`}`);
}

/** What an invoice still holds on a card, if anything */
export const cardHold = (invoice: Item) => {
  const hold = invoice.kind === "invoice" ? InvoiceFields.safeParse(invoice.fields).data?.hold : undefined;
  return hold?.status === "held" ? hold : undefined;
};

/**
 * An invoice that no longer needs its hold (paid another way, credited, voided): free it at Stripe, then say so on the
 * invoice. A release that fails is logged and the invoice keeps saying "held"; the hold then lapses by itself
 */
export async function freeHold(k: K, invoice: Item): Promise<Item> {
  const { repo } = k, hold = cardHold(invoice);
  if (!hold || !(await releaseHold(k, invoice))) return invoice;
  return settling(async () => {
    const on = await repo.getItem(invoice.tenantId, invoice.projectId, invoice.id);
    if (!on || cardHold(on)?.intent !== hold.intent) return on ?? invoice;
    const next: Item = { ...on, fields: { ...on.fields, hold: { ...hold, status: "released" } }, version: on.version + 1, updatedAt: now(), updatedBy: "system" };
    await repo.table.write([repo.itemOp(next, { version: on.version })]);
    return next;
  }).catch((e) => {
    console.error(JSON.stringify({ level: "error", message: "released hold not recorded", invoice: invoice.id, error: String(e).slice(0, 200) }));
    return invoice;
  });
}
