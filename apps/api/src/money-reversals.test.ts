// apps/api/src/money-reversals.test.ts - Credits and refunds on an invoice whose payment the bank is holding or has taken back.
// Memory store, synthetic data; Stripe is MemoryPayments.


import { beforeEach, describe, expect, it } from "vitest";
import { OP, call, dispute, inv, now, paidByCard, path } from "./test/card-invoice.ts";



beforeEach(paidByCard);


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
