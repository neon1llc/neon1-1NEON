// apps/web/src/lib/invoice-sum.test.ts - The line above a project's invoices matches the invoices to the cent.
import { describe, expect, it } from "vitest";
import { figuresOn, type Item } from "@1neon/domain";
import { invoiceSum } from "./invoice-sum.ts";

const rec = (id: string, kind: string, status: string, fields: Record<string, unknown>) => ({ id, kind, status, fields, title: id }) as unknown as Item;
const inv = (id: string, status: string, f: Record<string, unknown>) => rec(id, "invoice", status, { termsDays: 15, taxCents: 0, ...f });
const pay = (id: string, invoiceId: string, amountCents: number) => rec(id, "payment", "done", { invoiceId, amountCents, method: "ach", receivedAt: "2026-11-12", recordedBy: "u1" });
const line = (unitCents: number, qty = 1) => ({ text: "work", qty, unitCents });

describe("a project's invoices added up", () => {
  // A paid deposit, a part-paid invoice with odd cents and tax, one in dispute, one credited, a void one and a draft
  const items = [
    inv("i1", "paid", { type: "deposit", lines: [line(72_000)] }), pay("p1", "i1", 72_000),
    inv("i2", "issued", { type: "progress", taxCents: 1_437, lines: [line(12_000, 7.5), line(-72_000)] }), pay("p2", "i2", 5_001),
    inv("i3", "issued", { type: "progress", lines: [line(33_333)], dispute: { cents: 10_000, reason: "hours look high", at: "2026-12-19T15:00:00Z", by: "u1", name: "Priya" } }),
    inv("i4", "issued", { type: "progress", lines: [line(20_000)] }), inv("c1", "issued", { type: "credit", appliesTo: "i4", lines: [line(1_999)] }),
    inv("i5", "void", { type: "progress", lines: [line(99_999)] }),
    inv("i6", "draft", { type: "final", lines: [line(50_000)] }),
  ];
  const s = invoiceSum(items);
  const rows = ["i1", "i2", "i3", "i4"].map((id) => figuresOn(items.find((i) => i.id === id)!, items));

  it("counts only issued invoices that ask for money", () => {
    expect(s.count).toBe(4);
  });

  it("matches the rows to the cent", () => {
    expect(s.invoiced).toBe(rows.reduce((n, f) => n + f.total, 0));
    expect(s.owed).toBe(rows.reduce((n, f) => n + f.balance, 0));
    expect(s.held).toBe(rows.reduce((n, f) => n + f.held, 0));
    expect(s.invoiced).toBe(72_000 + (90_000 - 72_000 + 1_437) + 33_333 + 20_000);
    expect(s.owed).toBe(0 + (19_437 - 5_001) + (33_333 - 10_000) + (20_000 - 1_999));
    expect(s.held).toBe(10_000);
  });

  it("always adds up: invoiced is what was paid or credited, what a dispute holds, and what is owed", () => {
    expect(s.settled + s.held + s.owed).toBe(s.invoiced);
    expect(s.settled).toBe(72_000 + 5_001 + 1_999);
  });

  it("is all zeros with no invoice issued", () => {
    expect(invoiceSum([inv("d", "draft", { type: "final", lines: [line(1)] })])).toEqual({ count: 0, invoiced: 0, settled: 0, held: 0, owed: 0 });
  });
});
