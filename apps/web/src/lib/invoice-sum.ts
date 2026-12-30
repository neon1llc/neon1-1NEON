// apps/web/src/lib/invoice-sum.ts - A project's invoices added up, from the same figures each invoice row shows.
import { figuresOn, InvoiceFields, type Item } from "@1neon/domain";

/** What a project's issued invoices come to, in cents. The four parts always add up: invoiced = settled + held + owed */
export interface InvoiceSum { count: number; invoiced: number; settled: number; held: number; owed: number }

/**
 * Every issued invoice that asks for money (not a draft, a void one, or a credit, which already lowers the balance of
 * the invoice it applies to): the totals, what is still owed outside a dispute, what a dispute holds, and the rest,
 * which was paid or credited. Each figure is the sum of what `figuresOn` gives the rows, so the line can't differ from them
 */
export function invoiceSum(items: Item[]): InvoiceSum {
  const bills = items.filter((i) => i.kind === "invoice" && i.status !== "draft" && i.status !== "void" && InvoiceFields.parse(i.fields).type !== "credit");
  const figs = bills.map((i) => figuresOn(i, items));
  const sum = (of: (f: (typeof figs)[number]) => number) => figs.reduce((n, f) => n + of(f), 0);
  const invoiced = sum((f) => f.total), held = sum((f) => f.held), owed = sum((f) => f.balance);
  return { count: bills.length, invoiced, settled: invoiced - held - owed, held, owed };
}
