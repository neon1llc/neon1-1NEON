// apps/api/src/autopay.live.test.ts - The saved card or bank account against Stripe's test mode, end to end:
// the setup page opens, a card and a bank account are saved, a quick fix is held at acceptance and charged
// from the hold once its reviewed invoice is issued (or afresh when the total is over the hold), an
// invoice is charged after its notice, a decline is retried, a bank debit clears, and paying another way
// stops the charge. The Pay button's page is covered too, up to filling it in. 1NEON runs in this process with an in-memory store; Stripe is real, in test mode.
// Runs only with a test key: STRIPE_LIVE_TEST_KEY=rk_test_... npx vitest run src/autopay.live.test.ts


import { InvoiceFields, plusBusinessDays, todayIn, type Item } from "@1neon/domain";
import { beforeAll, describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { sweepAutopay } from "./charges.ts";
import type { Deps } from "./lib/kit.ts";
import { MemoryPayments, MemoryRecords, StripePayments, type SetupRequest } from "./payments.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const KEY = process.env.STRIPE_LIVE_TEST_KEY ?? "";
const SECRET = "whsec_live_local";
const SIGN = { typedName: "Priya Raman", consent: true };
const OP = "pradeep@neon1.tech";


/** Remembers the last setup request, as Checkout would carry it to the setup it makes */
class Recording extends StripePayments {
  last?: SetupRequest & { customer: string };
  override async setup(r: SetupRequest) {
    const out = await super.setup(r);
    this.last = { ...r, customer: out.customer };
    return out;
  }
}

/** Stripe's API, for what a person would do on Stripe's own page */
async function stripe<T>(method: "GET" | "POST", path: string, form?: Record<string, string>): Promise<T> {
  const r = await fetch(`https://api.stripe.com/v1/${path}`, { method, headers: { authorization: `Bearer ${KEY}`, ...(form ? { "content-type": "application/x-www-form-urlencoded" } : {}) }, body: form ? new URLSearchParams(form) : undefined });
  const j = await r.json() as T & { error?: { message?: string } };
  if (!r.ok) throw new Error(`${path}: ${r.status} ${j.error?.message}`);
  return j;
}


describe.skipIf(!KEY.startsWith("rk_test_") && !KEY.startsWith("sk_test_"))("saved payment against Stripe test mode", () => {
  let repo: Repo, deps: Deps, app: ReturnType<typeof createApp>, s: Awaited<ReturnType<typeof seed>>, pay: Recording;
  const signer = new MemoryPayments(SECRET);
  const T = () => `/t/${s.acme.id}`;
  const today = () => todayIn("America/New_York");

  beforeAll(async () => {
    repo = new Repo(new MemoryTable());
    s = await seed(repo, OP);
    pay = new Recording(KEY, SECRET);
    deps = { cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), texter: new MemoryTexter(), storage: new MemoryStorage(), payments: pay, records: new MemoryRecords() };
    app = createApp(deps);
  });

  async function call(as: string, method: string, path: string, body?: unknown) {
    const r = await app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, body: body === undefined ? undefined : JSON.stringify(body) });
    const text = await r.text();
    return { status: r.status, json: text ? JSON.parse(text) : undefined };
  }
  const itemsOf = async (path: string) => (await call(OP, "GET", path)).json.items as Item[];
  const invoices = async (path: string) => (await itemsOf(path)).filter((i) => i.kind === "invoice");
  const sweepOn = async (day: string) => sweepAutopay({ repo, d: deps, cfg: deps.cfg }, new Date(`${day}T15:00:00Z`), { only: (await repo.getTenant(s.acme.id))! });

  /** Priya opens the setup page, then finishes on Stripe's page with a test method */
  async function save(method: Record<string, string>) {
    const m = await call(s.raj.email, "GET", `${T()}/billing/method`);
    const open = await call(s.raj.email, "POST", `${T()}/billing/method/setup`, { hash: m.json.authorization.hash, consent: true });
    expect(open.status, JSON.stringify(open.json)).toBe(200);
    expect(open.json.url).toMatch(/^https:\/\/checkout\.stripe\.com\//);
    const r = pay.last!;
    const meta: Record<string, string> = { "metadata[tenantId]": r.tenantId };
    for (const [k, v] of Object.entries(r.by)) meta[`metadata[by_${k}]`] = v.slice(0, 500);
    let si = await stripe<{ id: string; status: string }>("POST", "setup_intents", { customer: r.customer, confirm: "true", usage: "off_session", ...meta, ...method });
    // A typed-in bank account is verified by microdeposits; Stripe's test amounts are 32 and 45 cents
    if (si.status === "requires_action") si = await stripe("POST", `setup_intents/${si.id}/verify_microdeposits`, { "amounts[0]": "32", "amounts[1]": "45" });
    expect(si.status).toBe("succeeded");
    const done = await call(s.raj.email, "POST", `${T()}/billing/method/confirm`, { saved: si.id });
    expect(done.status, JSON.stringify(done.json)).toBe(200);
    return (await repo.getTenant(s.acme.id))!.payMethod!;
  }
  const card = (pm: string) => ({ payment_method: pm, "automatic_payment_methods[enabled]": "true", "automatic_payment_methods[allow_redirects]": "never" });
  const bank = {
    "automatic_payment_methods[enabled]": "true", "automatic_payment_methods[allow_redirects]": "never", "payment_method_data[type]": "us_bank_account",
    "payment_method_data[billing_details][name]": "Harborline Outfitters", "payment_method_data[us_bank_account][account_holder_type]": "company",
    // Stripe's published test account that clears
    "payment_method_data[us_bank_account][routing_number]": "110000000", "payment_method_data[us_bank_account][account_number]": "000123456789",
    "mandate_data[customer_acceptance][type]": "online", "mandate_data[customer_acceptance][online][ip_address]": "127.0.0.1", "mandate_data[customer_acceptance][online][user_agent]": "1NEON live test",
  };

  /** Stripe's event for an intent, as it would reach the webhook */
  async function deliver(type: string, intent: string) {
    const object = await stripe<Record<string, unknown>>("GET", `payment_intents/${intent}`);
    const signed = await signer.sign({ id: `evt_local_${intent}_${type}`, type, data: { object } });
    const r = await app.request("/1NEON/api/billing/stripe", { method: "POST", headers: { "stripe-signature": signed.header }, body: signed.body });
    expect(r.status).toBe(200);
  }

  async function quickFix(priceCents: number) {
    const r = await call(OP, "POST", `${T()}/projects`, { name: "Router keeps dropping", template: "quick_fix" });
    const path = `${T()}/projects/${r.json.id}`;
    const step = (await itemsOf(path)).find((i) => i.kind === "handoff")!;
    const { option } = (await call(OP, "POST", `${path}/quote`, { title: "Reset the router", pricing: "fixed", priceCents })).json;
    const approved = await call(s.raj.email, "POST", `${path}/items/${option.id}/approve`, { version: option.version, signature: SIGN });
    const done = await call(OP, "PATCH", `${path}/items/${step.id}`, { version: step.version, status: "done" });
    return { path, approved, step: done.json as Item };
  }
  async function issued(cents: number) {
    const r = await call(OP, "POST", `${T()}/projects`, { name: `Project ${cents}`, template: "blank" });
    const path = `${T()}/projects/${r.json.id}`;
    const draft = await call(OP, "POST", `${path}/invoices`, { type: "final", lines: [{ text: "Work", unitCents: cents }] });
    const inv = await call(OP, "POST", `${path}/invoices/${draft.json.id}/issue`, { version: draft.json.version });
    expect(inv.status).toBe(200);
    return { path, invoice: inv.json as Item };
  }
  const fields = async (path: string, id: string) => {
    const it = (await invoices(path)).find((i) => i.id === id)!;
    return { it, f: InvoiceFields.parse(it.fields) };
  };

  // Stripe's own page can't be filled in from here, so the card is charged through the API and the page's real session is
  // reported back as paid, signed as the webhook expects. First, while no saved card would charge the invoice by itself
  it("opens Stripe's page for what is owed, stays open after a declined card, and is paid once", async () => {
    const { path, invoice } = await issued(4_200);
    const press = async () => {
      const r = await call(s.raj.email, "POST", `${path}/invoices/${invoice.id}/pay`, {});
      expect(r.status, JSON.stringify(r.json)).toBe(200);
      return String(r.json.url);
    };
    const url = await press();
    const id = /cs_test_\w+/.exec(url)?.[0];
    const session = await stripe<Record<string, unknown>>("GET", `checkout/sessions/${id}`);
    expect(session).toMatchObject({ livemode: false, status: "open", amount_total: 4_200, currency: "usd", metadata: { invoiceId: invoice.id, tenantId: s.acme.id } });

    const charge = (pm: string) => stripe<{ id: string; status: string }>("POST", "payment_intents", { amount: "4200", currency: "usd", confirm: "true", ...card(pm) });
    await expect(charge("pm_card_chargeDeclined")).rejects.toThrow(/402.*declined/);
    expect((await fields(path, invoice.id)).it.status).toBe("issued");
    // Pressing Pay again leads back to the same page, so two pages are never open for one invoice
    expect(/cs_test_\w+/.exec(await press())?.[0]).toBe(id);

    const paid = await charge("pm_card_visa");
    expect(paid.status).toBe("succeeded");
    const object = { ...session, status: "complete", payment_status: "paid", payment_intent: paid.id };
    // Stripe may report the same payment twice
    for (const n of [1, 2]) {
      const signed = await signer.sign({ id: `evt_local_${id}_${n}`, type: "checkout.session.completed", data: { object } });
      expect((await app.request("/1NEON/api/billing/stripe", { method: "POST", headers: { "stripe-signature": signed.header }, body: signed.body })).status).toBe(200);
    }
    expect((await fields(path, invoice.id)).it.status).toBe("paid");
    const payments = (await itemsOf(path)).filter((i) => i.kind === "payment");
    expect(payments).toHaveLength(1);
    expect(payments[0]).toMatchObject({ status: "done", fields: { amountCents: 4_200 } });
  });

  it("saves a card, holds a quick fix's price at acceptance, and takes the reviewed total from the hold", async () => {
    const m = await save(card("pm_card_visa"));
    expect(m).toMatchObject({ kind: "card", brand: "visa", last4: "4242" });
    const { path, approved, step } = await quickFix(31_500);
    expect(approved.status).toBe(201);
    expect((await call(s.raj.email, "POST", `${path}/items/${step.id}/accept`, { version: step.version, signature: SIGN })).status).toBe(200);
    const [draft] = await invoices(path);
    const hold = InvoiceFields.parse(draft!.fields).hold!;
    expect(hold.status).toBe("held");
    expect(await stripe<{ status: string; amount_capturable: number }>("GET", `payment_intents/${hold.intent}`)).toMatchObject({ status: "requires_capture", amount_capturable: 31_500 });
    // neon1's review lowers the price and adds sales tax, inside the hold
    const reviewed = await call(OP, "PATCH", `${path}/invoices/${draft!.id}`, { version: draft!.version, lines: [{ ...InvoiceFields.parse(draft!.fields).lines[0]!, unitCents: 29_000 }], taxCents: 2_320 });
    const issuedR = await call(OP, "POST", `${path}/invoices/${draft!.id}/issue`, { version: reviewed.json.version });
    expect(issuedR.json.charged).toBe("charged");
    const [inv] = await invoices(path);
    expect(inv!.status).toBe("paid");
    const pi = await stripe<{ status: string; amount_received: number; metadata: Record<string, string> }>("GET", `payment_intents/${hold.intent}`);
    expect(pi).toMatchObject({ status: "succeeded", amount_received: 31_320, metadata: { autopay: "1", tenantId: s.acme.id } });
  });

  it("frees the hold and charges afresh when an extra hour the client initialed puts the total over it", async () => {
    const { path, step } = await quickFix(20_000);
    await call(s.raj.email, "POST", `${path}/items/${step.id}/accept`, { version: step.version, signature: SIGN });
    // The extra hour is agreed in writing first: without it the larger total would wait the usual notice
    const change = await call(OP, "POST", `${path}/items`, { kind: "change", title: "One more hour", fields: { cost: "$140", amount: 140 } });
    expect((await call(s.raj.email, "POST", `${path}/items/${change.json.id}/approve-change`, { version: change.json.version, initials: "PR" })).status).toBe(200);
    const [draft] = await invoices(path);
    const hold = InvoiceFields.parse(draft!.fields).hold!;
    const lines = [...InvoiceFields.parse(draft!.fields).lines, { text: "Extra hour approved", qty: 1, unitCents: 14_000 }];
    const reviewed = await call(OP, "PATCH", `${path}/invoices/${draft!.id}`, { version: draft!.version, lines });
    expect((await call(OP, "POST", `${path}/invoices/${draft!.id}/issue`, { version: reviewed.json.version })).json.charged).toBe("charged");
    expect((await stripe<{ status: string }>("GET", `payment_intents/${hold.intent}`)).status).toBe("canceled");
    const [inv] = await invoices(path);
    expect(inv!.status).toBe("paid");
  });

  it("charges an invoice on its charge date, and pay another way stops it", async () => {
    const a = await issued(50_000);
    const b = await issued(20_000);
    const day = plusBusinessDays(today(), 3);
    expect((await fields(a.path, a.invoice.id)).f.autopay).toMatchObject({ status: "scheduled", on: day });
    expect((await call(s.raj.email, "POST", `${b.path}/invoices/${b.invoice.id}/autopay/off`, {})).status).toBe(200);
    await sweepOn(today());
    expect((await fields(a.path, a.invoice.id)).f.autopay!.status).toBe("scheduled");
    await sweepOn(day);
    expect((await fields(a.path, a.invoice.id)).it.status).toBe("paid");
    const off = await fields(b.path, b.invoice.id);
    expect(off.f.autopay).toMatchObject({ status: "off", tries: 0 });
    expect(off.it.status).not.toBe("paid");
  });

  it("retries a declined card once, then charges the replacement", async () => {
    await save(card("pm_card_chargeCustomerFail"));
    const { path, invoice } = await issued(12_000);
    const day = plusBusinessDays(today(), 3);
    await sweepOn(day);
    const failed = (await fields(path, invoice.id)).f.autopay!;
    expect(failed).toMatchObject({ status: "scheduled", tries: 1, on: plusBusinessDays(day, 3) });
    expect(failed.last!.reason).toBeTruthy();
    await save(card("pm_card_mastercard"));
    await sweepOn(failed.on!);
    const { it: paid, f } = await fields(path, invoice.id);
    expect(paid.status).toBe("paid");
    expect(f.autopay).toMatchObject({ status: "done", tries: 2 });
  });

  it("saves a bank account, debits it, and records it when it clears", async () => {
    const m = await save(bank);
    expect(m).toMatchObject({ kind: "ach", last4: "6789" });
    expect(m.mandate).toMatch(/^mandate_/);
    const { path, invoice } = await issued(9_900);
    await sweepOn(plusBusinessDays(today(), 3));
    const started = await fields(path, invoice.id);
    expect(started.f.autopay!.status).toBe("started");
    const intent = started.f.autopay!.last!.intent!;
    await deliver("payment_intent.processing", intent);
    // Stripe's test bank clears within seconds to minutes
    let status = "processing";
    for (let i = 0; i < 40 && status === "processing"; i++) {
      await new Promise((r) => setTimeout(r, 5000));
      status = (await stripe<{ status: string }>("GET", `payment_intents/${intent}`)).status;
    }
    expect(status).toBe("succeeded");
    await deliver("payment_intent.succeeded", intent);
    const { it: paid, f } = await fields(path, invoice.id);
    expect(paid.status).toBe("paid");
    expect(f.autopay!.status).toBe("done");
  }, 240_000);
});
