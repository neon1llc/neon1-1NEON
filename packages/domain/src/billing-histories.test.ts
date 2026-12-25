// packages/domain/src/billing-histories.test.ts - Random billing histories: after credits, voids, a smaller option, or
// deleted hours, billing what's left and making the suggested refunds never leaves the client out a credit.


import { describe, expect, it } from "vitest";
import { billedOn, creditedLines, creditRoomOn, depositLines, finalLines, hoursStanding, InvoiceFields, invoiceTotal, priceOf, refundCredit, type InvoiceLine } from "./billing.ts";

type R = { id: string; kind: string; status: string; title: string; createdAt: string; fields: Record<string, unknown> };

/** A seeded generator, so a failing history can be run again by its number */
const random = (seed: number) => () => (seed = (seed * 48_271) % 2_147_483_647) / 2_147_483_647;

function history(seed: number) {
  // Spread neighbouring numbers apart, or their first draws are all alike
  const next = random((seed * 1_000_003) % 2_147_483_647);
  const int = (lo: number, hi: number) => lo + Math.floor(next() * (hi - lo + 1));
  const hourly = next() < 0.4;
  let items: R[] = [];
  let n = 0, discounts = 0;
  const at = () => new Date(Date.UTC(2026, 0, 1) + n * 60_000).toISOString();
  const add = (kind: string, status: string, fields: Record<string, unknown>): R => {
    const r = { id: `${kind[0]}${++n}`, kind, status, title: kind, createdAt: at(), fields };
    items.push(r);
    return r;
  };
  const terms = () => (hourly ? { pricing: "estimate", rateCents: 100 * int(50, 150), hoursLow: int(2, 8), hoursHigh: int(8, 20), depositPercent: 30 } : { pricing: "fixed", cost: `$${int(100, 2_000)} fixed`, depositPercent: 30 });
  let d = add("decision", "approved", { terms: terms(), approvedAt: at() });
  const invoice = (type: string, lines: InvoiceLine[], more: Record<string, unknown> = {}) =>
    lines.length && lines.reduce((s, l) => s + Math.round(l.qty * l.unitCents), 0) >= 0 ? add("invoice", "issued", { type, lines, number: `INV-${n}`, issuedAt: at(), termsDays: 15, taxCents: 0, ...more }) : undefined;
  const invoices = () => items.filter((i) => i.kind === "invoice" && i.status === "issued");
  const work = () => invoices().filter((i) => i.fields.type !== "credit");
  const earned = () => {
    const t = d.fields.terms as Parameters<typeof priceOf>[0];
    const p = priceOf(t)!;
    return p.kind === "fixed" ? p.totalCents : hoursStanding(t, items as never)!.earnedCents;
  };
  const credit = () => {
    const open = work();
    if (!open.length) return;
    const on = open[int(0, open.length - 1)]!;
    const room = creditRoomOn(on as never, items as never, true);
    if (room <= 0) return;
    const cents = int(1, room);
    const ref = InvoiceFields.parse(on.fields).lines[0]!.ref;
    if (invoice("credit", [{ text: "Discount", qty: 1, unitCents: cents, ref }], { appliesTo: on.id })) discounts += cents;
  };
  const bill = (part: boolean) => {
    let lines = finalLines(d as never, items as never);
    if (!lines.length) return;
    if (part) {
      const some = [{ text: "Part", qty: 1, unitCents: int(1, earned() - billedOn(d as never, items as never)), ref: d.id }];
      lines = [...some, ...creditedLines(some, items as never)];
    }
    invoice(part ? "progress" : "final", lines);
  };
  invoice("deposit", depositLines(d as never, 30, items as never));
  for (let i = int(3, 14); i > 0; i--) {
    const what = int(0, 6);
    if (what === 0) credit();
    else if (what === 1) {
      const open = work();
      if (open.length) open[int(0, open.length - 1)]!.status = "void";
    } else if (what === 2) {
      d.status = "superseded";
      d = add("decision", "approved", { terms: terms(), approvedAt: at(), supersedes: [d.id] });
      if (next() < 0.5) invoice("deposit", depositLines(d as never, 30, items as never));
    } else if (what === 3 && hourly) add("time", "done", { hours: int(1, 32) / 4, date: "2026-01-02" });
    else if (what === 4) {
      const logged = items.filter((x) => x.kind === "time");
      if (logged.length) {
        const gone = logged[int(0, logged.length - 1)]!;
        items = items.filter((x) => x !== gone);
      }
    } else bill(what === 5);
  }
  // neon1 settles up: bills what's left, then makes every refund 1NEON suggests
  bill(false);
  for (let i = 0; i < 20; i++) {
    const r = refundCredit(d as never, items as never);
    if (!r) break;
    invoice("credit", r.lines, { appliesTo: r.appliesTo });
  }
  // A credit on a voided invoice takes nothing off by itself
  const counts = invoices().filter((c) => !items.some((v) => v.id === c.fields.appliesTo && v.status === "void"));
  const net = counts.reduce((s, i) => s + invoiceTotal(InvoiceFields.parse(i.fields)), 0);
  const owed = Math.max(0, Math.min(earned(), billedOn(d as never, items as never) - discounts));
  return { seed, hourly, net, owed };
}

describe("random billing histories", () => {
  it("never leaves a client paying more than the work, less every credit", () => {
    const over = Array.from({ length: 3_000 }, (_, i) => history(i + 1)).filter((h) => h.net > h.owed);
    expect({ count: over.length, first: over.slice(0, 4) }).toEqual({ count: 0, first: [] });
  }, 30_000);
});


describe("a credit left over when the work shrinks", () => {
  const at = (m: number) => new Date(Date.UTC(2026, 0, 1, 0, m)).toISOString();
  const rec = (id: string, kind: string, status: string, fields: Record<string, unknown>) => ({ id, kind, status, title: id, createdAt: at(0), fields }) as never;
  const inv = (id: string, status: string, type: string, cents: number, ref: string, more: Record<string, unknown> = {}) =>
    rec(id, "invoice", status, { type, lines: [{ text: id, qty: 1, unitCents: cents, ref }], number: id, issuedAt: at(1), termsDays: 15, taxCents: 0, ...more });

  it("is refunded after the credited invoice is voided and a smaller option is chosen", () => {
    const d = rec("d2", "decision", "approved", { terms: { pricing: "fixed", cost: "$250 fixed" }, approvedAt: at(3), supersedes: ["d1"] });
    const items = [rec("d1", "decision", "superseded", { terms: { pricing: "fixed", cost: "$1,000 fixed" }, approvedAt: at(0) }), d,
      inv("DEP", "paid", "deposit", 30_000, "d1"), inv("P1", "void", "progress", 50_000, "d1"), inv("CR", "issued", "credit", 10_000, "d1", { appliesTo: "P1" })];
    // $300 invoiced, $100 credited, work now $250: the client should end at $200
    expect(refundCredit(d, items)?.lines.reduce((n, l) => n + l.unitCents, 0)).toBe(10_000);
  });
});
