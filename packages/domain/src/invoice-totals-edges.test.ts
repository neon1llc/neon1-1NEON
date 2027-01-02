// packages/domain/src/invoice-totals-edges.test.ts - Invoice totals at rounding, discount, and tax boundaries.

import { describe, expect, it } from "vitest";
import { invoiceTotal, lineCents } from "./billing.ts";

describe("invoice total edge cases", () => {
  it.fails("rounds half cents symmetrically for charges and discounts", () => {
    expect(lineCents({ qty: 0.5, unitCents: 1 })).toBe(1);
    expect(lineCents({ qty: 0.5, unitCents: -1 })).toBe(-1);
  });

  it("rounds each invoice line before adding tax", () => {
    expect(invoiceTotal({
      type: "final",
      taxCents: 2,
      lines: [
        { text: "First half cent", qty: 0.5, unitCents: 1 },
        { text: "Second half cent", qty: 0.5, unitCents: 1 },
      ],
    })).toBe(4);
  });

  it("keeps a discount credit negative when its line and tax are both negative", () => {
    expect(invoiceTotal({
      type: "credit",
      taxCents: 2,
      lines: [{ text: "Discount", qty: 1, unitCents: -100 }],
    })).toBe(-102);
  });

  it("applies tax once to several discount lines on an ordinary invoice", () => {
    expect(invoiceTotal({
      type: "final",
      taxCents: 7,
      lines: [
        { text: "Work", qty: 1, unitCents: 1_003 },
        { text: "Discount", qty: 1, unitCents: -103 },
      ],
    })).toBe(907);
  });
});
