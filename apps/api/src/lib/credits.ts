// apps/api/src/lib/credits.ts - Neo and Trin on the shared AI credit ledger (@neon1llc/credits). One balance per neon1
// account, the Cognito subject, so what a person spends here and in Bright comes from the same free allowance and the
// same paid credit. A call sets its worst case aside first, is charged what it really used, and gives the hold back
// when it fails, so a failed answer costs nothing. Without a ledger (local runs, tests, production until it ships)
// the callers keep their older caps and none of this runs.


import { feeFor, MODELS, type Credits, type Method, type Reserved } from "@neon1llc/credits";
import type { Checkout } from "../credits-checkout.ts";
import type { AiCredit } from "@1neon/domain";
import type { Context } from "hono";
import { fail, who, type Env } from "./http.ts";


/** The ledger and where a person adds credit */
export interface AiCredits {
  ledger: Credits;
  topUpUrl: string;
  // Stripe Checkout for adding credit; without it a balance still shows and is spent, but nothing can be bought
  checkout?: Checkout;
}


/** The account AI credit is kept under: the Cognito subject, or the user's own id where sign-in is local */
export const accountOf = (c: Context<Env>) => who(c).sub ?? who(c).user.id;


/** Whether the ledger has a price for the model; an unpriced model is never called, since its cost can't be counted */
export const priced = (modelId: string) => modelId in MODELS;


/** Ends ledger entries once they are seven years old, keeping what each person has paid for (@neon1llc/credits) */
export async function sweepCreditRecords(ai: AiCredits | undefined, opts: { deadline?: number } = {}) {
  return ai ? { ended: await ai.ledger.retire(opts) } : undefined;
}


/** The first day of next month, when this month's free allowance is replaced */
export function resetsOn(at: Date): string {
  const next = new Date(Date.UTC(at.getUTCFullYear(), at.getUTCMonth() + 1, 1));
  return next.toISOString().slice(0, 10);
}


/** The 402 a refused reservation becomes: what is missing, and where to add credit */
export function refuse(r: Extract<Reserved, { ok: false }>, kind: string): never {
  if (r.reason === "duplicate") fail(409, `${kind}_repeat`, "That question is already being answered. Try again in a moment.");
  if (r.reason === "disabled") fail(503, `${kind}_off`, "AI is paused right now. Try again later.");
  const message = r.reason === "global_cap"
    ? "The free AI credit neon1 sets aside for this month is used up. It returns on the 1st, or you can add credit."
    : "You've used this month's free AI credit. Add credit to keep asking.";
  fail(402, "credit_needed", message, undefined, { reason: r.reason, balanceMicro: r.balanceMicros, neededMicro: r.neededMicros, topUpUrl: r.topUpUrl });
}


/** The account's balance, as the panels show it */
export async function creditOf(ai: AiCredits, sub: string, at: Date): Promise<AiCredit> {
  const b = await ai.ledger.balance(sub);
  return { availableMicro: b.available, freeMicro: Math.min(b.free, b.poolLeft), paidMicro: b.paid, topUpUrl: ai.topUpUrl, resetsOn: resetsOn(at) };
}


/** Tokens in a text, counted generously (3.5 characters each) so a hold covers the call */
export const tokensIn = (chars: number) => Math.ceil(chars / 3.5);



/** Books one paid Checkout session, once: the fee Stripe really kept is recorded against the quoted one. Safe to repeat */
export async function bookSession(ledger: Credits, sub: string, session: { id: string; chargeMicro: number; feeMicro?: number; method: string }) {
  const method = session.method as Method;
  const expected = feeFor(method, session.chargeMicro);
  await ledger.purchase(sub, session.id, session.chargeMicro, expected, method);
  if (session.feeMicro !== undefined) await ledger.adjustFee(sub, session.id, expected, session.feeMicro);
}
