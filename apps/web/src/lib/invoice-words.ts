// apps/web/src/lib/invoice-words.ts - The words for where an invoice stands and how a payment arrived, shared by a
// project's invoices and the Files page.

import type { PaymentMethod } from "@1neon/domain";


export const METHOD_WORDS: Record<PaymentMethod, string> = { ach: "bank transfer (ACH)", card: "card", check: "check", zelle: "Zelle", wire: "wire", other: "other" };

export const STATE_WORDS = { draft: "draft, only neon1 sees it", open: "open", partly_paid: "partly paid", clearing: "bank payment clearing", bank_dispute: "disputed with the bank", overdue: "overdue", paid: "paid", refunded: "refunded", credited: "credited", void: "void", credit: "credit" } as const;

export type InvoiceState = keyof typeof STATE_WORDS;
