// apps/web/src/components/reverse-payment.test.tsx - What the reversal form says will follow, and which payments it offers.
import type { Item } from "@1neon/domain";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("../lib/context.ts", () => ({ useOrg: () => ({ org: { timeZone: "America/New_York" } }) }));
const { ReversePayment, reversalEffect } = await import("./reverse-payment.tsx");

const item = (o: object) => ({ tenantId: "t", projectId: "p", version: 1, ...o }) as unknown as Item;
const invoice = (fields: object = {}) => item({ id: "inv", kind: "invoice", status: "paid", fields: { type: "progress", number: "INV-7", lines: [{ text: "Work", qty: 1, unitCents: 100_000 }], dueDate: "2027-01-10", ...fields } });
const payment = (id: string, cents: number, fields: object = {}) => item({ id, kind: "payment", status: "done", fields: { invoiceId: "inv", amountCents: cents, method: "check", ref: "1042", receivedAt: "2027-01-08", recordedBy: "u", ...fields } });
const draw = (inv: Item, items: Item[]) => renderToStaticMarkup(<ReversePayment invoice={inv} items={items} onReverse={() => undefined} onCancel={() => undefined} />);

describe("the reversal form", () => {
  it("says what is owed again and when", () => {
    const i = invoice(), p = payment("a", 100_000);
    expect(reversalEffect(i, p, [i, p], "2027-01-20")).toMatch(/^\$1,000\.00 is owed again, due Feb 4(, 2027)?\.$/);
  });

  it("says the saved method takes it when a charge is still to come", () => {
    const i = invoice({ autopay: { on: "2027-01-10", method: "Visa •••• 4242", pm: "pm", status: "scheduled", tries: 0 } }), p = payment("a", 100_000);
    expect(reversalEffect(i, p, [i, p], "2027-01-09", { method: { kind: "card", expMonth: 12, expYear: 2099 } as never })).toBe("$1,000.00 is owed again. The charge to Visa •••• 4242 takes it, with the usual notice.");
    expect(reversalEffect(i, p, [i, p], "2027-01-09", { method: { kind: "card", expMonth: 12, expYear: 2026 } as never })).toContain("due Jan 24");
  });

  it("asks whether the bank returned it or it was a mistake", () => {
    const html = draw(invoice(), [invoice(), payment("a", 100_000)]);
    expect(html).toContain("Returned by the bank");
    expect(html).toContain("Recorded by mistake");
    expect(html).not.toContain("checked");
  });

  it("asks which one only when there are several, and never offers Stripe's or a reversed one", () => {
    const i = invoice(), a = payment("a", 40_000), b = payment("b", 30_000, { ref: "1043" });
    const stripe = payment("c", 20_000, { stripe: { intent: "pi_1" } }), gone = payment("d", 10_000, { reversals: [{ id: "h", cents: 10_000, state: "lost", reason: "reversed", at: "2027-01-09", hand: { by: "u", name: "neon1", at: "2027-01-09T12:00:00.000Z", note: "Bounced" } }] });
    expect(draw(i, [i, a, stripe, gone])).not.toContain("<select");
    const two = draw(i, [i, a, b, stripe, gone]);
    expect(two.match(/<option/g)).toHaveLength(3);
    expect(draw(i, [i, stripe, gone])).toContain("already reversed");
  });
});
