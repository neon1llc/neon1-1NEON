// packages/domain/src/autopay.ts - A client's saved way to pay (a card or a US bank account held by
// Stripe) and the invoices charged to it. A client admin saves one under the authorization below, which
// is recorded with its hash like a signature. A quick fix's price is held on it when the fix is accepted,
// and the reviewed final invoice is charged when issued; other invoices after AUTOPAY_NOTICE_DAYS business
// days, unless the client chooses to pay another way.


import { z } from "zod";
import { id, isoDate, type PayMethod } from "./model.ts";
import { plusDays, todayIn } from "./timing.ts";


/** The authorization's edition; a changed word means a new one, and new saves record it */
export const AUTOPAY_EDITION = "1.1";

/** Business days between an invoice's notice and its charge */
export const AUTOPAY_NOTICE_DAYS = 3;

/** Charges tried before the invoice falls back to a pay link: the first, and one retry */
export const AUTOPAY_TRIES = 2;

/** Business days between a failed charge and its retry */
export const AUTOPAY_RETRY_DAYS = 3;

/** Days a quick fix's card hold is relied on: card networks let a hold lapse after about a week */
export const AUTOPAY_HOLD_DAYS = 6;

/** How long a charge has to give its result before the invoice opens up again: its answer, or Stripe's event, comes well within it */
export const CHARGE_MINUTES = 10;

/** Invoice types charged to the saved method. A deposit is paid from the invoice, and a credit takes money back */
export const AUTOPAY_TYPES: readonly string[] = ["progress", "final", "reimbursement", "retainer"];

/** What the client admin agrees to as they save the method (shown above Stripe's own page, and hashed) */
export const AUTOPAY_TEXT = `Payment authorization, edition ${AUTOPAY_EDITION}

I authorize neon1 LLC to charge the card or debit the bank account I save here, for my organization, for invoices issued under neon1's service agreement:

- a quick fix's final invoice, on the day neon1 issues it after reviewing the work. When I accept the fix, its quoted price is held on a card, not taken, until then. The invoice can add sales tax and extra hours or purchases I approved. That day's charge is never more than the quoted price, the extra hours and purchases I approved, and sales tax; a total above that is charged ${AUTOPAY_NOTICE_DAYS} business days after it is issued;
- any other invoice, except a deposit, ${AUTOPAY_NOTICE_DAYS} business days after it is issued. The invoice states the amount and the date. Before then I can choose to pay that invoice another way.

An amount I dispute is not charged until the dispute is resolved. If a charge fails, neon1 may try once more ${AUTOPAY_RETRY_DAYS} business days later, and then sends the invoice to pay another way. An admin of my organization can remove or replace this method at any time in 1NEON; removing it stops future charges, not payments already started. For a bank account, this is also my authorization for these debits under the Nacha rules, and Stripe's own mandate applies.`;

/**
 * When an invoice is due once its automatic charge is turned off: the agreement's payment terms, counted
 * from the day it was issued, and never earlier than the date it already carried
 */
export function dueUncharged(f: { issuedAt?: string | undefined; termsDays: number; dueDate?: string | undefined }, timeZone?: string): string | undefined {
  if (!f.issuedAt) return f.dueDate;
  const due = plusDays(todayIn(timeZone, new Date(f.issuedAt)), f.termsDays);
  return f.dueDate && f.dueDate > due ? f.dueDate : due;
}

/** "Visa" from Stripe's "visa" */
const BRANDS: Record<string, string> = { visa: "Visa", mastercard: "Mastercard", amex: "American Express", discover: "Discover", diners: "Diners Club", jcb: "JCB", unionpay: "UnionPay" };
export const brandName = (b: string | undefined) => (b ? BRANDS[b] ?? b.charAt(0).toUpperCase() + b.slice(1) : "Card");


/** "Visa •••• 4242" or "Chase bank account •••• 6789" */
export const methodLabel = (m: Pick<PayMethod, "kind" | "brand" | "last4">) => (m.kind === "card" ? `${brandName(m.brand)} •••• ${m.last4}` : `${m.brand ? `${m.brand} ` : ""}bank account •••• ${m.last4}`);

/** Is a card or bank account saved? Someone who can't pay is told only that */
export const hasPayMethod = (org: { payMethod?: unknown; paySaved?: boolean | undefined }) => Boolean(org.payMethod || org.paySaved);

/** What a price is held on, in words: named to those who can pay */
export const heldOn = (org: { payMethod?: Parameters<typeof methodLabel>[0] | undefined }) => (org.payMethod ? methodLabel(org.payMethod) : "the saved card or bank account");

/** Has this card expired by the given day (YYYY-MM-DD)? A card is good through the end of its month */
export const cardExpired = (m: Pick<PayMethod, "kind" | "expMonth" | "expYear">, day: string) =>
  m.kind === "card" && m.expYear !== undefined && m.expMonth !== undefined && `${m.expYear}-${String(m.expMonth).padStart(2, "0")}` < day.slice(0, 7);

/**
 * An invoice's automatic charge. "scheduled" until its day; "charging" while Stripe is asked (so two
 * passes never ask twice); "started" for a bank debit on its way; "done" once paid; "failed" after the
 * last try; "off" when the client chose to pay another way or the method was removed
 */
export const Autopay = z.object({
  on: z.string().date(),
  // The method as it stood when the invoice was issued, for the record
  method: z.string().max(120),
  pm: z.string().max(80),
  status: z.enum(["scheduled", "charging", "started", "done", "failed", "off"]),
  tries: z.number().int().min(0).max(10).default(0),
  // Counts the times neon1 pressed Charge after the tries ran out or were turned off, so each asks Stripe afresh
  run: z.number().int().min(0).optional(),
  // Times Stripe refused the request itself (a removed method, an amount too small), which the card's owner can't fix by waiting
  refusals: z.number().int().min(0).optional(),
  // Its day passed during a pause of 1NEON: nothing is taken until neon1 schedules it again
  held: isoDate.optional(),
  // When Stripe was asked, for a try that is "charging"
  since: isoDate.optional(),
  // What Stripe was last asked for, until its result is known: looked up before anything is asked again
  asked: z.object({ key: z.string().max(120), customer: z.string().max(80) }).optional(),
  last: z.object({ at: isoDate, intent: z.string().max(80).optional(), reason: z.string().max(300).optional() }).optional(),
  off: z.object({ by: id, name: z.string().max(80), at: isoDate, why: z.enum(["another_way", "removed", "disputed"]) }).optional(),
});
export type Autopay = z.infer<typeof Autopay>;

/**
 * Is Stripe taking this invoice's balance at this moment (an ISO time)? Until it answers, nothing else settles the
 * invoice. A try that never answered stops counting after CHARGE_MINUTES
 */
export function chargingNow(invoice: { status: string; fields: Record<string, unknown> }, at: string) {
  const ap = invoice.fields.autopay as Partial<Autopay> | undefined;
  return invoice.status === "issued" && ap?.status === "charging" && Boolean(ap.since) && Date.parse(at) - Date.parse(ap.since!) < CHARGE_MINUTES * 60_000;
}


/** A quick fix's card hold, placed when its handover is accepted and kept on its final invoice's draft until neon1 issues it */
export const PayHold = z.object({
  intent: z.string().max(80),
  amountCents: z.number().int().positive(),
  method: z.string().max(120),
  pm: z.string().max(80),
  at: isoDate,
  // The last day the hold is relied on; after it the invoice is charged afresh
  until: z.string().date(),
  status: z.enum(["held", "captured", "released", "lapsed"]).default("held"),
});
export type PayHold = z.infer<typeof PayHold>;

/**
 * Should a failed charge be tried again? Not after the last try, nor when only the client can fix it:
 * the card needs them to confirm it (3-D Secure), the card or account is gone or closed, or the bank
 * says the debit isn't authorized. Those go straight to the invoice's pay link
 */
export function retryable(tries: number, code: string | undefined) {
  if (tries >= AUTOPAY_TRIES) return false;
  return !/authentication_required|expired_card|lost_card|stolen_card|pickup_card|account_closed|no_account|unauthorized|debit_not_authorized|invalid_account|payment_method_.*(unactivated|unexpected_state)/.test(code ?? "");
}

/** What the client reads about a failure, in words; never Stripe's raw message */
export function failureWords(code: string | undefined) {
  const c = code ?? "";
  if (c === "authentication_required") return "The card's bank asked you to confirm the charge";
  if (/insufficient_funds/.test(c)) return "The bank declined it for insufficient funds";
  if (/expired_card/.test(c)) return "The card has expired";
  if (/account_closed|no_account|invalid_account/.test(c)) return "The bank account is closed or can't take debits";
  if (/debit_not_authorized|unauthorized/.test(c)) return "The bank said the debit wasn't authorized";
  return "The payment was declined";
}
