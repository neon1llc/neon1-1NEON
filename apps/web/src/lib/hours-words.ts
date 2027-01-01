// apps/web/src/lib/hours-words.ts - What the hours card says about money: whether hours past an
// estimate's high end were billed, and what a record of hours is when there's no hourly price.

import { dollars, InvoiceFields, invoiceTotal, type Item, netCents, refundedCents, refundsOn, type PriceTerms, priceOf } from "@1neon/domain";


/** Issued invoices and credits for the work itself. Passed-on purchases, care plan months, and their credits are beside the
 * price. A credit on a voided invoice takes nothing off: a later bill that passes it on carries it as a line of its own */
function workInvoices(items: readonly Item[]): Item[] {
  const invoices = items.filter((i) => i.kind === "invoice");
  const out = new Set(invoices.filter((i) => i.status === "void" || i.fields.type === "reimbursement" || i.fields.type === "retainer").map((i) => i.id));
  return invoices.filter((i) => i.status !== "draft" && !out.has(i.id) && !out.has(String(i.fields.appliesTo)));
}

const beforeTax = (invoices: Item[]) => invoices.reduce((sum, i) => sum + invoiceTotal({ ...InvoiceFields.parse(i.fields), taxCents: 0 }), 0);


/** What issued invoices ask for the work, less its credits and what neon1 refunded with no credit, before sales tax as the price is */
export function billedForWork(items: readonly Item[]): number {
  const work = workInvoices(items);
  return work.filter((i) => i.fields.type !== "credit").reduce((n, i) => {
    const { waived } = refundsOn(i, [...items]), total = waived && invoiceTotal(InvoiceFields.parse(i.fields));
    return total ? n - Math.round((waived * beforeTax([i])) / total) : n;
  }, beforeTax(work));
}


/** Whether those invoices carry sales tax, which the figures here leave out */
export const taxOnWork = (items: readonly Item[]): boolean => workInvoices(items).some((i) => InvoiceFields.parse(i.fields).taxCents > 0);


/** What has been paid on those invoices, without the share that was sales tax, so it compares with billedForWork */
export function paidForWork(items: readonly Item[]): number {
  const work = workInvoices(items);
  const beside = new Set(items.filter((i) => i.kind === "invoice" && !work.includes(i)).map((i) => i.id));
  const paid = new Map<string, number>();
  for (const p of items) if (p.kind === "payment" && p.status === "done" && !beside.has(String(p.fields.invoiceId))) paid.set(String(p.fields.invoiceId), (paid.get(String(p.fields.invoiceId)) ?? 0) + netCents(p) - refundedCents(p));
  return [...paid].reduce((sum, [id, cents]) => {
    const on = work.filter((i) => i.id === id || i.fields.appliesTo === id);
    const total = on.reduce((n, i) => n + invoiceTotal(InvoiceFields.parse(i.fields)), 0);
    // Credited in full, or no invoice on record: there is no tax share to read
    return sum + (total > 0 ? Math.round((cents * beforeTax(on)) / total) : cents);
  }, 0);
}


/** After the hours past the high end: they aren't billed, unless invoices already ask for more than that end */
export function pastHighWords(over: number, hours: string, highCents: number, items: readonly Item[]): string {
  const billed = billedForWork(items);
  if (billed > highCents) return `${hours} past the high end. Issued invoices for this work come to ${dollars(billed)}.`;
  return `${hours} past the high end ${over === 1 ? "is" : "are"} listed here and not billed.`;
}


/** The line under the heading when the hours don't run against an estimate */
export function hoursRecordWords(terms: PriceTerms, decided: boolean): string {
  if (priceOf(terms)?.kind === "fixed") return "This project has a fixed price, so these hours are a record of the work, not a bill.";
  return decided ? "These hours are a record of the work." : "No price is agreed yet, so these hours are a record of the work.";
}
