// packages/domain/src/billing-histories.test.ts - Random billing histories: after credits, voids, a smaller option, or
// deleted hours, refunds made along the way (suggested or typed by hand), and purchases and care-plan bills beside
// them, with and without sales tax, a client ends up paying exactly the work less every credit not marked a refund, checked after every step: never more, and nothing is refunded twice.


import { describe, expect, it } from "vitest";
import { billedOn, creditedLines, creditRoomOn, depositLines, finalLines, hoursStanding, InvoiceFields, invoiceTotal, priceOf, reimbursementLines, refundCredit, refundLines, spentAlready, type InvoiceLine } from "./billing.ts";

type R = { id: string; kind: string; status: string; title: string; createdAt: string; fields: Record<string, unknown> };

/** A seeded generator, so a failing history can be run again by its number */
const random = (seed: number) => () => (seed = (seed * 48_271) % 2_147_483_647) / 2_147_483_647;

function history(seed: number) {
  // Spread neighbouring numbers apart, or their first draws are all alike
  const next = random((seed * 1_000_003) % 2_147_483_647);
  const int = (lo: number, hi: number) => lo + Math.floor(next() * (hi - lo + 1));
  const pick = <T,>(of: T[]) => of[int(0, of.length - 1)]!;
  const hourly = next() < 0.4;
  let items: R[] = [];
  const rate = next() < 0.4 ? 0.08 : 0;
  let n = 0;
  const at = () => new Date(Date.UTC(2026, 0, 1) + n * 60_000).toISOString();
  const add = (kind: string, status: string, fields: Record<string, unknown>): R => {
    const r = { id: `${kind[0]}${++n}`, kind, status, title: kind, createdAt: at(), fields };
    items.push(r);
    return r;
  };
  const terms = () => (hourly ? { pricing: "estimate", rateCents: 100 * int(50, 150), hoursLow: int(2, 8), hoursHigh: int(8, 20), depositPercent: 30 } : { pricing: "fixed", cost: `$${int(100, 2_000)} fixed`, depositPercent: 30 });
  let d = add("decision", "approved", { terms: terms(), approvedAt: at() });
  const sum = (l: InvoiceLine[]) => l.reduce((s, x) => s + Math.round(x.qty * x.unitCents), 0);
  const invoice = (type: string, lines: InvoiceLine[], more: Record<string, unknown> = {}) =>
    lines.length && sum(lines) >= 0 ? add("invoice", "issued", { type, lines, number: `INV-${n}`, issuedAt: at(), termsDays: 15, taxCents: Math.round(sum(lines) * rate), ...more }) : undefined;
  const fields = (i: R) => InvoiceFields.parse(i.fields);
  const invoices = () => items.filter((i) => i.kind === "invoice" && i.status === "issued");
  const bills = () => invoices().filter((i) => i.fields.type !== "credit");
  const earned = () => {
    const t = d.fields.terms as Parameters<typeof priceOf>[0];
    const p = priceOf(t)!;
    return p.kind === "fixed" ? p.totalCents : hoursStanding(t, items as never)!.earnedCents;
  };
  // What each discount was for: the work, purchases, or the care plan
  const discounts = new Map<string, { cents: number; goodwill: boolean; of: string }>();
  const credit = () => {
    if (!bills().length) return;
    const on = pick(bills());
    const room = creditRoomOn(on as never, items as never, true);
    if (room <= 0) return;
    // Room is with tax; the discount's lines are before it
    const left = items.filter((v) => v.id === on.id || (v.kind === "invoice" && v.status !== "void" && v.fields.appliesTo === on.id)).reduce((s2, v) => s2 + invoiceTotal({ ...fields(v), taxCents: 0 }), 0);
    const most = Math.min(left, Math.floor(room / (1 + rate)));
    if (most <= 0) return;
    const cents = int(1, most), goodwill = next() < 0.2;
    const ref = fields(on).lines[0]!.ref;
    const c = invoice("credit", [{ text: "Discount", qty: 1, unitCents: cents, ref }], { appliesTo: on.id, taxCents: Math.round(cents * rate), ...(goodwill ? { goodwill } : {}) });
    if (c) discounts.set(c.id, { cents, goodwill, of: String(on.fields.of ?? "work") });
  };
  const refund = () => {
    const r = refundCredit(d as never, items as never);
    if (!r) return false;
    return Boolean(invoice("credit", r.lines, { appliesTo: r.appliesTo, note: r.note, refund: true, taxCents: r.taxCents }));
  };
  // neon1 types a refund itself, for part or all of what is owed: recorded as the route records one
  const byHand = () => {
    const r = refundCredit(d as never, items as never);
    if (!r) return;
    const all = sum(r.lines), cents = int(1, all);
    invoice("credit", refundLines(d as never, items as never, cents, "Refund"), { appliesTo: r.appliesTo, refund: true, taxCents: Math.round(cents * rate) });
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
  const buy = () => add("purchase", "bought", { buyer: "neon1", actual: `$${int(10, 300)}` });
  const reimburse = () => invoice("reimbursement", reimbursementLines(items as never), { of: "purchases" });
  const settle = () => {
    bill(false);
    reimburse();
    for (let i = 0; i < 20 && refund(); i++);
  };
  /** What the client has been asked for in the end, against the work less their discounts */
  const check = () => {
    const onVoid = (c: R) => items.some((v) => v.id === c.fields.appliesTo && v.status === "void");
    const byId = new Set(items.filter((c) => c.kind === "invoice").map((c) => c.id));
    const ofWork = (i: R) => String(i.fields.of ?? items.find((v) => v.id === i.fields.appliesTo)?.fields.of ?? "work") === "work";
    // Lines that pass a voided invoice's credit on are not work
    const workLines = (i: R) => fields(i).lines.filter((l) => !byId.has(l.ref ?? "")).reduce((a, l) => a + Math.round(l.qty * l.unitCents), 0);
    const counted = invoices().filter((c) => (c.fields.type !== "credit" || !onVoid(c)) && ofWork(c));
    const net = counted.reduce((s, i) => s + invoiceTotal({ ...fields(i), taxCents: 0 }), 0);
    // The tax asked for goes with what is asked for, give or take a cent of rounding on each invoice
    const tax = counted.reduce((s, i) => s + invoiceTotal(fields(i)), 0) - net;
    const given = [...discounts].filter(([id, x]) => x.of === "work" && items.find((i) => i.id === id)!.status === "issued").reduce((s, [, x]) => s + x.cents, 0);
    const owed = Math.max(0, earned() - given);
    return { net, owed, taxOff: Math.abs(tax - net * rate) > counted.length };
  };
  const step = () => {
    const what = int(0, 10);
    if (what === 0) credit();
    else if (what === 1) {
      // Nothing is paid in this history, so anything issued can be voided
      if (bills().length) pick(bills()).status = "void";
    } else if (what === 2) {
      d.status = "superseded";
      d = add("decision", "approved", { terms: terms(), approvedAt: at(), supersedes: [d.id] });
      if (next() < 0.5) invoice("deposit", depositLines(d as never, 30, items as never));
    } else if (what === 3 && hourly) add("time", "done", { hours: int(1, 32) / 4, date: "2026-01-02" });
    else if (what === 4) {
      const logged = items.filter((x) => x.kind === "time");
      if (logged.length) {
        const gone = pick(logged);
        items = items.filter((x) => x !== gone);
      }
    } else if (what === 7) refund();
    else if (what === 10) byHand();
    else if (what === 8) {
      if (next() < 0.5) { buy(); reimburse(); }
      else invoice("retainer", [{ text: "Care plan", qty: 1, unitCents: int(100, 900) }], { of: "care" });
    } else if (what === 9) bill(false);
    else bill(what === 5);
  };
  invoice("deposit", depositLines(d as never, 30, items as never));
  const steps = int(4, 18);
  for (let i = 0; i < steps; i++) {
    step();
    // Settle a copy of the record here and check it, then carry on from where it was
    const real = items, count = n, gave = new Map(discounts), live = d;
    items = real.map((x) => ({ ...x }));
    d = items.find((x) => x.id === live.id)!;
    settle();
    const { net, owed, taxOff } = check();
    items = real; n = count; d = live;
    discounts.clear();
    for (const [k, v] of gave) discounts.set(k, v);
    if (net !== owed || taxOff) return { seed, hourly, at: i, net, owed, taxOff };
  }
  return undefined;
}

describe("random billing histories", () => {
  it("leaves a client paying the work less every discount after any step: no overpayment, nothing refunded twice", () => {
    const wrong = Array.from({ length: Number(process.env.HISTORIES ?? 4_000) }, (_, i) => history(i + 1)).flatMap((h) => h ?? []);
    expect({ count: wrong.length, first: wrong.slice(0, 4) }).toEqual({ count: 0, first: [] });
  }, 600_000);
});


describe("a refund on a final invoice voided afterwards", () => {
  it("isn't drafted a second time, and can't be issued once stale", () => {
    const at = (n: number) => `2026-01-0${n}T00:00:00.000Z`;
    const decision: R = { id: "d1", kind: "decision", status: "approved", title: "Fix", createdAt: at(1), fields: { terms: { pricing: "fixed", cost: "$750 fixed" }, approvedAt: at(1) } };
    const inv = (id: string, type: string, cents: number, more: Record<string, unknown> = {}): R => ({ id, kind: "invoice", status: "issued", title: id, createdAt: at(2), fields: { type, lines: [{ text: id, qty: 1, unitCents: cents, ref: "d1" }], number: id, taxCents: 0, termsDays: 15, ...more } });
    const deposit = inv("i1", "deposit", 50_000), final = inv("i2", "final", 400_000);
    const back = inv("i3", "credit", 375_000, { appliesTo: "i2", refund: true });
    expect(refundCredit(decision as never, [decision, deposit, final] as never)!.lines[0]!.unitCents).toBe(375_000);
    const after = [decision, deposit, { ...final, status: "void" }, back] as never;
    expect(refundCredit(decision as never, after)).toBeUndefined();
    expect(finalLines(decision as never, after).reduce((n, l) => n + l.qty * l.unitCents, 0)).toBe(25_000);
    // A second copy of the refund, drafted before the first was issued
    expect(spentAlready(InvoiceFields.parse(back.fields), [decision, deposit, final, back] as never)).toBe(true);
  });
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
    // $300 invoiced, $100 discounted, work now $250: the client should end at $200
    expect(refundCredit(d, items)?.lines.reduce((n, l) => n + l.unitCents, 0)).toBe(15_000);
  });
});
