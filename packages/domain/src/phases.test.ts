// packages/domain/src/phases.test.ts - Two phases of one project keep their own price, deposit, hours, changes, and invoices, and the
// project's money is their sum. With one decision in force, nothing reads differently than before.


import { describe, expect, it } from "vitest";
import { creditedLines, depositLines, finalLines, invoicedToEnd, changeBilledTwice, overBilled, refundCredit, spentAlready, workPrice, InvoiceFields, lineCents } from "./billing.ts";
import { changesOutsidePrice } from "./decisions.ts";
import { currentDecision, decisionsInForce, type Item } from "./model.ts";
import { addsTo, choosable, hourlyPhases, latestPhase, mixesPhases, phaseFor, phaseItems, phases, replacedBy } from "./phases.ts";


const day = (n: number) => new Date(Date.UTC(2027, 0, n)).toISOString();
const rec = (id: string, kind: string, status: string, fields: Record<string, unknown>, at: string): Item => ({ id, kind, status, title: id, body: "", createdAt: at, updatedAt: at, fields, version: 1 }) as unknown as Item;
const fixed = (n: number, depositPercent = 30) => ({ pricing: "fixed", cost: `$${n} fixed`, depositPercent });
const decide = (id: string, n: number, terms: Record<string, unknown>, more: Record<string, unknown> = {}) => rec(id, "decision", "approved", { optionId: `o-${id}`, terms: { title: id, ...terms }, approvedAt: day(n), ...more }, day(n));
const bill = (id: string, type: string, lines: [number, string?][], n: number, status = "issued", more: Record<string, unknown> = {}) => rec(id, "invoice", status, { type, lines: lines.map(([unitCents, ref]) => ({ text: id, qty: 1, unitCents, ref })), number: id, issuedAt: day(n), ...more }, day(n));
const cents = (l: ReturnType<typeof finalLines>) => l.reduce((s, x) => s + lineCents(x), 0);

// The walk's case: an assessment at $13,300 with a $1,520 change, invoiced and paid, then a build at $62,000 on top of it
const assess = decide("assess", 2, fixed(13_300));
const build = decide("build", 40, fixed(62_000), { adds: "assess" });
const first = [assess, bill("I1", "deposit", [[399_000, "assess"]], 3), rec("tickets", "change", "done", { cost: "$1,520", agreed: { by: "u", name: "Dee", initials: "D", at: day(20) } }, day(19)), bill("I2", "final", [[931_000], [152_000]], 30)];


describe("two phases in force", () => {
  it("keeps both decisions in force, and charges for both", () => {
    const items = [...first, build];
    expect(decisionsInForce(items).map((d) => d.id)).toEqual(["assess", "build"]);
    expect(currentDecision(items)).toMatchObject({ ambiguous: false, decision: { id: "build" } });
    expect(workPrice(first)).toMatchObject({ agreed: 1_482_000, final: 1_482_000 });
    expect(workPrice(items)).toMatchObject({ agreed: 7_682_000, final: 7_682_000 });
    // The second phase's own deposit, untouched by what the first was invoiced
    expect(depositLines(build, undefined, items)).toMatchObject([{ unitCents: 1_860_000, ref: "build" }]);
    expect(cents(finalLines(build, items))).toBe(6_200_000);
    expect(invoicedToEnd(first)).toBe(true);
    expect(invoicedToEnd(items)).toBe(false);
  });

  it("reads each phase exactly as if it were the only one", () => {
    const second = [build, bill("I3", "deposit", [[1_860_000]], 41, "paid"), bill("C1", "credit", [[50_000, "build"]], 44, "issued", { appliesTo: "I3" }), rec("feed", "change", "open", { cost: "$900", amount: 900, agreed: { by: "u", name: "Dee", initials: "D", at: day(50) } }, day(49))];
    const both = [...first, ...second];
    expect(phases(both).map((p) => [p.decision.id, p.items.map((i) => i.id)])).toEqual([["assess", first.map((i) => i.id)], ["build", second.map((i) => i.id)]]);
    expect(finalLines(assess, both)).toEqual(finalLines(assess, first));
    expect(finalLines(build, both)).toEqual(finalLines(build, second));
    const a = workPrice(first)!, b = workPrice(second)!;
    expect(workPrice(both)).toMatchObject({ agreed: a.agreed + b.agreed, final: a.final + b.final });
    expect(changesOutsidePrice(both).map((i) => i.id)).toEqual(["feed"]);
  });

  it("bills hours to the phase they were logged for, or the latest approved when they were logged", () => {
    const hourly = (high: number) => ({ pricing: "estimate", rateCents: 10_000, hoursLow: 2, hoursHigh: high, depositPercent: 0 });
    const d1 = decide("one", 1, hourly(10)), d2 = decide("two", 10, hourly(20), { adds: "one" });
    const log = (id: string, hours: number, n: number, more = {}) => rec(id, "time", "done", { date: day(n).slice(0, 10), hours, ...more }, day(n));
    const items = [d1, d2, log("a", 4, 5), log("b", 6, 12), log("c", 1, 13, { phase: "one" })];
    expect(cents(finalLines(d1, items))).toBe(50_000);
    expect(cents(finalLines(d2, items))).toBe(60_000);
    expect(workPrice(items)).toMatchObject({ agreed: 110_000 });
  });

  it("checks a draft against its own phase's price, and refuses to mix two", () => {
    const items = [...first, build];
    const f = (lines: [number, string][]) => InvoiceFields.parse(bill("x", "progress", lines, 60).fields);
    expect(overBilled(f([[6_200_000, "build"]]), items, day(1))).toBeUndefined();
    expect(overBilled(f([[6_200_001, "build"]]), items, day(1))).toBeDefined();
    expect(overBilled(f([[1_000_000, "assess"]]), items, day(1))).toBeDefined();
    expect(mixesPhases({ lines: [{ ref: "assess" }, { ref: "build" }] }, items)).toBe(true);
    expect(mixesPhases({ lines: [{ ref: "build" }, {}] }, items)).toBe(false);
    expect(mixesPhases({ lines: [{ ref: "assess" }, { ref: "build" }] }, [assess])).toBe(false);
    expect(phaseFor(bill("I9", "progress", [[100]], 50), items)?.decision.id).toBe("build");
    expect(phaseFor(bill("I9", "progress", [[100]], 50, "issued", { phase: "assess" }), items)?.decision.id).toBe("assess");
  });

  it("sends hours nobody placed to the phase that bills by the hour, never to a fixed price", () => {
    const hours = decide("hours", 1, { pricing: "estimate", rateCents: 10_000, hoursLow: 2, hoursHigh: 10, depositPercent: 0 }), flat = decide("flat", 10, fixed(5_000), { adds: "hours" });
    const items = [hours, flat, rec("t", "time", "done", { date: "2027-01-12", hours: 3 }, day(12))];
    expect(hourlyPhases(items).map((x) => x.decision.id)).toEqual(["hours"]);
    expect(cents(finalLines(hours, items))).toBe(30_000);
  });

  it("keeps a credit with its invoice, and a change with the phase neon1 put it in", () => {
    const dep = bill("I3", "deposit", [[1_860_000, "build"]], 41, "paid");
    const change = rec("late", "change", "open", { phase: "assess", cost: "$500", amount: 500 }, day(50));
    const items = [...first, build, dep, bill("C1", "credit", [[10_000]], 44, "issued", { appliesTo: "I3", phase: "assess" }), change];
    const of = (id: string) => phases(items).find((x) => x.items.some((i) => i.id === id))?.decision.id;
    expect([of("C1"), of("late")]).toEqual(["build", "assess"]);
    expect(mixesPhases({ type: "progress", phase: "build", lines: [{ ref: "late" }] }, items)).toBe(true);
    expect(mixesPhases({ type: "progress", phase: "assess", lines: [{ ref: "late" }] }, items)).toBe(false);
    expect(mixesPhases({ type: "progress", phase: "build", lines: [{ ref: "assess" }] }, items)).toBe(true);
    expect(mixesPhases({ type: "credit", phase: "assess", appliesTo: "I3", lines: [{ ref: "build" }] }, items)).toBe(false);
  });

  it("refunds a phase that shrank without touching the other", () => {
    const smaller = decide("build2", 45, fixed(10_000), { supersedes: ["build"], adds: "assess" });
    const items = [...first, build, bill("I3", "deposit", [[1_860_000, "build"]], 41, "paid"), smaller];
    expect(decisionsInForce(items).map((d) => d.id)).toEqual(["assess", "build2"]);
    const back = refundCredit(smaller, items)!;
    expect(back).toMatchObject({ appliesTo: "I3", lines: [{ unitCents: 860_000 }] });
    expect(refundCredit(assess, items)).toBeUndefined();
    const draft = InvoiceFields.parse({ type: "credit", refund: true, appliesTo: "I3", lines: back.lines });
    expect(spentAlready(draft, items)).toBe(false);
    expect(spentAlready({ ...draft, lines: [{ ...draft.lines[0]!, unitCents: 860_001 }] }, items)).toBe(true);
  });

  it("passes a credit on a voided invoice on only within its phase", () => {
    const void1 = bill("V1", "progress", [[500_000, "build"]], 42, "void", { voided: { by: "u", name: "P", at: day(43), reason: "Wrong" } });
    const items = [...first, build, void1, bill("C1", "credit", [[20_000, "build"]], 42, "issued", { appliesTo: "V1" })];
    expect(creditedLines([{ text: "x", qty: 1, unitCents: 500_000, ref: "build" }], items)).toMatchObject([{ unitCents: -20_000, ref: "C1" }]);
    expect(creditedLines([{ text: "x", qty: 1, unitCents: 500_000, ref: "assess" }], items)).toEqual([]);
  });
});


describe("a further phase after the first one's terms were revised", () => {
  const revised = decide("assess2", 50, fixed(14_000), { optionId: "o-assess2", supersedes: ["assess"] });
  const items = [...first, build, revised];

  it("links the next one to the newest work, so approving it replaces nothing and moves no invoice", () => {
    // The latest decision is the first phase's new terms. Linked to that, the next phase reads as another choice for the build
    expect(currentDecision(items).decision?.id).toBe("assess2");
    expect(replacedBy({ id: "n", fields: { adds: "assess2" } }, items).map((d) => d.id)).toEqual(["build"]);
    const adds = latestPhase(items)!.id;
    expect(adds).toBe("build");
    expect(replacedBy({ id: "n", fields: { adds } }, items)).toEqual([]);
    const paid = bill("I3", "deposit", [[1_860_000, "build"]], 41, "paid");
    const third = decide("third", 60, fixed(5_000), { adds });
    expect(phaseFor(paid, [...items, paid, third])?.decision.id).toBe("build");
    expect(phases([...items, paid, third]).map((p) => p.decision.id)).toEqual(["assess2", "build", "third"]);
    expect(latestPhase([])).toBeUndefined();
    expect(latestPhase([assess])?.id).toBe("assess");
  });

  it("asks for a phase that can be approved now, and for no other option", () => {
    const o = (id: string, fields = {}, status = "proposed") => rec(id, "option", status, fields, day(55));
    const ids = (of: Item[]) => choosable(of).map((i) => i.id);
    const waiting = [o("third", { adds: "build" }), o("instead"), o("other-build", { adds: "assess2" }), o("stale", { adds: "assess" }), o("draft", { adds: "build" }, "draft")];
    // Before any approval every shared option is a choice
    expect(ids(waiting)).toEqual(["third", "instead", "other-build", "stale"]);
    expect(ids([...items, ...waiting])).toEqual(["third"]);
    const step = rec("step", "handoff", "done", { accepted: { by: "u" } }, day(56));
    expect(ids([...items, ...waiting, step])).toEqual([]);
  });
});


describe("billing a change again after a credit", () => {
  const change = rec("extra", "change", "done", { cost: "$400", amount: 400 }, day(3));
  const on = (lines: [number, string?][]) => bill("I1", "progress", lines, 4);
  const again = (...items: Item[]) => changeBilledTwice(InvoiceFields.parse(bill("x", "progress", [[40_000, "extra"]], 9).fields), [change, ...items])?.change.id;
  const credit = (cents: number, ref?: string, status = "issued") => bill("C1", "credit", [[cents, ref]], 5, status, { appliesTo: "I1" });

  it("allows it once the change was credited in full, however the credit names it", () => {
    expect(again(on([[40_000, "extra"]]))).toBe("extra");
    expect(again(on([[40_000, "extra"]]), credit(40_000, "extra"))).toBeUndefined();
    expect(again(on([[40_000, "extra"]]), credit(40_000))).toBeUndefined();
    expect(again(on([[40_000, "extra"], [60_000, "work"]]), credit(100_000))).toBeUndefined();
  });

  it("refuses while any of it still stands: a drafted credit, a discount, or one that other lines can take", () => {
    expect(again(on([[40_000, "extra"]]), credit(40_000, "extra", "draft"))).toBe("extra");
    expect(again(on([[40_000, "extra"]]), credit(10_000, "extra"))).toBe("extra");
    expect(again(on([[40_000, "extra"], [60_000, "work"]]), credit(40_000))).toBe("extra");
    expect(again(on([[40_000, "extra"], [60_000, "work"]]), credit(60_000, "work"))).toBe("extra");
  });
});


describe("what approving an option replaces", () => {
  const opt = (id: string, fields: Record<string, unknown>) => ({ id, fields });
  it("adds, takes a second choice's place, revises one phase, or replaces everything", () => {
    const items = [assess, build];
    const names = (o: { id: string; fields: Record<string, unknown> }, of = items) => replacedBy(o, of).map((d) => d.id);
    expect(names(opt("n", { adds: "assess" }), [assess])).toEqual([]);
    // Another choice for the same second phase takes the place of the one approved
    expect(names(opt("n", { adds: "assess" }))).toEqual(["build"]);
    expect(names(opt("n", { adds: "build" }))).toEqual([]);
    expect(names(opt("n", { revises: "o-assess" }))).toEqual(["assess"]);
    expect(names(opt("n", { revises: "o-build" }))).toEqual(["build"]);
    expect(names(opt("n", {}))).toEqual(["assess", "build"]);
  });

  it("follows the base's revised terms, and nothing that replaced it outright", () => {
    const o = (id: string, fields = {}) => rec(id, "option", "approved", fields, day(1));
    const revised = decide("assess2", 5, fixed(14_000), { supersedes: ["assess"] }), other = decide("other", 5, fixed(900), { supersedes: ["assess"] });
    const options = [o("o-assess"), o("o-assess2", { revises: "o-assess" }), o("o-other")];
    expect(addsTo({ fields: { adds: "assess" } }, [assess, revised, ...options])?.id).toBe("assess2");
    expect(addsTo({ fields: { adds: "assess" } }, [assess, other, ...options])).toBeUndefined();
  });

  it("leaves one decision in force, and an old project with two unlinked ones, as they were", () => {
    expect(phaseItems(assess, first)).toBe(first);
    const old = [assess, decide("later", 9, fixed(500))];
    expect(decisionsInForce(old).map((d) => d.id)).toEqual(["later"]);
    expect(currentDecision(old)).toMatchObject({ ambiguous: true, decision: { id: "later" } });
    expect(phaseItems(old[1]!, old)).toBe(old);
  });
});
