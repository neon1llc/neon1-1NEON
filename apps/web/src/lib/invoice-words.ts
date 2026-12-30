// apps/web/src/lib/invoice-words.ts - The words for where an invoice stands, shared by a project's
// invoices and the Files page.


export const STATE_WORDS = { draft: "draft, only neon1 sees it", open: "open", partly_paid: "partly paid", clearing: "bank payment clearing", bank_dispute: "disputed with the bank", overdue: "overdue", paid: "paid", credited: "credited", void: "void", credit: "credit" } as const;

export type InvoiceState = keyof typeof STATE_WORDS;
