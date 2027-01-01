// apps/api/src/payments.ts - Taking card and bank (ACH) payments through Stripe Checkout, and keeping a
// locked copy of each billing record. Both sit behind small interfaces so tests, local runs, and the
// browser demo (which has its own stand-in, DemoPayments) work without Stripe or AWS. Only Web APIs (fetch, crypto.subtle) are used here; the S3
// copy (S3Records) lives in services.ts with the other AWS clients.

import { within } from "./lib/limits.ts";




/** The Stripe API version every call asks for, so an account upgrade can't change request or response shapes
 * under the code. It is the version the saved-payment and Checkout flows were tested on (allowed_payment_method_types
 * needs 2026-09-30 or later). Change it on purpose, with a test-mode pass */
export const STRIPE_VERSION = "2026-10-28.endive";


// --- Payments --------------------------------------------------------------------------

/** What a Checkout session is opened with: the amount still owed on one invoice */
export interface CheckoutRequest {
  amountCents: number;
  invoiceNumber: string;
  description: string;
  email?: string;
  successUrl: string;
  cancelUrl: string;
  // Read back by the webhook to find the invoice; Stripe returns it unchanged
  metadata: { tenantId: string; projectId: string; invoiceId: string };
  // The invoice's version: once it changes, a page made for it before isn't handed out again (it can have been closed)
  version?: number;
}

/** What the page that saves a card or bank account is opened with */
export interface SetupRequest {
  // The organization's Stripe customer, once it has one
  customer?: string;
  tenantId: string;
  orgName: string;
  email?: string;
  successUrl: string;
  cancelUrl: string;
  // The admin opening it and the authorization they agreed to, kept with the setup for its event
  by: Consent;
}

/** Who saved a method and under which authorization */
export interface Consent { id: string; name: string; email: string; edition: string; hash: string }

/** A saved card or bank account as Stripe holds it, read after the client saved it */
export interface SavedMethod {
  customer: string;
  id: string;
  mandate?: string;
  kind: "card" | "ach";
  brand?: string;
  last4: string;
  expMonth?: number;
  expYear?: number;
  // The organization the save page was opened for, and who opened it
  tenantId: string;
  by?: Consent;
}

/** A charge to a saved method, with no one at the page (off session) */
export interface ChargeRequest {
  customer: string;
  paymentMethod: string;
  mandate?: string;
  kind: "card" | "ach";
  amountCents: number;
  invoiceNumber: string;
  description: string;
  // One charge per key: a retry of the same try never charges twice
  key: string;
  metadata: { tenantId: string; projectId: string; invoiceId: string };
  // Only authorize a card now (a hold); capture takes the money later, or release frees it
  hold?: boolean;
}

/** How a charge went: paid; a bank debit on its way; or refused, with Stripe's code */
export interface ChargeResult {
  intent?: string;
  status: "succeeded" | "processing" | "failed" | "held";
  code?: string;
}

/** The parts of a Stripe event 1NEON acts on */
export interface PaymentEvent {
  id: string;
  type: string;
  // When the page or charge was made (in Stripe's seconds)
  created?: number;
  // When it was paid (in Stripe's seconds), when that is known and not now
  paidAt?: number;
  // `method` is set when the session offered one way to pay; `methods` lists every way it offered
  session?: { id: string; paymentStatus: string; amountTotal: number; paymentIntent?: string; method?: string; methods?: string[]; metadata: Record<string, string>; mode?: string; setupIntent?: string };
  // A charge to a saved method (payment_intent.*); events for Checkout's own intents carry no invoice charge mark
  intent?: { id: string; status: string; amount: number; kind?: "card" | "ach"; code?: string; metadata: Record<string, string> };
  // A saved card or bank account finished saving (setup_intent.succeeded)
  setup?: { id: string };
  // A chargeback, a bank return, or a card issuer's question about a payment (charge.dispute.*)
  dispute?: { id: string; intent?: string; amount: number; status: string; reason: string };
  // Money neon1 gave back, as it stood when the notice was written (refund.*). refunds.ts asks Stripe how it stands now
  refund?: { id: string; intent?: string; amount: number; status: string };
}

/** A refund as Stripe has it now, with what 1NEON wrote on the payment when it made it */
export interface HeardRefund { id: string; intent: string; amount: number; status: string; reason?: string; created: number; metadata: Record<string, string> }

/** The payment provider */
/** What Stripe says of one payment now, and when its page or charge was made (in Stripe's seconds) */
export type HeardPayment = PaymentEvent & { created: number; refunded?: boolean; refundedWhole?: boolean; disputed?: boolean };
/** A payment page opened for an invoice, and when (in Stripe's seconds) */
export interface PaymentPage { id: string; status: "open" | "complete"; created: number }

export interface Payments {
  // Open a hosted payment page; the browser goes to `url`
  checkout(r: CheckoutRequest): Promise<{ id: string; url: string }>;
  // The payment pages opened for an invoice in the last day (a page lives that long): open to pay, or used
  pages(invoiceId: string): Promise<PaymentPage[]>;
  // What 1NEON wrote on a payment when it made it: which invoice it was for
  metadataOf(intent: string): Promise<Record<string, string>>;
  // The refunds of one payment, or every refund made since then, as they stand now; undefined when the key may not read them
  refunds(of: { intent: string } | { since: Date }): Promise<HeardRefund[] | undefined>;
  // Every payment made since then, for any invoice, as the notice Stripe sends about how it stands now
  recent(since: Date): Promise<HeardPayment[]>;
  // Close an open payment page, so it can't be paid; false when it was paid on first
  closePage(id: string): Promise<boolean>;
  // Open a hosted page that saves a card or bank account for later; makes the customer when there's none yet
  setup(r: SetupRequest): Promise<{ id: string; url: string; customer: string }>;
  // Read what a finished save page saved; undefined while a bank account still waits to be verified
  saved(setupIntent: string): Promise<SavedMethod | undefined>;
  // Charge a saved method
  charge(r: ChargeRequest): Promise<ChargeResult>;
  // What became of a charge whose answer was lost, by its key, or of a hold's capture; undefined when Stripe never made it
  lookup(r: { key: string; customer: string } | { intent: string }): Promise<(ChargeResult & { amountCents: number }) | undefined>;
  // Take up to the held amount from a card hold; "failed" when the hold has lapsed or was released
  capture(intent: string, amountCents: number): Promise<ChargeResult>;
  // Free a card hold without taking anything
  release(intent: string): Promise<void>;
  // Forget a saved method at Stripe, so it can't be charged again
  detach(paymentMethod: string): Promise<void>;
  // Dev's stand-in for the hosted save page (devpaymethod.ts): true only on a test-mode key; saves Stripe's test card with no page
  testMode?: boolean;
  saveTestCard?(r: { customer?: string; tenantId: string; orgName: string; email?: string; by: Consent }): Promise<SavedMethod>;
  // Check a webhook's signature and read it; undefined when the signature doesn't hold
  verify(rawBody: string, signatureHeader: string | undefined, now?: number): Promise<PaymentEvent | undefined>;
}


// Stripe's webhook signatures older than five minutes are refused, so a captured one can't be replayed later
const TOLERANCE_S = 300;

/** HMAC-SHA256 of text as lowercase hex */
async function hmacHex(secret: string, text: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(text));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** Compare two strings in time that doesn't depend on where they differ */
function same(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

/** Verify a `Stripe-Signature` header ("t=...,v1=...") over the raw body, as Stripe documents it */
async function verifyStripeSignature(secret: string, rawBody: string, header: string | undefined, now = Date.now()) {
  if (!header) return false;
  const parts = header.split(",").map((p) => p.split("=") as [string, string]);
  const t = parts.find(([k]) => k === "t")?.[1];
  const sigs = parts.filter(([k]) => k === "v1").map(([, v]) => v);
  if (!t || !sigs.length || Math.abs(now / 1000 - Number(t)) > TOLERANCE_S) return false;
  const want = await hmacHex(secret, `${t}.${rawBody}`);
  return sigs.some((s) => same(s, want));
}

/** Read the fields 1NEON uses from a Stripe event body */
export function readEvent(body: string): PaymentEvent {
  const e = JSON.parse(body) as { id: string; type: string; data?: { object?: Record<string, unknown> } };
  const o = e.data?.object;
  const isSession = o?.object === "checkout.session";
  const err = o?.last_payment_error as { code?: string; decline_code?: string } | undefined;
  const pmType = (o?.payment_method_types as string[] | undefined)?.[0];
  return {
    id: e.id,
    type: e.type,
    created: typeof o?.created === "number" ? o.created : undefined,
    intent: o?.object === "payment_intent" ? {
      id: String(o.id), status: String(o.status ?? ""),
      // A capture can take less than was held: what arrived counts, not what was asked
      amount: Number((o.status === "succeeded" && o.amount_received) || o.amount || 0),
      kind: pmType === "us_bank_account" ? "ach" : pmType === "card" ? "card" : undefined,
      code: err?.decline_code ?? err?.code, metadata: (o.metadata ?? {}) as Record<string, string>,
    } : undefined,
    setup: o?.object === "setup_intent" ? { id: String(o.id) } : undefined,
    dispute: o?.object === "dispute" ? { id: String(o.id), intent: typeof o.payment_intent === "string" ? o.payment_intent : undefined, amount: Number(o.amount ?? 0), status: String(o.status ?? ""), reason: String(o.reason ?? "general").slice(0, 60) } : undefined,
    refund: o?.object === "refund" ? { id: String(o.id), intent: typeof o.payment_intent === "string" ? o.payment_intent : undefined, amount: Number(o.amount ?? 0), status: String(o.status ?? "") } : undefined,
    session: isSession ? {
      mode: typeof o!.mode === "string" ? o!.mode : undefined,
      setupIntent: typeof o!.setup_intent === "string" ? o!.setup_intent : undefined,
      id: String(o!.id),
      paymentStatus: String(o!.payment_status ?? ""),
      amountTotal: Number(o!.amount_total ?? 0),
      paymentIntent: typeof o!.payment_intent === "string" ? o!.payment_intent : undefined,
      method: Array.isArray(o!.payment_method_types) && o!.payment_method_types.length === 1 ? String(o!.payment_method_types[0]) : undefined,
      methods: Array.isArray(o!.payment_method_types) ? o!.payment_method_types.map(String) : undefined,
      metadata: (o!.metadata ?? {}) as Record<string, string>,
    } : undefined,
  };
}


// How long a read of Stripe's records, or closing a payment page, may take
const READ_MS = 4_000;
// The scheduled look at recent payments: long pages of them, and nobody waiting
const LOOK_MS = 10_000;
// A write that gives up is one with no answer: Stripe may have done it, so a charge keeps its key and is looked up later
const WRITE_MS = 15_000;

/** Stripe, through its REST API. Bank (ACH) is offered first: it costs 0.8%, capped at $5 */
export class StripePayments implements Payments {
  constructor(private secretKey: string, private webhookSecret: string) {}

  // Stripe's test keys (secret or restricted) say so in their prefix; a live key never saves a test card
  get testMode() { return /^(sk|rk)_test_/.test(this.secretKey); }

  /**
   * Dev only: what the hosted save page does, without the page. A SetupIntent confirmed server-side with
   * Stripe's test card (pm_card_visa), on the organization's customer, with the same metadata the page's
   * setup carries, then read back through saved() like the real return
   */
  async saveTestCard(r: { customer?: string; tenantId: string; orgName: string; email?: string; by: Consent }): Promise<SavedMethod> {
    if (!this.testMode) throw new Error("test card refused: not a Stripe test-mode key");
    let customer = r.customer;
    if (!customer) {
      customer = await this.customer(r);
    }
    const f = new URLSearchParams({
      customer, payment_method: "pm_card_visa", confirm: "true", usage: "off_session",
      // No redirect is possible without a page, as in charge()
      "automatic_payment_methods[enabled]": "true", "automatic_payment_methods[allow_redirects]": "never",
      "metadata[tenantId]": r.tenantId,
    });
    for (const [key, v] of Object.entries(r.by)) f.set(`metadata[by_${key}]`, v.slice(0, 500));
    const si = await this.api<{ id: string }>("POST", "setup_intents", f);
    const m = await this.saved(si.id);
    if (!m) throw new Error("test card did not save");
    return m;
  }

  // Bank first, then card; if the account can't take ACH yet, Stripe refuses the pair, so card alone still works
  async checkout(r: CheckoutRequest) {
    try {
      return await this.session(r, ["us_bank_account", "card"]);
    } catch (e) {
      if (!/us_bank_account|payment method type/i.test(String(e))) throw e;
      console.warn("ACH unavailable on the Stripe account; offering card only");
      return this.session(r, ["card"]);
    }
  }

  private async session(r: CheckoutRequest, methods: string[], closed = ""): Promise<{ id: string; url: string }> {
    const f = new URLSearchParams();
    f.set("mode", "payment");
    // Stripe dropped payment_method_types for Checkout Sessions in API 2026-09-30; allowed_ limits the dashboard defaults
    for (const m of methods) f.append("allowed_payment_method_types[]", m);
    // A business invoice is paid by card or bank debit: allowed_ alone still shows Link and its pay-later offers
    f.set("wallet_options[link][display]", "never");
    f.set("line_items[0][quantity]", "1");
    f.set("line_items[0][price_data][currency]", "usd");
    f.set("line_items[0][price_data][unit_amount]", String(r.amountCents));
    f.set("line_items[0][price_data][product_data][name]", r.invoiceNumber);
    f.set("line_items[0][price_data][product_data][description]", r.description.slice(0, 300));
    f.set("success_url", r.successUrl);
    f.set("cancel_url", r.cancelUrl);
    f.set("client_reference_id", r.metadata.invoiceId);
    if (r.email) f.set("customer_email", r.email);
    f.set("payment_intent_data[description]", `neon1 ${r.invoiceNumber}`);
    // Card statements read "NEON1* INV003901", so a charge names the invoice it paid (banks ignore it for ACH)
    f.set("payment_intent_data[statement_descriptor_suffix]", r.invoiceNumber.replace(/[^A-Za-z0-9]/g, "").slice(0, 12));
    for (const [k, v] of Object.entries(r.metadata)) {
      f.set(`metadata[${k}]`, v);
      f.set(`payment_intent_data[metadata][${k}]`, v);
    }
    // One session per invoice as it stands, amount and request: a double click reuses the first session, and a changed request gets its own key
    const fingerprint = fnv1a(f.toString());
    const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
      method: "POST",
      headers: { authorization: `Bearer ${this.secretKey}`, "stripe-version": STRIPE_VERSION, "content-type": "application/x-www-form-urlencoded", "idempotency-key": `${r.metadata.invoiceId}-${r.version ?? 0}-${r.amountCents}-${fingerprint}-${new Date().toISOString().slice(0, 13)}${closed && `-${closed}`}` },
      body: f,
      signal: within(WRITE_MS),
    });
    const j = (await res.json()) as { id?: string; url?: string; error?: { message?: string } };
    if (!res.ok || !j.id || !j.url) throw new Error(`stripe checkout failed: ${res.status} ${j.error?.message ?? ""}`);
    // Stripe repeats its first answer to the same key, also after that page was closed (a void that didn't save): the next
    // page gets a key of its own. One already paid on is handed back, and says so
    if (res.headers.get("idempotent-replayed") === "true" && (await this.api<{ status: string }>("GET", `checkout/sessions/${encodeURIComponent(j.id)}`).catch(() => undefined))?.status === "expired") return this.session(r, methods, j.id);
    return { id: j.id, url: j.url };
  }

  /** One call to Stripe's API; throws with Stripe's code and message when it refuses */
  // Reads give up after a few seconds: someone can be waiting on the answer
  private async api<T>(method: "GET" | "POST", path: string, form?: URLSearchParams, key?: string, wait = method === "GET" || path.endsWith("/expire") ? READ_MS : WRITE_MS): Promise<T> {
    const res = await fetch(`https://api.stripe.com/v1/${path}`, {
      method,
      headers: { authorization: `Bearer ${this.secretKey}`, "stripe-version": STRIPE_VERSION, ...(form ? { "content-type": "application/x-www-form-urlencoded" } : {}), ...(key ? { "idempotency-key": key } : {}) },
      body: form,
      signal: wait ? within(wait) : undefined,
    });
    const j = (await res.json()) as T & { error?: { code?: string; decline_code?: string; message?: string; payment_intent?: { id?: string } } };
    if (!res.ok) throw Object.assign(new Error(`stripe ${path.split("?")[0]} failed: ${res.status} ${j.error?.message ?? ""}`), { status: res.status, code: j.error?.decline_code ?? j.error?.code, intent: j.error?.payment_intent?.id });
    return j;
  }

  /**
   * One customer per organization, even when two admins open the page at once. Stripe refuses a key it has seen with other
   * details, so the customer is made from the organization's alone, and the admin's email is added after
   */
  private async customer(r: { tenantId: string; orgName: string; email?: string }) {
    const f = new URLSearchParams({ name: r.orgName.slice(0, 250), "metadata[tenantId]": r.tenantId });
    const { id } = await this.api<{ id: string }>("POST", "customers", f, `cus-${r.tenantId}-${fnv1a(f.toString())}`);
    if (r.email) await this.api("POST", `customers/${encodeURIComponent(id)}`, new URLSearchParams({ email: r.email })).catch((e) => console.error(JSON.stringify({ level: "error", message: "customer email not saved", error: String(e).slice(0, 200) })));
    return id;
  }

  // Bank first, then card, like Checkout; card alone when the account can't take ACH yet
  async setup(r: SetupRequest) {
    let customer = r.customer;
    if (!customer) {
      customer = await this.customer(r);
    }
    const open = async (methods: string[]) => {
      const f = new URLSearchParams({ mode: "setup", currency: "usd", customer: customer!, success_url: r.successUrl, cancel_url: r.cancelUrl, client_reference_id: r.tenantId, "metadata[tenantId]": r.tenantId, "setup_intent_data[metadata][tenantId]": r.tenantId });
      for (const [key, v] of Object.entries(r.by)) f.set(`setup_intent_data[metadata][by_${key}]`, v.slice(0, 500));
      for (const m of methods) f.append("allowed_payment_method_types[]", m);
      f.set("wallet_options[link][display]", "never");
      return this.api<{ id: string; url: string }>("POST", "checkout/sessions", f);
    };
    try {
      return { ...(await open(["us_bank_account", "card"])), customer };
    } catch (e) {
      if (!/us_bank_account|payment method type/i.test(String(e))) throw e;
      console.warn("ACH unavailable on the Stripe account; saving card only");
      return { ...(await open(["card"])), customer };
    }
  }

  async saved(ref: string): Promise<SavedMethod | undefined> {
    // A Checkout session's ID (from the return address) leads to its setup
    const setupIntent = ref.startsWith("cs_") ? (await this.api<{ setup_intent?: string }>("GET", `checkout/sessions/${encodeURIComponent(ref)}`)).setup_intent : ref;
    if (!setupIntent) return undefined;
    const si = await this.api<{ status: string; customer?: string; mandate?: string; metadata?: Record<string, string>; payment_method?: { id: string; type: string; card?: { brand?: string; last4: string; exp_month?: number; exp_year?: number }; us_bank_account?: { bank_name?: string; last4: string } } }>("GET", `setup_intents/${encodeURIComponent(setupIntent)}?expand[]=payment_method`);
    const pm = si.payment_method;
    if (si.status !== "succeeded" || !pm || !si.customer || !si.metadata?.tenantId) return undefined;
    const md = si.metadata;
    const by = md.by_id && md.by_hash ? { id: md.by_id, name: md.by_name ?? "", email: md.by_email ?? "", edition: md.by_edition ?? "", hash: md.by_hash } : undefined;
    const base = { customer: si.customer, id: pm.id, mandate: si.mandate, tenantId: md.tenantId!, by };
    if (pm.type === "card" && pm.card) return { ...base, kind: "card", brand: pm.card.brand, last4: pm.card.last4, expMonth: pm.card.exp_month, expYear: pm.card.exp_year };
    if (pm.type === "us_bank_account" && pm.us_bank_account) return { ...base, kind: "ach", brand: pm.us_bank_account.bank_name, last4: pm.us_bank_account.last4 };
    return undefined;
  }

  async charge(r: ChargeRequest): Promise<ChargeResult> {
    const f = new URLSearchParams({
      amount: String(r.amountCents), currency: "usd", customer: r.customer, payment_method: r.paymentMethod, confirm: "true", off_session: "true",
      // Stripe dropped payment_method_types in API 2026-09-30: the saved method sets the type, and no redirect is possible off session
      "automatic_payment_methods[enabled]": "true", "automatic_payment_methods[allow_redirects]": "never", description: `neon1 ${r.invoiceNumber}`,
    });
    if (r.mandate) f.set("mandate", r.mandate);
    if (r.kind === "card") f.set("statement_descriptor_suffix", r.invoiceNumber.replace(/[^A-Za-z0-9]/g, "").slice(0, 12));
    for (const [k, v] of Object.entries(r.metadata)) f.set(`metadata[${k}]`, v);
    f.set("metadata[autopay]", "1");
    // Found again by its key when the answer is lost (lookup)
    f.set("metadata[charge]", r.key);
    if (r.hold) { f.set("capture_method", "manual"); f.set("metadata[hold]", "1"); }
    // A hold is waited for: one with no answer isn't looked up later, so giving up early could leave money held unrecorded
    try {
      const pi = await this.api<{ id: string; status: string; last_payment_error?: { code?: string; decline_code?: string } }>("POST", "payment_intents", f, r.key, r.hold ? 0 : WRITE_MS);
      if (pi.status === "succeeded") return { intent: pi.id, status: "succeeded" };
      if (pi.status === "requires_capture") return { intent: pi.id, status: "held" };
      if (pi.status === "processing") return { intent: pi.id, status: "processing" };
      return { intent: pi.id, status: "failed", code: pi.status === "requires_action" ? "authentication_required" : pi.last_payment_error?.decline_code ?? pi.last_payment_error?.code ?? pi.status };
    } catch (e) {
      const x = e as { status?: number; code?: string; intent?: string };
      // A refused card comes back as 402 with the intent it made; anything else (a bad key, Stripe down) is thrown, so the try runs again later
      if (x.status === 402) return { intent: x.intent, status: "failed", code: x.code };
      throw e;
    }
  }

  async pages(invoiceId: string) {
    type Session = { id: string; status: string; created: number; metadata?: Record<string, string> };
    const since = Math.floor(Date.now() / 1000) - 25 * 3600, found: PaymentPage[] = [];
    for (let after = ""; ;) {
      const r = await this.api<{ data: Session[]; has_more?: boolean }>("GET", `checkout/sessions?limit=100&created[gte]=${since}${after && `&starting_after=${after}`}`);
      for (const x of r.data) if (x.metadata?.invoiceId === invoiceId && (x.status === "open" || x.status === "complete")) found.push({ id: x.id, status: x.status, created: x.created });
      if (!r.has_more || !r.data.length) return found;
      after = r.data.at(-1)?.id ?? "";
    }
  }

  async metadataOf(intent: string) {
    return (await this.api<{ metadata?: Record<string, string> }>("GET", `payment_intents/${encodeURIComponent(intent)}`)).metadata ?? {};
  }

  async refunds(of: { intent: string } | { since: Date }) {
    type Refund = { id: string; payment_intent?: { id: string; metadata?: Record<string, string> } | null; amount: number; status: string | null; failure_reason?: string | null; created: number };
    const query = "intent" in of ? `payment_intent=${encodeURIComponent(of.intent)}` : `created[gte]=${Math.floor(of.since.getTime() / 1000)}`;
    const all: HeardRefund[] = [];
    try {
      for (let after = ""; ;) {
        const r = await this.api<{ data: Refund[]; has_more?: boolean }>("GET", `refunds?${query}&limit=100&expand[]=data.payment_intent${after && `&starting_after=${after}`}`, undefined, undefined, LOOK_MS);
        for (const x of r.data) if (x.payment_intent?.id) all.push({ id: x.id, intent: x.payment_intent.id, amount: x.amount, status: String(x.status ?? ""), reason: x.failure_reason ?? undefined, created: x.created, metadata: x.payment_intent.metadata ?? {} });
        if (!r.has_more || !r.data.length) return all;
        after = r.data.at(-1)?.id ?? "";
      }
    } catch (e) {
      if ((e as { status?: number }).status === 403) return undefined;
      throw e;
    }
  }

  async recent(since: Date) {
    type Charge = { created: number; disputed?: boolean; amount?: number; amount_captured?: number; amount_refunded?: number; payment_method_details?: { type?: string } };
    type Made = { id: string; object: string; created: number; status: string; metadata?: Record<string, string>; latest_charge?: Charge | null };
    const from = Math.floor(since.getTime() / 1000);
    const every = async (path: string) => {
      const all: Made[] = [];
      for (let after = ""; ;) {
        const r = await this.api<{ data: Made[]; has_more?: boolean }>("GET", `${path}&limit=100&created[gte]=${from}${after && `&starting_after=${after}`}`, undefined, undefined, LOOK_MS);
        all.push(...r.data);
        if (!r.has_more || !r.data.length) return all;
        after = r.data.at(-1)?.id ?? "";
      }
    };
    const heard = (o: Made, type: string): HeardPayment => {
      const c = o.latest_charge, used = c?.payment_method_details?.type;
      return {
        // What was offered can be a card and a bank; the charge says which was used, and a card is paid the day it's charged (a hold's charge is from the day it was held)
        ...readEvent(JSON.stringify({ id: `look_${o.id}`, type, data: { object: { ...o, ...(used ? { payment_method_types: [used] } : {}) } } })), created: o.created,
        ...(used === "card" && !/failed$/.test(type) && o.metadata?.hold !== "1" ? { paidAt: c!.created } : {}),
        // Since API 2025-03-31 the part of a hold that was never taken isn't counted here
        refunded: (c?.amount_refunded ?? 0) > 0,
        ...(c?.amount_refunded && c.amount_refunded >= (c.amount_captured ?? c.amount ?? Infinity) ? { refundedWhole: true } : {}),
        ...(c?.disputed ? { disputed: true } : {}),
      };
    };
    // A key that may not read charges still says what was paid, without how, or whether it was refunded
    const plain = (path: string) => (e: unknown) => { if ((e as { status?: number }).status !== 403) throw e; return every(path); };
    const [pages, charges] = await Promise.all([
      every("checkout/sessions?status=complete&expand[]=data.payment_intent.latest_charge").catch(plain("checkout/sessions?status=complete&expand[]=data.payment_intent")),
      every("payment_intents?expand[]=data.latest_charge").catch(plain("payment_intents?")),
    ]);
    return [
      ...pages.filter((o) => o.metadata?.invoiceId).map((o) => {
        const { payment_status, payment_intent: pi } = o as Made & { payment_status: string; payment_intent?: Made };
        // A bank that refused the transfer leaves the page complete and unpaid; its payment says so
        const refused = payment_status === "unpaid" && (pi?.status === "requires_payment_method" || pi?.status === "canceled");
        return heard({ ...o, payment_intent: pi?.id, latest_charge: pi?.latest_charge } as Made, refused ? "checkout.session.async_payment_failed" : "checkout.session.completed");
      }),
      ...charges.filter((o) => o.metadata?.autopay === "1" && o.metadata.invoiceId).flatMap((o) => {
        const type = o.status === "succeeded" ? "succeeded" : o.status === "requires_payment_method" || o.status === "canceled" ? "payment_failed" : undefined;
        return type ? [heard(o, `payment_intent.${type}`)] : [];
      }),
    ];
  }

  async closePage(id: string) {
    try {
      await this.api("POST", `checkout/sessions/${encodeURIComponent(id)}/expire`, new URLSearchParams());
      return true;
    } catch (e) {
      // Only an open page can be closed: this one was paid on, or closed by someone else at the same moment
      const is = (e as { status?: number }).status === 400 ? (await this.api<{ status: string }>("GET", `checkout/sessions/${encodeURIComponent(id)}`)).status : undefined;
      if (is === "complete" || is === "expired") return is === "expired";
      // Still open after all: it can be paid, so it doesn't count as closed
      throw e;
    }
  }

  async lookup(r: { key: string; customer: string } | { intent: string }) {
    type Pi = { id: string; status: string; amount: number; amount_received?: number; metadata?: Record<string, string>; last_payment_error?: { code?: string; decline_code?: string } };
    // The customer's newest 100; Stripe's search can lag by a minute, a list doesn't
    const pi = "intent" in r ? await this.api<Pi>("GET", `payment_intents/${encodeURIComponent(r.intent)}`)
      : (await this.api<{ data: Pi[] }>("GET", `payment_intents?customer=${encodeURIComponent(r.customer)}&limit=100`)).data.find((x) => x.metadata?.charge === r.key);
    if (!pi) return undefined;
    const status: ChargeResult["status"] = pi.status === "succeeded" || pi.status === "processing" ? pi.status : pi.status === "requires_capture" ? "held" : "failed";
    return { intent: pi.id, status, amountCents: status === "succeeded" ? pi.amount_received || pi.amount : pi.amount, code: status !== "failed" ? undefined : pi.status === "requires_action" ? "authentication_required" : pi.last_payment_error?.decline_code ?? pi.last_payment_error?.code ?? pi.status };
  }

  async capture(intent: string, amountCents: number): Promise<ChargeResult> {
    try {
      const pi = await this.api<{ id: string; status: string }>("POST", `payment_intents/${encodeURIComponent(intent)}/capture`, new URLSearchParams({ amount_to_capture: String(amountCents) }), `cap-${intent}-${amountCents}`);
      return pi.status === "succeeded" ? { intent: pi.id, status: "succeeded" } : { intent: pi.id, status: "failed", code: pi.status };
    } catch (e) {
      // A hold that lapsed or was released can't be captured: the invoice is charged afresh instead
      const x = e as { status?: number; code?: string };
      if (x.status === 400 || x.status === 402) return { intent, status: "failed", code: x.code ?? "hold_lapsed" };
      throw e;
    }
  }

  async release(intent: string) {
    try {
      await this.api("POST", `payment_intents/${encodeURIComponent(intent)}/cancel`, new URLSearchParams());
    } catch (e) {
      // Already released, lapsed, or captured: nothing is held
      if ((e as { status?: number }).status !== 400) throw e;
    }
  }

  async detach(paymentMethod: string) {
    try {
      await this.api("POST", `payment_methods/${encodeURIComponent(paymentMethod)}/detach`, new URLSearchParams());
    } catch (e) {
      // Already detached is what was wanted
      if (!/not attached|No such PaymentMethod/i.test(String(e))) throw e;
    }
  }

  async verify(rawBody: string, header: string | undefined, now = Date.now()) {
    return (await verifyStripeSignature(this.webhookSecret, rawBody, header, now)) ? readEvent(rawBody) : undefined;
  }
}


/** Tests and local runs: sessions are remembered, and events are signed with a known secret */
export class MemoryPayments implements Payments {
  sessions: (CheckoutRequest & { id: string })[] = [];
  setups: (SetupRequest & { id: string; customer: string })[] = [];
  charges: ChargeRequest[] = [];
  detached: string[] = [];
  // What the next charge does: "succeeded" (a card), "processing" (a bank debit), or a decline code
  next: string[] = [];
  // Saved methods by setup intent, as a test sets them up
  methods = new Map<string, SavedMethod>();
  // A fake of the stand-in: a test-mode key unless a test says otherwise, and the cards it saved
  testMode = true;
  testCards: { tenantId: string; by: Consent; customer?: string }[] = [];
  constructor(public webhookSecret = "whsec_test") {}

  async saveTestCard(r: { customer?: string; tenantId: string; orgName: string; email?: string; by: Consent }): Promise<SavedMethod> {
    this.testCards.push({ tenantId: r.tenantId, by: r.by, customer: r.customer });
    return { customer: r.customer ?? `cus_test_${r.tenantId}`, id: "pm_card_visa", kind: "card", brand: "visa", last4: "4242", expMonth: 12, expYear: 2034, tenantId: r.tenantId, by: r.by };
  }

  async setup(r: SetupRequest) {
    const id = `cs_test_setup_${this.setups.length + 1}`;
    const customer = r.customer ?? `cus_test_${r.tenantId}`;
    this.setups.push({ ...r, id, customer });
    return { id, url: `https://checkout.example.invalid/${id}`, customer };
  }

  async saved(setupIntent: string) {
    return this.methods.get(setupIntent);
  }

  /** The client finishes the save page: a test card (or bank account) is saved under the setup's ID */
  complete(setupId: string, kind: "card" | "ach" = "card", last4 = kind === "card" ? "4242" : "6789") {
    const s = this.setups.find((x) => x.id === setupId);
    if (!s) throw new Error(`no setup ${setupId}`);
    const m: SavedMethod = { customer: s.customer, id: `pm_test_${this.methods.size + 1}`, mandate: kind === "ach" ? `mandate_test_${this.methods.size + 1}` : undefined, kind, brand: kind === "card" ? "visa" : "STRIPE TEST BANK", last4, expMonth: kind === "card" ? 12 : undefined, expYear: kind === "card" ? 2034 : undefined, tenantId: s.tenantId, by: s.by };
    this.methods.set(setupId, m);
    return m;
  }

  async charge(r: ChargeRequest): Promise<ChargeResult> {
    // The same key returns the same intent, as Stripe's idempotency does
    const was = this.charges.findIndex((x) => x.key === r.key);
    if (was >= 0) return { intent: `pi_test_${was + 1}`, status: "succeeded" };
    this.charges.push(r);
    const intent = `pi_test_${this.charges.length}`;
    const how = this.next.shift() ?? "succeeded";
    if (r.hold && how === "succeeded") {
      this.holds.set(intent, r.amountCents);
      return { intent, status: "held" };
    }
    return how === "succeeded" || how === "processing" ? { intent, status: how } : { intent, status: "failed", code: how };
  }

  async lookup(r: { key: string; customer: string } | { intent: string }) {
    if ("intent" in r) {
      const took = this.captured.find((x) => x.intent === r.intent);
      return took && { intent: r.intent, status: "succeeded" as const, amountCents: took.amountCents };
    }
    const n = this.charges.findIndex((x) => x.key === r.key);
    return n < 0 ? undefined : { intent: `pi_test_${n + 1}`, status: "succeeded" as const, amountCents: this.charges[n]!.amountCents };
  }

  // Card holds by intent, with the amount still held; captured and released ones are listed
  holds = new Map<string, number>();
  captured: { intent: string; amountCents: number }[] = [];
  released: string[] = [];

  async capture(intent: string, amountCents: number): Promise<ChargeResult> {
    const held = this.holds.get(intent);
    if (held === undefined || amountCents > held) return { intent, status: "failed", code: "hold_lapsed" };
    this.holds.delete(intent);
    this.captured.push({ intent, amountCents });
    return { intent, status: "succeeded" };
  }

  async release(intent: string) {
    this.holds.delete(intent);
    this.released.push(intent);
  }

  async detach(paymentMethod: string) {
    this.detached.push(paymentMethod);
  }

  async checkout(r: CheckoutRequest) {
    const id = `cs_test_${this.sessions.length + 1}`;
    this.sessions.push({ ...r, id });
    return { id, url: `https://checkout.example.invalid/${id}` };
  }

  // Pages that were paid on, or closed, by session
  used = new Set<string>();
  closed = new Set<string>();

  async pages(invoiceId: string) {
    return this.sessions.filter((x) => x.metadata.invoiceId === invoiceId && !this.closed.has(x.id)).map((x) => ({ id: x.id, status: this.used.has(x.id) ? "complete" as const : "open" as const, created: this.sessions.indexOf(x) }));
  }

  // What Stripe's list says, as a test sets it up
  heard: HeardPayment[] = [];

  // What a test says each payment was made for
  intents = new Map<string, Record<string, string>>();
  async metadataOf(intent: string) { return this.intents.get(intent) ?? {}; }

  // Stripe's refunds, as a test sets them up; undefined stands for a key that may not read them
  refunded: HeardRefund[] | undefined = [];
  async refunds(of: { intent: string } | { since: Date }) {
    return structuredClone(this.refunded?.filter((r) => ("intent" in of ? r.intent === of.intent : r.created * 1000 >= of.since.getTime())));
  }

  async recent(since: Date) { return this.heard.filter((e) => e.created * 1000 >= since.getTime()); }

  async closePage(id: string) {
    if (this.used.has(id)) return false;
    this.closed.add(id);
    return true;
  }

  async verify(rawBody: string, header: string | undefined, now = Date.now()) {
    return (await verifyStripeSignature(this.webhookSecret, rawBody, header, now)) ? readEvent(rawBody) : undefined;
  }

  /** A signed webhook body and header, as Stripe would send them */
  async sign(event: unknown, at = Date.now()) {
    const body = JSON.stringify(event);
    const t = Math.floor(at / 1000);
    return { body, header: `t=${t},v1=${await hmacHex(this.webhookSecret, `${t}.${body}`)}` };
  }
}


/**
 * The browser demo and the walkthroughs: no money moves and nothing leaves the browser. Checkout
 * hands back a "demo:" address, which the web app answers with its own stand-in for the payment
 * page; that page then reports what a real one would (paid by card, a bank transfer started,
 * cleared, or refused) as an event marked "demo" in place of Stripe's signature
 */
export class DemoPayments implements Payments {
  private n = 0;
  // The payment pages opened since the demo loaded, by invoice
  private opened: (PaymentPage & { invoiceId: string })[] = [];
  // Who agreed to the authorization, by setup, as the card network keeps it
  private agreed = new Map<string, SetupRequest["by"]>();

  async checkout(r: CheckoutRequest) {
    // Unique across reloads, since the demo's data outlives the page
    const id = `cs_demo_${Date.now().toString(36)}${++this.n}`;
    this.opened.push({ id, invoiceId: r.metadata.invoiceId, status: "open", created: this.n });
    return { id, url: `demo:checkout?${new URLSearchParams({ session: id, amount: String(r.amountCents), invoice: r.invoiceNumber, ...r.metadata })}` };
  }

  // The demo saves a test card at once, with no page: nothing leaves the browser
  // Nothing in the demo reaches a bank, so nothing is ever disputed
  async metadataOf() { return {}; }

  async setup(r: SetupRequest) {
    const id = `seti_demo_${r.tenantId}`;
    this.agreed.set(id, r.by);
    return { id, url: `demo:setup?${new URLSearchParams({ setup: id, tenantId: r.tenantId })}`, customer: r.customer ?? `cus_demo_${r.tenantId}` };
  }

  async saved(setupIntent: string): Promise<SavedMethod | undefined> {
    const tenantId = /^seti_demo_(.+)$/.exec(setupIntent)?.[1];
    return tenantId ? { customer: `cus_demo_${tenantId}`, id: `pm_demo_${tenantId}`, kind: "card", brand: "visa", last4: "4242", expMonth: 12, expYear: 2030, tenantId, by: this.agreed.get(setupIntent) } : undefined;
  }

  async charge(r: ChargeRequest): Promise<ChargeResult> {
    return { intent: `pi_demo_${Date.now().toString(36)}${++this.n}`, status: r.kind === "ach" ? "processing" : r.hold ? "held" : "succeeded" };
  }

  // One paid on is known by the payment it recorded
  async pages(invoiceId: string) { return this.opened.filter((x) => x.invoiceId === invoiceId).map(({ id, status, created }) => ({ id, status, created })); }

  // The stand-in page reports to the demo directly, so nothing goes missing
  async recent() { return []; }
  async refunds() { return []; }

  async closePage(id: string) {
    this.opened = this.opened.filter((x) => x.id !== id);
    return true;
  }

  // The demo always answers, so nothing is ever lost
  async lookup() { return undefined; }

  async capture(intent: string): Promise<ChargeResult> {
    return { intent, status: "succeeded" };
  }

  async release() {}

  async detach() {}

  async verify(rawBody: string, header: string | undefined) {
    return header === "demo" ? readEvent(rawBody) : undefined;
  }
}


// --- Locked records ------------------------------------------------------------------------

/** Write-once copies of signed and issued records, kept apart from working files */
export interface Records {
  put(key: string, record: unknown): Promise<void>;
}

/** Tests, local runs, and the demo keep the copies in memory */
export class MemoryRecords implements Records {
  saved = new Map<string, unknown>();
  async put(key: string, record: unknown) {
    // Write-once, like the locked bucket: a second write to the same key is a bug
    if (this.saved.has(key)) throw new Error(`record ${key} already kept`);
    this.saved.set(key, structuredClone(record));
  }
}

// A short, stable hash of a request body (FNV-1a, 32 bits), so it stays Web-API only
function fnv1a(text: string) {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(16);
}
