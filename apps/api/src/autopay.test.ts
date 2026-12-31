// apps/api/src/autopay.test.ts - A client's saved card or bank account: saving it under the payment
// authorization, a quick fix held when its handover is accepted and charged when neon1 issues its reviewed invoice, other invoices charged after their
// notice days, paying another way, failures and the one retry, bank debits that clear or bounce, and
// removing the method. Stripe is MemoryPayments; its events are signed as Stripe signs them.


import { AUTOPAY_TEXT, InvoiceFields, plusBusinessDays, plusDays, awaitsAcceptance, sha256Hex, todayIn, type Item } from "@1neon/domain";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "./app.ts";
import { stripePaymentId, sweepAutopay } from "./charges.ts";
import type { Deps } from "./lib/kit.ts";
import { MemoryPayments, MemoryRecords } from "./payments.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const SIGN = { typedName: "Priya Raman", consent: true };
import { noticeEmail } from "./emails.ts";
import { forgetPause } from "./lib/pause.ts";
import { caller } from "./test/api.ts";

const OP = "pradeep@neon1.tech";
let repo: Repo;
let pay: MemoryPayments;
let deps: Deps;
let app: ReturnType<typeof createApp>;
let s: Awaited<ReturnType<typeof seed>>;

beforeEach(async () => {
  forgetPause();
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  pay = new MemoryPayments();
  deps = { cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), texter: new MemoryTexter(), storage: new MemoryStorage(), payments: pay, records: new MemoryRecords() };
  app = createApp(deps);
});

const call = caller(() => app);

/** Stripe calling the webhook with a signed event */
async function hook(type: string, object: Record<string, unknown>) {
  const signed = await pay.sign({ id: `evt_${Math.random().toString(36).slice(2)}`, type, data: { object } });
  return app.request("/1NEON/api/billing/stripe", { method: "POST", headers: { "stripe-signature": signed.header }, body: signed.body });
}

const T = () => `/t/${s.acme.id}`;
const itemsOf = async (path: string) => (await call(OP, "GET", path)).json.items as Item[];
const invoices = async (path: string) => (await itemsOf(path)).filter((i) => i.kind === "invoice");
const today = () => todayIn("America/New_York");
const sweepOn = async (day: string) => sweepAutopay({ repo, d: deps, cfg: deps.cfg }, new Date(`${day}T15:00:00Z`), { only: (await repo.getTenant(s.acme.id))! });

/** Priya (an admin of Harborline) saves a card or bank account the way the page does it */
async function saveMethod(kind: "card" | "ach" = "card", via: "event" | "return" = "event") {
  const m = await call(s.raj.email, "GET", `${T()}/billing/method`);
  expect(m.json.authorization.text).toBe(AUTOPAY_TEXT);
  const open = await call(s.raj.email, "POST", `${T()}/billing/method/setup`, { hash: m.json.authorization.hash, consent: true });
  expect(open.status).toBe(200);
  const setup = pay.setups.at(-1)!;
  pay.complete(setup.id, kind);
  if (via === "event") expect((await hook("setup_intent.succeeded", { object: "setup_intent", id: setup.id })).status).toBe(200);
  else expect((await call(s.raj.email, "POST", `${T()}/billing/method/confirm`, { saved: setup.id })).status).toBe(200);
  return (await repo.getTenant(s.acme.id))!.payMethod!;
}

/** A quick fix quoted at a fixed price, approved, and its one step done */
async function quickFix(priceCents = 25_000) {
  const r = await call(OP, "POST", `${T()}/projects`, { name: "Router keeps dropping", template: "quick_fix" });
  const path = `${T()}/projects/${r.json.id}`;
  const step = (await itemsOf(path)).find((i) => i.kind === "handoff")!;
  const { option } = (await call(OP, "POST", `${path}/quote`, { title: "Reset the router", pricing: "fixed", priceCents })).json;
  const approved = await call(s.raj.email, "POST", `${path}/items/${option.id}/approve`, { version: option.version, signature: SIGN });
  const done = await call(OP, "PATCH", `${path}/items/${step.id}`, { version: step.version, status: "done" });
  return { path, approved, step: done.json as Item };
}

/** A full project with an issued final invoice for $1,200 */
async function projectInvoice(type: "final" | "deposit" = "final") {
  const r = await call(OP, "POST", `${T()}/projects`, { name: "Move the file server", template: "blank" });
  const path = `${T()}/projects/${r.json.id}`;
  const draft = await call(OP, "POST", `${path}/invoices`, { type, lines: [{ text: "Migration", unitCents: 120_000 }] });
  const issued = await call(OP, "POST", `${path}/invoices/${draft.json.id}/issue`, { version: draft.json.version });
  expect(issued.status).toBe(200);
  return { path, invoice: issued.json as Item };
}


describe("saving a card or bank account", () => {
  it("is an admin's, under the authorization's hash, and kept with who saved it", async () => {
    // neon1 and editors can't save one for the client
    expect((await call(OP, "POST", `${T()}/billing/method/setup`, { hash: await sha256Hex(AUTOPAY_TEXT), consent: true })).status).toBe(403);
    expect((await call(s.dana.email, "POST", `${T()}/billing/method/setup`, { hash: await sha256Hex(AUTOPAY_TEXT), consent: true })).status).toBe(403);
    // An authorization read before it changed is refused
    expect((await call(s.raj.email, "POST", `${T()}/billing/method/setup`, { hash: "0".repeat(64), consent: true })).json.error).toBe("authorization_changed");
    const m = await saveMethod("card");
    expect(m).toMatchObject({ kind: "card", last4: "4242", name: expect.stringMatching(/Priya/), edition: "1.1", hash: await sha256Hex(AUTOPAY_TEXT) });
    // Only those who can pay see what is saved
    expect((await call(s.dana.email, "GET", `${T()}/billing/method`)).json.method).toBeNull();
    expect((await call(s.raj.email, "GET", `${T()}/billing/method`)).json.method).toMatchObject({ label: "Visa •••• 4242" });
    // The return to 1NEON saving the same method again changes nothing
    expect((await call(s.raj.email, "POST", `${T()}/billing/method/confirm`, { saved: pay.setups.at(-1)!.id })).json.method.label).toBe("Visa •••• 4242");
    expect((await repo.listAudit(s.acme.id)).filter((e) => e.action === "billing.method_saved")).toHaveLength(1);
  });

  it("replaces the old one, which Stripe forgets, and keeps one customer", async () => {
    const first = await saveMethod("card");
    const second = await saveMethod("ach", "return");
    expect(second).toMatchObject({ kind: "ach", last4: "6789", customer: first.customer });
    expect(pay.detached).toEqual([first.id]);
    expect(pay.setups.at(-1)!.customer).toBe(first.customer);
  });

  it("isn't taken from another organization's page", async () => {
    await call(s.raj.email, "POST", `${T()}/billing/method/setup`, { hash: await sha256Hex(AUTOPAY_TEXT), consent: true });
    const m = pay.complete(pay.setups.at(-1)!.id);
    pay.methods.set("seti_other", { ...m, tenantId: "someone-else" });
    expect((await call(s.raj.email, "POST", `${T()}/billing/method/confirm`, { saved: "seti_other" })).status).toBe(404);
  });
});


describe("a quick fix", () => {
  it("can't be approved before a method is saved", async () => {
    const { approved } = await quickFix();
    expect(approved.json.error).toBe("pay_method_needed");
  });

  /** Accept the fix, then return its final draft */
  async function accepted(path: string, step: Item) {
    const r = await call(s.raj.email, "POST", `${path}/items/${step.id}/accept`, { version: step.version, signature: SIGN });
    expect(r.status).toBe(200);
    return (await invoices(path))[0]!;
  }
  const issue = async (path: string, inv: Item) => call(OP, "POST", `${path}/invoices/${inv.id}/issue`, { version: inv.version });

  it("holds its price when the fix is accepted, and takes the reviewed total from the hold when neon1 issues it", async () => {
    await saveMethod("card");
    const { path, approved, step } = await quickFix(25_000);
    expect(approved.status).toBe(201);
    const draft = await accepted(path, step);
    // Nothing is taken yet: the price is held on the card and the invoice waits for neon1's review
    expect(draft.status).toBe("draft");
    const hold = InvoiceFields.parse(draft.fields).hold!;
    expect(hold).toMatchObject({ amountCents: 25_000, method: "Visa •••• 4242", status: "held" });
    expect(pay.holds.get(hold.intent)).toBe(25_000);
    expect(pay.charges[0]).toMatchObject({ hold: true, key: `hold-${draft.id}` });
    expect((await repo.listAudit(s.acme.id)).find((e) => e.action === "payment.held")?.summary).toMatch(/\$250\.00 held on Visa •••• 4242, not taken/);
    // neon1 adds sales tax in review; the total still fits the hold only if it's no more, so take tax off the price instead
    const reviewed = await call(OP, "PATCH", `${path}/invoices/${draft.id}`, { version: draft.version, lines: [{ ...InvoiceFields.parse(draft.fields).lines[0]!, unitCents: 23_000 }], taxCents: 2_000 });
    expect(reviewed.status).toBe(200);
    const r = await issue(path, reviewed.json as Item);
    expect(r.status).toBe(200);
    expect(r.json.charged).toBe("charged");
    const [inv] = await invoices(path);
    expect(inv!.status).toBe("paid");
    const f = InvoiceFields.parse(inv!.fields);
    expect(f.hold!.status).toBe("captured");
    expect(f.autopay).toMatchObject({ status: "done", on: today() });
    expect(f.dueDate).toBe(today());
    expect(pay.captured).toEqual([{ intent: hold.intent, amountCents: 25_000 }]);
    expect(pay.charges).toHaveLength(1);
    expect((await repo.listAudit(s.acme.id)).find((e) => e.action === "invoice.issued")?.summary).toMatch(/Charged to Visa •••• 4242 now$/);
    // Stripe's own event for the capture, arriving after, changes nothing
    await hook("payment_intent.succeeded", { object: "payment_intent", id: hold.intent, status: "succeeded", amount: 25_000, metadata: { autopay: "1", tenantId: s.acme.id, projectId: inv!.projectId, invoiceId: inv!.id } });
    expect((await itemsOf(path)).filter((i) => i.kind === "payment")).toHaveLength(1);
  });

  it("tells someone who can't pay only that a method is saved, and shows them no card anywhere", async () => {
    await saveMethod("card");
    const org = (await call(s.dana.email, "GET", T())).json as { org?: { paySaved?: boolean; payMethod?: unknown }; paySaved?: boolean; payMethod?: unknown };
    const seen = org.org ?? org;
    expect(seen).toMatchObject({ paySaved: true });
    expect(seen.payMethod).toBeUndefined();
    expect((await call(s.dana.email, "GET", `${T()}/billing/method`)).json).toMatchObject({ saved: true, method: null });
    for (const path of [`${T()}/activity`, `${T()}/workspace`, `${T()}/notifications`]) expect(JSON.stringify((await call(s.dana.email, "GET", path)).json)).not.toContain("4242");
    expect(JSON.stringify((await call(s.raj.email, "GET", `${T()}/activity`)).json)).toContain("4242");
  });

  it("texts someone who can't pay that an invoice was charged, without the card", async () => {
    await saveMethod("card");
    const texter = deps.texter as MemoryTexter;
    const me = await call(s.dana.email, "GET", "/me");
    // A new number clears consent, so agreeing comes after it
    const numbered = await call(s.dana.email, "PATCH", "/me", { version: me.json.user.version, phone: "(555) 010-2030", notify: { billing: { email: false, sms: true } } });
    expect((await call(s.dana.email, "PATCH", "/me", { version: numbered.json.version, smsConsent: true })).status).toBe(200);
    expect((await call(s.dana.email, "POST", "/me/phone/verify", {})).status).toBe(200);
    expect((await call(s.dana.email, "POST", "/me/phone/confirm", { code: /code: (\d{6})/.exec(texter.sent.at(-1)!.body)![1]! })).status).toBe(200);
    const { path, step } = await quickFix(25_000);
    expect((await issue(path, await accepted(path, step))).status).toBe(200);
    const texts = texter.sent.map((t) => t.body);
    expect(texts.some((t) => /issued INV-/.test(t))).toBe(true);
    expect(texts.join(" ")).not.toContain("4242");
  });

  it("keeps the card out of a project's Updates and an invoice's history for someone who can't pay", async () => {
    await saveMethod("card");
    const { path, step } = await quickFix(25_000);
    const draft = await accepted(path, step);
    expect((await issue(path, draft)).status).toBe(200);
    for (const url of [`${path}/stream`, `${path}/items/${draft.id}/comments`]) {
      const read = async (as: string) => JSON.stringify((await call(as, "GET", url)).json);
      expect(await read(s.raj.email)).toContain("Charged to Visa •••• 4242 now");
      const hers = await read(s.dana.email);
      expect(hers).toContain("Charged to a saved card or bank account now");
      expect(hers).not.toContain("4242");
    }
  });

  it("frees the hold and charges afresh when the reviewed total is more by a change the client initialed", async () => {
    await saveMethod("card");
    const { path, step } = await quickFix(25_000);
    const change = await call(OP, "POST", `${path}/items`, { kind: "change", title: "One more hour on the second router", fields: { cost: "$140", amount: 140 } });
    expect((await call(s.raj.email, "POST", `${path}/items/${change.json.id}/approve-change`, { version: change.json.version, initials: "PR" })).status).toBe(200);
    const draft = await accepted(path, step);
    const hold = InvoiceFields.parse(draft.fields).hold!;
    const lines = [...InvoiceFields.parse(draft.fields).lines, { text: "Extra hour approved by Priya", qty: 1, unitCents: 14_000 }];
    const reviewed = await call(OP, "PATCH", `${path}/invoices/${draft.id}`, { version: draft.version, lines });
    expect((await issue(path, reviewed.json as Item)).json.charged).toBe("charged");
    const [inv] = await invoices(path);
    expect(inv!.status).toBe("paid");
    expect(pay.released).toEqual([hold.intent]);
    expect(pay.charges.at(-1)).toMatchObject({ amountCents: 39_000 });
    expect(pay.charges.at(-1)!.hold).toBeUndefined();
    expect(InvoiceFields.parse(inv!.fields).hold!.status).toBe("released");
  });

  it("isn't charged at issue past the quote and what was agreed in writing: that total waits the usual notice", async () => {
    await saveMethod("ach");
    const { path, step } = await quickFix(25_000);
    const draft = await accepted(path, step);
    // An extra nobody initialed: nothing is debited the day it's issued
    const lines = [...InvoiceFields.parse(draft.fields).lines, { text: "Extra hour", qty: 1, unitCents: 14_000 }];
    const reviewed = await call(OP, "PATCH", `${path}/invoices/${draft.id}`, { version: draft.version, lines });
    const r = await issue(path, reviewed.json as Item);
    expect(r.status).toBe(200);
    expect(r.json.charged).toBeUndefined();
    const [inv] = await invoices(path);
    expect(inv!.status).toBe("issued");
    const f = InvoiceFields.parse(inv!.fields);
    expect(f.autopay).toMatchObject({ status: "scheduled" });
    expect(f.autopay!.on > today()).toBe(true);
    expect(pay.charges).toHaveLength(0);
    expect((await repo.listAudit(s.acme.id)).find((e) => e.action === "invoice.issued")?.summary).toMatch(/charged that day unless you choose to pay another way$/);
  });

  it("isn't charged the day it's issued until the client accepts, and then holds the draft already there", async () => {
    await saveMethod("card");
    const { path, step } = await quickFix(25_000);
    const p = (await call(OP, "GET", path)).json.project;
    expect((await call(OP, "POST", `${path}/handover`, { version: p.version, note: "Router reset" })).status).toBe(200);
    const [draft] = await invoices(path);
    await call(s.raj.email, "POST", `${path}/items/${step.id}/accept`, { version: step.version, signature: SIGN });
    expect(InvoiceFields.parse((await invoices(path))[0]!.fields).hold).toMatchObject({ amountCents: 25_000, status: "held" });
    void draft;
  });

  it("is never charged automatically before the client accepts, whoever asks, and can still be paid", async () => {
    await saveMethod("card");
    const { path, step } = await quickFix(25_000);
    const p = (await call(OP, "GET", path)).json.project;
    await call(OP, "POST", `${path}/handover`, { version: p.version, note: "Router reset" });
    const [draft] = await invoices(path);
    const r = await issue(path, draft!);
    expect(r.json.charged).toBeUndefined();
    expect(InvoiceFields.parse(r.json.fields).autopay).toBeUndefined();
    expect(InvoiceFields.parse(r.json.fields).dueDate! > today()).toBe(true);
    const charge = () => call(OP, "POST", `${path}/invoices/${draft!.id}/autopay/charge`);
    expect((await charge()).json.error).toBe("not_accepted");
    expect(await sweepOn(plusBusinessDays(today(), 3))).toEqual({});
    expect(pay.charges.filter((c) => !c.hold)).toHaveLength(0);
    // Accepted: neon1 can schedule it, with the usual notice
    expect((await call(s.raj.email, "POST", `${path}/items/${step.id}/accept`, { version: step.version, signature: SIGN })).status).toBe(200);
    expect((await charge()).json.result).toBe("scheduled");
  });

  it("charges nothing but the deposit before acceptance, a purchase or a care plan included", async () => {
    await saveMethod("card");
    const { path } = await quickFix(25_000);
    for (const type of ["progress", "reimbursement", "retainer"] as const) {
      const d = await call(OP, "POST", `${path}/invoices`, { type, lines: [{ text: "Extra", unitCents: 1_000 }] });
      expect(InvoiceFields.parse((await issue(path, d.json)).json.fields).autopay, type).toBeUndefined();
    }
  });

  it("frees the hold when a handover step added since means the issued invoice isn't charged", async () => {
    await saveMethod("card");
    const { path, step } = await quickFix();
    const draft = await accepted(path, step);
    await call(OP, "POST", `${path}/items`, { kind: "handoff", title: "Extra note" });
    const issued = InvoiceFields.parse((await issue(path, draft)).json.fields);
    expect([issued.autopay, issued.hold?.status]).toEqual([undefined, "released"]);
    expect(pay.released).toHaveLength(1);
  });

  it("doesn't charge a quick fix grown into a project before its work is accepted", async () => {
    await saveMethod("card");
    const { path } = await quickFix();
    let p = (await call(OP, "GET", path)).json.project;
    await call(OP, "POST", `${path}/handover`, { version: p.version, note: "Reset" });
    const [draft] = await invoices(path);
    await issue(path, draft!);
    p = (await call(OP, "GET", path)).json.project;
    expect((await call(OP, "POST", `${path}/grow`, { version: p.version, type: "tech_support", note: "" })).status).toBe(200);
    expect((await call(OP, "POST", `${path}/invoices/${draft!.id}/autopay/charge`)).json.error).toBe("not_accepted");
  });

  it("frees the hold when neon1 deletes the draft", async () => {
    await saveMethod("card");
    const { path, step } = await quickFix();
    const draft = await accepted(path, step);
    expect((await call(OP, "DELETE", `${path}/items/${draft.id}?version=${draft.version}`)).status).toBe(200);
    expect(pay.released).toEqual([InvoiceFields.parse(draft.fields).hold!.intent]);
  });

  it("is charged at issue when the card can't be held, and retries a decline once, three business days later", async () => {
    await saveMethod("card");
    pay.next = ["insufficient_funds", "insufficient_funds", "insufficient_funds"];
    const { path } = await quickFix(25_000);
    await call(s.raj.email, "POST", `${path}/handover/accept`, { signature: SIGN });
    let [inv] = await invoices(path);
    expect(InvoiceFields.parse(inv!.fields).hold).toBeUndefined();
    expect((await repo.listAudit(s.acme.id)).find((e) => e.action === "payment.failed")?.summary).toMatch(/couldn't be held/);
    expect((await issue(path, inv!)).json.charged).toBe("failed");
    [inv] = await invoices(path);
    expect(inv!.status).toBe("issued");
    const retryOn = plusBusinessDays(today(), 3);
    expect(InvoiceFields.parse(inv!.fields).autopay).toMatchObject({ status: "scheduled", tries: 1, on: retryOn, last: { reason: "The bank declined it for insufficient funds" } });
    expect(await sweepOn(today())).toEqual({});
    expect(await sweepOn(retryOn)).toEqual({ failed: 1 });
    [inv] = await invoices(path);
    expect(InvoiceFields.parse(inv!.fields).autopay).toMatchObject({ status: "failed", tries: 2 });
    // The client can still pay it from the invoice
    expect((await call(s.raj.email, "POST", `${path}/invoices/${inv!.id}/pay`)).status).toBe(200);
  });

  it("doesn't retry a card whose bank wants the client to confirm it", async () => {
    await saveMethod("card");
    pay.next = ["authentication_required", "authentication_required"];
    const { path } = await quickFix();
    await call(s.raj.email, "POST", `${path}/handover/accept`, { signature: SIGN });
    const [draft] = await invoices(path);
    await issue(path, draft!);
    const [inv] = await invoices(path);
    expect(InvoiceFields.parse(inv!.fields).autopay).toMatchObject({ status: "failed", last: { reason: "The card's bank asked you to confirm the charge" } });
  });

  it("charges a bank account when neon1 issues the reviewed invoice, with no hold", async () => {
    await saveMethod("ach");
    pay.next = ["processing"];
    const { path, step } = await quickFix(25_000);
    const draft = await accepted(path, step);
    expect(InvoiceFields.parse(draft.fields).hold).toBeUndefined();
    expect(pay.charges).toHaveLength(0);
    expect((await issue(path, draft)).json.charged).toBe("started");
    expect(pay.charges[0]).toMatchObject({ kind: "ach", amountCents: 25_000 });
  });
});


describe("other invoices", () => {
  it("are charged three business days after they're issued, and say so", async () => {
    await saveMethod("card");
    const { path, invoice } = await projectInvoice();
    const on = plusBusinessDays(today(), 3);
    expect(InvoiceFields.parse(invoice.fields)).toMatchObject({ dueDate: on, autopay: { status: "scheduled", on, method: "Visa •••• 4242" } });
    expect((await repo.listAudit(s.acme.id)).find((e) => e.action === "invoice.issued")?.summary).toMatch(/Visa •••• 4242 is charged that day unless you choose to pay another way$/);
    expect(await sweepOn(plusBusinessDays(today(), 2))).toEqual({});
    expect(await sweepOn(on)).toEqual({ charged: 1 });
    expect((await invoices(path))[0]!.status).toBe("paid");
    // A second pass that day charges nothing more
    expect(await sweepOn(on)).toEqual({});
    expect(pay.charges).toHaveLength(1);
  });

  it("from a bank account clear days later, or bounce and are tried once more", async () => {
    await saveMethod("ach");
    pay.next = ["processing"];
    const { path, invoice } = await projectInvoice();
    const on = plusBusinessDays(today(), 3);
    expect(await sweepOn(on)).toEqual({ started: 1 });
    let inv = (await invoices(path))[0]!;
    expect(InvoiceFields.parse(inv.fields).autopay?.status).toBe("started");
    // Nobody can start paying the same money twice meanwhile
    expect((await call(s.raj.email, "POST", `${path}/invoices/${inv.id}/pay`)).json.error).toBe("clearing");
    const meta = { autopay: "1", tenantId: s.acme.id, projectId: invoice.projectId, invoiceId: invoice.id };
    await hook("payment_intent.payment_failed", { object: "payment_intent", id: "pi_test_1", status: "requires_payment_method", amount: 120_000, payment_method_types: ["us_bank_account"], last_payment_error: { code: "insufficient_funds" }, metadata: meta });
    inv = (await invoices(path))[0]!;
    expect(InvoiceFields.parse(inv.fields).autopay).toMatchObject({ status: "scheduled", tries: 1 });
    expect((await repo.getItem(s.acme.id, invoice.projectId, stripePaymentId(s.acme.id, "pi_test_1")))?.status).toBe("failed");
    pay.next = ["processing"];
    const retry = InvoiceFields.parse(inv.fields).autopay!.on;
    expect(await sweepOn(retry)).toEqual({ started: 1 });
    await hook("payment_intent.succeeded", { object: "payment_intent", id: "pi_test_2", status: "succeeded", amount: 120_000, payment_method_types: ["us_bank_account"], metadata: meta });
    inv = (await invoices(path))[0]!;
    expect(inv.status).toBe("paid");
    expect(InvoiceFields.parse(inv.fields).autopay?.status).toBe("done");
  });

  it("aren't charged when the client chooses to pay another way", async () => {
    await saveMethod("card");
    const { path, invoice } = await projectInvoice();
    const off = await call(s.dana.email, "POST", `${path}/invoices/${invoice.id}/autopay/off`);
    expect(off.status).toBe(200);
    expect(InvoiceFields.parse(off.json.fields).autopay).toMatchObject({ status: "off", off: { why: "another_way" } });
    // Without its charge it's due on the agreement's 15 days, not the charge day
    expect(InvoiceFields.parse(invoice.fields).dueDate).toBe(plusBusinessDays(today(), 3));
    expect(InvoiceFields.parse(off.json.fields).dueDate).toBe(plusDays(today(), 15));
    expect(await sweepOn(plusBusinessDays(today(), 5))).toEqual({});
    expect(pay.charges).toHaveLength(0);
    // neon1 can't charge it after all
    expect((await call(OP, "POST", `${path}/invoices/${invoice.id}/autopay/charge`)).json.error).toBe("another_way");
  });

  it("leave deposits to be paid from the invoice", async () => {
    await saveMethod("card");
    const { invoice } = await projectInvoice("deposit");
    expect(InvoiceFields.parse(invoice.fields).autopay).toBeUndefined();
  });

  it("wait while everything left is disputed", async () => {
    await saveMethod("card");
    const { path, invoice } = await projectInvoice();
    expect((await call(s.raj.email, "POST", `${path}/invoices/${invoice.id}/dispute`, { version: invoice.version, cents: 120_000, reason: "The second site wasn't moved" })).status).toBeLessThan(300);
    expect(await sweepOn(plusBusinessDays(today(), 3))).toEqual({ waiting: 1 });
    expect(pay.charges).toHaveLength(0);
  });

  it("are paid another way once the method is removed", async () => {
    const m = await saveMethod("card");
    const { path, invoice } = await projectInvoice();
    expect((await call(s.dana.email, "DELETE", `${T()}/billing/method`)).status).toBe(403);
    expect((await call(s.raj.email, "DELETE", `${T()}/billing/method`)).status).toBe(200);
    expect(pay.detached).toEqual([m.id]);
    expect((await repo.getTenant(s.acme.id))!.payMethod).toBeUndefined();
    expect(InvoiceFields.parse((await repo.getItem(s.acme.id, invoice.projectId, invoice.id))!.fields).autopay).toMatchObject({ status: "off", off: { why: "removed" } });
    expect(InvoiceFields.parse((await repo.getItem(s.acme.id, invoice.projectId, invoice.id))!.fields).dueDate).toBe(plusDays(today(), 15));
    expect(await sweepOn(plusBusinessDays(today(), 3))).toEqual({});
    void path;
  });

  it("issued without a method are charged three business days after neon1 asks, and the client is told", async () => {
    const { path, invoice } = await projectInvoice();
    expect(InvoiceFields.parse(invoice.fields).autopay).toBeUndefined();
    await saveMethod("card");
    const r = await call(OP, "POST", `${path}/invoices/${invoice.id}/autopay/charge`);
    const on = plusBusinessDays(today(), 3);
    expect(r.json.result).toBe("scheduled");
    expect(pay.charges).toHaveLength(0);
    expect(InvoiceFields.parse(r.json.invoice.fields)).toMatchObject({ dueDate: on, autopay: { status: "scheduled", on } });
    expect((await repo.listAudit(s.acme.id)).find((e) => e.action === "invoice.autopay_set")?.summary).toContain("$1,200");
    // Asking again doesn't bring the day forward
    expect((await call(OP, "POST", `${path}/invoices/${invoice.id}/autopay/charge`)).json.error).toBe("scheduled");
    expect(await sweepOn(today())).toEqual({});
    expect(await sweepOn(on)).toEqual({ charged: 1 });
    // The client can't charge themselves this way
    expect((await call(s.raj.email, "POST", `${path}/invoices/${invoice.id}/autopay/charge`)).status).toBe(403);
  });

  it("aren't tried again on the method that failed, only on a replaced one", async () => {
    await saveMethod("card");
    pay.next = ["insufficient_funds", "insufficient_funds"];
    const { path, invoice } = await projectInvoice();
    const first = plusBusinessDays(today(), 3);
    await sweepOn(first);
    await sweepOn(plusBusinessDays(first, 3));
    expect(InvoiceFields.parse((await invoices(path))[0]!.fields).autopay).toMatchObject({ status: "failed", tries: 2 });
    expect((await call(OP, "POST", `${path}/invoices/${invoice.id}/autopay/charge`)).json.error).toBe("tried");
    expect(pay.charges).toHaveLength(2);
    await saveMethod("ach");
    pay.next = ["processing"];
    expect((await call(OP, "POST", `${path}/invoices/${invoice.id}/autopay/charge`)).json.result).toBe("started");
  });
});


describe("a client who is locked out", () => {
  it("waits for neon1 when its day passed while the organization was turned off", async () => {
    await saveMethod("card");
    const { invoice } = await projectInvoice();
    const due = InvoiceFields.parse(invoice.fields).autopay!.on;
    const later = plusBusinessDays(due, 2);
    expect((await call(OP, "POST", `/orgs/${s.acme.id}/off`, {})).status).toBe(200);
    vi.useFakeTimers({ toFake: ["Date"] });
    try {
      vi.setSystemTime(new Date(`${later}T14:00:00Z`));
      expect((await call(OP, "POST", `/orgs/${s.acme.id}/on`, {})).status).toBe(200);
      const before = pay.charges.length;
      await sweepOn(later);
      expect(pay.charges).toHaveLength(before);
      expect(InvoiceFields.parse((await repo.getItem(s.acme.id, invoice.projectId, invoice.id))!.fields).autopay).toMatchObject({ status: "scheduled", held: expect.any(String) });
    } finally {
      vi.useRealTimers();
    }
  });

  it("can still stop, dispute, and remove the card while suspended, and isn't charged while turned off or paused", async () => {
    await saveMethod("card");
    const { path, invoice } = await projectInvoice();
    const on = plusBusinessDays(today(), 3);
    const t = (await repo.getTenant(s.acme.id))!;
    await repo.table.write([repo.tenantOp({ ...t, off: { at: new Date().toISOString(), by: "op" } as never, version: t.version + 1 }, { version: t.version })]);
    expect(await sweepOn(on)).toEqual({ waiting: 1 });
    expect((await call(OP, "POST", `${path}/invoices/${invoice.id}/autopay/charge`, {})).status).toBe(409);
    const off = (await repo.getTenant(s.acme.id))!;
    await repo.table.write([repo.tenantOp({ ...off, off: undefined, suspended: { at: new Date().toISOString(), by: "op", why: "super" } as never, version: off.version + 1 }, { version: off.version })]);
    expect((await call(s.dana.email, "POST", `${path}/invoices/${invoice.id}/autopay/off`)).status).toBe(200);
    expect((await call(s.raj.email, "DELETE", `${T()}/billing/method`)).status).toBe(200);
    expect(pay.charges).toHaveLength(0);
  });

  it("isn't charged while 1NEON is paused", async () => {
    forgetPause();
    await saveMethod("card");
    await projectInvoice();
    expect((await call(OP, "PUT", "/platform/pause", { on: true, note: "Back soon." })).status).toBe(200);
    expect(await sweepOn(plusBusinessDays(today(), 3))).toEqual({ waiting: 1 });
    expect(pay.charges).toHaveLength(0);
    forgetPause();
  });

  it("is told when a failed charge is tried again, and how to stop it", async () => {
    await saveMethod("card");
    pay.next = ["failed"];
    await projectInvoice();
    await sweepOn(plusBusinessDays(today(), 3));
    const said = (await repo.listAudit(s.acme.id)).find((e) => e.action === "payment.failed")!;
    const mail = noticeEmail({ action: said.action, summary: said.summary, orgName: "Harborline", trial: false, by: "the payment page", url: "https://example.invalid" } as never);
    expect(JSON.stringify(mail)).toMatch(/tried again on .*choose Pay another way/);
  });
});


describe("a charge that came due while 1NEON was paused", () => {
  it("waits for neon1 to charge it instead of running when the pause ends", async () => {
    await saveMethod();
    const { path, invoice } = await projectInvoice();
    const ago = (d: number) => new Date(Date.now() - d * 86_400_000).toISOString();
    const pid = path.split("/").at(-1)!;
    const i = (await repo.getItem(s.acme.id, pid, invoice.id))!;
    const f = i.fields as { autopay: object };
    await repo.table.write([repo.itemOp({ ...i, fields: { ...i.fields, issuedAt: ago(20), autopay: { ...f.autopay, on: ago(5).slice(0, 10) } }, version: i.version + 1 }, { version: i.version })]);
    await repo.table.write([{ put: { PK: "CONFIG", SK: "PAUSE", spans: [{ from: ago(10), to: ago(1) }] }, guard: { always: true } }]);
    forgetPause();

    expect(await sweepOn(today())).toMatchObject({ waiting: 1 });
    expect((await invoices(path))[0]!.fields.autopay).toMatchObject({ status: "scheduled", held: expect.any(String) });
    expect(await sweepOn(today())).toMatchObject({ waiting: 1 });

    const charged = await call(OP, "POST", `${path}/invoices/${invoice.id}/autopay/charge`, {});
    // It gets a new day, with the usual notice, never a charge on the spot
    expect(charged.json.result).toBe("scheduled");
    expect(charged.json.invoice.fields.autopay.on > today()).toBe(true);
    expect(charged.json.invoice.fields.autopay.held).toBeUndefined();
  });
});


describe("a quick fix accepted after its charge day", () => {
  it("shows a new day first, with the usual notice", async () => {
    const m = await saveMethod();
    const { path, step } = await quickFix();
    const d = await call(OP, "POST", `${path}/invoices`, { type: "final" });
    const issued = await call(OP, "POST", `${path}/invoices/${d.json.id}/issue`, { version: d.json.version });
    const pid = path.split("/").at(-1)!;
    const i = (await repo.getItem(s.acme.id, pid, issued.json.id))!;
    const ago = plusDays(today(), -5);
    await repo.table.write([repo.itemOp({ ...i, fields: { ...i.fields, autopay: { on: ago, method: "card", pm: m.id, status: "scheduled", tries: 0 } }, version: i.version + 1 }, { version: i.version })]);
    await call(s.raj.email, "POST", `${path}/items/${step.id}/accept`, { version: step.version, signature: SIGN });
    expect(await sweepOn(today())).toMatchObject({ waiting: 1 });
    expect(((await invoices(path))[0]!.fields.autopay as { on: string }).on > today()).toBe(true);
  });
});

describe("an accepted fix that ends afterwards", () => {
  it("keeps its scheduled charge", () => {
    const step = { id: "h", kind: "handoff", status: "done", title: "h", createdAt: "", fields: { accepted: { at: "2026-12-01" } } };
    const fix = { template: "quick_fix", ended: { at: "2026-12-02" } };
    expect(awaitsAcceptance(fix, [step] as never, "final")).toBe(false);
    expect(awaitsAcceptance(fix, [{ ...step, fields: {} }] as never, "final")).toBe(true);
  });
});

describe("a quick fix that grew and is accepted after its charge day", () => {
  it("shows a new day first, with the usual notice", async () => {
    const m = await saveMethod();
    const { path, step } = await quickFix();
    const d = await call(OP, "POST", `${path}/invoices`, { type: "final" });
    const issued = await call(OP, "POST", `${path}/invoices/${d.json.id}/issue`, { version: d.json.version });
    const i = (await repo.getItem(s.acme.id, path.split("/").at(-1)!, issued.json.id))!;
    await repo.table.write([repo.itemOp({ ...i, fields: { ...i.fields, autopay: { on: plusDays(today(), -5), method: "card", pm: m.id, status: "scheduled", tries: 0 } }, version: i.version + 1 }, { version: i.version })]);
    const p = (await call(OP, "GET", path)).json.project;
    expect((await call(OP, "POST", `${path}/grow`, { version: p.version, type: "tech_support", note: "" })).status).toBeLessThan(300);
    const cur = (await itemsOf(path)).find((x) => x.id === step.id)!;
    await call(s.raj.email, "POST", `${path}/items/${step.id}/accept`, { version: cur.version, signature: SIGN });
    expect(await sweepOn(today())).toMatchObject({ waiting: 1 });
    expect(((await invoices(path))[0]!.fields.autopay as { on: string }).on > today()).toBe(true);
  });
});

describe("refunds with sales tax or typed by hand", () => {
  const option = async (path: string, dollars: number) => {
    const o = (await call(OP, "POST", `${path}/items`, { kind: "option", title: `$${dollars}`, status: "proposed", fields: { pricing: "fixed", cost: `$${dollars} fixed`, depositPercent: 0 } })).json as Item;
    await call(OP, "POST", `${path}/proposals`, {});
    const cur = (await itemsOf(path)).find((x) => x.id === o.id)!;
    expect((await call(s.raj.email, "POST", `${path}/items/${o.id}/approve`, { version: cur.version, reason: "Changed the plan", signature: SIGN })).status).toBe(201);
  };
  const paid = async () => {
    const p = await call(OP, "POST", `${T()}/projects`, { name: "Taxed", template: "blank" });
    const path = `${T()}/projects/${p.json.id}`;
    await option(path, 1000);
    const d = (await call(OP, "POST", `${path}/invoices`, { type: "final" })).json;
    const taxed = (await call(OP, "PATCH", `${path}/invoices/${d.id}`, { version: d.version, taxCents: 8_000 })).json;
    const inv = (await call(OP, "POST", `${path}/invoices/${d.id}/issue`, { version: taxed.version })).json as Item;
    expect((await call(OP, "POST", `${path}/invoices/${inv.id}/payments`, { amountCents: 108_000, method: "check", ref: "1", receivedAt: today() })).status).toBeLessThan(300);
    await option(path, 700);
    return { path, inv };
  };
  it("is a discount when neon1 says so, even for the amount owed back", async () => {
    const { path, inv } = await paid();
    const d = await call(OP, "POST", `${path}/invoices`, { type: "credit", appliesTo: inv.id, refund: false, lines: [{ text: "Discount", unitCents: 30_000 }] });
    expect(d.json.fields).toMatchObject({ taxCents: 2_400 });
    expect(d.json.fields.refund).toBeUndefined();
    const i = await call(OP, "POST", `${path}/invoices/${d.json.id}/issue`, { version: d.json.version });
    expect(i.status).toBe(200);
  });
  it("leaves no tax owed when discounts come to more than the work", async () => {
    const { path, inv } = await paid();
    const d = await call(OP, "POST", `${path}/invoices`, { type: "credit", appliesTo: inv.id, refund: false, lines: [{ text: "Discount", unitCents: 80_000 }] });
    expect(d.json.fields.taxCents).toBe(6_400);
    await call(OP, "POST", `${path}/invoices/${d.json.id}/issue`, { version: d.json.version });
    const back = await call(OP, "POST", `${path}/invoices`, { type: "credit", appliesTo: inv.id, refund: true });
    // $1,000 billed, $800 off: the $200 still asked for is the refund, with its tax
    expect(back.json.fields).toMatchObject({ refund: true, taxCents: 1_600 });
  });
  for (const [name, body] of [["suggested", {}], ["typed", { lines: [{ text: "Refund", unitCents: 30_000 }] }]] as const) {
    it(`a ${name} refund carries its tax and is given once`, async () => {
      const { path, inv } = await paid();
      const d = await call(OP, "POST", `${path}/invoices`, { type: "credit", appliesTo: inv.id, refund: true, ...body });
      expect(d.json.fields).toMatchObject({ refund: true, taxCents: 2_400 });
      expect((await call(OP, "POST", `${path}/invoices/${d.json.id}/issue`, { version: d.json.version })).status).toBe(200);
      expect((await call(OP, "POST", `${path}/invoices`, { type: "credit", appliesTo: inv.id, refund: true })).json.error).toBe("no_lines");
      const again = await call(OP, "POST", `${path}/invoices`, { type: "credit", appliesTo: inv.id, refund: true, lines: [{ text: "Refund", unitCents: 30_000 }] });
      expect((await call(OP, "POST", `${path}/invoices/${again.json.id}/issue`, { version: again.json.version })).json.error).toBe("already_given");
    });
  }
});


describe("a grown quick fix whose revised proposal is approved after its charge day", () => {
  it("shows a new day first, with the usual notice", async () => {
    const m = await saveMethod();
    const { path } = await quickFix();
    const d = await call(OP, "POST", `${path}/invoices`, { type: "final" });
    const issued = await call(OP, "POST", `${path}/invoices/${d.json.id}/issue`, { version: d.json.version });
    const pid = path.split("/").at(-1)!, i = (await repo.getItem(s.acme.id, pid, issued.json.id))!;
    // Issued a few days ago, with its day gone by
    const was = new Date(Date.now() - 6 * 864e5).toISOString();
    await repo.table.write([repo.itemOp({ ...i, createdAt: was, fields: { ...i.fields, issuedAt: was, autopay: { on: plusDays(today(), -5), method: "card", pm: m.id, status: "scheduled", tries: 0 } }, version: i.version + 1 }, { version: i.version })]);
    const p = (await call(OP, "GET", path)).json.project;
    expect((await call(OP, "POST", `${path}/grow`, { version: p.version, type: "tech_support", note: "" })).status).toBeLessThan(300);
    const o = (await call(OP, "POST", `${path}/items`, { kind: "option", title: "More work", status: "proposed", fields: { pricing: "fixed", cost: "$400 fixed", depositPercent: 0 } })).json as Item;
    await call(OP, "POST", `${path}/proposals`, {});
    const cur = (await itemsOf(path)).find((x) => x.id === o.id)!;
    expect((await call(s.raj.email, "POST", `${path}/items/${o.id}/approve`, { version: cur.version, reason: "It grew", signature: SIGN })).status).toBe(201);
    const taken = pay.charges.length;
    await sweepOn(today());
    expect(pay.charges).toHaveLength(taken);
    expect(((await invoices(path)).find((x) => x.id === i.id)!.fields.autopay as { on: string }).on > today()).toBe(true);
  });
});

describe("a charge Stripe refuses outright", () => {
  const refuse = (status: number) => { pay.charge = async () => { throw Object.assign(new Error("refused"), { status }); }; };
  const state = async (path: string) => InvoiceFields.parse((await invoices(path))[0]!.fields).autopay!;

  it("stops after the second time, and neon1 is told", async () => {
    await saveMethod();
    const { path } = await projectInvoice();
    const on = (await state(path)).on;
    refuse(400);
    await sweepOn(on);
    expect(await state(path)).toMatchObject({ status: "scheduled", refusals: 1 });
    await sweepOn(on);
    expect(await state(path)).toMatchObject({ status: "failed", refusals: 2 });
    expect((await repo.listAudit(s.acme.id)).filter((e) => e.action === "payment.failed")).toHaveLength(1);
    expect((deps.mailer as MemoryMailer).sent.filter((m) => m.subject.includes("Charge refused by Stripe"))).toHaveLength(1);
  });

  it("keeps waiting when it's neon1's own key, and says so", async () => {
    await saveMethod();
    const { path } = await projectInvoice();
    const on = (await state(path)).on;
    refuse(401);
    for (let n = 0; n < 3; n++) await sweepOn(on);
    expect(await state(path)).toMatchObject({ status: "scheduled" });
    expect((deps.mailer as MemoryMailer).sent.some((m) => m.subject.includes("Stripe refuses 1NEON's key"))).toBe(true);
  });
});

describe("a charge's state and the notice of it", () => {
  const state = async (path: string) => InvoiceFields.parse((await invoices(path))[0]!.fields).autopay!;
  const notices = async (action: string) => (await repo.listAudit(s.acme.id)).filter((e) => e.action === action);
  /** Refuses any write that carries this notice */
  const refuseNotice = (action: string) => {
    const table = repo.table, write = table.write.bind(table);
    return vi.spyOn(table, "write").mockImplementation(async (ops) => {
      if (ops.some((op) => "put" in op && op.put.action === action)) throw new Error("write refused");
      return write(ops);
    });
  };
  const expired = async () => {
    const t = (await repo.getTenant(s.acme.id))!;
    await repo.table.write([repo.tenantOp({ ...t, payMethod: { ...t.payMethod!, expYear: 2020 }, version: t.version + 1 }, { version: t.version })]);
  };
  const cases = [
    { name: "turned off for an expired card", action: "invoice.autopay_off", status: "off", before: expired },
    { name: "a decline with no payment at Stripe", action: "payment.failed", status: "scheduled", before: async () => { pay.charge = async () => ({ status: "failed", code: "card_declined" }) as never; } },
    { name: "a second outright refusal", action: "payment.failed", status: "failed", before: async (on: string) => {
      pay.charge = async () => { throw Object.assign(new Error("refused"), { status: 400 }); };
      await sweepOn(on);
    } },
  ];

  for (const c of cases) it(`are saved together or not at all: ${c.name}`, async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    await saveMethod();
    const { path } = await projectInvoice();
    const on = (await state(path)).on;
    await c.before(on);
    const was = await state(path);
    const refused = refuseNotice(c.action);
    await sweepOn(on);
    expect(await notices(c.action)).toHaveLength(0);
    // Nothing of the outcome is saved: the invoice is as it was, or still marked as being charged
    expect([was.status, "charging"]).toContain((await state(path)).status);
    refused.mockRestore();
    // A try left unanswered is looked up once it has stood long enough
    await sweepAutopay({ repo, d: deps, cfg: deps.cfg }, new Date(`${on}T16:00:00Z`), { only: (await repo.getTenant(s.acme.id))! });
    expect((await state(path)).status).toBe(c.status);
    expect(await notices(c.action)).toHaveLength(1);
    vi.restoreAllMocks();
  });
});

describe("credits, free accounts, and money on its way", () => {
  const pending = async (invoice: Item, path: string) => {
    expect((await call(s.raj.email, "POST", `${path}/invoices/${invoice.id}/pay`, {})).status).toBe(200);
    const session = pay.sessions.at(-1)!;
    const event = (type: string, status: string) => hook(type, { object: "checkout.session", id: session.id, payment_status: status, amount_total: session.amountCents, payment_intent: "pi_bank", metadata: session.metadata });
    expect((await event("checkout.session.completed", "unpaid")).status).toBe(200);
    return () => event("checkout.session.async_payment_succeeded", "paid");
  };
  const credit = async (path: string, invoice: Item, unitCents: number, ref?: string) => (await call(OP, "POST", `${path}/invoices`, { type: "credit", appliesTo: invoice.id, refund: false, lines: [{ text: "Discount", unitCents, ref }] })).json as Item;

  it("won't credit what a bank payment is about to pay, and will once it clears", async () => {
    const { path, invoice } = await projectInvoice();
    const clear = await pending(invoice, path);
    const c = await credit(path, invoice, 20_000);
    const issue = () => call(OP, "POST", `${path}/invoices/${c.id}/issue`, { version: c.version });
    expect((await issue()).json.error).toBe("money_moving");
    expect((await clear()).status).toBe(200);
    expect((await issue()).status).toBe(200);
  });

  it("a discount never carries an earlier credit's reference", async () => {
    const { path, invoice } = await projectInvoice();
    const first = await credit(path, invoice, 1_000);
    const second = await credit(path, invoice, 2_000, first.id);
    expect(InvoiceFields.parse(second.fields).lines[0]!.ref).toBeUndefined();
    const edited = await call(OP, "PATCH", `${path}/invoices/${second.id}`, { version: second.version, lines: [{ text: "Discount", unitCents: 3_000, ref: invoice.id }] });
    expect(InvoiceFields.parse(edited.json.fields).lines[0]!.ref).toBeUndefined();
  });

  it("a free account gets no invoice or quote it has no way to pay", async () => {
    const free = `/t/${s.calder.id}`;
    const fix = await call(OP, "POST", `${free}/projects`, { name: "Free", template: "quick_fix" });
    expect((await call(OP, "POST", `${free}/projects/${fix.json.id}/quote`, { title: "Fix", pricing: "fixed", priceCents: 10_000 })).json.error).toBe("promote_first");
    const p = await call(OP, "POST", `${free}/projects`, { name: "Free too", template: "blank" });
    const at = `${free}/projects/${p.json.id}`;
    const d = await call(OP, "POST", `${at}/invoices`, { type: "final", lines: [{ text: "Work", unitCents: 1_000 }] });
    expect((await call(OP, "POST", `${at}/invoices/${d.json.id}/issue`, { version: d.json.version })).json.error).toBe("promote_first");
  });

  it("an organization isn't archived while money is on its way, and money for one deleted is told to neon1", async () => {
    const { path, invoice } = await projectInvoice();
    const clear = await pending(invoice, path);
    const t = (await repo.getTenant(s.acme.id))!;
    expect((await call(OP, "POST", `/orgs/${t.id}/archive`, { confirm: t.name, request: "Asked by email", days: 3 })).status).toBe(409);
    // Gone some other way, with its receipt left
    await repo.table.write([{ delete: { PK: `T#${t.id}#P#${invoice.projectId}`, SK: `ITEM#${invoice.id}` } }, { put: { PK: "DELETED", SK: t.id, name: t.name }, guard: { always: true } }]);
    expect((await clear()).status).toBe(200);
    const told = () => (deps.mailer as MemoryMailer).sent.filter((m) => m.subject.includes("Payment for deleted records"));
    expect(told()).toHaveLength(1);
    // Another environment's organization isn't this one's news
    await repo.table.write([{ delete: { PK: "DELETED", SK: t.id } }]);
    await clear();
    expect(told()).toHaveLength(1);
  });
});


describe("money in a deleted project, and on a client's card", () => {
  const accepted = async () => {
    await saveMethod();
    const { path, step } = await quickFix();
    expect((await call(s.raj.email, "POST", `${path}/items/${step.id}/accept`, { version: step.version, signature: SIGN })).status).toBe(200);
    expect(pay.holds.size).toBe(1);
    return path;
  };
  const settleSeed = async () => {
    for (const p of await repo.listProjects(s.acme.id)) for (const i of await repo.listItems(s.acme.id, p.id))
      if (i.kind === "invoice" && i.status === "issued") await repo.saveItem({ ...i, status: "void", version: i.version + 1 }, { version: i.version });
  };
  const trash = async (path: string) => {
    const p = (await repo.getProject(s.acme.id, path.split("/").at(-1)!))!;
    await repo.saveProject({ ...p, deletedAt: new Date().toISOString(), version: p.version + 1 }, { version: p.version });
  };
  const downgrade = () => call(OP, "POST", `/orgs/${s.acme.id}/downgrade`, {});

  it("a hold on a card waits for neon1 before a downgrade, and a deleted project's invoices hold nothing up", async () => {
    await settleSeed();
    const path = await accepted();
    expect((await downgrade()).json).toMatchObject({ error: "money_moving" });
    await trash(path);
    expect((await downgrade()).status).toBe(200);
  });

  it("archiving lets go of a hold left in a deleted project, which nobody could open to do it", async () => {
    const path = await accepted(), t = (await repo.getTenant(s.acme.id))!;
    const archive = () => call(OP, "POST", `/orgs/${t.id}/archive`, { confirm: t.name, request: "Asked by email", days: 3 });
    expect((await archive()).json).toMatchObject({ error: "money_moving" });
    await trash(path);
    expect((await archive()).status).toBe(201);
    expect(pay.released).toHaveLength(1);
  });

  it("a hold whose last day has passed holds nothing up, even on a void invoice that still says held", async () => {
    await settleSeed();
    const path = await accepted(), i = (await invoices(path))[0]!, f = InvoiceFields.parse(i.fields);
    const say = async (until: string) => { const on = (await repo.getItem(s.acme.id, i.projectId, i.id))!; await repo.saveItem({ ...on, status: "void", fields: { ...on.fields, hold: { ...f.hold!, until } }, version: on.version + 1 }, { version: on.version }); };
    await say(plusDays(today(), 2));
    expect((await downgrade()).json.message).toMatch(/Wait until/);
    await say(plusDays(today(), -1));
    expect((await downgrade()).status).toBe(200);
  });

  it("archiving a deleted project's invoice whose charge went through unheard records it first", async () => {
    const path = await accepted(), i = (await invoices(path))[0]!, t = (await repo.getTenant(s.acme.id))!, held = InvoiceFields.parse(i.fields).hold!;
    expect((await call(OP, "POST", `${path}/invoices/${i.id}/issue`, { version: i.version })).status).toBe(200);
    // As it stood when Stripe's answer was lost
    const on = (await repo.getItem(s.acme.id, i.projectId, i.id))!, f = InvoiceFields.parse(on.fields);
    for (const x of await repo.listItems(s.acme.id, i.projectId)) if (x.kind === "payment") await repo.table.write([{ delete: { PK: `T#${s.acme.id}#P#${i.projectId}`, SK: `ITEM#${x.id}` } }]);
    await repo.saveItem({ ...on, status: "issued", fields: { ...on.fields, hold: held, autopay: { ...f.autopay!, asked: { key: "lost", customer: "cus_x" }, status: "charging", since: new Date(Date.now() - 864e5).toISOString() } }, version: on.version + 1 }, { version: on.version });
    await trash(path);
    const r = await call(OP, "POST", `/orgs/${t.id}/archive`, { confirm: t.name, request: "Asked by email", days: 3 });
    expect(r.json.error).toBe("charge_found");
    expect(pay.released).toHaveLength(0);
    expect((await repo.listItems(s.acme.id, i.projectId)).filter((x) => x.kind === "payment")).toHaveLength(1);
  });
});

describe("a discount drafted before discounts stopped naming other credits", () => {
  it("is new money off once issued", async () => {
    const { path, invoice } = await projectInvoice();
    const make = async () => (await call(OP, "POST", `${path}/invoices`, { type: "credit", appliesTo: invoice.id, refund: false, lines: [{ text: "Discount", unitCents: 1_000 }] })).json as Item;
    const first = await make(), old = await make();
    const f = InvoiceFields.parse(old.fields);
    await repo.saveItem({ ...old, fields: { ...f, lines: [{ ...f.lines[0]!, ref: first.id }] }, version: old.version + 1 }, { version: old.version });
    const issued = await call(OP, "POST", `${path}/invoices/${old.id}/issue`, { version: old.version + 1 });
    expect(issued.status).toBe(200);
    expect(InvoiceFields.parse(issued.json.fields).lines[0]!.ref).toBeUndefined();
  });
});
