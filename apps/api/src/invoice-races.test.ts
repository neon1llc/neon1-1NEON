// apps/api/src/invoice-races.test.ts - Two things reaching one invoice at the same moment: a payment, a credit, another
// credit, or a void. Each test lets the second finish inside the first, between what the first read and what it writes.
// Whoever writes last must work from what the other left, so money is never counted twice and a paid invoice never stays open.


import { balanceOf, type Item } from "@1neon/domain";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { MemoryPayments } from "./payments.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";
import { ConflictError, type WriteOp } from "./store/types.ts";


const OP = "pradeep@neon1.tech";
let repo: Repo;
let app: ReturnType<typeof createApp>;
let s: Awaited<ReturnType<typeof seed>>;
let payments: MemoryPayments;
let path: string;
let inv: Item;

async function call(as: string, method: string, at: string, body?: unknown) {
  const r = await app.request(`/1NEON/api${at}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  return { status: r.status, json: text ? JSON.parse(text) : undefined };
}

const project = async () => (await repo.listProjects(s.acme.id)).find((x) => x.key === "FLOW-1")!;
const items = async () => repo.listItems(s.acme.id, (await project()).id);
const now = async (id = inv.id) => (await items()).find((i) => i.id === id)!;
const credits = async () => (await items()).filter((i) => i.fields.type === "credit" && i.status === "issued");
const paidIn = async () => (await items()).filter((i) => i.kind === "payment" && i.status === "done").reduce((n, i) => n + Number(i.fields.amountCents), 0);

const check = (amountCents: number, ref = "Check 1") => call(OP, "POST", `${path}/invoices/${inv.id}/payments`, { amountCents, method: "check", ref, receivedAt: "2026-12-01" });
const draftCredit = async (unitCents: number): Promise<Item> => {
  const r = await call(OP, "POST", `${path}/invoices`, { type: "credit", appliesTo: inv.id, lines: [{ text: "Goodwill", unitCents }] });
  expect(r.status).toBe(201);
  return r.json;
};
const issue = (d: Item) => call(OP, "POST", `${path}/invoices/${d.id}/issue`, { version: d.version });
const voids = (x: Item) => call(OP, "POST", `${path}/invoices/${x.id}/void`, { version: x.version, reason: "Entered in error" });

/** Runs `other` to its end just before the first write that `is` picks out */
function meanwhile(is: (rows: Record<string, unknown>[]) => boolean, other: () => Promise<unknown>) {
  const write = repo.table.write.bind(repo.table);
  let ran = false;
  repo.table.write = async (ops: WriteOp[]) => {
    if (!ran && is(ops.flatMap((op) => ("put" in op ? [op.put] : [])))) { ran = true; await other(); }
    return write(ops);
  };
  return () => ran;
}
const isPayment = (rows: Record<string, unknown>[]) => rows.some((r) => r.kind === "payment");
const holds = (d: Item, status: string) => (rows: Record<string, unknown>[]) => rows.some((r) => r.id === d.id && r.status === status);

// FLOW-1's $2,250 deposit, issued
beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  payments = new MemoryPayments();
  app = createApp({ cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), texter: new MemoryTexter(), storage: new MemoryStorage(), payments });
  const p = await project();
  path = `/t/${p.tenantId}/projects/${p.id}`;
  const b = (await items()).find((i) => i.kind === "option" && i.title.startsWith("B."))!;
  expect((await call(s.raj.email, "POST", `${path}/items/${b.id}/approve`, { version: b.version, signature: { typedName: "Priya Raman", consent: true } })).status).toBe(201);
  const r = await issue((await items()).find((i) => i.kind === "invoice")!);
  expect(r.status).toBe(200);
  inv = r.json;
});


describe("a part payment and a credit on one invoice at the same moment", () => {
  it("refuses the credit that didn't see the payment, and settles the invoice when it's issued again", async () => {
    const credit = await draftCredit(50_000);
    const ran = meanwhile(holds(credit, "issued"), async () => expect((await check(175_000)).status).toBe(201));
    expect((await issue(credit)).status).toBe(409);
    expect(ran()).toBe(true);
    expect(await credits()).toEqual([]);
    expect((await issue(credit)).status).toBe(200);
    expect(await now()).toMatchObject({ status: "paid" });
  });

  it("refuses the payment that didn't see the credit, and settles the invoice when it's recorded again", async () => {
    const credit = await draftCredit(50_000);
    const ran = meanwhile(isPayment, async () => expect((await issue(credit)).status).toBe(200));
    expect((await check(175_000)).status).toBe(409);
    expect(ran()).toBe(true);
    expect(await paidIn()).toBe(0);
    expect((await check(175_000)).status).toBe(201);
    expect(await now()).toMatchObject({ status: "paid" });
  });

  it("never records a payment for more than the credit left owing", async () => {
    const credit = await draftCredit(50_000);
    meanwhile(isPayment, () => issue(credit));
    expect((await check(200_000)).status).toBe(409);
    expect(await check(200_000)).toMatchObject({ status: 400, json: { error: "too_much" } });
    expect(await paidIn()).toBe(0);
  });
});


describe("two credits on one invoice at the same moment", () => {
  it("never take off more than the invoice, or share a number", async () => {
    const one = await draftCredit(100_000), two = await draftCredit(100_000);
    meanwhile(holds(one, "issued"), async () => expect((await issue(two)).status).toBe(200));
    expect((await issue(one)).status).toBe(409);
    expect((await issue(one)).status).toBe(200);
    expect(new Set((await credits()).map((i) => i.fields.number)).size).toBe(2);
    expect(balanceOf(await now(), await items())).toBe(25_000);
  });

  it("refuses the second when the first left too little to credit", async () => {
    const one = await draftCredit(100_000), two = await draftCredit(100_000);
    // Both are drafted while there is room; a third is issued for most of what is left
    const big = await repo.getItem(s.acme.id, inv.projectId, two.id);
    await repo.table.write([repo.itemOp({ ...big!, fields: { ...big!.fields, lines: [{ text: "Goodwill", qty: 1, unitCents: -200_000 }] }, version: big!.version + 1 }, { version: big!.version })]);
    meanwhile(holds(one, "issued"), async () => expect((await issue(await now(two.id))).status).toBe(200));
    expect((await issue(one)).status).toBe(409);
    expect(await issue(one)).toMatchObject({ status: 409, json: { error: "over_credit" } });
    expect(balanceOf(await now(), await items())).toBe(25_000);
  });
});


describe("a void at the same moment", () => {
  it("doesn't void an invoice a part payment just reached", async () => {
    meanwhile(holds(inv, "void"), async () => expect((await check(50_000)).status).toBe(201));
    expect((await voids(inv)).status).toBe(409);
    expect(await voids(await now())).toMatchObject({ status: 409, json: { error: "has_payments" } });
  });

  it("leaves the invoice owing when its credit is voided as the rest is paid", async () => {
    const credit = (await issue(await draftCredit(50_000))).json as Item;
    meanwhile(isPayment, async () => expect((await voids(credit)).status).toBe(200));
    expect((await check(175_000)).status).toBe(409);
    expect((await check(175_000)).status).toBe(201);
    expect(await now()).toMatchObject({ status: "issued" });
    expect(balanceOf(await now(), await items())).toBe(50_000);
  });
});


describe("a payment Stripe already took", () => {
  const hook = async () => {
    const { body, header } = await payments.sign({ id: "evt_1", type: "checkout.session.completed", data: { object: { object: "checkout.session", id: "cs_1", payment_status: "paid", amount_total: 175_000, payment_intent: "pi_1", payment_method_types: ["card"], metadata: { tenantId: s.acme.id, projectId: inv.projectId, invoiceId: inv.id } } } });
    return (await app.request("/1NEON/api/billing/stripe", { method: "POST", headers: { "stripe-signature": header }, body })).status;
  };

  it("is recorded in the same event when a credit reaches the invoice first", async () => {
    const credit = await draftCredit(50_000);
    const ran = meanwhile(isPayment, async () => expect((await issue(credit)).status).toBe(200));
    expect(await hook()).toBe(200);
    expect(ran()).toBe(true);
    expect(await paidIn()).toBe(175_000);
    expect(await now()).toMatchObject({ status: "paid" });
  });

  it("is refused to Stripe, never dropped, when it can't be recorded, and recorded once when Stripe sends it again", async () => {
    const write = repo.table.write.bind(repo.table);
    repo.table.write = async (ops) => { if (isPayment(ops.flatMap((op) => ("put" in op ? [op.put] : [])))) throw new ConflictError(undefined); return write(ops); };
    expect(await hook()).toBeGreaterThanOrEqual(400);
    repo.table.write = write;
    expect([await hook(), await hook()]).toEqual([200, 200]);
    expect(await paidIn()).toBe(175_000);
  });
});
