// apps/api/src/disputes.test.ts - Chargebacks and bank returns: the invoice shows what is really paid, and neon1 is told
// once at each turn. Memory store, synthetic data; Stripe is MemoryPayments, and its notices are signed as Stripe signs them.


import { balanceOf, invoiceState, payableOn, plusDays, todayIn, type Item } from "@1neon/domain";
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


describe("a disputed payment", () => {
  it("is held while the bank decides, then counts again when neon1 wins", async () => {
    expect(await dispute("needs_response", "charge.dispute.created")).toBe(200);
    expect(await now()).toEqual({ status: "issued", owed: 225_000, payable: 0, state: "bank_dispute" });
    expect((await call(s.raj.email, "POST", `${path}/invoices/${inv.id}/pay`, {})).status).toBe(409);
    expect(await dispute("needs_response")).toBe(200);
    expect(alerts()).toHaveLength(1);
    expect(await dispute("won", "charge.dispute.closed")).toBe(200);
    expect(await now()).toMatchObject({ status: "paid", owed: 0 });
    expect(alerts()).toHaveLength(2);
  });

  it("is owed again when the bank takes it back, even if an older notice arrives after", async () => {
    expect(await dispute("lost", "charge.dispute.created")).toBe(200);
    expect(await dispute("needs_response")).toBe(200);
    expect(await now()).toEqual({ status: "issued", owed: 225_000, payable: 225_000, state: "open" });
    // Due again on the invoice's terms from today, so it isn't overdue the moment it reopens
    const due = (await items()).find((i) => i.id === inv.id)!.fields.dueDate as string;
    expect(due >= plusDays(todayIn(s.acme.timeZone), 15)).toBe(true);
    const history = (await call(s.raj.email, "GET", `${path}/items/${inv.id}/comments`)).json.history;
    expect(history.map((h: { action: string }) => h.action)).toContain("payment.reversed");
  });

  it("can be for part of the payment", async () => {
    await dispute("lost", "charge.dispute.created", 25_000);
    expect(await now()).toMatchObject({ status: "issued", owed: 25_000, state: "partly_paid" });
  });

  it("changes nothing for an inquiry, and still tells neon1", async () => {
    await dispute("warning_needs_response", "charge.dispute.created");
    expect(await now()).toMatchObject({ status: "paid", owed: 0 });
    expect(alerts()).toHaveLength(1);
  });

  it("tells neon1 when it names no invoice", async () => {
    payments.intents.delete("pi_1");
    await dispute("needs_response", "charge.dispute.created");
    expect(await now()).toMatchObject({ status: "paid" });
    expect(alerts()).toHaveLength(1);
  });
});
