// apps/api/src/credits-checkout.ts - The Stripe calls an AI credit top-up needs: open a Checkout page for one payment, read back
// what was paid and the fee Stripe kept, and list what was paid or refunded lately. Bright opens and reads its pages the same way (its
// stripe.ts), so one session means the same thing in both and either can book it; the shared ledger records each session once. Web fetch only, so tests and local runs never load Stripe.

import { STRIPE_VERSION } from "./payments.ts";
import { within } from "./lib/limits.ts";


/** One top-up's payment as Stripe has it */
export interface TopUp { id: string; accountId: string; status: "open" | "processing" | "paid" | "failed" | "expired"; chargeMicro: number; feeMicro?: number; method: string }

/** One refund of a top-up. `failed` when the money came back to neon1 after all */
export interface TopUpRefund { id: string; intent: string; accountId: string; amountMicro: number; failed: boolean }

export interface Checkout {
  // Opens a one-time payment for a charge in micro-dollars, limited to one payment method type
  create(input: { chargeMicro: number; method: "card" | "bank"; accountId: string; creditMicro: number; successUrl: string; cancelUrl: string; email?: string }): Promise<{ id: string; url: string }>;
  // Null when the session is unknown; fee is Stripe's actual fee in micro-dollars once the money has moved
  read(id: string): Promise<TopUp | null>;
  // The top-up a payment was for, or null
  ofIntent(intent: string): Promise<TopUp | null>;
  // Every top-up paid on a page opened since then, 1NEON's and Bright's
  paid(since: Date): Promise<{ id: string; accountId: string }[]>;
  // Every refund of a top-up made since then, however old the top-up is
  refunds(since: Date): Promise<TopUpRefund[]>;
}

// How long one call to Stripe waits. A page it made without answering is one nobody was shown
const WAIT_MS = 15_000;

const form = (fields: Record<string, string>) => new URLSearchParams(fields).toString();

// What this reads of the rows Stripe lists
type Listed = { id: string };
type ListedSession = Listed & { payment_status: string; metadata: Record<string, string> | null };
type ListedRefund = Listed & { amount: number; status: string; payment_intent: Listed & { metadata: Record<string, string> } | null };

// Stripe over its REST API (Web fetch only); test mode or live depends on the key
export class StripeCheckout implements Checkout {
  constructor(private key: () => Promise<string>) {}

  private async call(path: string, init?: RequestInit) {
    const res = await fetch(`https://api.stripe.com/v1${path}`, { ...init, signal: within(WAIT_MS), headers: { Authorization: `Bearer ${await this.key()}`, "Stripe-Version": STRIPE_VERSION, ...(init?.body ? { "Content-Type": "application/x-www-form-urlencoded" } : {}) } });
    const body = await res.json() as any;
    if (!res.ok) throw new Error(`stripe ${res.status}: ${body?.error?.message ?? ""}`);
    return body;
  }

  // Every row of a list, newest first
  private async all<Row extends Listed>(path: string, since: Date) {
    const rows: Row[] = [];
    for (let after = ""; ;) {
      const page = await this.call(`${path}&limit=100&created[gte]=${Math.floor(since.getTime() / 1000)}${after && `&starting_after=${after}`}`);
      rows.push(...page.data);
      if (!page.has_more || !page.data.length) return rows;
      after = page.data.at(-1).id;
    }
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

  async ofIntent(intent: string) {
    const page = await this.call(`/checkout/sessions?payment_intent=${encodeURIComponent(intent)}`);
    return page.data[0] ? this.read(page.data[0].id) : null;
  }

  async paid(since: Date) {
    const rows = await this.all<ListedSession>("/checkout/sessions?status=complete", since);
    return rows.flatMap(({ id, metadata, payment_status }) => (metadata?.kind === "ai_credits" && metadata.accountId && payment_status === "paid" ? [{ id, accountId: metadata.accountId }] : []));
  }

  async refunds(since: Date) {
    const rows = await this.all<ListedRefund>("/refunds?expand[]=data.payment_intent", since);
    return rows.flatMap(({ id, amount, status, payment_intent: paid }) => (paid?.metadata.kind === "ai_credits" && paid.metadata.accountId
      ? [{ id, intent: paid.id, accountId: paid.metadata.accountId, amountMicro: amount * 10_000, failed: status === "failed" || status === "canceled" }]
      : []));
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
  // A session's payment is named after it, and refunds are listed as a test sets them up
  made: TopUpRefund[] = [];
  async ofIntent(intent: string) { return this.read(intent.replace(/^pi_/, "")); }
  async paid() { return [...this.sessions].filter(([, s]) => s.status === "paid").map(([id, s]) => ({ id, accountId: s.accountId })); }
  async refunds() { return this.made; }
}
