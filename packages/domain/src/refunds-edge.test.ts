// packages/domain/src/refunds-edge.test.ts - Repeated refund and deposit edge cases for invoice balances.


import { describe, expect, it } from "vitest";
import { allRefunded, balanceOf, gaveBackWhole, refundsOn, toSendBack } from "./billing.ts";

const rec = (id: string, kind: string, status: string, fields: Record<string, unknown>) => ({ id, kind, status, title: id, fields, createdAt: "2027-01-01T12:00:00.000Z", version: 1 });
const invoice = (id: string, cents: number, type = "deposit", status = "issued") => rec(id, "invoice", status, {
  type,
  number: `INV-${id}`,
  issuedAt: "2027-01-02T12:00:00.000Z",
  dueDate: "2027-01-17",
  lines: [{ text: "Synthetic work", qty: 1, unitCents: cents }],
});
const payment = (id: string, invoiceId: string, cents: number, refunds: unknown[] = [], receivedAt = "2027-01-03") => rec(id, "payment", "done", {
  invoiceId,
  amountCents: cents,
  method: "card",
  receivedAt,
  recordedBy: "synthetic-user",
  refunds,
});
const refund = (id: string, cents: number, day: number, state = "succeeded") => ({
  id,
  cents,
  state,
  at: `2027-01-${String(day).padStart(2, "0")}`,
  made: `2027-01-${String(day).padStart(2, "0")}T15:00:00.000Z`,
});

describe("repeated partial refunds", () => {
  it("subtracts multiple partial refunds once from the original deposit and balance", () => {
    const deposit = invoice("deposit-a", 1_000);
    const paid = payment("payment-a", deposit.id, 1_000, [refund("refund-a", 175, 5), refund("refund-b", 225, 6)]);
    const items = [deposit, paid];

    expect(refundsOn(deposit, items)).toEqual({ sent: 0, waived: 400 });
    expect(balanceOf(deposit, items)).toBe(0);
    expect(toSendBack(deposit, items)).toBe(0);
    expect(gaveBackWhole(paid)).toBe(false);
    expect(allRefunded(deposit, items)).toBe(false);
  });

  it("caps repeated refunds at the payment amount and treats a fully returned deposit as settled", () => {
    const deposit = invoice("deposit-b", 1_000);
    const paid = payment("payment-b", deposit.id, 1_000, [refund("refund-c", 650, 5), refund("refund-d", 700, 6)]);
    const items = [deposit, paid];

    expect(refundsOn(deposit, items)).toEqual({ sent: 0, waived: 1_000 });
    expect(balanceOf(deposit, items)).toBe(0);
    expect(toSendBack(deposit, items)).toBe(0);
    expect(gaveBackWhole(paid)).toBe(true);
    expect(allRefunded(deposit, items)).toBe(true);
  });

  it("keeps a partial refund on one deposit payment separate from an untouched second payment", () => {
    const deposit = invoice("deposit-c", 1_000);
    const first = payment("payment-c1", deposit.id, 600, [refund("refund-e", 250, 5)]);
    const second = payment("payment-c2", deposit.id, 400);
    const items = [deposit, first, second];

    expect(refundsOn(deposit, items)).toEqual({ sent: 0, waived: 250 });
    expect(balanceOf(deposit, items)).toBe(0);
    expect(gaveBackWhole(first)).toBe(false);
    expect(gaveBackWhole(second)).toBe(false);
  });

  it("counts a later deposit payment against money returned by repeated earlier refunds", () => {
    const deposit = invoice("deposit-d", 1_000);
    const original = payment("payment-d1", deposit.id, 1_000, [refund("refund-f", 300, 5), refund("refund-g", 200, 6)]);
    const replacement = payment("payment-d2", deposit.id, 500, [], "2027-01-07");
    const items = [deposit, original, replacement];

    expect(refundsOn(deposit, items)).toEqual({ sent: 500, waived: 0 });
    expect(balanceOf(deposit, items)).toBe(0);
    expect(toSendBack(deposit, items)).toBe(0);
  });
});
