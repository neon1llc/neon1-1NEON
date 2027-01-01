// apps/api/src/disputes.test.ts - Chargebacks and bank returns: the invoice shows what is really paid, and neon1 is told
// once at each turn. Memory store, synthetic data; Stripe is MemoryPayments, and its notices are signed as Stripe signs them.


import { duePartsOn, longDay, plusDays, todayIn } from "@1neon/domain";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { readEvent } from "./payments.ts";
import { sweepMissedPayments } from "./settle.ts";
import { alerts, call, cfg, dispute, inv, issueDeposit, items, mailer, notice, now, paidByCard, path, payments, pays, repo, s } from "./test/card-invoice.ts";



beforeEach(paidByCard);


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

  it("on a part-paid invoice: that part gets 15 days, and the rest keeps the invoice's day", async () => {
    await issueDeposit();
    await call(s.raj.email, "POST", `${path}/invoices/${inv.id}/pay`, {});
    const page = payments.sessions.at(-1)!;
    payments.intents.set("pi_1", page.metadata);
    await notice("checkout.session.completed", { object: "checkout.session", id: page.id, amount_total: 100_000, payment_status: "paid", payment_intent: "pi_1", payment_method_types: ["card"], metadata: page.metadata });
    const old = plusDays(todayIn(s.acme.timeZone), 3), it0 = (await items()).find((i) => i.id === inv.id)!;
    await repo.table.write([repo.itemOp({ ...it0, fields: { ...it0.fields, dueDate: old }, version: it0.version + 1 }, { version: it0.version })]);
    await dispute("needs_response", "charge.dispute.created", 100_000);
    await dispute("lost", "charge.dispute.closed", 100_000);
    const all = await items(), it1 = all.find((i) => i.id === inv.id)!, day = plusDays(todayIn(s.acme.timeZone), 15);
    expect(duePartsOn(it1, all)).toEqual([{ cents: 125_000, due: old }, { cents: 100_000, due: day, reversed: true }]);
    expect((await repo.listAudit(s.acme.id, 50)).map((e) => e.summary)).toContainEqual(expect.stringContaining(`so $1,000.00 is owed again, due ${longDay(day)}`));
  });

  it("leaves a void invoice void", async () => {
    const it0 = (await items()).find((i) => i.id === inv.id)!;
    await repo.table.write([repo.itemOp({ ...it0, status: "void", version: it0.version + 1 }, { version: it0.version })]);
    await dispute("lost", "charge.dispute.closed");
    expect(await now()).toMatchObject({ status: "void", owed: 0 });
  });

  it("changes nothing for an inquiry, and still tells neon1", async () => {
    await dispute("warning_needs_response", "charge.dispute.created");
    expect(await now()).toMatchObject({ status: "paid", owed: 0 });
    expect(alerts()).toHaveLength(1);
  });

  it("stays won when the notice that the bank holds it arrives last", async () => {
    await dispute("won", "charge.dispute.closed");
    await dispute("needs_response", "charge.dispute.created");
    expect(await now()).toMatchObject({ status: "paid", owed: 0 });
  });

  it("tells neon1 when it names no invoice", async () => {
    payments.intents.delete("pi_1");
    await dispute("needs_response", "charge.dispute.created");
    expect(await now()).toMatchObject({ status: "paid" });
    expect(alerts()).toHaveLength(1);
  });
});


const sweep = (at = new Date()) => sweepMissedPayments({ repo, cfg, d: { repo, cfg, payments, mailer } } as unknown as Parameters<typeof sweepMissedPayments>[0], at);


describe("a dispute heard of before its payment is recorded", () => {
  // The client paid, but the payment's own notice hasn't come
  const early = async (...told: string[]) => {
    await issueDeposit();
    payments.intents.set("pi_1", { tenantId: s.acme.id, projectId: inv.projectId, invoiceId: inv.id });
    for (const status of told) expect(await dispute(status)).toBe(200);
    expect(alerts()).toHaveLength(told.length);
    expect(await pays()).toBe(200);
    await sweep();
    await sweep(new Date(Date.now() + 6 * 60_000));
    expect(alerts()).toHaveLength(told.length);
  };

  it("counts once the payment is there", async () => {
    await early("lost");
    expect(await now()).toMatchObject({ status: "issued", owed: 225_000 });
  });

  it("holds the payment while the bank decides", async () => {
    await early("needs_response");
    expect(await now()).toMatchObject({ status: "issued", state: "bank_dispute" });
  });

  it("stops waiting in the end, when the payment never comes", async () => {
    await issueDeposit();
    payments.intents.set("pi_1", { tenantId: s.acme.id, projectId: inv.projectId, invoiceId: inv.id });
    await dispute("lost");
    const until = async () => (await repo.table.get("CONFIG", "DISPUTEWAIT#du_1"))!.ttl;
    const first = await until();
    vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 86_400_000 });
    try { await sweep(); } finally { vi.useRealTimers(); }
    expect(await until()).toBe(first);
  });

  it("changes nothing when it was won meanwhile", async () => {
    await early("needs_response", "won");
    expect(await now()).toMatchObject({ status: "paid", owed: 0 });
  });
});


describe("a dispute no notice ever named", () => {
  const listed = (disputed: boolean) => {
    const page = payments.sessions.at(-1)!;
    const event = { id: "look", type: "checkout.session.completed", data: { object: { object: "checkout.session", id: page.id, amount_total: page.amountCents, payment_status: "paid", payment_intent: "pi_1", payment_method_types: ["card"], metadata: page.metadata } } };
    // Paid two months ago, longer than payments are looked for
    payments.heard = [{ ...readEvent(JSON.stringify(event)), created: Math.floor(Date.now() / 1000) - 60 * 86_400, disputed }];
  };
  const days = async (n: number) => { for (let i = 0; i < n; i++) await sweep(new Date(Date.now() + i * 86_400_000)); };

  it("is told to neon1 once, from what Stripe's charges say", async () => {
    listed(true);
    await days(3);
    expect(alerts()).toHaveLength(1);
    expect(alerts()[0]!.text).toMatch(/1NEON has nothing on it/);
    expect(await now()).toMatchObject({ status: "paid", owed: 0 });
  });

  it("isn't news when the payment already shows it", async () => {
    await dispute("lost", "charge.dispute.created");
    // As a notice recorded before each payment had a mark
    await repo.table.write([{ delete: { PK: "CONFIG", SK: "DISPUTED#pi_1" } }]);
    listed(true);
    await days(2);
    expect(alerts()).toHaveLength(1);
  });

  it("is tried again an hour later when its alert couldn't be sent", async () => {
    listed(true);
    const send = mailer.send.bind(mailer);
    mailer.send = async () => { throw new Error("down"); };
    // On the hour, since it is tried once in each
    const hour = Math.ceil(Date.now() / 3_600_000) * 3_600_000;
    await sweep(new Date(hour));
    mailer.send = send;
    await sweep(new Date(hour + 10 * 60_000));
    expect(alerts()).toHaveLength(0);
    await sweep(new Date(hour + 70 * 60_000));
    expect(alerts()).toHaveLength(1);
  });

  it("isn't news when its notice came, or when nothing is disputed", async () => {
    listed(false);
    await days(1);
    expect(alerts()).toHaveLength(0);
    await dispute("needs_response", "charge.dispute.created");
    listed(true);
    await days(3);
    expect(alerts()).toHaveLength(1);
  });
});
