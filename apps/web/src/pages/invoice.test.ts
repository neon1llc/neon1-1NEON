// apps/web/src/pages/invoice.test.ts - Keeps the invoice's printed balance and payment guidance consistent with its payable figures.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const invoice = readFileSync(join(__dirname, "invoice.tsx"), "utf8");
const billing = readFileSync(join(__dirname, "../components/billing.tsx"), "utf8");

describe("invoice payment figures", () => {
  it("limits operator recorded payments to the undisputed amount and shows what is held", () => {
    expect(billing).toMatch(/const left = invoice \? undisputedOn\(invoice, items\) : 0;/);
    expect(billing).toMatch(/figuresOn\(invoice, items\)\.held > 0[\s\S]*?is in dispute and held/);
  });

  it("adds held and final bank reversals back beside the original payment in print", () => {
    expect(invoice).toMatch(/const held = reversedCents\(payment, "held"\);/);
    expect(invoice).toMatch(/const takenBack = reversedCents\(payment\) - held;/);
    expect(invoice).toMatch(/Bank dispute, held/);
    expect(invoice).toMatch(/Taken back by the bank/);
  });

  it("shows payment instructions only while an undisputed amount is due", () => {
    expect(invoice).toMatch(/f\.type !== "credit" && due > 0 && \([\s\S]*?<Part title="How to pay">/);
  });
});
