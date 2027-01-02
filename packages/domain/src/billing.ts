// packages/domain/src/billing.ts - Signatures, invoices, and payments. Money is whole cents. An issued
// invoice is a frozen record: it is never edited or deleted, only voided with a reason or reduced by a
// credit note. A signature ties a typed name and consent to a SHA-256 hash of exactly what was signed.


import { must } from "./must.ts";
import { z } from "zod";
import { approvalAmount, currentDecision, fileState, id, isoDate, Signature, type DocumentRecord, type Item } from "./model.ts";
import { SIGN_CONSENT } from "./agreement.ts";
import { Autopay, PayHold } from "./autopay.ts";
import { isQuickFix } from "./defaults.ts";
import { lineage, phaseFor, phaseItems, phases } from "./phases.ts";
import { longDay, plusDays } from "./timing.ts";


// --- Signatures ----------------------------------------------------------------------

/** What a signer sends: their typed name and the consent box, which must be ticked */
export const SignInput = z.object({ typedName: z.string().trim().min(2).max(120), consent: z.literal(true) });
export type SignInput = z.infer<typeof SignInput>;

/** Build a signature record from a signer's input and the request around it */
export function signature(doc: Signature["doc"], ref: string, hash: string, input: SignInput, who: { id: string; name: string; email: string }, at: string, from: { ip?: string; ua?: string } = {}): Signature {
  return Signature.parse({ doc, ref, hash, typedName: input.typedName, consent: SIGN_CONSENT, by: who.id, name: who.name, email: who.email, at, ip: from.ip?.slice(0, 64), ua: from.ua?.slice(0, 300) });
}

/**
 * Why a typed signature doesn't read as the signer's name, or undefined when it does. A name has no
 * digits, and when the profile has a name, the signature carries its first and last names (any case,
 * accents aside; the first may be an initial, and middle names may be left out), so "Priya Raman" and
 * "P. Raman" sign for Priya Raman, while "Raman" or "Priya" alone, and "anything123", sign for no one
 */
export function signedNameProblem(typed: string, profileName: string | undefined): string | undefined {
  const t = typed.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  if (/\d/.test(t) || !/\p{L}.*\p{L}/u.test(t)) return "Type your name as you'd sign it, in letters.";
  const name = (profileName ?? "").includes("@") ? "" : (profileName ?? "").normalize("NFKD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  // A generation suffix is not the last name
  const parts = name.split(/[^\p{L}]+/u).filter((w) => w.length >= 2 && !/^(jr|sr|ii|iii|iv)$/.test(w));
  if (!parts.length) return undefined;
  const typedParts = t.split(/[^\p{L}]+/u).filter(Boolean);
  const last = parts.at(-1)!, first = parts.length > 1 ? parts[0]! : undefined;
  const hasLast = typedParts.includes(last);
  const hasFirst = !first || typedParts.some((w) => w === first || (w.length === 1 && w === first[0]));
  return hasLast && hasFirst ? undefined : `Type your name as it is on your profile (${profileName}). To sign under another name, change it in your profile first.`;
}

/** Initials from a typed name: "Priya Raman" → "RP" (kept for purchases neon1 buys) */
export const initialsOf = (name: string) => name.trim().split(/\s+/).map((w) => w[0]?.toUpperCase() ?? "").join("").slice(0, 8) || "?";

/** JSON with keys in a fixed order, so the same content always hashes the same */
export function canonical(v: unknown): string {
  if (Array.isArray(v)) return `[${v.map(canonical).join(",")}]`;
  if (v && typeof v === "object") return `{${Object.keys(v).filter((k) => (v as Record<string, unknown>)[k] !== undefined).sort().map((k) => `${JSON.stringify(k)}:${canonical((v as Record<string, unknown>)[k])}`).join(",")}}`;
  return JSON.stringify(v);
}

/** SHA-256 of text as lowercase hex (Web Crypto, so the API, the browser, and the demo agree) */
export async function sha256Hex(text: string): Promise<string> {
  const buf = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}


// --- Money ----------------------------------------------------------------------------

/** The first dollar amount in text, in cents: "$6,500 fixed" → 650000, "about $1,200.50" → 120050 */
export function parseMoney(text: string): number | undefined {
  const m = /\$\s?(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d{1,2}))?/.exec(text);
  if (!m) return undefined;
  return Number(m[1]!.replace(/,/g, "")) * 100 + Number((m[2] ?? "0").padEnd(2, "0"));
}

/** A receipt's amount in cents, typed with or without its dollar sign: "$439.99", "439.99", "1,234.5". Undefined for anything else */
export function receiptCents(text: string): number | undefined {
  const bare = /^\s*(\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?\s*$/.test(text);
  return parseMoney(bare ? `$${text.trim()}` : text);
}

/** 650000 → "$6,500.00"; negative amounts read "-$12.00" */
export function money(cents: number): string {
  const abs = Math.abs(Math.round(cents));
  const s = `$${Math.floor(abs / 100).toLocaleString("en-US")}.${String(abs % 100).padStart(2, "0")}`;
  return cents < 0 ? `-${s}` : s;
}


// --- Invoices ---------------------------------------------------------------------------

/** What an invoice is for; a credit reduces an issued invoice it names */
export const InvoiceType = z.enum(["deposit", "progress", "final", "reimbursement", "retainer", "credit"]);
export type InvoiceType = z.infer<typeof InvoiceType>;

// Cents per line stay within ten million dollars either way
const Cents = z.number().int().min(-1_000_000_000).max(1_000_000_000);

/** One line: what, how many, the unit price, and the record it comes from (a decision or purchase) */
export const InvoiceLine = z.object({
  text: z.string().trim().min(1).max(200),
  qty: z.number().positive().max(10_000).default(1),
  unitCents: Cents,
  ref: id.optional(),
  // A line typed to take money off says what it is, once anything was billed: a discount, or what was billed before (offUnsaid)
  off: z.enum(["discount", "billed"]).optional(),
}).refine((l) => !l.off || l.unitCents < 0, "Only a line that takes money off says what it takes off.");
export type InvoiceLine = z.infer<typeof InvoiceLine>;

/** Who the invoice is addressed to, as it stood when issued */
// org is the legal name the organization signed the agreement under, with the address it gave, else its name in 1NEON
const BillTo = z.object({ org: z.string().max(120), address: z.string().max(300).optional(), po: z.string().max(60).optional(), name: z.string().max(120).optional(), email: z.string().max(254).optional() });

/** An invoice's fields. Number, dates, bill-to, and hash are set only when it is issued */
export const InvoiceFields = z.object({
  type: InvoiceType,
  lines: z.array(InvoiceLine).min(1).max(100),
  taxCents: Cents.default(0),
  termsDays: z.number().int().min(0).max(90).default(15),
  note: z.string().max(1000).default(""),
  // A credit names the issued invoice it reduces
  appliesTo: id.optional(),
  // The decision this is for, when more than one phase is in force (phases.ts)
  phase: id.optional(),
  // Generated estimate invoices remember which time entries and amount they were drafted from
  sourceHours: z.array(z.object({ id, version: z.number().int().nonnegative() })).max(10_000).optional(),
  sourceCents: z.number().int().nonnegative().max(1_000_000_000).optional(),
  // On a draft only: the invoices that stood issued in the records its lines were worked out from (voidedSince)
  sawIssued: z.array(id).max(10_000).optional(),
  // Issued with lines typed by hand that count toward the approved price (workLines named them for it)
  typed: z.boolean().optional(),
  // On a final issued since changes are billed apart: a change no line names is still to be billed. Earlier finals settled them all
  changesApart: z.literal(true).optional(),
  // On credits made before every credit not marked a refund became a discount: having it says the credit was no refund (isRefund)
  goodwill: z.boolean().optional(),
  // A credit 1NEON suggested to give back money (refundCredit), not a discount: its amount is no longer invoiced
  refund: z.boolean().optional(),
  // On a credit: the money neon1 sent back to the client for it. 1NEON moves no money itself; this is the record
  sent: z.object({ cents: z.number().int().positive().max(1_000_000_000), method: z.enum(["card", "ach", "check", "zelle", "wire", "other"]), ref: z.string().max(120).default(""), on: z.string().date(), by: id }).optional(),
  number: z.string().max(32).optional(),
  issuedAt: isoDate.optional(),
  issuedBy: id.optional(),
  dueDate: z.string().date().optional(),
  billTo: BillTo.optional(),
  hash: z.string().regex(/^[0-9a-f]{64}$/).optional(),
  voided: z.object({ by: id, name: z.string().max(80), at: isoDate, reason: z.string().max(500) }).optional(),
  // The client disputes part of an issued invoice: how much and why. The rest stays due on its date.
  // neon1 answers and resolves it (with a credit, a new invoice, or an explanation); it stays on record
  dispute: z.object({
    by: id, name: z.string().max(80), at: isoDate, cents: z.number().int().positive().max(1_000_000_000), reason: z.string().trim().min(3).max(1000),
    // An answer that agrees credits the invoice at once: how much, and the credit's number
    resolved: z.object({ by: id, name: z.string().max(80), at: isoDate, note: z.string().trim().min(3).max(1000), creditCents: z.number().int().positive().optional(), credit: z.string().max(40).optional(),
      // The day what stays owed of the disputed amount is due (ANSWER_DAYS after the answer). Answers from before this have none
      due: z.string().date().optional() }).optional(),
  }).optional(),
  // Charged to the organization's saved card or bank account on its day (autopay.ts), set when issued
  autopay: Autopay.optional(),
  hold: PayHold.optional(),
});
export type InvoiceFields = z.infer<typeof InvoiceFields>;

/** A line's amount: quantity times unit price, rounded to the cent */
export const lineCents = (l: Pick<InvoiceLine, "qty" | "unitCents">) => Math.round(l.qty * l.unitCents);

/** The invoice's total: its lines plus tax. A credit's total is negative */
export function invoiceTotal(f: Pick<InvoiceFields, "lines" | "taxCents" | "type">): number {
  const lines = f.lines.reduce((s, l) => s + lineCents(l), 0);
  // A credit's lines can be typed as negatives; its tax comes off with them either way
  return f.type === "credit" ? -(Math.abs(lines) + f.taxCents) : lines + f.taxCents;
}

/** "INV-0039-01": the project's proposal number (or project key) and the invoice's place in it */
export const invoiceNumber = (base: string, seq: number) => `INV-${base}-${String(seq).padStart(2, "0")}`;

const bare = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, "").replace(/^INV(OICE)?/, "");

/** Whether typed words ask for an invoice number, as copied off a check: any case, spaced or dashed, "INV" or not.
 * Part of a number counts only after "INV" or as the digits before the place ("0039"), so a project key stays a project search */
export function invoiceSearch(words: string): ((number: string) => boolean) | undefined {
  const want = bare(words);
  if (!/\d/.test(want)) return undefined;
  const part = /^\s*inv/i.test(words) || /^\s*#?\d{4,}\s*$/.test(words);
  return (number) => bare(number) === want || (part && bare(number).startsWith(want));
}

/** How a payment arrived */
export const PaymentMethod = z.enum(["ach", "card", "check", "zelle", "wire", "other"]);
export type PaymentMethod = z.infer<typeof PaymentMethod>;

/**
 * A payment against one invoice: from Stripe (with its session) or recorded by hand. Its item's status
 * says where the money is: "done" once received; "pending" while a bank (ACH) transfer the client
 * started is still clearing; "failed" when the bank refused it. Only received money reduces a balance
 */
// Why neon1 reversed a payment it recorded by hand
export const ReversalWhy = z.enum(["returned", "mistake"]);
export type ReversalWhy = z.infer<typeof ReversalWhy>;

// Money a bank or card network took back after a payment arrived, one per Stripe dispute: held while the bank decides,
// then lost (it stays taken) or won (it came back)
export const PaymentReversal = z.object({
  id: z.string().max(200),
  cents: z.number().int().positive().max(1_000_000_000),
  state: z.enum(["held", "lost", "won"]),
  // Stripe's word for why, such as "fraudulent" or "insufficient_funds"
  reason: z.string().max(60),
  at: z.string().date(),
  // The moment 1NEON first heard that the money was gone, which tells it apart from a refund on the same day
  taken: z.string().datetime().optional(),
  // neon1 took back a payment it had recorded by hand (a check that bounced, or one typed wrong): who, when, and why, in its own words
  hand: z.object({ by: id, name: z.string().max(200), at: z.string().datetime(), note: z.string().max(200),
    // Returned by its bank, or never received and recorded by mistake (ReversalWhy). Reversals from before this was asked have neither
    why: ReversalWhy.optional() }).optional(),
});
export type PaymentReversal = z.infer<typeof PaymentReversal>;

/**
 * Money neon1 gave back in Stripe, one per Stripe refund. Pending and succeeded ones count. One that failed or was
 * canceled gave nothing back, and stays so the record says so. A refund isn't owed again (refundsOn)
 */
export const PaymentRefund = z.object({
  id: z.string().max(200),
  cents: z.number().int().positive().max(1_000_000_000),
  state: z.enum(["pending", "succeeded", "failed", "canceled"]),
  // When neon1 made it: the day where the organization is, and the moment
  at: z.string().date(),
  made: z.string().datetime(),
  // What was owed again when 1NEON heard of it, and that day, from which the client has its time (refunds.ts)
  again: z.object({ cents: z.number().int().positive().max(1_000_000_000), on: z.string().date() }).optional(),
});
export type PaymentRefund = z.infer<typeof PaymentRefund>;

export const PaymentFields = z.object({
  invoiceId: id,
  amountCents: z.number().int().positive().max(1_000_000_000),
  method: PaymentMethod,
  // A check number, Zelle confirmation, or the Stripe payment's ID
  ref: z.string().max(120).default(""),
  // The day the money arrived; for a bank transfer still clearing or refused, the day it was started
  receivedAt: z.string().date(),
  // A bank transfer's start day, kept once it clears so the invoice can show both
  startedAt: z.string().date().optional(),
  recordedBy: id,
  // A Checkout session the client paid on, or the charge to a saved method (intent only)
  stripe: z.object({ session: z.string().max(200).optional(), intent: z.string().max(200).optional() }).optional(),
  reversals: z.array(PaymentReversal).max(20).optional(),
  refunds: z.array(PaymentRefund).max(200).optional(),
});
export type PaymentFields = z.infer<typeof PaymentFields>;

// Any stored item: kinds are compared as strings, so plain records work too
type Rec = Pick<Item, "id" | "status" | "fields"> & { kind: string };

// The payments on one invoice, whatever their standing
const paymentsOn = (invoice: Rec, items: Rec[]) => items.filter((i) => i.kind === "payment" && i.fields.invoiceId === invoice.id);
/** Has this payment's money arrived? One still clearing, or refused by the bank, hasn't */
export const received = (payment: Pick<Rec, "status">) => payment.status !== "pending" && payment.status !== "failed";

/** What a payment's bank has taken back, or is holding while it decides */
export function reversedCents(payment: Pick<Rec, "fields">, state?: "held"): number {
  const all = (payment.fields.reversals as PaymentReversal[] | undefined) ?? [];
  const taken = all.filter((r) => (state ? r.state === state : r.state !== "won")).reduce((s, r) => s + r.cents, 0);
  return Math.min(Number(payment.fields.amountCents) || 0, taken);
}
/** What a payment still counts for, if it has arrived */
export const netCents = (payment: Pick<Rec, "fields">) => (Number(payment.fields.amountCents) || 0) - reversedCents(payment);

/** neon1's own reversal of a payment it recorded by hand, if it made one. It always takes back the whole payment */
export const handReversal = (payment: Pick<Rec, "fields">) => ((payment.fields.reversals as PaymentReversal[] | undefined) ?? []).find((r) => r.hand);

/** What was taken from a payment for good and is owed again: neon1's own reversal, or what its bank took back, with its day */
const takenFrom = (payment: Pick<Rec, "fields">) => ((payment.fields.reversals as PaymentReversal[] | undefined) ?? []).filter((r) => r.state === "lost");

/** What a payment's bank has taken back for good, leaving out what it still holds and what neon1 reversed itself */
export const bankTookCents = (payment: Pick<Rec, "fields">) => reversedCents(payment) - reversedCents(payment, "held") - (handReversal(payment)?.cents ?? 0);

/** The refunds of a payment that count: on their way or done, and `only` those asked for when it is given */
export const refundsOf = (payment: Pick<Rec, "fields">, only?: (r: PaymentRefund) => boolean) =>
  ((payment.fields.refunds as PaymentRefund[] | undefined) ?? []).filter((r) => (r.state === "pending" || r.state === "succeeded") && (!only || only(r)));
/** What neon1 has refunded of a payment in Stripe, never more than it was */
export const refundedCents = (payment: Pick<Rec, "fields">, only?: (r: PaymentRefund) => boolean) => Math.min(Number(payment.fields.amountCents) || 0, refundsOf(payment, only).reduce((s, r) => s + r.cents, 0));

/** Is nothing of this payment left with neon1: reversed by hand, or refunded whole, with no refund that can still fail on its way and nothing its bank may still return? */
export const gaveBackWhole = (payment: Pick<Rec, "fields">) =>
  Boolean(handReversal(payment)) || (refundedCents(payment) > 0 && !reversedCents(payment, "held") && netCents(payment) <= refundedCents(payment) && refundsOf(payment).every((r) => r.state === "succeeded"));

/** Does this reference name a payment Stripe made? */
const namesStripe = (ref: unknown) => /\b(?:(?:cs|pi|ch|py|re|pyr)_\w|stripe\b)/i.test(String(ref ?? ""));

/**
 * Can neon1 reverse this payment? Only one recorded by hand that still counts. What Stripe took is given back in
 * Stripe, and 1NEON hears of a bank's return from Stripe itself
 */
export const reversible = (payment: Rec) => payment.kind === "payment" && payment.status === "done" && !payment.fields.stripe && !namesStripe(payment.fields.ref) && netCents(payment) > 0;

/** Money on an invoice that its bank is holding in an open dispute: not paid, and not to be asked for again until it decides */
export function bankHeldOn(invoice: Rec, items: Rec[]): number {
  const held = paymentsOn(invoice, items).filter(received).reduce((s, i) => s + reversedCents(i, "held"), 0);
  return Math.min(balanceOf(invoice, items), held);
}

// The issued credits against one invoice
const creditsOn = (invoice: Rec, items: Rec[]) =>
  items.filter((i) => i.kind === "invoice" && i.status !== "void" && i.status !== "draft" && i.fields.type === "credit" && i.fields.appliesTo === invoice.id).map((i) => InvoiceFields.parse(i.fields));

// Ways of sending money back that never go through Stripe
const OFF_STRIPE: PaymentMethod[] = ["check", "zelle", "wire"];
/** Can money recorded as sent for a credit have gone back through Stripe? */
export const sentInStripe = (sent: NonNullable<InvoiceFields["sent"]>) => !OFF_STRIPE.includes(sent.method) || namesStripe(sent.ref);

/**
 * The money given back on an invoice, counted once. `sent` went back because more had come in than the invoice asks for
 * after its credits: what neon1 recorded as sent, and Stripe's refunds. A credit recorded as sent by card or bank and a
 * Stripe refund are taken for the same money, and so are a refund and a credit marked as one that was issued after it.
 * `waived` is the rest of the refunds, which no credit explains. neon1 gave it up, so it isn't owed again. `only` leaves
 * out the other refunds
 */
export function refundsOn(invoice: Rec, items: Rec[], only?: (r: PaymentRefund) => boolean): { sent: number; waived: number } {
  const on = paymentsOn(invoice, items).filter(received), credits = creditsOn(invoice, items);
  const sent = credits.reduce((s, c) => s + (c.sent?.cents ?? 0), 0);
  const refunded = on.reduce((s, i) => s + refundedCents(i, only), 0);
  if (!refunded) return { sent, waived: 0 };
  const other = credits.reduce((s, c) => s + (c.sent && !sentInStripe(c.sent) ? c.sent.cents : 0), 0);
  const made = on.flatMap((i) => refundsOf(i, only)).sort((a, b) => a.made.localeCompare(b.made));
  // What a refund could come from: what came in, less what was taken back before it. Money a bank took back since, or neon1
  // reversed since, still counted then
  const before = (r: PaymentReversal, x: PaymentRefund) => (r.hand ? r.hand.at < x.made : r.state !== "won" && (r.taken ? r.taken < x.made : r.at < x.at));
  const gone = (i: Rec, x: PaymentRefund) => ((i.fields.reversals as PaymentReversal[] | undefined) ?? []).filter((r) => before(r, x)).reduce((s, r) => s + r.cents, 0);
  const room = (x: PaymentRefund, from: Rec[]) => from.reduce((s, i) => s + Math.max(0, (Number(i.fields.amountCents) || 0) - gone(i, x)), 0) - asked - other;
  const asked = Math.max(0, invoiceTotal(InvoiceFields.parse(invoice.fields)) + credits.reduce((s, c) => s + invoiceTotal(c), 0));
  // Refund credits that put refunds already made on record
  const papers = credits.filter((c) => c.refund && (!c.sent || sentInStripe(c.sent)) && made.some((r) => r.made < (c.issuedAt ?? "")));
  const until = papers.map((c) => c.issuedAt ?? "").sort().at(-1) ?? "";
  const papered = Math.min(papers.reduce((s, c) => s - invoiceTotal(c), 0), made.filter((r) => r.made < until).reduce((s, r) => s + r.cents, 0));
  // Each refund by what had come in when it was made, so a later refund never changes what an earlier one was for
  const recorded = (i: Rec) => String((i as { createdAt?: string }).createdAt ?? "");
  const had = (i: Rec, x: PaymentRefund) => refundsOf(i).some((r) => r.id === x.id) || (String(i.fields.receivedAt) <= x.at && recorded(i) <= x.made);
  // A check can be recorded days after it came in, and it counts from the day it came in. The same money can be typed twice, though: a
  // mistake reversed and recorded again, or entered by hand before Stripe's own record. So what neon1 reversed since comes off,
  // and a late one reversed itself counts only when no other could be its correction. In doubt the client is asked for less. One
  // recorded late by mistake never came in, so the refund wasn't of it. Recorded before the refund, it can be why money went back
  const late = (x: PaymentRefund, known: Rec[]) => {
    const cents = (i: Rec) => Math.max(0, (Number(i.fields.amountCents) || 0) - gone(i, x)), undoneAt = (i: Rec) => handReversal(i)?.hand?.at;
    const after = on.filter((i) => !known.includes(i) && handReversal(i)?.hand?.why !== "mistake" && String(i.fields.receivedAt) < x.at).sort((a, b) => recorded(a).localeCompare(recorded(b)));
    const corrected = (i: Rec, at: string) => on.some((q) => q !== i && handReversal(q)?.hand?.why !== "mistake" && recorded(q) >= at && String(q.fields.receivedAt) <= handReversal(i)!.at);
    const stand = after.filter((i) => !undoneAt(i)).reduce((s, i) => s + cents(i), 0), last = after.filter((i) => undoneAt(i) && !corrected(i, undoneAt(i)!)).at(-1);
    const undone = known.reduce((s, i) => s + ((undoneAt(i) ?? "") >= x.made ? handReversal(i)!.cents : 0), 0);
    return Math.max(0, (stand || (last ? cents(last) : 0)) - undone);
  };
  const then = made.reduce((sum, x) => { const known = on.filter((i) => had(i, x)); return sum + Math.min(x.cents, Math.max(0, room(x, known) + late(x, known) - sum)); }, 0);
  // And all of them by what stands now, since a payment made later pays for what an earlier refund gave up
  const since = on.reduce((s, i) => s + netCents(i), 0) - asked - other;
  const covered = Math.min(refunded, Math.max(0, then, since, papered));
  return { sent: other + Math.max(sent - other, covered), waived: refunded - covered };
}

/**
 * What is still owed on an issued invoice: its total, less issued credits against it, less the money neon1 holds for
 * it. Money holds only what was received and not sent back, so a payment its bank takes back after a credit's money
 * went out leaves that money owed too. A refund no credit explains lowers what is asked and what is held alike, so it
 * leaves this as it was
 */
export function balanceOf(invoice: Rec, items: Rec[]): number {
  const f = InvoiceFields.parse(invoice.fields);
  if (invoice.status === "void" || invoice.status === "draft") return 0;
  const paid = paymentsOn(invoice, items).filter(received).reduce((s, i) => s + netCents({ fields: PaymentFields.parse(i.fields) }), 0);
  const credits = creditsOn(invoice, items);
  return Math.max(0, invoiceTotal(f) + credits.reduce((s, c) => s + invoiceTotal(c), 0) - (paid - refundsOn(invoice, items).sent));
}

/**
 * What can still be credited against an issued invoice: its total, less the credits already made
 * against it (drafts too, unless `issuedOnly`, so a pile of drafts can't add up to more than it). A
 * credit never takes an invoice below nothing, so a refund never exceeds what was invoiced
 */
export function creditRoomOn(invoice: Rec, items: Rec[], issuedOnly = false): number {
  const taken = items.filter((i) => i.kind === "invoice" && i.fields.type === "credit" && i.fields.appliesTo === invoice.id && i.status !== "void" && (!issuedOnly || i.status !== "draft")).reduce((n, i) => n - invoiceTotal(InvoiceFields.parse(i.fields)), 0);
  return invoiceTotal(InvoiceFields.parse(invoice.fields)) - taken;
}

/** Bank payments started on an invoice and still clearing, in cents, up to what is owed */
export function clearingOn(invoice: Rec, items: Rec[]): number {
  const started = paymentsOn(invoice, items).filter((i) => i.status === "pending").reduce((s, i) => s + PaymentFields.parse(i.fields).amountCents, 0);
  return Math.min(balanceOf(invoice, items), started);
}

/** What can be paid right now: the balance, less bank payments on their way and money a bank is deciding about, so
 * nobody pays twice */
export const payableOn = (invoice: Rec, items: Rec[]) => Math.max(0, balanceOf(invoice, items) - clearingOn(invoice, items) - bankHeldOn(invoice, items));

/** The latest bank payment that didn't go through, while the invoice still waits to be paid again */
export function failedOn(invoice: Rec, items: Rec[]): PaymentFields | undefined {
  if (payableOn(invoice, items) <= 0) return undefined;
  const failed = paymentsOn(invoice, items).filter((i) => i.status === "failed").map((i) => PaymentFields.parse(i.fields)).sort((a, b) => a.receivedAt.localeCompare(b.receivedAt));
  const last = failed.at(-1);
  // A payment received since then means the client already answered the failure
  const since = last && paymentsOn(invoice, items).some((i) => received(i) && netCents(i) > 0 && String(i.fields.receivedAt) > last.receivedAt);
  return since ? undefined : last;
}

/**
 * Where an invoice stands for people: draft, open, partly paid, clearing (a bank payment for all that
 * is owed is on its way, so it is neither open to pay nor overdue), overdue, paid, refunded (all
 * that was paid went back in Stripe, and nothing is owed), credited (credits cleared it with no money received), void, or credit
 */
export function invoiceState(invoice: Rec, items: Rec[], today: string): "draft" | "open" | "partly_paid" | "clearing" | "bank_dispute" | "overdue" | "paid" | "refunded" | "credited" | "void" | "credit" {
  const f = InvoiceFields.parse(invoice.fields);
  if (invoice.status === "draft" || invoice.status === "void") return invoice.status;
  if (f.type === "credit") return "credit";
  const left = balanceOf(invoice, items);
  const arrived = paymentsOn(invoice, items).some((i) => received(i) && netCents(i) > 0);
  if (left === 0 && allRefunded(invoice, items)) return "refunded";
  // Nothing left, but only because a credit took it off: nobody paid
  if (left === 0) return !arrived && creditRoomOn(invoice, items, true) < invoiceTotal(f) ? "credited" : "paid";
  if (clearingOn(invoice, items) >= left) return "clearing";
  const bankHeld = bankHeldOn(invoice, items);
  if (bankHeld > 0 && clearingOn(invoice, items) + bankHeld >= left) return "bank_dispute";
  // Only an undisputed amount can be overdue; a disputed part waits for its answer
  if (lateOn(invoice, items, today).length) return "overdue";
  // Partly paid means money arrived: a credit alone lowers what is owed without anyone having paid
  return arrived ? "partly_paid" : "open";
}


/** Was all that came in for an invoice given back, some of it at least in Stripe? */
export function allRefunded(invoice: Rec, items: Rec[]): boolean {
  const on = paymentsOn(invoice, items).filter(received), { sent, waived } = refundsOn(invoice, items);
  return on.some((i) => refundedCents(i) > 0) && !on.some((i) => reversedCents(i, "held")) && on.reduce((s, i) => s + netCents(i), 0) <= sent + waived;
}

/** What's still owed on an invoice outside an open dispute: the amount that stays due on its date */
export function undisputedOn(invoice: Rec, items: Rec[]): number {
  const f = InvoiceFields.parse(invoice.fields);
  const open = f.dispute && !f.dispute.resolved ? f.dispute.cents : 0;
  return Math.max(0, payableOn(invoice, items) - open);
}


/** Days a client has to pay what stays owed of a disputed amount, from neon1's answer, or a payment neon1 reversed or its
 * bank took back, from that day: as long as a new invoice gives */
export const ANSWER_DAYS = 15;

/** Part of what an invoice asks for now, and its day. `answered` is the part neon1 answered a dispute on, and `reversed`
 * what is owed again since neon1 reversed payments, or their bank took them back, on one day */
export interface DuePart { cents: number; due: string | undefined; answered?: boolean; reversed?: boolean }

/** Is this a part with a day of its own, which the client had to be told of after the invoice was issued? */
export const givenLater = (p: DuePart) => Boolean(p.answered || p.reversed);

/**
 * What an invoice asks for now (`undisputedOn`), by the day it is due, earliest first. What stays owed of a disputed
 * amount is due ANSWER_DAYS after the answer, and a payment neon1 reversed or its bank took back ANSWER_DAYS after that, or
 * on the invoice's own day when that is later; the rest keeps the invoice's day. Money that came in paid the earlier part first
 */
export function duePartsOn(invoice: Rec, items: Rec[], left = undisputedOn(invoice, items)): DuePart[] {
  const f = InvoiceFields.parse(invoice.fields);
  if (left <= 0) return [];
  const answer = f.dispute?.resolved;
  const own = f.dueDate;
  // The answer's credit can be voided since, which puts its amount back on the balance
  const credited = items.some((i) => i.kind === "invoice" && i.status === "void" && i.fields.number !== undefined && i.fields.number === answer?.credit) ? 0 : answer?.creditCents ?? 0;
  const back = new Map<string, number>();
  for (const r of paymentsOn(invoice, items).filter(received).flatMap((i) => [...takenFrom(i).map((r) => ({ at: r.at, cents: r.cents })), ...refundsOf(i).flatMap((r) => (r.again ? [{ at: r.again.on, cents: r.again.cents }] : []))])) back.set(r.at, (back.get(r.at) ?? 0) + r.cents);
  const later = [
    ...(f.dispute && answer ? [{ cents: f.dispute.cents - credited, due: answer.due ?? plusDays(answer.at.slice(0, 10), ANSWER_DAYS), answered: true }] : []),
    ...[...back].map(([at, cents]) => ({ cents, due: plusDays(at, ANSWER_DAYS), reversed: true })),
  // A reversed part on the invoice's own day is still one the client has to have notice of
  ].filter((p) => own && ("reversed" in p ? p.due >= own : p.due > own)).sort((a, b) => b.due.localeCompare(a.due));
  // From the latest day back, each part takes its share of what is left, so what was paid comes off the earliest
  let rest = left;
  const parts: DuePart[] = later.map((p) => { const cents = Math.max(0, Math.min(rest, p.cents)); rest -= cents; return { ...p, cents }; });
  parts.reverse();
  // The invoice's own day and a reversed part's can be the same, and then it is one part
  if (rest > 0 && parts[0]?.reversed && parts[0].due === own) { parts[0].cents += rest; rest = 0; }
  return [{ cents: rest, due: own }, ...parts].filter((p) => p.cents > 0);
}

/** The parts of an invoice more than `days` past their day */
export const lateOn = (invoice: Rec, items: Rec[], today: string, days = 0) => duePartsOn(invoice, items).filter((p) => p.due && today > plusDays(p.due, days));

/**
 * Does this charge day still owe the client notice? It does when neon1 answered a dispute or a payment was taken back on it or
 * after it, and some of that amount stays owed: the charge would take more than they were told
 */
export const answeredSince = (on: string, parts: DuePart[]) => parts.some((p) => givenLater(p) && p.due && on <= plusDays(p.due, -ANSWER_DAYS));

/**
 * The same parts as people read them. An invoice still to be charged to a saved card or bank account is due on its
 * charge day, which takes all of it. That isn't so for a second try, whose day isn't the invoice's, or when the answer
 * or reversal came on the charge day or after it and a new one is still to be set
 */
export function duesOn(invoice: Rec, items: Rec[], left = undisputedOn(invoice, items)): DuePart[] {
  const { autopay: ap, dueDate } = InvoiceFields.parse(invoice.fields), parts = duePartsOn(invoice, items, left);
  return parts.some(givenLater) && ap?.status === "scheduled" && !ap.held && !ap.tries && !answeredSince(ap.on, parts) ? [{ cents: left, due: dueDate }] : parts;
}

/** The first day an invoice is due. While a payment clears nothing is asked for, so then it goes by what is unpaid */
export const firstDueOn = (invoice: Rec, items: Rec[]) => (duesOn(invoice, items)[0] ?? duesOn(invoice, items, balanceOf(invoice, items))[0])?.due ?? InvoiceFields.parse(invoice.fields).dueDate;


/**
 * The three figures every screen shows for an issued invoice, from one place: its total, the part
 * held in an open dispute (never more than what is still owed), and the balance due outside it.
 * Only the balance can be overdue or paid; a bank payment still clearing is in the balance until it lands
 */
export function figuresOn(invoice: Rec, items: Rec[]): { total: number; held: number; balance: number } {
  const f = InvoiceFields.parse(invoice.fields);
  const owed = balanceOf(invoice, items);
  const held = f.dispute && !f.dispute.resolved ? Math.min(owed, f.dispute.cents) : 0;
  return { total: invoiceTotal(f), held, balance: owed - held };
}


/** Money received on an invoice beyond what it asks for after its credits, and not yet recorded as sent back */
export function toSendBack(invoice: Rec, items: Rec[]): number {
  if (invoice.status === "void" || invoice.status === "draft") return 0;
  const credits = creditsOn(invoice, items);
  const paid = paymentsOn(invoice, items).filter(received).reduce((s, i) => s + netCents(i), 0);
  const asked = Math.max(0, invoiceTotal(InvoiceFields.parse(invoice.fields)) + credits.reduce((s, f) => s + invoiceTotal(f), 0));
  return Math.max(0, paid - asked - refundsOn(invoice, items).sent);
}

/**
 * What goes back to the client for this credit. Credits on one invoice share what is owed back, newest first, so together
 * they never come to more than it. The screen shows this and the record keeps it, whichever credit is recorded first
 */
export function sendBackFor(credit: Rec, items: Rec[]): number {
  const open = (c: Rec) => c.kind === "invoice" && c.status === "issued" && c.fields.type === "credit" && !c.fields.sent && c.fields.appliesTo === credit.fields.appliesTo;
  const target = open(credit) ? items.find((i) => i.id === credit.fields.appliesTo) : undefined;
  if (!target) return 0;
  const when = (c: Rec) => `${String(c.fields.issuedAt ?? "")} ${String(c.fields.number ?? "")} ${c.id}`;
  const newer = items.filter((c) => open(c) && when(c) > when(credit)).reduce((n, c) => n - invoiceTotal(InvoiceFields.parse(c.fields)), 0);
  return Math.max(0, Math.min(toSendBack(target, items) - newer, -invoiceTotal(InvoiceFields.parse(credit.fields))));
}

/** Is the invoice's dispute open (raised and not yet answered)? */
export const disputeOpen = (invoice: Rec) => {
  const f = InvoiceFields.parse(invoice.fields);
  return Boolean(f.dispute && !f.dispute.resolved);
};


// --- Prices ----------------------------------------------------------------------------------
// An option's price is one of two kinds, and every invoice suggestion follows from which. A fixed
// price is one amount. An estimate is hours at a rate, with a low and a high end: the client pays for
// the hours worked, and never above the high end unless a change is approved first.

/** What a price is read from: an option's fields, or the terms copied into a decision */
export type PriceTerms = { cost?: string; pricing?: "fixed" | "estimate"; rateCents?: number; hoursLow?: number; hoursHigh?: number; depositPercent?: number };

/** A price invoices can be worked out from */
export type Price =
  | { kind: "fixed"; totalCents: number; depositPercent: number }
  | { kind: "estimate"; rateCents: number; hoursLow: number; hoursHigh: number; lowCents: number; highCents: number; depositPercent: number };

/** The share asked up front, in percent: what the terms agree, else 50 for terms stored before options stated it */
export const depositPercentOf = (t: PriceTerms) => (typeof t.depositPercent === "number" && t.depositPercent >= 0 && t.depositPercent <= 100 ? Math.round(t.depositPercent) : DEPOSIT_PERCENT);

/** The price in numbers, or undefined when it's only words ("depends on seats") */
export function priceOf(t: PriceTerms): Price | undefined {
  if (t.pricing === "estimate") {
    if (!t.rateCents || !t.hoursHigh) return undefined;
    const low = Math.min(t.hoursLow ?? t.hoursHigh, t.hoursHigh);
    return { kind: "estimate", rateCents: t.rateCents, hoursLow: low, hoursHigh: t.hoursHigh, lowCents: Math.round(low * t.rateCents), highCents: Math.round(t.hoursHigh * t.rateCents), depositPercent: depositPercentOf(t) };
  }
  // Options written before prices had a kind say it in words: "$6,500 fixed"
  if (t.pricing === "fixed" || /fixed/i.test(t.cost ?? "")) {
    const total = parseMoney(t.cost ?? "");
    return total ? { kind: "fixed", totalCents: total, depositPercent: depositPercentOf(t) } : undefined;
  }
  return undefined;
}

// A charge that repeats, written after the total ("$4,800 fixed + $85/month"), is shown apart from it (web lib/cost.ts)
const REPEATS = /\/\s*(mo|month|yr|year)\b|\b(per|a)\s+(month|year)\b|\b(monthly|yearly|annual(ly)?)\b/i;

/** Why a fixed price's text can't be saved: priceOf reads its first amount as the whole price */
export function priceTextProblem(f: PriceTerms): string | undefined {
  const cost = f.cost ?? "";
  const fixed = f.pricing === "fixed" || (f.pricing !== "estimate" && /fixed/i.test(cost));
  const amounts = (text: string) => text.match(/\$\s?\d/g)?.length ?? 0;
  // A number with no dollar sign isn't read as a price: no deposit would be drafted, and no invoice checked against it
  if (f.pricing === "fixed" && amounts(cost) === 0 && /\d/.test(cost)) return "Write the fixed price with a dollar sign, like $4,800 fixed.";
  if (!fixed || amounts(cost) <= 1) return undefined;
  const [total = "", ...rest] = cost.split("+");
  if (amounts(total) === 1 && !REPEATS.test(total) && rest.every((part) => amounts(part) === 1 && REPEATS.test(part))) return undefined;
  return "Put one fixed total here, like $4,800 fixed, or $4,800 fixed + $85/month. Other costs go in Outside costs.";
}

/** 350000 → "$3,500"; cents show only when there are some ("$3,762.50") */
export const dollars = (cents: number) => (cents % 100 === 0 ? money(cents).slice(0, -3) : money(cents));
/** 21 → "21 hours", 1 → "1 hour", 2.5 → "2.5 hours" */
export const hoursText = (h: number) => `${Number(h.toFixed(2))} ${h === 1 ? "hour" : "hours"}`;
/** "20 to 24 hours", or "7 hours" when the two ends are the same */
export const hoursRange = (p: Extract<Price, { kind: "estimate" }>) => (p.hoursLow === p.hoursHigh ? hoursText(p.hoursHigh) : `${Number(p.hoursLow.toFixed(2))} to ${hoursText(p.hoursHigh)}`);

/** The price as one line: "$3,500 to $4,200 estimate" or "$1,700 fixed". Written into an option's
 * cost, so every place that prints the cost says the same thing */
export function priceLine(p: Price): string {
  if (p.kind === "fixed") return `${dollars(p.totalCents)} fixed`;
  return p.lowCents === p.highCents ? `${dollars(p.highCents)} estimate` : `${dollars(p.lowCents)} to ${dollars(p.highCents)} estimate`;
}

/** An option's fields with its written cost and hours brought in line with its numbers, so an
 * estimate's range is never typed one way and calculated another */
export function alignPrice<T extends PriceTerms & { hours?: string }>(f: T): T {
  const p = f.pricing === "estimate" ? priceOf(f) : undefined;
  return p?.kind === "estimate" ? { ...f, cost: priceLine(p), hours: hoursRange(p) } : f;
}

/**
 * A quick fix's quote as an option's fields: the price in numbers and in words, nothing up front, and
 * recommended (it's the only one). A fixed price drops any hours and rate; an estimate gets its words
 * from its numbers (alignPrice), so the quote reads the same on every screen. `was` keeps the option's
 * other fields (its scores, a result to check) as they were
 */
export function quoteFields(q: { pricing: "fixed" | "estimate"; priceCents?: number; rateCents?: number; hoursLow?: number; hoursHigh?: number; timeline?: string }, was: Record<string, unknown> = {}): Record<string, unknown> {
  const base = { ...was, pricing: q.pricing, depositPercent: 0, recommended: true, timeline: q.timeline ?? "" };
  if (q.pricing === "fixed") {
    const { rateCents: _r, hoursLow: _l, hoursHigh: _h, basis: _b, ...rest } = base as Record<string, unknown>;
    void _r; void _l; void _h; void _b;
    return { ...rest, cost: q.priceCents ? priceLine({ kind: "fixed", totalCents: q.priceCents, depositPercent: 0 }) : "", hours: "" };
  }
  const high = q.hoursHigh ?? 0;
  return alignPrice({ ...base, rateCents: q.rateCents, hoursLow: Math.min(q.hoursLow ?? high, high), hoursHigh: high, cost: "", hours: "" });
}

/** Said wherever a price or its cap is, since a price is before tax */
export const SALES_TAX_WORDS = "Any sales tax that applies is added on the invoice.";

/** What the kind of price means for the person paying, in a sentence or two */
export function priceMeaning(p: Price, showRate = true): string {
  if (p.kind === "fixed") return `A fixed price. It changes only if you approve a change to the work. ${SALES_TAX_WORDS}`;
  return `An estimate. You pay for the hours worked${showRate ? ` at ${dollars(p.rateCents)} an hour` : ""}, and each hour is listed in the project as it's logged. The total can't pass ${dollars(p.highCents)} unless you approve a change with its price first. ${SALES_TAX_WORDS}`;
}

/** When the money is due, as short lines: the deposit at approval, and the rest at handover */
export function paymentPlan(p: Price, percent = p.depositPercent ?? DEPOSIT_PERCENT): string[] {
  // Nothing up front: the whole of it is billed at handover
  if (percent <= 0) return p.kind === "fixed" ? [`Nothing up front, then ${money(p.totalCents)} when you accept the handover`] : ["Nothing up front, then the hours worked when you accept the handover"];
  if (p.kind === "fixed") {
    const first = Math.round((p.totalCents * percent) / 100);
    return [`${money(first)} deposit (${percent}%), due before work begins and credited to later invoices`, `${money(p.totalCents - first)} by the agreed milestones or on delivery`];
  }
  const first = Math.round((p.lowCents * percent) / 100);
  return [`${money(first)} deposit (${percent}% of the low end), due before work begins and credited to later invoices`, "Then the hours worked, every two weeks, less the deposit"];
}

/** Every hour logged on the project */
export const hoursLogged = (items: Rec[]) => items.filter((i) => i.kind === "time").reduce((s, i) => s + (Number(i.fields.hours) || 0), 0);

/** Hours logged at no charge (defect fixes, warranty, goodwill): on record, never billed */
export const freeHours = (items: Rec[]) => hoursLogged(items.filter((i) => i.kind === "time" && i.fields.noCharge));

/**
 * Where an hourly estimate stands: hours logged, the hours that can be billed (never past the high
 * end), and what they come to. Undefined for a fixed price, which doesn't depend on hours
 */
export function hoursStanding(terms: PriceTerms, items: Rec[]) {
  const price = priceOf(terms);
  if (price?.kind !== "estimate") return undefined;
  // No-charge hours stay out of the bill and the cap
  const free = freeHours(items);
  const logged = hoursLogged(items) - free;
  const billable = Math.min(logged, price.hoursHigh);
  return { price, logged, free, billable, over: logged - billable, earnedCents: Math.round(billable * price.rateCents) };
}

/**
 * May the hours list name the invoice these hours are marked with? Issuing an estimate's invoice marks every hour
 * not billed yet, whatever its lines ask for, so only when the lines charge that many hours: as listed at the
 * rate, or as the money left after what was asked before
 */
export function chargesMarkedHours(invoice: Rec, items: Rec[]): boolean {
  const marked = hoursLogged(items.filter((i) => i.kind === "time" && i.fields.invoiceId === invoice.id && !i.fields.noCharge));
  const { lines } = InvoiceFields.parse(invoice.fields);
  return items.filter((i) => i.kind === "decision").some((d) => {
    const price = priceOf((d.fields.terms ?? {}) as PriceTerms);
    if (price?.kind !== "estimate") return false;
    const listed = lines.filter((l) => l.unitCents === price.rateCents).reduce((n, l) => n + l.qty, 0);
    const net = lines.reduce((n, l) => n + lineCents(l), 0) / price.rateCents;
    return [listed, net].some((h) => Math.abs(h - marked) < 0.01);
  });
}

/** The share of the high end where an hourly estimate counts as near it */
export const HOURS_NEAR_PERCENT = 80;

/** How close logged hours are to the high end: fine, near it, or at it (or past) */
export type Burn = "ok" | "near" | "at";

/** The order of burn states, for telling whether one hour log moved an estimate up */
export const BURN_RANK: Record<Burn, number> = { ok: 0, near: 1, at: 2 };

/** The burn state of logged hours against a high end; no high end is always fine */
export function burnState(logged: number, high: number, nearPercent = HOURS_NEAR_PERCENT): Burn {
  if (!(high > 0)) return "ok";
  // Hours come in quarters, so a small tolerance keeps sums like 0.1 + 0.2 from missing a line
  const ratio = logged / high + 1e-9;
  return ratio >= 1 ? "at" : ratio >= nearPercent / 100 ? "near" : "ok";
}

/**
 * Where an hourly estimate stands against its high end. Undefined for a fixed price, which has no
 * hours to run out. No-charge hours stay out, as they do in the bill
 */
export function hoursBurn(terms: PriceTerms, items: Rec[], nearPercent = HOURS_NEAR_PERCENT) {
  const at = hoursStanding(terms, items);
  if (!at) return undefined;
  const high = at.price.hoursHigh;
  // The share rounds down, so a line that says 80% is never shown for 79.6%
  const percent = Math.floor((at.logged / high) * 100 + 1e-9);
  return { state: burnState(at.logged, high, nearPercent), logged: at.logged, high, percent };
}

/** The one plain line for a state that needs saying, or nothing while all is well: "12 of 15 hours: 80% of the high end" */
export function burnLine(b: { state: Burn; logged: number; high: number; percent: number }): string | undefined {
  if (b.state === "ok") return undefined;
  const n = (x: number) => Number(x.toFixed(2));
  const of = `${n(b.logged)} of ${n(b.high)} hours`;
  if (b.state === "near") return `${of}: ${b.percent}% of the high end`;
  return b.logged > b.high ? `${of}: past the high end` : `${of}: at the high end`;
}


// --- Suggested lines ------------------------------------------------------------------------

/** The share asked up front when an option is approved: of a fixed price, or of an estimate's low end */
export const DEPOSIT_PERCENT = 50;
/** The deposit share a new option states unless the proposal says otherwise (service agreement 2.4) */
export const DEFAULT_DEPOSIT_PERCENT = 30;

// An approved option's record, and the terms it carries
type Decision = { id: string; title: string; fields: Record<string, unknown> };
type Terms = PriceTerms & { title?: string };

// "0039-r1-B Solid setup": the option's ID in the proposal, then its name
const named = (d: Decision) => `${typeof d.fields.code === "string" ? `${d.fields.code} ` : ""}${((d.fields.terms ?? {}) as Terms).title ?? d.title}`;
const WORK_TYPES = ["deposit", "progress", "final"];
const linesOf = (i: Pick<Rec, "fields">) => (i.fields.lines ?? []) as InvoiceLine[];
/** What an agreed change can be billed at, in cents: its whole-dollar amount, and its cost when that is the same figure with cents, or one plain figure alone */
const changeSums = (c: Rec): number[] => {
  const amount = approvalAmount(c), cost = String(c.fields.cost ?? "").trim();
  const figure = /^\$?\s?[\d,]+(\.\d{1,2})?$/.test(cost) ? receiptCents(cost) : undefined;
  return [...(figure !== undefined && (amount === undefined || Math.abs(figure - amount * 100) < 100) ? [figure] : []), ...(amount === undefined ? [] : [amount * 100])];
};
/** The most an agreed change adds, or undefined when its price is only words */
const changeCents = (c: Rec): number | undefined => { const all = changeSums(c); return all.length ? Math.max(...all) : undefined; };
/**
 * What is still to bill of an agreed change, in cents: its amount, less the lines on issued invoices that name it. A credit
 * on one of those is money off, so it leaves nothing more to bill. A final from before finals said what they leave off
 * (`changesApart`) settled every change agreed before it, whatever its lines say. Undefined for a change priced in words
 * alone that no invoice names; once one does, its price is what that asks
 */
export function changeLeft(c: Rec, items: Rec[]): number | undefined {
  const sums = changeSums(c), at = String((c.fields.agreed as { at?: unknown } | undefined)?.at ?? "~");
  const bills = (phases(items).find((p) => p.items.some((i) => i.id === c.id))?.items ?? items).filter((i) => i.kind === "invoice" && isIssued(i) && i.fields.type !== "credit");
  if (bills.some((i) => i.fields.type === "final" && !i.fields.changesApart && String(i.fields.issuedAt ?? "~") > at)) return 0;
  const lines = bills.flatMap((i) => linesOf(i).filter((l) => l.ref === c.id)), billed = lines.reduce((n, l) => n + lineCents(l), 0);
  if (!sums.length) return lines.length ? 0 : undefined;
  return billed >= Math.min(...sums) ? 0 : Math.max(...sums) - Math.max(0, billed);
}
/** Does this change add to the price? Not when it only moves time, or its words say it costs nothing and name no sum */
export const addsCost = (c: Rec): boolean => {
  const cents = changeCents(c), cost = String(c.fields.cost ?? "").trim();
  if (cents !== undefined) return cents > 0;
  return /\$\s?[\d,.]*[1-9]/.test(cost) || (Boolean(cost) && !/^(no(?! (more|less))|none|nothing|nil|zero|free|included|n\/?a)\b|^\W+$|^\$?\s?0(?!\d|[.,]\d*[1-9])|\b(no|without) (\w+ )?(cost|charge)/i.test(cost));
};
/** Is this line for what has this title: the title alone, or with a comma or the like after it? */
const titledFor = (l: InvoiceLine, title: string) => Boolean(title) && l.text.toLowerCase().startsWith(title.toLowerCase()) && /^\s*($|[,:;.(\u2013\u2014-])/.test(l.text.slice(title.length));
/** Does this line name a record of the project? One that doesn't was typed by hand */
const names = (items: Rec[]) => { const ids = new Set(items.map((i) => i.id)); return (l: InvoiceLine) => ids.has(l.ref ?? ""); };

/**
 * A draft's lines as they are issued, with the ones typed by hand named for what they bill, so a typed deposit counts
 * toward the price as a suggested one does. A typed line with an agreed change's title, or that asks for exactly
 * what one still to be billed adds, bills that change. Any other is for the approved work, until lines that name the work
 * ask for all that is left of it: past that it is something extra. Money off that is said to be billed before counts for
 * the work. A discount stays one: named for the work, the next invoice would bill it back. With nothing billed yet it is
 * a discount, unless the work is over its price without it
 */
export function workLines(draft: { id?: string; createdAt?: string; fields: Pick<InvoiceFields, "type" | "lines"> }, items: Rec[]): { lines: InvoiceLine[]; typed?: true } {
  const { type, lines } = draft.fields, phase = phaseFor(draft, items), d = phase?.decision as Decision | undefined;
  const named = names(items);
  if (!WORK_TYPES.includes(type)) return { lines };
  const discount = (l: InvoiceLine): InvoiceLine => ({ ...l, ref: undefined, off: "discount" }), less = (l: InvoiceLine) => l.unitCents < 0 && (!named(l) || (l.off !== undefined && l.ref === d?.id));
  if (!d) return { lines: lines.map((l) => (less(l) && l.off !== "billed" ? discount(l) : l)) };
  if (!lines.some((l) => !named(l) || less(l))) return { lines };
  const billed = new Set((phase?.items ?? []).filter((i) => i.kind === "invoice" && isIssued(i)).flatMap((i) => linesOf(i).map((l) => l.ref)));
  for (const l of lines) billed.add(l.ref);
  const changes = type === "deposit" ? [] : agreedSince(d, phase?.items ?? []).filter(addsCost);
  const title = (c: Rec) => String((c as { title?: string }).title ?? "").trim();
  // Titles first, so a line that only happens to ask for the same amount can't take a change from the line that names it
  const open = (c: Rec) => !billed.has(c.id), found = new Map<InvoiceLine, string>();
  // What is left of one billed in part, unless a line here asks for it already
  const rest = (c: Rec) => (lines.some((l) => l.ref === c.id) || [...found.values()].includes(c.id) ? 0 : changeLeft(c, phase?.items ?? []));
  const take = (l: InvoiceLine, c: Rec | undefined) => { if (c) { billed.add(c.id); found.set(l, c.id); } };
  for (const l of lines) {
    const mine = named(l) || (less(l) && l.off !== "billed") ? [] : changes.filter((c) => titledFor(l, title(c))).sort((a, b) => title(b).length - title(a).length);
    take(l, mine.find(open) ?? mine.find(rest) ?? mine[0]);
  }
  for (const l of lines) if (!named(l) && !found.has(l) && lineCents(l) > 0) take(l, changes.find((c) => (open(c) ? changeSums(c).includes(lineCents(l)) : rest(c) === lineCents(l))));
  const forWork = (l: InvoiceLine) => ({ ...l, ref: d.id });
  const at = asksFor({ type, lines: lines.flatMap((l) => (!less(l) ? (named(l) ? [l] : []) : l.off === "billed" && !found.has(l) ? [forWork(l)] : [])) }, items, draft), full = at && type !== "deposit" && at.asks >= at.left;
  const work = asksFor({ type, typed: true, lines: lines.filter((l) => l.unitCents > 0 && (!named(l) || l.ref === d.id) && !found.has(l)).map(forWork) }, items, draft);
  let typed: true | undefined;
  const read = lines.map((l) => {
    if (named(l) && !less(l)) return l;
    const change = found.get(l);
    if (change) return { ...l, ref: change };
    if (less(l) ? l.off === "discount" || (!l.off && (at || !work || work.asks <= work.left)) : full) return less(l) ? discount(l) : l;
    typed = true;
    return forWork(l);
  });
  return { lines: read, ...(typed ? { typed } : {}) };
}

const titleOf = (c: Rec) => String((c as { title?: string }).title ?? "").trim();
const dropped = (i: Rec) => ["declined", "cancelled", "void"].includes(i.status);
// What the checks made before issuing share with these rules (change-checks.ts)
export { WORK_TYPES, agreedSince, changeSums, dropped as changeDropped, names as namedBy, titledFor, titleOf };

/**
 * The line of this draft that takes money off without saying whether it is a discount or what was billed before, once an
 * invoice for the work is out. Its words can't be relied on: "Less payment received" and "Waived deposit fee" both occur
 */
export function offUnsaid(draft: { id?: string; createdAt?: string; fields: Pick<InvoiceFields, "type" | "lines"> }, items: Rec[]): InvoiceLine | undefined {
  const named = names(items), { type, lines } = draft.fields;
  const line = WORK_TYPES.includes(type) ? lines.find((l) => l.unitCents < 0 && !l.off && !named(l)) : undefined;
  return line && (phaseFor(draft, items)?.items ?? items).some((i) => i.kind === "invoice" && i.id !== draft.id && isIssued(i) && WORK_TYPES.includes(String(i.fields.type))) ? line : undefined;
}

/**
 * The same records, with an invoice whose lines name no work counted toward the decision it was for: one issued before
 * issuing named them, or a deposit paid before the approval. Not one credited in full, one from before any approval of this
 * work, nor one for a job invoiced to its end, on lines that name nothing either, before this decision was approved (workPrice)
 */
export function tied<T extends Rec>(items: T[]): T[] {
  const named = names(items), decided = new Set(items.filter((i) => i.kind === "decision").map((i) => i.id)), forWork = (l: InvoiceLine) => decided.has(l.ref ?? "");
  return items.map((i) => {
    if (i.kind !== "invoice" || i.status === "draft" || !WORK_TYPES.includes(String(i.fields.type)) || linesOf(i).every(named) || linesOf(i).some(forWork)) return i;
    const phase = phaseFor(i, items), since = String(phase?.decision.fields.approvedAt ?? "");
    const before = (x: Rec) => String(x.fields.issuedAt ?? "~") <= since;
    const over = before(i) && phase?.items.some((x) => x.kind === "invoice" && isIssued(x) && x.fields.type === "final" && before(x) && !linesOf(x).some(forWork) && !linesOf(x).every(named));
    const ids = phase && lineage(phase.decision as never, items);
    const early = i.fields.type !== "deposit" && !items.some((x) => ids?.has(x.id) && String(x.fields.approvedAt ?? "") <= String(i.fields.issuedAt ?? "~"));
    if (!phase || over || early || creditRoomOn(i, items, true) <= 0) return i;
    return { ...i, fields: { ...i.fields, lines: linesOf(i).map((l) => (named(l) || l.off === "discount" ? l : { ...l, ref: phase.decision.id })) } };
  });
}
// The earlier invoices for this decision's work, or an earlier decision's it replaced (deposit and
// progress lines name it), oldest first
const earlier = (d: Decision, items: Rec[]) => {
  const ids = lineage(d, items);
  return tied(items)
    // Issued ones only: a draft asks for nothing until it's issued, and a void one never did
    .filter((i) => i.kind === "invoice" && i.status !== "void" && i.status !== "draft" && i.fields.type !== "credit" && i.fields.type !== "reimbursement")
    .map((i) => InvoiceFields.parse(i.fields))
    .filter((f) => f.lines.some((l) => ids.has(l.ref ?? "")))
    .sort((a, b) => String(a.issuedAt ?? "~").localeCompare(String(b.issuedAt ?? "~")));
};
/** A credit on a voided invoice takes nothing off by itself */
const onVoid = (c: Rec, items: Rec[]) => items.some((i) => i.id === c.fields.appliesTo && i.status === "void");
const isIssued = (i: Rec) => i.status === "issued" || i.status === "paid";
/** What issued bills, and the refunds that stand, have already used of the credit named `id` */
const usedOf = (id: string, items: Rec[], drafts: boolean) => items
  .filter((i) => i.kind === "invoice" && (i.fields.type === "credit" ? (isIssued(i) || (drafts && i.status === "draft")) && !onVoid(i, items) : isIssued(i)))
  .flatMap((i) => InvoiceFields.parse(i.fields).lines)
  .filter((l) => l.ref === id)
  .reduce((n, l) => n + Math.abs(lineCents(l)), 0);

/** What an invoice's lines come to, before sales tax. What is billed, discounted, or refunded is counted without it */
const beforeTax = (fields: Record<string, unknown>) => invoiceTotal({ ...InvoiceFields.parse(fields), taxCents: 0 });
/** The sales tax that goes with `cents` of this invoice's lines, at its own rate */
export function taxOn(invoice: Rec, cents: number): number {
  const lines = Math.abs(beforeTax(invoice.fields));
  return lines ? Math.round((cents * InvoiceFields.parse(invoice.fields).taxCents) / lines) : 0;
}

/** What is left of an invoice's lines to credit, before tax and never more than is left with it */
export function linesLeftOn(invoice: Rec, items: Rec[]): number {
  const left = items.filter((i) => i.kind === "invoice" && i.fields.type === "credit" && i.fields.appliesTo === invoice.id && i.status !== "void").reduce((n, i) => n + beforeTax(i.fields), beforeTax(invoice.fields));
  return Math.min(left, creditRoomOn(invoice, items));
}

/** What an invoice's credits have taken off so far, drafts too: how many, before tax, and the sales tax they carried */
function creditedOn(invoice: Rec, items: Rec[]) {
  const on = items.filter((i) => i.kind === "invoice" && i.fields.type === "credit" && i.fields.appliesTo === invoice.id && i.status !== "void");
  return { count: on.length, lines: on.reduce((n, i) => n - beforeTax(i.fields), 0), tax: on.reduce((n, i) => n + Math.abs(InvoiceFields.parse(i.fields).taxCents), 0) };
}

/**
 * A credit's share of tax, with the cents that rounding left on earlier credits made up, so a run of partial credits ends
 * at exactly nothing. `due` is the tax on everything credited so far with this credit in it. Earlier credits further off
 * than rounding explains (from before credits carried tax) are left as they were
 */
const evened = (share: number, due: number, on: { count: number; tax: number }) => (Math.abs(due - on.tax - share) <= on.count ? due - on.tax : share);

/** The sales tax a credit of `cents` before tax carries: its share at the invoice's rate, never past what's left to credit */
export function creditTax(invoice: Rec, cents: number, items: Rec[]): number {
  const on = creditedOn(invoice, items);
  return Math.max(0, Math.min(evened(taxOn(invoice, cents), taxOn(invoice, on.lines + cents), on), creditRoomOn(invoice, items) - cents));
}

/** The sales tax inside a credit of `cents`, tax included (a dispute's): what is left of the lines and of the tax both bound it */
export function taxWithin(invoice: Rec, cents: number, items: Rec[]): number {
  const on = creditedOn(invoice, items), f = InvoiceFields.parse(invoice.fields), total = invoiceTotal(f);
  const part = (n: number) => (total ? Math.round((n * f.taxCents) / total) : 0);
  const most = Math.max(0, Math.min(cents, f.taxCents - on.tax));
  return Math.max(cents - linesLeftOn(invoice, items), Math.min(most, Math.max(0, evened(part(cents), part(on.lines + on.tax + cents), on))));
}

/**
 * Is this credit a refund? Refund credits issued before the mark existed carry neither `refund` nor `goodwill`: they are
 * known by their line against a decision that starts "Refund on ". Read, never written back: an issued invoice's hash covers its fields
 */
export function isRefund(c: Rec, items: Rec[]): boolean {
  if (c.fields.refund !== undefined || c.fields.goodwill !== undefined) return Boolean(c.fields.refund);
  return InvoiceFields.parse(c.fields).lines.some((l) => l.text.startsWith("Refund on ") && items.some((i) => i.id === l.ref && i.kind === "decision"));
}

/** What `cents` of an invoice, tax included, take off its lines for the work, once what isn't the work (`others`, less what
 * discounts already took off it) has taken its share */
function offWork(invoice: Rec, cents: number, isWork: (l: InvoiceLine) => boolean, took = 0): number {
  const f = InvoiceFields.parse(invoice.fields), total = invoiceTotal(f);
  const lines = total ? Math.round((cents * (total - f.taxCents)) / total) : 0;
  const others = f.lines.filter((l) => !isWork(l)).reduce((n, l) => n + Math.max(0, lineCents(l)), 0);
  return Math.max(0, lines - Math.max(0, others - took));
}

/**
 * What Stripe's refunds took off a decision's work with no credit to say why. A deposit refunded while no final invoice
 * stood is no longer invoiced (`unbilled`), so the final asks for it. Any other refund is money given up, as a discount
 * is (`waived`), and stays so when that final is voided and made again
 */
function refundedWork(bills: Rec[], finals: Rec[], items: Rec[], isWork: (l: InvoiceLine) => boolean, took: (invoice: Rec) => number = () => 0) {
  const stood = (r: PaymentRefund) => finals.some((i) => String(i.fields.issuedAt ?? "") <= r.made && (i.status !== "void" || r.made < (InvoiceFields.parse(i.fields).voided?.at ?? "")));
  let unbilled = 0, waived = 0;
  for (const i of bills) {
    const all = refundsOn(i, items).waived;
    if (!all) continue;
    const whole = offWork(i, all, isWork, took(i));
    const back = i.fields.type === "deposit" ? Math.min(whole, offWork(i, Math.min(all, refundsOn(i, items, (r) => !stood(r)).waived), isWork, took(i))) : 0;
    unbilled += back;
    waived += whole - back;
  }
  return { unbilled, waived };
}

/**
 * Where the money for a decision's work stands, worked out from the whole record. Every draft, refund, and check reads
 * it, so they can't disagree. `billed` is what issued invoices ask for, less what was refunded, a deposit refunded in Stripe too (refundedWork).
 * `discounts` are every credit not marked a refund, goodwill included, and what else was refunded in Stripe; on an invoice that also holds other lines, one not tied to the work comes
 * off those other lines first, and only the rest off the work. `waiting` are credits on invoices voided since that nothing has passed
 * on yet. `drafts` counts drafted credits too, so a refund is suggested once
 */
export function workAccount(d: Decision, items: Rec[], drafts = false) {
  items = tied(phaseItems(d, items));
  const ids = lineage(d, items);
  const forWork = (i: Rec | undefined) => Boolean(i) && InvoiceFields.parse(i!.fields).lines.some((l) => ids.has(l.ref ?? ""));
  const gross = earlier(d, items).flatMap((f) => f.lines).filter((l) => ids.has(l.ref ?? "")).reduce((n, l) => n + lineCents(l), 0);
  const credits = items.filter((c) => c.kind === "invoice" && c.fields.type === "credit" && (isIssued(c) || (drafts && c.status === "draft")) && (forWork(items.find((i) => i.id === c.fields.appliesTo)) || forWork(c)));
  const face = (c: Rec) => -beforeTax(c.fields);
  // Lines naming an earlier credit pass that credit on; they aren't money given a second time
  const named = new Set(items.filter((i) => i.kind === "invoice" && i.fields.type === "credit").map((i) => i.id));
  const own = (c: Rec) => face(c) - InvoiceFields.parse(c.fields).lines.filter((l) => named.has(l.ref ?? "")).reduce((s, l) => s + Math.abs(lineCents(l)), 0);
  const refunded = credits.filter((c) => isRefund(c, items) && !onVoid(c, items)).reduce((n, c) => n + own(c), 0);
  const given = credits.filter((c) => !isRefund(c, items));
  // What each standing invoice's unlinked discounts can take off lines that aren't this work
  const unlinked = new Map<string, number>();
  for (const c of given.filter((c) => !onVoid(c, items))) {
    const lines = InvoiceFields.parse(c.fields).lines;
    // A credit's lines can be typed as negatives
    const sign = lines.reduce((n, l) => n + lineCents(l), 0) < 0 ? -1 : 1;
    const loose = lines.filter((l) => !ids.has(l.ref ?? "") && !named.has(l.ref ?? "")).reduce((n, l) => n + sign * lineCents(l), 0);
    const on = String(c.fields.appliesTo);
    unlinked.set(on, (unlinked.get(on) ?? 0) + loose);
  }
  const offOthers = (target: Rec | undefined) => {
    const other = target ? InvoiceFields.parse(target.fields).lines.filter((l) => !ids.has(l.ref ?? "")).reduce((s, l) => s + Math.max(0, lineCents(l)), 0) : 0;
    return Math.max(0, Math.min(unlinked.get(target?.id ?? "") ?? 0, other));
  };
  const elsewhere = [...unlinked.keys()].reduce((n, on) => n + offOthers(items.find((i) => i.kind === "invoice" && i.id === on)), 0);
  const bills = items.filter((i) => i.kind === "invoice" && i.status !== "draft" && i.fields.type !== "credit" && i.fields.type !== "reimbursement" && forWork(i));
  const atStripe = refundedWork(bills.filter(isIssued), bills.filter((i) => i.fields.type === "final"), items, (l) => ids.has(l.ref ?? ""), offOthers);
  const discounts = given.reduce((n, c) => n + own(c), 0) - elsewhere + atStripe.waived;
  const waiting = given.filter((c) => isIssued(c) && onVoid(c, items)).flatMap((c) => {
    const cents = face(c) - usedOf(c.id, items, drafts);
    return cents > 0 ? [{ id: c.id, cents, number: String(items.find((i) => i.id === c.fields.appliesTo)!.fields.number) }] : [];
  });
  return { ids, gross, billed: gross - refunded - atStripe.unbilled, discounts, waiting, unbilled: atStripe.unbilled };
}

/**
 * The lines that take off what was credited on an invoice voided since: the credit counts for nothing there, so the
 * next invoice for that work passes it on, named by the credit's ID, until issued invoices have carried all of it
 */
export function creditedLines(lines: InvoiceLine[], items: Rec[]): InvoiceLine[] {
  items = tied(items);
  // What these lines still ask for, by ref, so two credits can't both come off the same money
  const room = new Map<string, number>();
  for (const l of lines) if (l.ref) room.set(l.ref, (room.get(l.ref) ?? 0) + lineCents(l));
  return items.filter((c) => c.kind === "invoice" && isIssued(c) && c.fields.type === "credit" && !isRefund(c, items)).flatMap((c) => {
    const on = items.find((i) => i.id === c.fields.appliesTo && i.status === "void");
    if (!on) return [];
    // The same work under a later option counts too
    const were = InvoiceFields.parse(on.fields).lines.flatMap((l) => l.ref ?? []);
    const same = phases(items).map((p) => lineage(p.decision, items)).find((ids) => were.some((r) => ids.has(r)));
    const line = same ? [...same, ...were] : were;
    let owed = -beforeTax(c.fields) - usedOf(c.id, items, false);
    let take = 0;
    for (const ref of new Set(line)) {
      const n = Math.max(0, Math.min(owed, room.get(ref) ?? 0));
      room.set(ref, (room.get(ref) ?? 0) - n);
      owed -= n;
      take += n;
    }
    // Less what these lines already take off for this credit
    take += lines.filter((l) => l.ref === c.id).reduce((n, l) => n + lineCents(l), 0);
    return take > 0 ? [{ text: `Less ${money(take)} credited on ${String(on.fields.number)}, since voided`.slice(0, 200), qty: 1, unitCents: -take, ref: c.id }] : [];
  });
}
const less = (lines: InvoiceLine[], items: Rec[]) => [...lines, ...creditedLines(lines, items)];
/** What invoices ask for on this decision's work, including any decision it replaced, less what was refunded */
export const billedOn = (d: Decision, items: Rec[]) => workAccount(d, items).billed;
// "INV-0039-01 and INV-0039-02": the earlier invoices by number, so the subtraction can be checked
/**
 * What a final invoice takes off, in a bookkeeper's words: a deposit is called one, with the day it was paid, and
 * anything else is named as invoiced earlier
 */
function lessEarlier(d: Decision, items: Rec[]): string {
  // A deposit refunded whole takes nothing off
  const undone = new Set(items.filter((i) => i.kind === "invoice" && i.fields.type === "deposit" && isIssued(i) && allRefunded(i, items)).map((i) => i.fields.number));
  const before = earlier(d, items).filter((f) => f.number && !undone.has(f.number));
  if (!before.length) return "Less what was invoiced earlier for this work";
  let plain = false;
  const names = before.map((f) => {
    if (f.type !== "deposit") { plain = true; return String(f.number); }
    const rec = items.find((i) => i.kind === "invoice" && i.fields.number === f.number);
    const paid = rec && (rec.status === "paid" || balanceOf(rec, items) === 0);
    if (!paid) { plain = true; return `the deposit on ${f.number}`; }
    const day = paymentsOn(rec, items).filter((p) => received(p) && netCents(p) > 0).map((p) => String(p.fields.receivedAt ?? "")).sort().at(-1);
    return `the deposit on ${f.number}, paid${day ? ` ${longDay(day)}` : ""}`;
  });
  // Dates carry commas, so a list of them is set apart with semicolons
  const list = names.some((n) => n.includes(", ")) && names.length > 1 ? names.join("; ") : listed(names);
  return `Less ${list}${plain ? ", invoiced earlier for this work" : ""}`;
}
const listed = (names: string[]) => (names.length > 2 ? `${names.slice(0, -1).join(", ")}, and ${names.at(-1)}` : names.join(" and "));

/** The deposit a price agreed: its share of a fixed price, or of an estimate's low end */
const depositCents = (price: NonNullable<ReturnType<typeof priceOf>>, percent = price.depositPercent) => Math.round(((price.kind === "fixed" ? price.totalCents : price.lowCents) * percent) / 100);

/**
 * The deposit lines for an approved option with a price in numbers; none when the price is only words.
 * When it replaces an earlier decision, what was already invoiced for that one counts toward the
 * deposit, and no deposit is asked when it already covers it
 */
export function depositLines(d: Decision, percent?: number, items: Rec[] = []): InvoiceLine[] {
  items = phaseItems(d, items);
  const price = priceOf((d.fields.terms ?? {}) as Terms);
  if (!price) return [];
  // The share the decision agreed, unless the caller names another; none agreed asks for nothing
  percent ??= price.depositPercent;
  if (percent <= 0) return [];
  const ask: InvoiceLine = price.kind === "fixed"
    ? { text: `${percent}% deposit on ${named(d)}`.slice(0, 200), qty: 1, unitCents: depositCents(price, percent), ref: d.id }
    : { text: `Deposit on ${named(d)}: ${percent}% of the estimate's low end (${dollars(price.lowCents)})`.slice(0, 200), qty: 1, unitCents: depositCents(price, percent), ref: d.id };
  const billed = items.length ? billedOn(d, items) : 0;
  if (billed <= 0) return less([ask], items);
  if (ask.unitCents - billed <= 0) return [];
  const numbers = earlier(d, items).flatMap((f) => (f.number ? [f.number] : []));
  const lines = [ask, { text: `Less ${numbers.length ? listed(numbers) : "what was invoiced"} ${Array.isArray(d.fields.supersedes) && d.fields.supersedes.length ? "for the option this one replaces" : "for this work"}`.slice(0, 200), qty: 1, unitCents: -billed, ref: d.id }];
  return less(lines, items);
}

/**
 * What is owed on an approved option now, after earlier deposit and progress lines for it. A fixed
 * price: the rest of the price. An estimate: the hours logged at the rate (never past the high end),
 * less what was already invoiced; hours past the high end are shown, at no charge
 */
export function finalLines(d: Decision, items: Rec[]): InvoiceLine[] {
  items = phaseItems(d, items);
  const terms = (d.fields.terms ?? {}) as Terms;
  const price = priceOf(terms);
  if (!price) return [];
  const billed = billedOn(d, items);
  if (price.kind === "fixed") {
    const left = price.totalCents - billed;
    return left > 0 ? less([{ text: `Balance on ${named(d)}`.slice(0, 200), qty: 1, unitCents: left, ref: d.id }], items) : [];
  }
  const at = hoursStanding(terms, items)!;
  if (at.earnedCents - billed <= 0) return [];
  const lines: InvoiceLine[] = [{ text: `${hoursText(at.billable)} on ${named(d)} at ${dollars(price.rateCents)} an hour`.slice(0, 200), qty: at.billable, unitCents: price.rateCents, ref: d.id }];
  if (at.over > 0) lines.push({ text: `${hoursText(at.over)} past the estimate's high end, not billed`, qty: at.over, unitCents: 0, ref: d.id });
  if (at.free > 0) lines.push({ text: `${hoursText(at.free)} of defect fixes, warranty, or goodwill work, at no charge`, qty: at.free, unitCents: 0, ref: d.id });
  if (billed > 0) lines.push({ text: lessEarlier(d, items).concat(billed < workAccount(d, items).gross ? ", after refunds" : "").slice(0, 200), qty: 1, unitCents: -billed, ref: d.id });
  return less(lines, items);
}

/**
 * Does this draft ask for more on the project's decision than is left to bill (hours deleted, a smaller option, or
 * another invoice for the same work)? `by` is an invoice for it issued after the draft was made, if there is one.
 * What was credited is never billed again, and lines that aren't for the decision don't count. Once anything is billed, a
 * deposit can't take it past the deposit agreed (`deposit`, in cents): the same deposit asked twice can still fit inside
 * the price. `draft` says which phase it is for, when its lines don't
 */
export function overBilled(f: Asking, items: Rec[], drafted: string, draft: Made = {}): { by?: Rec; left: number; deposit?: number } | undefined {
  const at = asksFor(f, items, draft);
  if (!at) return undefined;
  const deposit = f.type === "deposit" && at.billed > 0 ? depositCents(at.price) : undefined;
  const left = deposit === undefined ? at.left : Math.min(at.left, deposit - at.billed);
  if (at.asks <= left) return undefined;
  // A deposit asked twice is told by the deposit, not by whatever was billed last
  const since = (deposit === undefined ? undefined : at.on.filter((i) => i.fields.type === "deposit").at(-1)) ?? at.on.filter((i) => String(i.fields.issuedAt ?? "") > drafted).at(-1);
  return { by: since ?? (f.typed || deposit !== undefined ? at.on.at(-1) : undefined), left: Math.max(0, left), ...(left < at.left ? { deposit } : {}) };
}
type Asking = Pick<InvoiceFields, "type" | "lines" | "typed">;
type Made = { id?: string; createdAt?: string };

/**
 * Does what is left to bill rest on this credit? On any refund, and on a credit that took back in full an invoice whose
 * lines name no work, which counts for nothing until the credit is voided (tied)
 */
export function creditCounts(credit: Rec, items: Rec[]): boolean {
  if (isRefund(credit, items)) return true;
  const on = items.find((i) => i.id === credit.fields.appliesTo);
  return on !== undefined && WORK_TYPES.includes(String(on.fields.type)) && !linesOf(on).every(names(items)) && creditRoomOn(on, items, true) <= 0;
}

/** The invoice issued for the same work since this credit was given on `on`, when voiding the credit would bill the work past its price */
export function billedSinceRefund(on: Rec, credit: Rec, items: Rec[]): Rec | undefined {
  if (!creditCounts(credit, items)) return undefined;
  items = items.filter((i) => i.id !== credit.id);
  const back = tied(items).find((i) => i.id === on.id) ?? on;
  // What was billed since is known by now, so a deposit is held to the hours too, and to the high end only while there are none
  const at = asksFor({ ...InvoiceFields.parse(back.fields), type: "progress", typed: true }, items.filter((i) => i.id !== on.id));
  return at && at.asks > at.left ? at.on.filter((i) => String(i.fields.issuedAt ?? "") > String(credit.fields.issuedAt ?? "~")).at(-1) : undefined;
}

/**
 * The invoices standing issued, for a draft to record: its lines are worked out with these already billed. `before` adds
 * the ones a screen read as issued when it filled the lines in, or the ones the draft recorded before its lines changed
 */
export function issuedNow(items: Rec[], before: string[] = []): string[] {
  const bills = (i: Rec) => i.kind === "invoice" && i.fields.type !== "credit";
  const known = before.filter((id) => items.some((i) => i.id === id && bills(i) && i.status !== "draft"));
  return [...new Set([...known, ...items.filter((i) => bills(i) && (i.status === "issued" || i.status === "paid")).map((i) => i.id)])];
}

/**
 * The invoice for the same work that was voided after a draft took it off, when that leaves the draft asking for less
 * than is left to bill. A new invoice in its place that asks for as much is no reason.
 * The draft took off what it read as issued (`sawIssued`), whatever the clocks say: it is stamped after it reads, on a
 * server whose clock can differ from the one that voids. A draft from before that was recorded goes by its time, `drafted`
 */
export function voidedSince(f: Pick<InvoiceFields, "type" | "lines" | "sawIssued">, items: Rec[], drafted: string): Rec | undefined {
  const at = asksFor(f, items);
  items = at?.items ?? items;
  if (!at || f.type === "deposit" || at.asks >= at.left) return undefined;
  const asked = (l: Rec[]) => l.flatMap((i) => InvoiceFields.parse(i.fields).lines).filter((l) => at.ids.has(l.ref ?? "")).reduce((n, l) => n + lineCents(l), 0);
  const saw = f.sawIssued && new Set(f.sawIssued);
  const tookOff = (i: Rec) => (saw ? saw.has(i.id) : String(i.fields.issuedAt ?? "~") <= drafted && String((i.fields.voided as { at?: string } | undefined)?.at ?? "") > drafted);
  const gone = items.filter((i) => i.kind === "invoice" && i.status === "void" && i.fields.type !== "credit" && tookOff(i) && asked([i]) > 0);
  if (!saw) return asked(gone) > asked(at.on.filter((i) => String(i.fields.issuedAt ?? "") > drafted)) ? gone.at(-1) : undefined;
  // One issued after a void replaces it, whether or not the draft's list was added to since. It doesn't make up for a
  // void that came after it, so each void is weighed, with the later ones, against what was issued after it
  const when = (i: Rec) => String((i.fields.voided as { at?: string } | undefined)?.at ?? "~");
  const short = (t: string) => asked(gone.filter((i) => when(i) >= t)) > asked(at.on.filter((i) => !saw.has(i.id) || String(i.fields.issuedAt ?? "") > t));
  return gone.some((i) => short(when(i))) ? gone.at(-1) : undefined;
}

/**
 * The deposit refunded in Stripe that a final invoice would still take off: the invoice asks for less than is left to
 * bill, and no line of it says that the rest is a discount
 */
export function refundedDeposit(f: Asking, items: Rec[]): Rec | undefined {
  const at = f.type === "final" ? asksFor(f, items) : undefined;
  if (!at || !at.unbilled) return undefined;
  const discount = f.lines.filter((l) => l.off === "discount" && !at.ids.has(l.ref ?? "")).reduce((n, l) => n - lineCents(l), 0);
  return at.asks + discount < at.left ? at.on.find((i) => i.fields.type === "deposit" && refundsOn(i, at.items).waived > 0) : undefined;
}

/**
 * What an invoice asks for on the project's decision, what is left to bill on it, and the issued invoices for it. 1NEON
 * didn't work out lines typed by hand from the hours, so while an estimate has no hours to bill and no final they are
 * held to its high end
 */
function asksFor(f: Asking, items: Rec[], draft: Made = {}) {
  const phase = phaseFor({ ...draft, fields: f }, items);
  const d = phase?.decision as Decision | undefined;
  items = tied(phase?.items ?? items);
  const terms = (d?.fields.terms ?? {}) as Terms;
  const price = d && priceOf(terms);
  if (!d || !price || !WORK_TYPES.includes(f.type)) return undefined;
  const ids = lineage(d, items);
  const asks = f.lines.filter((l) => ids.has(l.ref ?? "")).reduce((n, l) => n + lineCents(l), 0);
  const on = items.filter((i) => i.kind === "invoice" && isIssued(i) && WORK_TYPES.includes(String(i.fields.type)) && linesOf(i).some((l) => ids.has(l.ref ?? "")));
  // A deposit is asked before the hours are worked, so until the final it counts against the estimate's high end
  const early = f.type === "deposit" || (f.typed && !items.some((i) => i.kind === "time" && !i.fields.noCharge));
  const all = price.kind === "fixed" ? price.totalCents : early && !on.some((i) => i.fields.type === "final") ? price.highCents : must(hoursStanding(terms, items), "the hours on an estimate").earnedCents;
  const { billed, unbilled } = workAccount(d, items);
  return asks > 0 ? { asks, ids, on, items, price, billed, unbilled, left: all - billed } : undefined;
}

/**
 * The first change this draft bills past its agreed amount, once the invoices already issued for it are counted, and the
 * last of those. One credited in full is no longer billed, so it can be asked for again; less than that is a discount.
 * A change agreed in words alone has no amount to check against
 */
export function changeBilledTwice(f: Pick<InvoiceFields, "type" | "lines">, items: Rec[]): { change: Rec; by?: Rec } | undefined {
  if (f.type === "credit") return undefined;
  const cents = (lines: InvoiceLine[], id: string) => lines.filter((l) => l.ref === id).reduce((n, l) => n + lineCents(l), 0);
  const issued = items.filter((i) => i.kind === "invoice" && (i.status === "issued" || i.status === "paid") && i.fields.type !== "credit").map((i) => ({ i, lines: InvoiceFields.parse(i.fields).lines, credits: items.filter((c) => c.kind === "invoice" && c.fields.type === "credit" && c.fields.appliesTo === i.id && isIssued(c)).map((c) => c.fields) }));
  // What an invoice's credits took off a change: the lines that name it, or what the invoice's other lines couldn't take
  const credited = (x: (typeof issued)[number], id: string) => Math.max(
    x.credits.reduce((n, c) => n + Math.abs(cents(InvoiceFields.parse(c).lines, id)), 0),
    x.credits.reduce((n, c) => n - beforeTax(c), 0) - x.lines.filter((l) => l.ref !== id).reduce((n, l) => n + lineCents(l), 0));
  for (const change of items.filter((i) => i.kind === "change" && changeCents(i))) {
    const asks = cents(f.lines, change.id), on = issued.filter((x) => { const billed = cents(x.lines, change.id); return billed > 0 && credited(x, change.id) < billed; });
    if (asks > 0 && asks + on.reduce((n, x) => n + cents(x.lines, change.id), 0) > (changeCents(change) ?? 0)) return { change, by: on.at(-1)?.i };
  }
  return undefined;
}

/** The client accepted the work: every handover step. Ending the project afterwards doesn't undo that */
export function workAccepted(items: Rec[]): boolean {
  const steps = items.filter((i) => i.kind === "handoff" && i.status !== "cancelled");
  return steps.length > 0 && steps.every((i) => Boolean(i.fields.accepted));
}
/** On a quick fix only a deposit is charged automatically before the client accepts the work; the rest is paid by hand */
export function awaitsAcceptance(p: Grown, items: Rec[], type: unknown, invoice?: Pick<Rec, "fields"> & { createdAt?: string }): boolean {
  return chargesOnAcceptance(p, items, type, invoice) && !workAccepted(items);
}
/**
 * When an invoice that waited under that rule was let go: the client accepted the work, or, on a quick fix grown into a
 * project, approved the revised proposal that replaced its quote. Undefined when it never waited, or still does
 */
export function releasedAt(p: Grown, items: Rec[], type: unknown, invoice: Pick<Rec, "fields"> & { createdAt?: string }): string | undefined {
  if (chargesOnAcceptance(p, items, type, invoice)) {
    return workAccepted(items) ? items.filter((i) => i.kind === "handoff" && i.status !== "cancelled").map((i) => (i.fields.accepted as { at?: string }).at ?? "").sort().at(-1) || undefined : undefined;
  }
  if (type === "deposit" || type === "credit" || !isQuickFix({ template: p.grew?.from })) return undefined;
  const approved = String((phaseFor(invoice, items)?.decision?.fields as { approvedAt?: unknown } | undefined)?.approvedAt ?? "");
  return approved > String(invoice.fields.issuedAt ?? "~") ? approved : undefined;
}
type Grown = { template?: string; grew?: { at: string; from?: string | undefined } | undefined };
/** Whether an invoice falls under that rule. A quick fix grown into a project keeps it until a revised proposal replaces its quote;
 * with a further phase added, `invoice` says which phase's approval counts */
export function chargesOnAcceptance(p: Grown, items: Rec[], type: unknown, invoice?: Pick<Rec, "fields"> & { createdAt?: string }): boolean {
  const approved = String(((invoice ? phaseFor(invoice, items) : currentDecision(items))?.decision?.fields as { approvedAt?: unknown } | undefined)?.approvedAt ?? "");
  const quick = isQuickFix(p) || (isQuickFix({ template: p.grew?.from }) && approved <= p.grew!.at);
  return quick && type !== "deposit" && type !== "credit";
}

/**
 * The most a quick fix's final invoice can take on the day it's issued: the quoted price (an estimate's
 * high end) not yet invoiced, the changes agreed since it was approved and the neon1 purchases agreed to with an amount, and the
 * invoice's sales tax. A total above it isn't charged that day; it goes out as any other invoice does.
 * Undefined when the quote has no price in numbers, so nothing can be checked against it
 */
export function quickFixCap(items: Rec[], taxCents = 0): number | undefined {
  const d = currentDecision(items).decision as Decision | undefined;
  const price = d && priceOf((d.fields.terms ?? {}) as Terms);
  if (!d || !price) return undefined;
  const quoted = (price.kind === "fixed" ? price.totalCents : price.highCents) - billedOn(d, items);
  // One already on another issued invoice was asked for there, or part of a change was
  const asked = new Set(items.filter((i) => i.kind === "invoice" && (i.status === "issued" || i.status === "paid") && i.fields.type !== "credit").flatMap((i) => InvoiceFields.parse(i.fields).lines.map((l) => l.ref)));
  const agreed = items.filter((i) => i.kind === "purchase" && i.fields.buyer === "neon1" && i.fields.agreed && !dropped(i) && !asked.has(i.id))
    .reduce((n, i) => n + (approvalAmount(i) ?? 0) * 100, 0) + stillToBill(d, items);
  return Math.max(0, quoted) + agreed + Math.max(0, taxCents);
}

/** Changes agreed after the decision's quote was approved and not dropped since. One agreed before is inside that price */
function agreedSince(d: Decision, items: Rec[]): Rec[] {
  const since = String(d.fields.approvedAt ?? "");
  return items.filter((i) => i.kind === "change" && i.fields.agreed && !dropped(i) && String((i.fields.agreed as { at?: unknown }).at ?? "") > since);
}

/** What the changes agreed with an amount since the decision still have to be billed for, or `only` those */
const stillToBill = (d: Decision, items: Rec[], only?: Set<string | undefined>) => agreedSince(d, items).reduce((n, c) => n + (approvalAmount(c) && (!only || only.has(c.id)) ? changeLeft(c, items) ?? 0 : 0), 0);

/**
 * What a project's work costs the client, before sales tax and without purchases passed on or a care plan's retainer.
 * `agreed` is the price in force (an estimate's hours earned so far) and the changes agreed on top of it. `final` is
 * what invoices ask for and the agreed changes they don't, less every credit, once the final invoice is out, or only what
 * invoices ask for when the work `ended` early; until then it is
 * what was agreed, less every credit. Work invoiced to its end before this decision was approved is a phase of its own:
 * what it billed counts too, unless those lines name the earlier decision, which the new price already takes them off.
 * `unpriced` counts the agreed changes whose cost is only in words and isn't in either figure yet, on a fixed price.
 * Undefined when the price isn't in numbers. Phases approved one on top of another are priced on their own and summed
 */
export function workPrice(items: Rec[], ended = false): { agreed: number; final: number; unpriced?: number } | undefined {
  const all = phases(items);
  if (all.length < 2) return phasePrice(items, ended);
  const each = all.map((p) => phasePrice(p.items, ended));
  // One phase priced only in words leaves no total to state
  if (each.some((x) => !x)) return undefined;
  const sum = (k: "agreed" | "final" | "unpriced") => each.reduce((n, x) => n + (x![k] ?? 0), 0);
  return { agreed: sum("agreed"), final: sum("final"), unpriced: sum("unpriced") || undefined };
}
function phasePrice(items: Rec[], ended: boolean): { agreed: number; final: number; unpriced?: number } | undefined {
  items = tied(items);
  const d = currentDecision(items).decision as Decision | undefined;
  const terms = (d?.fields.terms ?? {}) as Terms;
  const price = d && priceOf(terms);
  if (!d || !price) return undefined;
  const base = price.kind === "fixed" ? price.totalCents : hoursStanding(terms, items)!.earnedCents;
  const purchases = new Set(items.filter((i) => i.kind === "purchase").map((i) => i.id));
  const earlierCredits = new Set(items.filter((i) => i.kind === "invoice" && i.fields.type === "credit").map((i) => i.id));
  const bills = items.filter((i) => i.kind === "invoice" && isIssued(i) && !["credit", "reimbursement", "retainer"].includes(String(i.fields.type)));
  const lines = bills.flatMap((i) => InvoiceFields.parse(i.fields).lines).filter((l) => !purchases.has(l.ref ?? ""));
  const sum = (ls: InvoiceLine[]) => ls.reduce((n, l) => n + lineCents(l), 0);
  // A credit on a voided invoice counts where a later bill passes it on, as a line that names it
  const standing = new Set(bills.map((i) => i.id));
  const credited = items.filter((c) => c.kind === "invoice" && isIssued(c) && c.fields.type === "credit" && standing.has(String(c.fields.appliesTo)))
    .reduce((n, c) => n + Math.abs(sum(InvoiceFields.parse(c.fields).lines.filter((l) => !purchases.has(l.ref ?? "")))), 0)
    - sum(lines.filter((l) => earlierCredits.has(l.ref ?? "")));
  // A line that names its change is that change's price; an amount agreed but not billed yet, or the rest of one, adds to it
  const changes = new Set(items.filter((i) => i.kind === "change").map((i) => i.id));
  const named = lines.filter((l) => changes.has(l.ref ?? ""));
  const onBill = new Set(named.map((l) => l.ref));
  const rest = agreedSince(d, items).filter((i) => !onBill.has(i.id));
  const unbilled = rest.reduce((n, i) => n + (approvalAmount(i) ?? 0) * 100, 0) + stillToBill(d, items, onBill);
  const earlierBills = bills.filter((i) => String(i.fields.issuedAt ?? "9999") <= String(d.fields.approvedAt ?? ""));
  const ids = lineage(d, items);
  const phase = earlierBills.some((i) => i.fields.type === "final")
    ? sum(earlierBills.flatMap((i) => InvoiceFields.parse(i.fields).lines).filter((l) => ![ids, purchases, changes, earlierCredits].some((s) => s.has(l.ref ?? ""))))
    : 0;
  // A change priced only in words has no amount to read: what bills already ask for past the price shows what it came to
  const others = lines.filter((l) => !changes.has(l.ref ?? "") && !earlierCredits.has(l.ref ?? ""));
  const worded = rest.some((i) => approvalAmount(i) === undefined) ? sum(others) - phase - base : 0;
  const agreed = base + phase + sum(named) + Math.max(worded, unbilled);
  const settled = ended || finalOut(items);
  const asked = sum(lines.filter((l) => !earlierCredits.has(l.ref ?? "")));
  const inWords = rest.filter((i) => approvalAmount(i) === undefined && /\$\s?[1-9]/.test(String(i.fields.cost ?? ""))).length;
  const unpriced = price.kind === "fixed" && !settled && worded <= unbilled && inWords ? inWords : undefined;
  // A deposit refunded before the final isn't asked for twice: until the final asks for it again, the price is what was agreed
  const atStripe = refundedWork(bills, items.filter((i) => i.kind === "invoice" && i.status !== "draft" && i.fields.type === "final"), items, (l) => !purchases.has(l.ref ?? ""));
  return { agreed, final: Math.max(0, (settled ? asked + (ended ? 0 : stillToBill(d, items)) - atStripe.unbilled : agreed) - credited - atStripe.waived), unpriced };
}

/** Is the work under the price in force invoiced to its end, its agreed changes too? Until then what it costs can still move */
export function invoicedToEnd(items: Rec[]): boolean {
  const all = phases(items);
  if (all.length > 1) return all.every((p) => invoicedToEnd(p.items));
  const d = currentDecision(items).decision as Decision | undefined;
  return finalOut(items) && !(d && stillToBill(d, items));
}
// Is a final invoice out for the price in force? `items` are one phase's
function finalOut(items: Rec[]): boolean {
  const since = String(currentDecision(items).decision?.fields.approvedAt ?? "");
  return items.some((i) => i.kind === "invoice" && isIssued(i) && i.fields.type === "final" && String(i.fields.issuedAt ?? "9999") > since);
}

/**
 * What is owed back on a decision's work now: `excess`, what was asked beyond what the work came to, or beyond the
 * discounts if they come to more (a discount lowers what the client pays, so it never pays for an overcharge), and `waiting`, credits on voided invoices that no later bill has anything to come off
 */
function owedBack(d: Decision, items: Rec[]) {
  items = phaseItems(d, items);
  const terms = (d.fields.terms ?? {}) as Terms;
  const price = priceOf(terms);
  if (!price) return undefined;
  const at = hoursStanding(terms, items);
  const earned = price.kind === "fixed" ? price.totalCents : at!.earnedCents;
  const account = workAccount(d, items, true);
  // What is still to be billed takes waiting credits off first
  let toBill = Math.max(0, earned - account.billed);
  const waiting = account.waiting.map((c) => {
    const n = Math.min(toBill, c.cents);
    toBill -= n;
    return { ...c, cents: c.cents - n };
  }).filter((c) => c.cents > 0);
  // Typed before any hours were logged, an invoice on an estimate was checked against its high end, so later hours don't say
  // it was too much. A final then states what all of it came to, and a progress invoice adds its own amount
  const logged = items.filter((i) => i.kind === "time" && !i.fields.noCharge).map((i) => String((i as { createdAt?: string }).createdAt ?? ""));
  const typed = price.kind === "fixed" ? [] : items.filter((i) => i.kind === "invoice" && isIssued(i) && i.fields.typed && i.fields.type !== "deposit" && !logged.some((at) => at <= String(i.fields.issuedAt ?? "")));
  const asked = typed.length && (!logged.length || typed.some((i) => i.fields.type === "final")) ? account.billed : earned + typed.flatMap(linesOf).filter((l) => account.ids.has(l.ref ?? "")).reduce((n, l) => n + lineCents(l), 0);
  const worked = price.kind === "fixed" ? earned : Math.max(earned, Math.min(price.highCents, asked));
  // Older invoices that name no work leave less to bill, but don't always say money is owed back: a progress or final one
  // can hold extras, and a deposit was often put right by hand on a final that didn't take it off
  const asStored = new Map(items.map((i) => [i.id, linesOf(i)])), now = tied(items).filter((i) => i.kind === "invoice" && isIssued(i));
  const ours = (i: Rec) => linesOf(i).filter((l) => account.ids.has(l.ref ?? ""));
  const finals = now.filter((i) => i.fields.type === "final" && ours(i).length);
  const missed = (deposit: Rec) => finals.length > 0 && !finals.some((i) => {
    const was = priceOf((items.find((x) => x.id === ours(i)[0]?.ref)?.fields.terms ?? {}) as Terms);
    return was?.kind === "fixed" ? account.billed <= was.totalCents : i.fields.typed || ours(i).some((l) => l.unitCents < 0 && l.text.includes(String(deposit.fields.number)));
  });
  const loose = now.filter((i) => i.fields.type !== "deposit" || missed(i)).reduce((n, i) => n + linesOf(i).reduce((m, l, at) => (account.ids.has(l.ref ?? "") && l.ref !== asStored.get(i.id)?.[at]?.ref ? m + lineCents(l) : m), 0), 0);
  const excess = Math.max(0, account.billed - loose - Math.max(worked, account.discounts));
  // Never more than the client is still asked for once the waiting credits are spent
  const net = Math.max(0, account.billed + Math.max(0, earned - account.billed) - account.discounts + waiting.reduce((n, c) => n + c.cents, 0));
  return { price, at, earned, account, waiting, excess, net };
}

/**
 * The lines of a refund of `cents`: each credit left waiting on a voided invoice gets its own line, named by its ID,
 * so it isn't passed on or refunded again; the rest is against the decision, in `text`
 */
export function refundLines(d: Decision, items: Rec[], cents: number, text: string): InvoiceLine[] {
  let rest = cents;
  const lines = (owedBack(d, items)?.waiting ?? []).flatMap((c) => {
    const n = Math.min(rest, c.cents);
    rest -= n;
    return n > 0 ? [{ text: `Credit on ${c.number}, since voided`.slice(0, 200), qty: 1, unitCents: n, ref: c.id }] : [];
  });
  if (rest > 0) lines.unshift({ text: text.slice(0, 200), qty: 1, unitCents: rest, ref: d.id });
  return lines;
}

/**
 * The refund the service agreement promises: when the work comes to less than what issued invoices
 * already asked for, a credit for the difference against the invoice with the most left to credit, never more than that invoice's total, with its share of that invoice's sales tax. On an estimate the work
 * is the hours worked (a deposit larger than the finished work); on a fixed price it's the price, which
 * can be less than what was paid after changing to a smaller option. Invoices on a decision this one
 * replaced count. Credits already made for it count too, so it is suggested once
 */
export function refundCredit(d: Decision, items: Rec[]): { appliesTo: string; lines: InvoiceLine[]; note: string; refund: true; taxCents: number } | undefined {
  items = phaseItems(d, items);
  const owed = owedBack(d, items);
  items = tied(items);
  if (!owed) return undefined;
  const { price, at, earned, account, waiting, excess, net } = owed;
  const due = Math.min(net, excess + waiting.reduce((n, c) => n + c.cents, 0));
  if (due <= 0) return undefined;
  // A credit reduces one invoice and can't take it below nothing. It comes off what is still unpaid before
  // anything has to be sent back, then off the invoice with the most lines left; it says so when more is owed back
  const standing = items.filter((i) => i.kind === "invoice" && isIssued(i) && i.fields.type !== "credit" && i.fields.type !== "reimbursement" && InvoiceFields.parse(i.fields).lines.some((l) => account.ids.has(l.ref ?? "") && lineCents(l) > 0));
  const unpaid = (i: Rec) => Math.min(balanceOf(i, items), linesLeftOn(i, items));
  const target = [...standing].sort((a, b) => unpaid(b) - unpaid(a) || linesLeftOn(b, items) - linesLeftOn(a, items))[0];
  // Nothing invoiced still stands, so nothing of it was paid
  if (!target) return undefined;
  const give = Math.min(due, linesLeftOn(target, items));
  if (give <= 0) return undefined;
  const text = price.kind === "fixed"
    ? `Refund on ${named(d)}: its fixed price of ${money(earned)} is less than the ${money(account.billed)} invoiced earlier`
    : `Refund on ${named(d)}: ${hoursText(at!.billable)} worked comes to ${money(earned)}, less than the ${money(account.billed)} invoiced earlier`;
  const lines = refundLines(d, items, give, text);
  const note = (lines.every((l) => l.ref !== d.id) ? "Part of what was credited on a voided invoice has no later bill to come off, so it is refunded."
    : price.kind === "fixed"
      ? "The option you changed to costs less than what was already invoiced, so the difference is refunded, as the service agreement says."
      : "The work took fewer hours than the deposit covered, so the difference is refunded, as the service agreement says.")
    + (give < due ? ` ${money(due - give)} more is owed back on another invoice. Credit it separately.` : "");
  return { appliesTo: target.id, lines, note, refund: true, taxCents: creditTax(target, give, items) };
}

/**
 * Does issuing this draft give back, or take off, money the record no longer shows as owed? A refund drafted earlier
 * can be stale, and a credit on a voided invoice can have been passed on by something issued since. `items` leaves the
 * draft itself out
 */
export function spentAlready(f: Pick<InvoiceFields, "type" | "lines" | "taxCents" | "refund" | "appliesTo" | "phase">, items: Rec[]): boolean {
  const credits = new Set(items.filter((i) => i.kind === "invoice" && i.fields.type === "credit").map((i) => i.id));
  const issued = items.filter((i) => i.status !== "draft" || i.kind !== "invoice");
  const named = f.lines.filter((l) => credits.has(l.ref ?? ""));
  for (const id of new Set(named.map((l) => l.ref!))) {
    const c = items.find((i) => i.id === id)!;
    // Voided since this draft took it off: there is nothing of it left to pass on
    if (c.status === "void") return true;
    const asked = named.filter((l) => l.ref === id).reduce((n, l) => n + Math.abs(lineCents(l)), 0);
    if (asked > -beforeTax(c.fields) - usedOf(id, issued, false)) return true;
  }
  if (f.type !== "credit" || !isRefund({ fields: f } as unknown as Rec, items)) return false;
  const d = phaseFor({ fields: f }, issued)?.decision as Decision | undefined;
  const own = -invoiceTotal({ ...f, taxCents: 0 }) - named.reduce((n, l) => n + Math.abs(lineCents(l)), 0);
  return own > 0 && own > ((d && owedBack(d, issued)?.excess) ?? 0);
}

/**
 * The first purchase neon1 bought that this draft would bill past its receipt, once the invoices already issued for it are
 * counted, less their credits that name it. The agreement has the client pay back exactly what neon1 paid
 */
export function overReceipt(f: Pick<InvoiceFields, "type" | "lines">, items: (Rec & { title?: string })[]): { purchase: Rec & { title?: string }; costCents: number; billsCents: number } | undefined {
  if (f.type === "credit") return undefined;
  const cents = (lines: InvoiceLine[], id: string) => lines.filter((l) => l.ref === id).reduce((n, l) => n + lineCents(l), 0);
  for (const purchase of items.filter((i) => i.kind === "purchase" && i.fields.buyer === "neon1")) {
    const asks = cents(f.lines, purchase.id);
    if (asks <= 0) continue;
    const costCents = receiptCents(String(purchase.fields.actual ?? "")) ?? 0;
    const before = items.filter((i) => i.kind === "invoice" && isIssued(i)).reduce((n, i) => {
      const billed = cents(InvoiceFields.parse(i.fields).lines, purchase.id);
      return i.fields.type !== "credit" ? n + billed : onVoid(i, items) ? n : n - Math.abs(billed);
    }, 0);
    const billsCents = asks + Math.max(0, before);
    if (billsCents > costCents) return { purchase, costCents, billsCents };
  }
  return undefined;
}

/**
 * The issued invoice that still bills this purchase, if one does: from then its cost is part of a record. One whose credits
 * name the purchase for all it billed no longer does, so the cost can be corrected and billed again
 */
export function billedOnInvoice(purchaseId: string, items: Rec[]): Rec | undefined {
  const cents = (i: Rec) => InvoiceFields.parse(i.fields).lines.filter((l) => l.ref === purchaseId).reduce((n, l) => n + lineCents(l), 0);
  return items.find((i) => i.kind === "invoice" && isIssued(i) && i.fields.type !== "credit"
    && cents(i) > items.filter((c) => c.kind === "invoice" && isIssued(c) && c.fields.type === "credit" && c.fields.appliesTo === i.id).reduce((n, c) => n + Math.abs(cents(c)), 0));
}

// "About 3 more hours", "3 to 5 hours": the hours a cost in words names
const HOURS_IN_WORDS = /(\d+(?:\.\d+)?)(?:\s*(?:to|-|–)\s*(\d+(?:\.\d+)?))?\s*(?:more |extra |additional )?(?:hours?|hrs?)\b/i;

/**
 * A change's cost as the client reads it: its words, then its dollars when the words carry none. The agreed amount if
 * neon1 set one; otherwise hours named in the words at the rate in force, when there is one
 */
export function changeCostWords(f: { cost?: string; amount?: number }, rateCents?: number): string {
  const cost = (f.cost ?? "").trim();
  if (!cost) return f.amount ? dollars(f.amount * 100) : "";
  if (/\$\s*\d/.test(cost)) return cost;
  if (f.amount) return `${cost} (${dollars(f.amount * 100)})`;
  const h = HOURS_IN_WORDS.exec(cost);
  if (!h || !rateCents) return cost;
  const at = (n: string) => dollars(Math.round(Number(n) * rateCents));
  const [, low = "0", high] = h;
  return `${cost} (${high ? `${at(low)} to ${at(high)}` : at(low)} at ${dollars(rateCents)} an hour)`;
}

/** What approving a change does to the price in force (changePriceEffect) */
export type ChangeEffect =
  // Its amount is added to the price at once and billed once, on a line of its own
  | { kind: "adds"; cents: number; phase?: string }
  // Hours in words on an estimate: billed as worked, inside the estimate, whose high end doesn't move
  | { kind: "hours"; lowCents: number; highCents?: number; capCents: number; phase?: string }
  // A cost in words alone: in no figure until neon1 prices it in a revised option
  | { kind: "unpriced"; phase?: string }
  // Time only
  | { kind: "time" }
  // Approved before the price in force was: that price already counts it
  | { kind: "inside" }
  // No price in numbers is in force, so there is nothing to say it does to one
  | { kind: "none"; cents?: number };

/**
 * What a change does to the price when the decision maker initials it, read the way the price itself is (phasePrice,
 * quickFixCap, hoursStanding): an amount adds to it at once, hours in words are worked inside an estimate, and a cost
 * in words alone waits for a revised option. With more than one phase in force, the phase it adds to is named
 */
export function changePriceEffect(change: Rec, items: Rec[]): ChangeEffect {
  const time = String(change.fields.time ?? "").trim(), cost = String(change.fields.cost ?? "").trim(), amount = approvalAmount(change as Item);
  const all = phases(items);
  const at = all.find((p) => p.decision.id === change.fields.phase) ?? (all.length > 1 ? all.find((p) => p.items.some((i) => i.id === change.id)) : undefined) ?? all.at(-1);
  const d = at?.decision ?? (currentDecision(items).decision as Rec | undefined);
  const terms = (d?.fields.terms ?? {}) as Terms;
  const price = d && priceOf(terms);
  if (!d || !price) return amount ? { kind: "none", cents: amount * 100 } : { kind: "none" };
  const agreedAt = String((change.fields.agreed as { at?: unknown } | undefined)?.at ?? "");
  if (agreedAt && agreedAt <= String(d.fields.approvedAt ?? "")) return { kind: "inside" };
  const phase = all.length > 1 ? (terms.title ?? String((d as { title?: string }).title ?? "").replace(/^Approved: /, "")) : undefined;
  if (amount) return { kind: "adds", cents: amount * 100, phase };
  if (!cost) return time ? { kind: "time" } : { kind: "none" };
  const h = !/\$\s*\d/.test(cost) && HOURS_IN_WORDS.exec(cost);
  if (price.kind === "estimate" && h) return { kind: "hours", lowCents: Math.round(Number(h[1]) * price.rateCents), highCents: h[2] ? Math.round(Number(h[2]) * price.rateCents) : undefined, capCents: price.highCents, phase };
  return { kind: "unpriced", phase };
}

/** The sentence beside the initials. `quick`: a quick fix has a quote, not a price. `plain`: no dollars worked out from the rate (the demo shows none) */
export function changeEffectWords(e: ChangeEffect, o: { quick?: boolean; plain?: boolean } = {}): string {
  const price = `${o.quick ? "quote" : "price"}${"phase" in e && e.phase ? ` of ${e.phase}` : ""}`;
  if (e.kind === "adds") return `Your initials add ${dollars(e.cents)} to the ${price}.`;
  if (e.kind === "hours") {
    const about = `${dollars(e.lowCents)}${e.highCents ? ` to ${dollars(e.highCents)}` : ""}`;
    return o.plain
      ? "These hours are billed as they're worked, inside the estimate. Its high end doesn't move until you approve a revised option."
      : `About ${about} more as these hours are worked, inside the estimate${e.phase ? ` for ${e.phase}` : ""}. Its high end of ${dollars(e.capCents)} doesn't move until you approve a revised option.`;
  }
  if (e.kind === "unpriced") return `Not in the ${price} yet. neon1 prices it in a revised option for you to approve.`;
  if (e.kind === "time") return "Your initials agree to the new time. The price doesn't change.";
  if (e.kind === "inside") return "";
  return e.cents ? `Your initials agree to ${dollars(e.cents)} for this change.` : "Your initials agree to the time and cost above.";
}

/** Items neon1 bought for the client, at the receipt's cost, not yet on any invoice. A line says the receipt is in Files only when a file is on the purchase */
export function reimbursementLines(items: (Rec & { title: string })[], docs: Pick<DocumentRecord, "itemId" | "state" | "uploaded">[] = []): InvoiceLine[] {
  const receipted = new Set(docs.filter((d) => fileState(d) === "ready").map((d) => d.itemId));
  const billed = new Set(items.filter((i) => i.kind === "invoice" && i.status !== "void").flatMap((i) => InvoiceFields.parse(i.fields).lines.map((l) => l.ref)));
  const lines = items
    .filter((i) => i.kind === "purchase" && i.fields.buyer === "neon1" && (i.status === "bought" || i.status === "done") && !billed.has(i.id))
    .flatMap((i) => {
      const cents = receiptCents(String(i.fields.actual ?? ""));
      return cents ? [{ text: `${i.title} (at cost${receipted.has(i.id) ? ", receipt in Files" : ""})`.slice(0, 200), qty: 1, unitCents: cents, ref: i.id }] : [];
    });
  return less(lines, items);
}
