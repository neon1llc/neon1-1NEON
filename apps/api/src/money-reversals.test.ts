// apps/api/src/money-reversals.test.ts - Credits and refunds on an invoice whose payment the bank is holding or has taken back.
// Memory store, synthetic data; Stripe is MemoryPayments.


import { balanceOf, invoiceState, payableOn, type Item } from "@1neon/domain";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { MemoryPayments } from "./payments.ts";
import { seed } from "./seed.ts";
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
async function notice(type: string, object: unknown) {
  const { body, header } = await payments.sign({ id: `evt_${++n}`, type, data: { object } });
  return (await app.request("/1NEON/api/billing/stripe", { method: "POST", headers: { "stripe-signature": header }, body })).status;
}
const dispute = (status: string, type = "charge.dispute.updated", amount = 225_000, id = "du_1") =>
  notice(type, { object: "dispute", id, payment_intent: "pi_1", amount, status, reason: "insufficient_funds" });
const items = () => repo.listItems(s.acme.id, inv.projectId);
const now = async () => {
  const all = await items(), it = all.find((i) => i.id === inv.id)!;
  return { status: it.status, owed: balanceOf(it, all), payable: payableOn(it, all), state: invoiceState(it, all, "2020-01-01") };
};
const alerts = () => mailer.sent.filter((m) => /Payment disputed|Disputed payment|Question about|disputed payment|AI credit/i.test(m.subject));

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
  expect((await call(s.raj.email, "POST", `${path}/invoices/${inv.id}/pay`, {})).status).toBe(200);
  const page = payments.sessions.at(-1)!;
  payments.intents.set("pi_1", page.metadata);
  expect(await notice("checkout.session.completed", { object: "checkout.session", id: page.id, amount_total: page.amountCents, payment_status: "paid", payment_intent: "pi_1", payment_method_types: ["card"], metadata: page.metadata })).toBe(200);
  expect(await now()).toMatchObject({ status: "paid", owed: 0 });
});


/** A credit (how 1NEON records money given back) against the invoice, drafted and issued */
async function credit(cents: number) {
  const d = await call(OP, "POST", `${path}/invoices`, { type: "credit", appliesTo: inv.id, refund: false, lines: [{ text: "Discount", unitCents: cents }] });
  if (d.status >= 300) return d;
  return call(OP, "POST", `${path}/invoices/${d.json.id}/issue`, { version: d.json.version });
}

describe("a credit on a reversed payment", () => {
  it("comes off what the client owes again, never twice", async () => {
    await dispute("lost", "charge.dispute.created");
    expect((await credit(50_000)).status).toBeLessThan(300);
    expect(await now()).toMatchObject({ owed: 175_000, payable: 175_000 });
    // Never more than the invoice's total in credits, so the same money can't be given back again
    expect((await credit(200_000)).status).toBeGreaterThanOrEqual(400);
    expect((await credit(175_000)).status).toBeLessThan(300);
    expect(await now()).toMatchObject({ owed: 0, payable: 0 });
    expect((await credit(1)).status).toBeGreaterThanOrEqual(400);
  });

  it("comes off only the part taken back after a partial reversal", async () => {
    await dispute("lost", "charge.dispute.created", 25_000);
    await credit(10_000);
    expect(await now()).toMatchObject({ owed: 15_000, payable: 15_000 });
  });

  it("asks for nothing while the bank decides, whichever way it goes", async () => {
    await dispute("needs_response", "charge.dispute.created");
    await credit(50_000);
    expect(await now()).toMatchObject({ payable: 0 });
    await dispute("lost", "charge.dispute.closed");
    expect(await now()).toMatchObject({ owed: 175_000, payable: 175_000 });
  });

  it("counts two disputes on one payment once each, and no more than was paid", async () => {
    await dispute("lost", "charge.dispute.created", 200_000, "du_1");
    await dispute("lost", "charge.dispute.created", 200_000, "du_2");
    await dispute("lost", "charge.dispute.closed", 200_000, "du_2");
    expect(await now()).toMatchObject({ owed: 225_000, payable: 225_000 });
  });
});
