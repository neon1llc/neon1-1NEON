// apps/api/src/money-edges.test.ts - Money at its edges: a payment that lands on a void invoice, a bank taking back a
// payment after part of it was already sent back, and the day a payment is dated. Memory store, synthetic data.


import { AUTOPAY_TEXT, InvoiceFields, balanceOf, sha256Hex, type Item } from "@1neon/domain";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "./app.ts";
import { sweepAutopay } from "./charges.ts";
import { MemoryPayments, readEvent } from "./payments.ts";
import { seed } from "./seed.ts";
import { sweepMissedPayments } from "./settle.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const OP = "pradeep@neon1.tech";
const cfg = { env: "local" as const, publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true };
let repo: Repo, app: ReturnType<typeof createApp>, s: Awaited<ReturnType<typeof seed>>, payments: MemoryPayments, mailer: MemoryMailer, inv: Item, path: string, n = 0;

async function call(as: string, method: string, at: string, body?: unknown) {
  const r = await app.request(`/1NEON/api${at}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  return { status: r.status, json: text ? JSON.parse(text) : undefined };
}
/** One notice from Stripe, signed as Stripe signs it */
async function notice(type: string, object: unknown) {
  const { body, header } = await payments.sign({ id: `evt_${++n}`, type, data: { object } });
  return (await app.request("/1NEON/api/billing/stripe", { method: "POST", headers: { "stripe-signature": header }, body })).status;
}
const items = () => repo.listItems(s.acme.id, inv.projectId);
const invoice = async () => (await items()).find((i) => i.id === inv.id)!;
const paid = async () => (await items()).filter((i) => i.kind === "payment" && i.fields.invoiceId === inv.id);

/** The client opens Stripe's page for the invoice and pays the whole $2,250 by card */
async function pays() {
  expect((await call(s.raj.email, "POST", `${path}/invoices/${inv.id}/pay`, {})).status).toBe(200);
  const page = payments.sessions.at(-1)!;
  payments.intents.set("pi_1", page.metadata);
  return notice("checkout.session.completed", { object: "checkout.session", id: page.id, amount_total: page.amountCents, payment_status: "paid", payment_intent: "pi_1", payment_method_types: ["card"], metadata: page.metadata });
}

beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  payments = new MemoryPayments();
  mailer = new MemoryMailer();
  app = createApp({ cfg, repo, directory: new MemoryDirectory(), mailer, texter: new MemoryTexter(), storage: new MemoryStorage(), payments });
  const p = (await repo.listProjects(s.acme.id)).find((x) => x.key === "FLOW-1")!;
  path = `/t/${p.tenantId}/projects/${p.id}`;
  const all = () => repo.listItems(p.tenantId, p.id);
  const b = (await all()).find((i) => i.kind === "option" && i.title.startsWith("B."))!;
  expect((await call(s.raj.email, "POST", `${path}/items/${b.id}/approve`, { version: b.version, signature: { typedName: "Priya Raman", consent: true } })).status).toBe(201);
  const d = (await all()).find((i) => i.kind === "invoice")!;
  inv = (await call(OP, "POST", `${path}/invoices/${d.id}/issue`, { version: d.version })).json;
});
afterEach(() => vi.useRealTimers());


describe("a payment that lands on a void invoice", () => {
  it("is recorded, never called paid in full, and neon1 is told to give it back", async () => {
    const it0 = await invoice();
    // The page stayed open at Stripe while the invoice was voided
    expect((await call(s.raj.email, "POST", `${path}/invoices/${inv.id}/pay`, {})).status).toBe(200);
    await repo.table.write([repo.itemOp({ ...it0, status: "void", version: it0.version + 1 }, { version: it0.version })]);
    const page = payments.sessions.at(-1)!;
    expect(await notice("checkout.session.completed", { object: "checkout.session", id: page.id, amount_total: page.amountCents, payment_status: "paid", payment_intent: "pi_1", payment_method_types: ["card"], metadata: page.metadata })).toBe(200);
    expect(await paid()).toMatchObject([{ status: "done", fields: { amountCents: 225_000 } }]);
    expect((await invoice()).status).toBe("void");
    const said = (await repo.listAudit(s.acme.id)).find((a) => a.action === "payment.received")!;
    expect(said.summary).not.toMatch(/paid in full/);
    expect(said.summary).toMatch(/void/);
    expect(mailer.sent.filter((m) => m.to.includes(OP) && /void/i.test(m.subject))).toHaveLength(1);
  });
});


describe("a bank taking back a payment after part of it was sent back", () => {
  it("leaves the client owing what they were sent as well as what the invoice still asks", async () => {
    expect(await pays()).toBe(200);
    // A $400 credit on the paid invoice, and its money recorded as sent back by check
    const draft = (await call(OP, "POST", `${path}/invoices`, { type: "credit", appliesTo: inv.id, lines: [{ text: "Goodwill", unitCents: -40_000 }] })).json as Item;
    expect(draft.id, JSON.stringify(draft)).toBeTruthy();
    expect((await call(OP, "POST", `${path}/invoices/${draft.id}/issue`, { version: draft.version })).status).toBe(200);
    const credit = (await items()).find((i) => i.id === draft.id)!;
    expect((await call(OP, "POST", `${path}/invoices/${credit.id}/sent`, { version: credit.version, method: "check", ref: "88", sentOn: "2026-12-03" })).status).toBe(200);
    expect(balanceOf(await invoice(), await items())).toBe(0);
    // The bank takes the whole $2,250 back
    expect(await notice("charge.dispute.updated", { object: "dispute", id: "du_1", payment_intent: "pi_1", amount: 225_000, status: "lost", reason: "fraudulent" })).toBe(200);
    // Nothing is paid now, and $400 went out by check: the invoice's $1,850 and the $400 are both owed
    expect(balanceOf(await invoice(), await items())).toBe(225_000);
  });
});


describe("the day a payment from Stripe is dated", () => {
  it("is the organization's day, not the UTC day", async () => {
    // 9 PM on December 31 in New York is already January 1 in UTC
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2027-01-01T02:00:00Z") });
    expect((await repo.getTenant(s.acme.id))!.timeZone ?? "America/New_York").toBe("America/New_York");
    expect(await pays()).toBe(200);
    expect((await paid()).map((p) => p.fields.receivedAt)).toEqual(["2026-12-31"]);
    expect(InvoiceFields.parse((await invoice()).fields).number).toBeTruthy();
  });

  it("is the day it was paid there, when its notice was lost and Stripe's list is read later", async () => {
    expect((await call(s.raj.email, "POST", `${path}/invoices/${inv.id}/pay`, {})).status).toBe(200);
    const page = payments.sessions.at(-1)!;
    payments.used.add(page.id);
    // Paid at 9 PM on December 31 in New York; the list is read the next morning
    const paidAt = Date.parse("2027-01-01T02:00:00Z") / 1000;
    const event = { id: "evt_lost", type: "checkout.session.completed", data: { object: { object: "checkout.session", id: page.id, amount_total: page.amountCents, payment_status: "paid", payment_intent: "pi_1", payment_method_types: ["card"], metadata: page.metadata } } };
    payments.heard = [{ ...readEvent(JSON.stringify(event)), created: paidAt, paidAt }];
    const k = { repo, cfg, d: { repo, cfg, payments, mailer } } as unknown as Parameters<typeof sweepMissedPayments>[0];
    expect(await sweepMissedPayments(k, new Date("2027-01-01T14:00:00Z"))).toMatchObject({ recorded: 1 });
    expect((await paid()).map((p) => p.fields.receivedAt)).toEqual(["2026-12-31"]);
  });
});


describe("an organization being reset", () => {
  it("is charged nothing until the reset is finished", async () => {
    // A saved card, then an invoice issued with its automatic charge scheduled
    await call(s.raj.email, "POST", `/t/${s.acme.id}/billing/method/setup`, { hash: await sha256Hex(AUTOPAY_TEXT), consent: true });
    const setup = payments.setups.at(-1)!.id;
    payments.complete(setup);
    expect((await call(s.raj.email, "POST", `/t/${s.acme.id}/billing/method/confirm`, { saved: setup })).status).toBe(200);
    const draft = (await call(OP, "POST", `${path}/invoices`, { type: "final", lines: [{ text: "Migration", unitCents: 120_000 }] })).json as Item;
    expect((await call(OP, "POST", `${path}/invoices/${draft.id}/issue`, { version: draft.version })).status).toBe(200);
    const on = InvoiceFields.parse((await items()).find((i) => i.id === draft.id)!.fields).autopay!.on;
    const k = { repo, cfg, d: { repo, cfg, payments, mailer } } as unknown as Parameters<typeof sweepAutopay>[0];
    const sweep = async () => sweepAutopay(k, new Date(`${on}T15:00:00Z`), { only: (await repo.getTenant(s.acme.id))! });
    const t = (await repo.getTenant(s.acme.id))!;
    await repo.saveTenant({ ...t, resetting: "20261230T000000Z", version: t.version + 1 } as typeof t, t.version);
    await sweep();
    expect(payments.charges.filter((c) => !c.hold)).toHaveLength(0);
    // Once the reset is over, the charge goes ahead
    const held = (await repo.getTenant(s.acme.id))!;
    await repo.saveTenant({ ...held, resetting: undefined, version: held.version + 1 } as typeof held, held.version);
    await sweep();
    expect(payments.charges.filter((c) => !c.hold)).toHaveLength(1);
  });
});
