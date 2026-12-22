// apps/web/src/lib/invoiceWords.ts - The words for where an invoice stands, shared by a project's
// invoices and the Files page.


export const STATE_WORDS = { draft: "draft, only neon1 sees it", open: "open", partly_paid: "partly paid", clearing: "bank payment clearing", overdue: "overdue", paid: "paid", void: "void", credit: "credit" } as const;

export type InvoiceState = keyof typeof STATE_WORDS;
