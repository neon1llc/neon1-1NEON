// apps/web/src/lib/hoursWords.ts - What the hours card says about money: whether hours past an
// estimate's high end were billed, and what a record of hours is when there's no hourly price.

import { dollars, InvoiceFields, invoiceTotal, type Item, type PriceTerms, priceOf } from "@1neon/domain";


/** What issued invoices ask for the work itself: passed-on purchases, care plan months, and their credits are beside the price. A credit on the work comes off */
export function billedForWork(items: readonly Item[]): number {
  const issued = items.filter((i) => i.kind === "invoice" && i.status !== "draft" && i.status !== "void");
  const beside = new Set(issued.filter((i) => i.fields.type === "reimbursement" || i.fields.type === "retainer").map((i) => i.id));
  return issued.filter((i) => !beside.has(i.id) && !beside.has(String(i.fields.appliesTo)))
    .reduce((sum, i) => sum + invoiceTotal({ ...InvoiceFields.parse(i.fields), taxCents: 0 }), 0);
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
