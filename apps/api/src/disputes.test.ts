// apps/api/src/disputes.test.ts - Chargebacks and bank returns: the invoice shows what is really paid, and neon1 is told
// once at each turn. Memory store, synthetic data; Stripe is MemoryPayments, and its notices are signed as Stripe signs them.


import { plusDays, todayIn } from "@1neon/domain";
import { beforeEach, describe, expect, it } from "vitest";
import { alerts, call, dispute, inv, items, notice, now, paidByCard, path, payments, s } from "./test/card-invoice.ts";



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
