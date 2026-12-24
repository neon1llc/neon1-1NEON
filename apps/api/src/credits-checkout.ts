// apps/api/src/credits-checkout.ts - The two Stripe calls an AI credit top-up needs: open a Checkout page for one payment, and read
// back what was paid and the fee Stripe kept. The same calls Bright makes (its stripe.ts), so one session means the same thing in both
// and either can book it; the shared ledger records each session once. Web fetch only, so tests and local runs never load Stripe.

import { STRIPE_VERSION } from "./payments.ts";


export interface Checkout {
  // Opens a one-time payment for a charge in micro-dollars, limited to one payment method type
  create(input: { chargeMicro: number; method: "card" | "bank"; accountId: string; creditMicro: number; successUrl: string; cancelUrl: string; email?: string }): Promise<{ id: string; url: string }>;
  // Null when the session is unknown; fee is Stripe's actual fee in micro-dollars once the money has moved
  read(id: string): Promise<{ id: string; accountId: string; status: "open" | "processing" | "paid" | "failed" | "expired"; chargeMicro: number; feeMicro?: number; method: string } | null>;
}

const form = (fields: Record<string, string>) => new URLSearchParams(fields).toString();

// Stripe over its REST API (Web fetch only); test mode or live depends on the key
export class StripeCheckout implements Checkout {
  constructor(private key: () => Promise<string>) {}

  private async call(path: string, init?: RequestInit) {
    const res = await fetch(`https://api.stripe.com/v1${path}`, { ...init, headers: { Authorization: `Bearer ${await this.key()}`, "Stripe-Version": STRIPE_VERSION, ...(init?.body ? { "Content-Type": "application/x-www-form-urlencoded" } : {}) } });
    const body = await res.json() as any;
    if (!res.ok) throw new Error(`stripe ${res.status}: ${body?.error?.message ?? ""}`);
    return body;
  }

  async create(input: Parameters<Checkout["create"]>[0]) {
    const cents = Math.round(input.chargeMicro / 10_000);
    const body = await this.call("/checkout/sessions", { method: "POST", body: form({
      mode: "payment",
      "allowed_payment_method_types[0]": input.method === "bank" ? "us_bank_account" : "card",
      // Link would add its own bank and Klarna rows to a card-only session, and their fees aren't the price we quoted
      "wallet_options[link][display]": "never",
      "line_items[0][quantity]": "1",
      "line_items[0][price_data][currency]": "usd",
      "line_items[0][price_data][unit_amount]": String(cents),
      "line_items[0][price_data][product_data][name]": "AI credit at cost",
      "line_items[0][price_data][product_data][description]": "Pays for AI use at what it costs, card or bank fee included. Nothing is added for profit.",
      "metadata[kind]": "ai_credits",
      "metadata[accountId]": input.accountId,
      "metadata[creditMicro]": String(input.creditMicro),
      "payment_intent_data[metadata][kind]": "ai_credits",
      "payment_intent_data[metadata][accountId]": input.accountId,
      success_url: input.successUrl,
      cancel_url: input.cancelUrl,
      ...(input.email ? { customer_email: input.email } : {}),
    }) });
    return { id: body.id as string, url: body.url as string };
  }

  async read(id: string) {
    let s: any;
    try { s = await this.call(`/checkout/sessions/${encodeURIComponent(id)}?expand[]=payment_intent.latest_charge.balance_transaction`); }
    catch (error) { if (/ 404:/.test(String(error))) return null; throw error; }
    if (s.metadata?.kind !== "ai_credits") return null;
    const charge = s.payment_intent?.latest_charge;
    const fee = charge?.balance_transaction?.fee;
    // A bank that refused the debit leaves the session complete and unpaid; its payment says so
    const refused = s.payment_intent?.status === "requires_payment_method" || s.payment_intent?.status === "canceled";
    const status = s.status === "expired" ? "expired" : s.payment_status === "paid" ? "paid" : s.status === "complete" ? (refused ? "failed" : "processing") : "open";
    return {
      id: s.id as string, accountId: String(s.metadata.accountId), status, chargeMicro: Number(s.amount_total) * 10_000,
      ...(typeof fee === "number" ? { feeMicro: fee * 10_000 } : {}),
      // What the person actually paid with, since Stripe's page can offer more than the session was limited to
      method: charge?.payment_method_details?.type === "us_bank_account" ? "bank" : "card",
    } as const;
  }
}

// Tests and local runs: a session that pays when told to, with the same fee Stripe would keep
export class FakeCheckout implements Checkout {
  sessions = new Map<string, { accountId: string; chargeMicro: number; method: "card" | "bank"; status: "open" | "processing" | "paid" | "failed" | "expired"; feeMicro?: number }>();
  async create(input: Parameters<Checkout["create"]>[0]) {
    const id = `cs_fake_${this.sessions.size + 1}`;
    this.sessions.set(id, { accountId: input.accountId, chargeMicro: input.chargeMicro, method: input.method, status: "open" });
    return { id, url: `https://pay.example.test/${id}` };
  }
  async read(id: string) {
    const s = this.sessions.get(id);
    return s ? { id, ...s } : null;
  }
}
