// packages/domain/src/billing.test.ts - Money, invoice totals and balances, suggested lines, and the
// hashing behind signatures.


import { hasPayMethod, heldOn } from "./autopay.ts";
import { describe, expect, it } from "vitest";
import { AGREEMENT_TEXT } from "./agreement.ts";
import { invoiceSearch, changeCostWords, priceTextProblem, chargesMarkedHours, spentAlready, alignPrice, quickFixCap, balanceOf, canonical, clearingOn, failedOn, payableOn, depositLines, finalLines, hoursStanding, hoursBurn, burnLine, burnState, figuresOn, undisputedOn, initialsOf, invoiceNumber, invoiceState, invoiceTotal, money, parseMoney, paymentPlan, priceLine, priceMeaning, priceOf, quoteFields, reimbursementLines, sha256Hex, signedNameProblem, creditedLines, overBilled, refundCredit, creditTax, linesLeftOn, taxWithin, workAccount, workPrice } from "./billing.ts";
import { QuoteInput } from "./api.ts";
import { templateById } from "./defaults.ts";


// A stored record of a kind, with fields
const rec = (id: string, kind: string, status: string, fields: Record<string, unknown>, title = id) => ({ id, kind, status, fields, title });
const inv = (id: string, status: string, f: Record<string, unknown>) => rec(id, "invoice", status, { termsDays: 15, taxCents: 0, ...f });
const pay = (id: string, invoiceId: string, amountCents: number) => rec(id, "payment", "done", { invoiceId, amountCents, method: "ach", receivedAt: "2026-11-12", recordedBy: "u1" });


describe("money", () => {
  it("reads the first dollar amount in an estimate", () => {
    expect(parseMoney("$6,500 fixed")).toBe(650_000);
    expect(parseMoney("about $1,200.5")).toBe(120_050);
    expect(parseMoney("$400-$500")).toBe(40_000);
    expect(parseMoney("$900")).toBe(90_000);
    expect(parseMoney("ask me")).toBeUndefined();
  });

  it("writes cents as dollars", () => {
    expect(money(650_000)).toBe("$6,500.00");
    expect(money(-1_205)).toBe("-$12.05");
  });
});


describe("invoices", () => {
  it("totals lines and tax, and makes credits negative", () => {
    expect(invoiceTotal({ type: "deposit", taxCents: 100, lines: [{ text: "a", qty: 2, unitCents: 1_000 }, { text: "b", qty: 1, unitCents: 50 }] })).toBe(2_150);
    expect(invoiceTotal({ type: "credit", taxCents: 0, lines: [{ text: "a", qty: 1, unitCents: 500 }] })).toBe(-500);
  });

  it("numbers by proposal and place", () => {
    expect(invoiceNumber("0039", 1)).toBe("INV-0039-01");
  });

  it("subtracts payments and credits, and tells open, partly paid, overdue, and paid apart", () => {
    const i = inv("i1", "issued", { type: "deposit", lines: [{ text: "x", qty: 1, unitCents: 10_000 }], dueDate: "2026-11-20" });
    expect(invoiceState(i, [i], "2026-11-12")).toBe("open");
    const p1 = pay("p1", "i1", 4_000);
    expect(balanceOf(i, [i, p1])).toBe(6_000);
    expect(invoiceState(i, [i, p1], "2026-11-12")).toBe("partly_paid");
    expect(invoiceState(i, [i, p1], "2026-11-21")).toBe("overdue");
    const cr = inv("c1", "issued", { type: "credit", appliesTo: "i1", lines: [{ text: "goodwill", qty: 1, unitCents: 1_000 }] });
    expect(balanceOf(i, [i, p1, cr])).toBe(5_000);
    // A voided credit no longer counts
    expect(balanceOf(i, [i, p1, { ...cr, status: "void" }])).toBe(6_000);
    expect(invoiceState(i, [i, p1, cr, pay("p2", "i1", 5_000)], "2026-11-30")).toBe("paid");
    expect(invoiceState({ ...i, status: "void" }, [], "2026-11-12")).toBe("void");
  });

  it("never calls an invoice paid when a credit cleared it and no money arrived", () => {
    const i = inv("i1", "issued", { type: "reimbursement", lines: [{ text: "x", qty: 1, unitCents: 10_000 }], dueDate: "2026-11-20" });
    const cr = inv("c1", "issued", { type: "credit", appliesTo: "i1", lines: [{ text: "not owed", qty: 1, unitCents: 10_000 }] });
    expect(invoiceState(i, [i, cr], "2026-11-30")).toBe("credited");
    // Part paid and the rest credited is settled with money
    const part = { ...cr, fields: { ...cr.fields, lines: [{ text: "discount", qty: 1, unitCents: 6_000 }] } };
    expect(invoiceState(i, [i, pay("p1", "i1", 4_000), part], "2026-11-30")).toBe("paid");
  });

  it("counts a bank payment only once it clears, and shows one on its way or refused", () => {
    const i = inv("i1", "issued", { type: "deposit", lines: [{ text: "x", qty: 1, unitCents: 10_000 }], dueDate: "2026-11-20" });
    const started = { ...pay("p1", "i1", 10_000), status: "pending" };
    // On its way: still owed, nothing more to pay, and not overdue while the bank works
    expect(balanceOf(i, [i, started])).toBe(10_000);
    expect(clearingOn(i, [i, started])).toBe(10_000);
    expect(payableOn(i, [i, started])).toBe(0);
    expect(invoiceState(i, [i, started], "2026-11-25")).toBe("clearing");
    expect(failedOn(i, [i, started])).toBeUndefined();
    // Refused: owed again, overdue once the date passes, and the failure is there to show
    const refused = { ...started, status: "failed" };
    expect(payableOn(i, [i, refused])).toBe(10_000);
    expect(invoiceState(i, [i, refused], "2026-11-12")).toBe("open");
    expect(invoiceState(i, [i, refused], "2026-11-25")).toBe("overdue");
    expect(failedOn(i, [i, refused])?.amountCents).toBe(10_000);
    // Paid another way afterwards: the failure no longer asks for anything
    expect(failedOn(i, [i, refused, pay("p2", "i1", 10_000)])).toBeUndefined();
    // A transfer for part of it leaves the rest payable
    const part = { ...pay("p3", "i1", 4_000), status: "pending" };
    expect(payableOn(i, [i, part])).toBe(6_000);
    expect(invoiceState(i, [i, part], "2026-11-12")).toBe("open");
  });
});


describe("suggested lines", () => {
  const d = rec("d1", "decision", "approved", { code: "0039-r1-B", terms: { title: "B. Small intake portal on AWS", cost: "$6,500 fixed" } });

  it("asks half up front, then the rest", () => {
    const dep = depositLines(d);
    expect(dep).toEqual([{ text: "50% deposit on 0039-r1-B B. Small intake portal on AWS", qty: 1, unitCents: 325_000, ref: "d1" }]);
    const issued = inv("i1", "paid", { type: "deposit", lines: dep });
    expect(finalLines(d, [issued])[0]!.unitCents).toBe(325_000);
    // A voided deposit doesn't count against the balance
    expect(finalLines(d, [{ ...issued, status: "void" }])[0]!.unitCents).toBe(650_000);
  });

  // An hourly estimate: 20 to 24 hours at $175, so $3,500 to $4,200
  const est = { title: "B. Solid setup", pricing: "estimate" as const, rateCents: 17_500, hoursLow: 20, hoursHigh: 24 };
  const e = rec("d3", "decision", "approved", { code: "0039-r1-B", terms: est });
  const time = (id: string, hours: number) => rec(id, "time", "done", { date: "2026-11-12", hours });

  it("reads an estimate's range, and says what it means for the person paying", () => {
    const p = priceOf(est)!;
    expect(p).toEqual({ kind: "estimate", rateCents: 17_500, hoursLow: 20, hoursHigh: 24, lowCents: 350_000, highCents: 420_000, depositPercent: 50 });
    expect(priceLine(p)).toBe("$3,500 to $4,200 estimate");
    expect(priceMeaning(p)).toContain("can't pass $4,200");
    expect(priceMeaning(p)).toContain("$175 an hour");
    expect(priceMeaning(p, false)).not.toMatch(/an hour|\$175/);
    expect(priceMeaning(p, false)).toContain("can't pass $4,200");
    for (const x of [p, { kind: "fixed" as const, totalCents: 100, depositPercent: 0 }]) expect(priceMeaning(x)).toContain("Any sales tax that applies is added on the invoice.");
    expect(paymentPlan(p)[0]).toBe("$1,750.00 deposit (50% of the low end), due before work begins and credited to later invoices");
    // The written cost and hours follow the numbers, whatever was typed
    expect(alignPrice({ ...est, cost: "about four grand", hours: "a while" })).toMatchObject({ cost: "$3,500 to $4,200 estimate", hours: "20 to 24 hours" });
    // A fixed price keeps its own words, and an estimate missing its rate has no numbers to bill from
    expect(priceLine(priceOf({ cost: "$1,700 fixed" })!)).toBe("$1,700 fixed");
    expect(priceOf({ pricing: "estimate", hoursHigh: 10 })).toBeUndefined();
  });

  it("asks half of an estimate's low end up front, then the hours worked less that", () => {
    const dep = depositLines(e);
    expect(dep).toEqual([{ text: "Deposit on 0039-r1-B B. Solid setup: 50% of the estimate's low end ($3,500)", qty: 1, unitCents: 175_000, ref: "d3" }]);
    const paid = inv("i1", "paid", { type: "deposit", lines: dep, number: "INV-0039-01", issuedAt: "2026-10-01T12:00:00.000Z" });
    // 21 hours logged: 21 x $175 = $3,675, less the $1,750 deposit
    const lines = finalLines(e, [paid, time("t1", 12.5), time("t2", 8.5)]);
    expect(lines).toEqual([
      { text: "21 hours on 0039-r1-B B. Solid setup at $175 an hour", qty: 21, unitCents: 17_500, ref: "d3" },
      { text: "Less the deposit on INV-0039-01, paid", qty: 1, unitCents: -175_000, ref: "d3" },
    ]);
    // A bookkeeper reads what came off and when it was paid; an unpaid deposit, or a progress invoice, is named as invoiced earlier
    const got = rec("pay1", "payment", "done", { invoiceId: "i1", amountCents: 175_000, method: "check", receivedAt: "2026-10-03", recordedBy: "u" });
    expect(finalLines(e, [paid, got, time("t1", 12.5), time("t2", 8.5)])[1]!.text).toBe("Less the deposit on INV-0039-01, paid October 3, 2026");
    expect(finalLines(e, [{ ...paid, status: "issued" }, time("t1", 12.5), time("t2", 8.5)])[1]!.text).toBe("Less the deposit on INV-0039-01, invoiced earlier for this work");
    expect(invoiceTotal({ type: "final", taxCents: 0, lines })).toBe(192_500);
    // Once that final invoice exists, nothing more is owed for the same hours
    expect(finalLines(e, [paid, inv("i2", "issued", { type: "final", lines }), time("t1", 12.5), time("t2", 8.5)])).toEqual([]);
  });

  it("asks the deposit share the client agreed: 20% of the low end, or nothing up front", () => {
    const twenty = rec("d4", "decision", "approved", { code: "0039-r1-A", terms: { ...est, depositPercent: 20 } });
    expect(depositLines(twenty)).toEqual([{ text: "Deposit on 0039-r1-A B. Solid setup: 20% of the estimate's low end ($3,500)", qty: 1, unitCents: 70_000, ref: "d4" }]);
    expect(paymentPlan(priceOf({ ...est, depositPercent: 20 })!)[0]).toBe("$700.00 deposit (20% of the low end), due before work begins and credited to later invoices");
    const none = rec("d5", "decision", "approved", { terms: { cost: "$1,700 fixed", pricing: "fixed", depositPercent: 0 } });
    expect(depositLines(none)).toEqual([]);
    expect(paymentPlan(priceOf({ cost: "$1,700 fixed", depositPercent: 0 })!)).toEqual(["Nothing up front, then $1,700.00 when you accept the handover"]);
    // A draft deposit asks for nothing until it's issued, so a second draft still suggests the full share
    const draft = inv("i9", "draft", { type: "deposit", lines: depositLines(twenty) });
    expect(depositLines(twenty, undefined, [draft])).toHaveLength(1);
  });

  it("never bills past an estimate's high end, and shows the hours it doesn't charge for", () => {
    const lines = finalLines(e, [time("t1", 20), time("t2", 6.5)]);
    expect(lines[0]).toMatchObject({ qty: 24, unitCents: 17_500 });
    expect(lines[1]).toEqual({ text: "2.5 hours past the estimate's high end, not billed", qty: 2.5, unitCents: 0, ref: "d3" });
    expect(invoiceTotal({ type: "final", taxCents: 0, lines })).toBe(420_000);
    expect(hoursStanding(est, [time("t1", 20), time("t2", 6.5)])).toMatchObject({ logged: 26.5, billable: 24, over: 2.5, earnedCents: 420_000 });
    // With no hours logged, or a deposit larger than the hours so far, there's nothing to bill
    expect(finalLines(e, [])).toEqual([]);
    expect(finalLines(e, [inv("i1", "paid", { type: "deposit", lines: depositLines(e) }), time("t1", 4)])).toEqual([]);
    expect(hoursStanding({ cost: "$900 fixed" }, [time("t1", 4)])).toBeUndefined();
  });

  it("tells how near the hours are to the high end: ok, near from 80%, at from 100%", () => {
    const hourly = { pricing: "estimate" as const, rateCents: 10_000, hoursLow: 8, hoursHigh: 10 };
    expect(hoursBurn(hourly, [time("t1", 7.75)])).toMatchObject({ state: "ok", percent: 77 });
    expect(hoursBurn(hourly, [time("t1", 8)])).toMatchObject({ state: "near", logged: 8, high: 10, percent: 80 });
    expect(hoursBurn(hourly, [time("t1", 9.75)])?.state).toBe("near");
    expect(hoursBurn(hourly, [time("t1", 10)])).toMatchObject({ state: "at", percent: 100 });
    expect(hoursBurn(hourly, [time("t1", 12)])).toMatchObject({ state: "at", percent: 120 });
    // The line is a choice: 79.6% never reads as 80%
    expect(burnState(7.96, 10)).toBe("ok");
    expect(burnState(5, 10, 50)).toBe("near");
    expect(burnState(0.1 + 0.2 + 0.7, 1)).toBe("at");
    expect(burnState(5, 0)).toBe("ok");
  });

  it("leaves no-charge hours out of the burn, and has none for a fixed price", () => {
    const hourly = { pricing: "estimate" as const, rateCents: 10_000, hoursLow: 8, hoursHigh: 10 };
    const free = rec("f1", "time", "done", { hours: 5, noCharge: "warranty" });
    expect(hoursBurn(hourly, [time("t1", 4), free])).toMatchObject({ state: "ok", logged: 4 });
    expect(hoursBurn(hourly, [time("t1", 8), free])?.state).toBe("near");
    expect(hoursBurn({ cost: "$900 fixed", pricing: "fixed" }, [time("t1", 400)])).toBeUndefined();
    expect(hoursBurn({}, [time("t1", 4)])).toBeUndefined();
  });

  it("says it in one plain line only when it needs saying", () => {
    expect(burnLine({ state: "ok", logged: 3, high: 15, percent: 20 })).toBeUndefined();
    expect(burnLine({ state: "near", logged: 12, high: 15, percent: 80 })).toBe("12 of 15 hours: 80% of the high end");
    expect(burnLine({ state: "at", logged: 15, high: 15, percent: 100 })).toBe("15 of 15 hours: at the high end");
    expect(burnLine({ state: "at", logged: 16.5, high: 15, percent: 110 })).toBe("16.5 of 15 hours: past the high end");
  });

  it("has nothing to suggest when the price has no amount", () => {
    expect(depositLines(rec("d2", "decision", "approved", { terms: { cost: "time and materials" } }))).toEqual([]);
  });

  it("bills what neon1 bought at the receipt's cost, once", () => {
    const bought = rec("b1", "purchase", "bought", { buyer: "neon1", actual: "$189.99" }, "Label printer");
    const theirs = rec("b2", "purchase", "bought", { buyer: "client", actual: "$50" }, "Cables");
    const notYet = rec("b3", "purchase", "open", { buyer: "neon1", actual: "" }, "Router");
    const lines = reimbursementLines([bought, theirs, notYet], [{ itemId: "b1", uploaded: true }]);
    expect(lines).toEqual([{ text: "Label printer (at cost, receipt in Files)", qty: 1, unitCents: 18_999, ref: "b1" }]);
    // No file on the purchase, or one that never arrived: the line doesn't say there's a receipt
    for (const docs of [[], [{ itemId: "b2", uploaded: true }], [{ itemId: "b1", uploaded: false }]]) expect(reimbursementLines([bought], docs)[0]?.text).toBe("Label printer (at cost)");
    expect(reimbursementLines([bought, inv("i9", "issued", { type: "reimbursement", lines })])).toEqual([]);
  });
});


describe("signing", () => {
  it("hashes the same content the same way, whatever the key order", async () => {
    expect(canonical({ b: 1, a: [2, { d: 3, c: undefined }] })).toBe('{"a":[2,{"d":3}],"b":1}');
    expect(await sha256Hex(canonical({ a: 1, b: 2 }))).toBe(await sha256Hex(canonical({ b: 2, a: 1 })));
    expect(await sha256Hex(AGREEMENT_TEXT)).toMatch(/^[0-9a-f]{64}$/);
  });

  it("takes initials from a typed name", () => {
    expect(initialsOf("Priya  Patel")).toBe("PP");
  });
});


// A quick fix: one quote with nothing up front, shaped from the same price fields as any option
describe("quick fix quotes", () => {
  it("starts from a template with one draft quote at 2 to 5 hours and one handover step", () => {
    const t = templateById("quick_fix");
    expect(t.keyPrefix).toBe("FIX");
    expect(t.items.map((i) => [i.kind, i.status ?? "open"])).toEqual([["option", "draft"], ["handoff", "open"]]);
    expect(t.items[0]!.fields).toMatchObject({ pricing: "estimate", hoursLow: 2, hoursHigh: 5, depositPercent: 0 });
  });

  it("writes an hourly quote's words from its numbers, and asks for nothing up front", () => {
    const f = quoteFields({ pricing: "estimate", rateCents: 15_000, hoursLow: 2, hoursHigh: 5 });
    expect(f).toMatchObject({ cost: "$300 to $750 estimate", hours: "2 to 5 hours", depositPercent: 0, recommended: true });
    const p = priceOf(f)!;
    expect(depositLines({ id: "d", title: "x", fields: { terms: f } })).toEqual([]);
    expect(paymentPlan(p)).toEqual(["Nothing up front, then the hours worked when you accept the handover"]);
  });

  it("drops hours and rate from a fixed quote, and keeps the option's other fields", () => {
    const f = quoteFields({ pricing: "fixed", priceCents: 45_000 }, { rateCents: 15_000, hoursLow: 2, hoursHigh: 5, result: "Prints again", purchases: [{ name: "Cable" }] });
    expect(f).toMatchObject({ cost: "$450 fixed", hours: "", result: "Prints again", purchases: [{ name: "Cable" }] });
    expect(f.rateCents).toBeUndefined();
    expect(priceOf(f)).toEqual({ kind: "fixed", totalCents: 45_000, depositPercent: 0 });
  });

  it("refuses a quote with no price, a range backwards, or more hours than a quick fix", () => {
    expect(QuoteInput.safeParse({ pricing: "fixed" }).success).toBe(false);
    expect(QuoteInput.safeParse({ pricing: "estimate", hoursHigh: 5 }).success).toBe(false);
    expect(QuoteInput.safeParse({ pricing: "estimate", rateCents: 100, hoursLow: 6, hoursHigh: 5 }).success).toBe(false);
    expect(QuoteInput.safeParse({ pricing: "estimate", rateCents: 100, hoursHigh: 25 }).success).toBe(false);
    expect(QuoteInput.safeParse({ pricing: "estimate", rateCents: 100, hoursHigh: 5 }).success).toBe(true);
  });
});


// The hours list names an invoice only when the invoice charges the hours marked with it
describe("chargesMarkedHours", () => {
  const terms = { pricing: "estimate", rateCents: 16_000, hoursLow: 60, hoursHigh: 90 };
  const agreed = rec("d1", "decision", "done", { terms });
  const hours = (on: string, n: number) => rec(`h${on}${n}`, "time", "done", { hours: n, invoiceId: on });
  const bill = (id: string, ...lines: { qty: number; unitCents: number }[]) => inv(id, "issued", { type: "progress", lines: lines.map((l) => ({ text: "Work", ...l })) });
  const says = (on: ReturnType<typeof bill>, marked: number) => chargesMarkedHours(on, [agreed, on, hours(on.id, marked)]);

  it("is true when the lines list those hours, or charge for them after what was asked before", () => {
    expect(says(bill("a", { qty: 40, unitCents: 16_000 }, { qty: 1, unitCents: -288_000 }), 40)).toBe(true);
    expect(says(bill("b", { qty: 60, unitCents: 16_000 }, { qty: 1, unitCents: -320_000 }), 40)).toBe(true);
    expect(says(bill("c", { qty: 1, unitCents: 1_200_000 }), 75)).toBe(true);
  });

  it("is false when more hours were marked than the invoice asks for", () => {
    expect(says(bill("a", { qty: 75, unitCents: 16_000 }), 238)).toBe(false);
    expect(says(bill("b", { qty: 1, unitCents: 232_000 }), 244)).toBe(false);
  });
});


// A fixed price is read from the first amount in its text, so the text has to hold one total
describe("priceTextProblem", () => {
  it("refuses a fixed price with more than one amount", () => {
    for (const cost of ["$240 set-up, then $85 a month", "$240 set-up, $780 for the desktop, then $85 a month", "$9,500 for stage 1. Stage 2 is $5,700.", "$85/month + $240 set-up"]) expect(priceTextProblem({ pricing: "fixed", cost })).toMatch(/one fixed total/);
    expect(priceTextProblem({ cost: "$880 fixed (8 hours at $110)" })).toMatch(/one fixed total/);
  });

  it("allows one total, a repeating charge added after it, and prices that aren't fixed", () => {
    for (const cost of ["$4,800 fixed", "", "$6,500 fixed + ~$15/mo", "$0 setup + $240 per month"]) expect(priceTextProblem({ pricing: "fixed", cost })).toBeUndefined();
    expect(priceTextProblem({ cost: "$600 setup, then $2,340 a year" })).toBeUndefined();
    expect(priceTextProblem({ pricing: "estimate", cost: "$3,500 to $4,200 estimate" })).toBeUndefined();
  });
});


// A typed signature carries the signer's first and last names, so one name alone signs for no one
describe("signedNameProblem()", () => {
  it("takes the full name, an initial for the first name, and leaves out middle names", () => {
    for (const ok of ["Priya Raman", "priya raman", "P. Raman", "Priya K. Raman"]) expect(signedNameProblem(ok, "Priya Raman")).toBeUndefined();
    expect(signedNameProblem("Priya Raman", "Priya Kaur Raman")).toBeUndefined();
    expect(signedNameProblem("José Núñez", "Jose Nunez")).toBeUndefined();
  });
  it("refuses one name alone, someone else's, and digits", () => {
    for (const bad of ["Raman", "Priya", "Anita Raman", "Priya Rao", "anything123"]) expect(signedNameProblem(bad, "Priya Raman")).toBeDefined();
    expect(signedNameProblem("Cher", "Cher")).toBeUndefined();
  });
});


describe("no-charge hours", () => {
  it("stay on record but out of the bill and the cap", () => {
    const terms = { pricing: "estimate", rateCents: 10000, hoursLow: 10, hoursHigh: 20 } as never;
    const items = [
      { id: "t1", kind: "time", status: "done", fields: { hours: 8 } },
      { id: "t2", kind: "time", status: "done", fields: { hours: 3, noCharge: "defect" } },
    ];
    expect(hoursStanding(terms, items)).toMatchObject({ logged: 8, free: 3, billable: 8, earnedCents: 80000 });
  });
});


describe("a quick fix's charge cap", () => {
  const decision = (terms: Record<string, unknown>) => ({ id: "d1", kind: "decision", status: "done", fields: { terms } });
  it("is the quoted price, the amounts agreed in writing, and the invoice's sales tax", () => {
    const fixed = decision({ pricing: "fixed", cost: "$250 fixed" });
    expect(quickFixCap([fixed])).toBe(25_000);
    expect(quickFixCap([fixed], 2_000)).toBe(27_000);
    const agreed = { by: "u1", name: "Priya Raman", initials: "PR", at: "2026-12-01T00:00:00.000Z" };
    const items = [fixed,
      { id: "c1", kind: "change", status: "open", fields: { cost: "$140", amount: 140, agreed } },
      { id: "c2", kind: "change", status: "open", fields: { cost: "$90", amount: 90 } },
      { id: "p1", kind: "purchase", status: "bought", fields: { buyer: "neon1", amount: 60, agreed } },
      { id: "p2", kind: "purchase", status: "bought", fields: { buyer: "client", amount: 500, agreed } },
    ];
    expect(quickFixCap(items)).toBe(25_000 + 14_000 + 6_000);
    // What another issued invoice already asked for isn't room on this one; a draft asks for nothing yet
    const asked = (status: string) => inv("i9", status, { type: "reimbursement", lines: [{ text: "Cable", qty: 1, unitCents: 6_000, ref: "p1" }] });
    expect(quickFixCap([...items, asked("draft")])).toBe(45_000);
    expect(quickFixCap([...items, asked("paid")])).toBe(39_000);
  });
  it("leaves out a change agreed before the quote in force was approved, which that price includes", () => {
    const revised = { id: "d2", kind: "decision", status: "approved", fields: { approvedAt: "2026-12-05T00:00:00.000Z", terms: { pricing: "fixed", cost: "$800 fixed" } } };
    const change = (id: string, at: string) => ({ id, kind: "change", status: "open", fields: { cost: "$300", amount: 300, agreed: { by: "u1", name: "Priya Raman", initials: "PR", at } } });
    expect(quickFixCap([revised, change("c1", "2026-12-01T00:00:00.000Z")])).toBe(80_000);
    expect(quickFixCap([revised, change("c2", "2026-12-06T00:00:00.000Z")])).toBe(110_000);
  });
  it("is an estimate's high end, and unknown when the quote has no price in numbers", () => {
    expect(quickFixCap([decision({ pricing: "estimate", rateCents: 14_000, hoursLow: 1, hoursHigh: 2 })])).toBe(28_000);
    expect(quickFixCap([decision({ cost: "Depends on the router" })])).toBeUndefined();
    expect(quickFixCap([])).toBeUndefined();
  });
});


describe("an invoice's figures with a dispute", () => {
  const line = { text: "Work", qty: 1, unitCents: 212_625 };
  const disputed = (cents: number, resolved = false) => inv("i1", "issued", { type: "final", dueDate: "2026-12-21", lines: [line], dispute: { cents, reason: "hours look high", at: "2026-12-19T15:00:00Z", by: "u1", name: "Felicity", ...(resolved ? { resolved: { by: "u2", name: "Pradeep", at: "2026-12-20T15:00:00Z", note: "Explained on the invoice" } } : {}) } });

  it("holds the disputed part apart: total, held, balance, and only the balance can be overdue", () => {
    const i = disputed(30_375);
    expect(figuresOn(i, [i])).toEqual({ total: 212_625, held: 30_375, balance: 182_250 });
    expect(undisputedOn(i, [i])).toBe(182_250);
    expect(invoiceState(i, [i], "2026-12-23")).toBe("overdue");
  });

  it("with a part paid too, takes the held part from what is left, not from the total", () => {
    const i = disputed(30_375);
    expect(figuresOn(i, [i, pay("p1", "i1", 100_000)])).toEqual({ total: 212_625, held: 30_375, balance: 82_250 });
  });

  it("with all of it disputed, nothing is due and nothing is overdue", () => {
    const i = disputed(212_625);
    expect(figuresOn(i, [i])).toEqual({ total: 212_625, held: 212_625, balance: 0 });
    expect(undisputedOn(i, [i])).toBe(0);
    expect(invoiceState(i, [i], "2026-12-23")).not.toBe("overdue");
  });

  it("never holds more than is still owed", () => {
    const i = disputed(212_625);
    expect(figuresOn(i, [i, pay("p1", "i1", 200_000)])).toEqual({ total: 212_625, held: 12_625, balance: 0 });
  });

  it("an answered dispute holds nothing, and the balance is the whole amount owed", () => {
    const i = disputed(30_375, true);
    expect(figuresOn(i, [i])).toEqual({ total: 212_625, held: 0, balance: 212_625 });
  });
});

describe("money already credited or no longer owed", () => {
  const at = "2026-12-01T00:00:00.000Z";
  const rec = (id: string, kind: string, status: string, fields: Record<string, unknown>) => ({ id, kind, status, fields, title: id }) as never;
  const d = rec("d1", "decision", "approved", { terms: { pricing: "fixed", cost: "$750 fixed" }, approvedAt: at });
  const invoice = (id: string, status: string, type: string, cents: number, ref: string, more: Record<string, unknown> = {}) => rec(id, "invoice", status, { type, lines: [{ text: id, qty: 1, unitCents: cents, ref }], number: id, issuedAt: at, ...more });

  it("refuses a draft that asks for more than the option now in force, with nothing issued since", () => {
    expect(overBilled({ type: "final", lines: [{ text: "x", qty: 1, unitCents: 100_000, ref: "d1" }] }, [d], at)).toMatchObject({ by: undefined });
  });

  it("takes a voided invoice's credit off a purchase billed again", () => {
    const items = [invoice("INV-1", "void", "reimbursement", 10_000, "buy"), invoice("CR-1", "issued", "credit", 4_000, "buy", { appliesTo: "INV-1" })];
    const lines = [{ text: "Switch", qty: 1, unitCents: 10_000, ref: "buy" }];
    expect(creditedLines(lines, items)).toMatchObject([{ unitCents: -4_000, ref: "CR-1" }]);
    expect(creditedLines(lines, [...items, invoice("INV-2", "issued", "reimbursement", -4_000, "CR-1")])).toEqual([]);
  });

  const voided = [invoice("INV-1", "void", "reimbursement", 10_000, "buy"), invoice("CR-1", "issued", "credit", 4_000, "buy", { appliesTo: "INV-1" })];
  const bill = (cents: number) => [{ text: "Switch", qty: 1, unitCents: cents, ref: "buy" }];
  // An issued replacement: what it billed, with the credit's line on it
  const replaced = (number: string, status: string, cents: number, took: number) => rec(number, "invoice", status, { type: "reimbursement", number, issuedAt: at, lines: [...bill(cents), { text: "Less credit", qty: 1, unitCents: -took, ref: "CR-1" }] });

  it("carries the rest of a credit after replacements that could use only part", () => {
    const one = replaced("INV-2", "paid", 2_000, 1_500);
    expect(creditedLines(bill(1_000), [...voided, one])).toMatchObject([{ unitCents: -1_000, ref: "CR-1" }]);
    const two = replaced("INV-3", "issued", 2_000, 2_000);
    expect(creditedLines(bill(2_000), [...voided, one, two])).toMatchObject([{ unitCents: -500, ref: "CR-1" }]);
    expect(creditedLines(bill(2_000), [...voided, one, two, replaced("INV-4", "issued", 500, 500)])).toEqual([]);
  });

  it("gets a credit back from a replacement voided too, and takes no more than a draft still lacks", () => {
    expect(creditedLines(bill(10_000), [...voided, replaced("INV-2", "void", 10_000, 4_000)])).toMatchObject([{ unitCents: -4_000 }]);
    const short = [...bill(2_000), { text: "Less credit", qty: 1, unitCents: -500, ref: "CR-1" }];
    expect(creditedLines(short, voided)).toMatchObject([{ unitCents: -1_500 }]);
  });

  it("carries a credit to the cent across parts that round", () => {
    const hours = [{ text: "Hours", qty: 0.25, unitCents: 13_333, ref: "buy" }];
    const [first] = creditedLines(hours, voided);
    expect(first!.unitCents).toBe(-3_333);
    expect(creditedLines(bill(5_000), [...voided, replaced("INV-2", "issued", 3_333, 3_333)])).toMatchObject([{ unitCents: -667 }]);
  });

  it("treats every credit not marked a refund as a discount, which never pays for an overcharge", () => {
    const paid = invoice("INV-1", "paid", "deposit", 225_000, "d1");
    const credit = (goodwill: boolean) => invoice("CR-1", "issued", "credit", 25_000, "x", { appliesTo: "INV-1", ...(goodwill ? { goodwill } : {}) });
    expect(refundCredit(d, [d, paid, credit(true)])!.lines[0]!.unitCents).toBe(150_000);
    expect(refundCredit(d, [d, paid, credit(false)])!.lines[0]!.unitCents).toBe(150_000);
  });

  it("reads a refund credit from before the mark as a refund, so it isn't suggested again", () => {
    const paid = invoice("INV-1", "paid", "deposit", 225_000, "d1");
    const old = invoice("CR-1", "issued", "credit", 150_000, "d1", { appliesTo: "INV-1" });
    Object.assign((old as { fields: object }).fields, { lines: [{ text: "Refund on the work: less than invoiced", qty: 1, unitCents: 150_000, ref: "d1" }] });
    expect(workAccount(d, [d, paid, old]).billed).toBe(75_000);
    expect(refundCredit(d, [d, paid, old])).toBeUndefined();
  });

  it("counts an unlinked credit through an invoice holding only this decision's work", () => {
    const work = invoice("INV-1", "paid", "deposit", 100_000, "d1");
    const discount = rec("CR-1", "invoice", "issued", { type: "credit", appliesTo: "INV-1", lines: [{ text: "Discount", qty: 1, unitCents: 20_000 }] });
    expect(workAccount(d, [d, work, discount]).discounts).toBe(20_000);
  });

  it("counts only linked credit lines when its target invoice also holds other work", () => {
    const work = rec("INV-1", "invoice", "paid", { type: "deposit", lines: [{ text: "Work", qty: 1, unitCents: 100_000, ref: "d1" }, { text: "Other", qty: 1, unitCents: 50_000, ref: "other" }], number: "INV-1", issuedAt: at });
    const discount = rec("CR-1", "invoice", "issued", { type: "credit", appliesTo: "INV-1", lines: [{ text: "Work discount", qty: 1, unitCents: 10_000, ref: "d1" }, { text: "Other discount", qty: 1, unitCents: 5_000 }] });
    expect(workAccount(d, [d, work, discount, rec("other", "purchase", "done", {})]).discounts).toBe(10_000);
  });

  it("counts unlinked refunds against work and carries unlinked discounts from voided work invoices", () => {
    const paid = invoice("INV-1", "paid", "deposit", 100_000, "d1");
    const voided = invoice("INV-2", "void", "deposit", 50_000, "d1");
    const discount = rec("CR-1", "invoice", "issued", { type: "credit", appliesTo: "INV-2", lines: [{ text: "Discount", qty: 1, unitCents: 20_000 }] });
    const refund = rec("CR-2", "invoice", "issued", { type: "credit", appliesTo: "INV-1", refund: true, lines: [{ text: "Refund", qty: 1, unitCents: 30_000 }] });
    const account = workAccount(d, [d, paid, voided, discount, refund]);
    expect(account.billed).toBe(70_000);
    expect(account.discounts).toBe(20_000);
    expect(account.waiting).toMatchObject([{ id: "CR-1", cents: 20_000 }]);
  });
});

describe("an old refund credit drafted before the mark", () => {
  it("counts as a refund when asking whether its money was already used", () => {
    const decision = { id: "d1", kind: "decision", status: "done", fields: {} } as never;
    const draft = { type: "credit" as const, lines: [{ text: "Refund on a fix", qty: 1, unitCents: -5000, ref: "d1" }], taxCents: 0 };
    expect(spentAlready(draft as never, [decision])).toBe(true);
  });
});

describe("a saved method, to someone who can't pay", () => {
  it("counts as saved, so approving stays open, and names no card", () => {
    expect(hasPayMethod({ paySaved: true })).toBe(true);
    expect(hasPayMethod({})).toBe(false);
    expect(heldOn({})).toBe("the saved card or bank account");
  });
});


describe("workPrice", () => {
  const at = "2026-12-01T15:00:00.000Z";
  const later = "2026-12-08T15:00:00.000Z";
  const fixed = rec("d1", "decision", "approved", { approvedAt: at, terms: { pricing: "fixed", cost: "$6,800 fixed" } });
  const hourly = rec("d1", "decision", "approved", { approvedAt: at, terms: { pricing: "estimate", rateCents: 10_000, hoursLow: 10, hoursHigh: 20 } });
  const change = (id: string, f: Record<string, unknown>, status = "done", when = later) => rec(id, "change", status, { ...f, agreed: { by: "u1", name: "Priya Raman", initials: "PR", at: when } });
  const line = (unitCents: number, ref?: string) => ({ text: ref ?? "Work", qty: 1, unitCents, ref });
  const deposit = inv("i1", "paid", { type: "deposit", lines: [line(200_000, "d1")] });
  const final = (...lines: ReturnType<typeof line>[]) => inv("i2", "issued", { type: "final", lines });

  it("is the approved price when nothing changed, billed or not", () => {
    expect(workPrice([fixed])).toEqual({ agreed: 680_000, final: 680_000 });
    expect(workPrice([fixed, deposit])).toEqual({ agreed: 680_000, final: 680_000 });
    expect(workPrice([rec("d1", "decision", "approved", { terms: { cost: "To be agreed" } })])).toBeUndefined();
  });

  it("adds every paid change, with or without a dollar amount on the change", () => {
    const changes = [change("c1", { cost: "$450" }), change("c2", { cost: "$570 (6 hours at $95)" })];
    const billed = [fixed, deposit, ...changes, final(line(480_000), line(45_000), line(57_000))];
    expect(workPrice(billed)).toEqual({ agreed: 782_000, final: 782_000 });
    expect(workPrice([fixed, deposit, change("c1", { amount: 450 }), change("c2", { amount: 570 })])).toEqual({ agreed: 782_000, final: 782_000 });
    // One billed by name, one still to bill
    const named = inv("i3", "issued", { type: "progress", lines: [line(45_000, "c1")] });
    expect(workPrice([fixed, deposit, named, change("c1", { amount: 450 }), change("c2", { amount: 570 })])).toEqual({ agreed: 782_000, final: 782_000 });
  });

  it("leaves out a change that was declined, never agreed, or already inside the price", () => {
    const items = [fixed, change("c1", { amount: 900 }, "declined"), rec("c2", "change", "open", { amount: 700 }), change("c3", { amount: 300 }, "done", "2026-11-20T15:00:00.000Z")];
    expect(workPrice(items)).toEqual({ agreed: 680_000, final: 680_000 });
  });

  it("takes credits and discounts off, once", () => {
    const goodwill = inv("i3", "issued", { type: "credit", appliesTo: "i2", lines: [line(50_000)] });
    const typedNegative = inv("i4", "issued", { type: "credit", appliesTo: "i1", refund: true, lines: [line(-10_000, "d1")] });
    const items = [fixed, deposit, final(line(480_000, "d1")), goodwill, typedNegative, inv("i5", "draft", { type: "credit", appliesTo: "i2", lines: [line(99_900)] })];
    expect(workPrice(items)).toEqual({ agreed: 680_000, final: 620_000 });
    // The credit's invoice was voided, and the next one passed the credit on
    const voided = inv("i1", "void", { type: "deposit", lines: [line(200_000, "d1")] });
    const credit = inv("i3", "issued", { type: "credit", appliesTo: "i1", lines: [line(50_000, "d1")] });
    expect(workPrice([fixed, voided, credit, final(line(680_000, "d1"), line(-50_000, "i3"))])?.final).toBe(630_000);
  });

  it("keeps an earlier phase that was invoiced to its end, and counts one the new price takes off only once", () => {
    const first = rec("d0", "decision", "approved", { approvedAt: "2026-10-01T15:00:00.000Z", terms: { pricing: "fixed", cost: "$1,300 fixed" } });
    const second = { ...fixed, fields: { ...fixed.fields, supersedes: ["d0"] } };
    const phase = (ref?: string) => inv("i0", "paid", { type: "final", issuedAt: "2026-11-15T15:00:00.000Z", lines: [line(130_000, ref)] });
    // Mid-way through the second phase, then once it's invoiced to its end
    expect(workPrice([first, second, phase(), deposit])).toEqual({ agreed: 810_000, final: 810_000 });
    expect(workPrice([first, second, phase(), deposit, final(line(480_000))])).toEqual({ agreed: 810_000, final: 810_000 });
    // Billing takes a line that names the first decision off the new price
    expect(workPrice([first, second, phase("d0")])).toEqual({ agreed: 680_000, final: 680_000 });
    // A deposit on an option the client then changed isn't a finished phase
    expect(workPrice([first, second, inv("i0", "paid", { type: "deposit", issuedAt: "2026-11-15T15:00:00.000Z", lines: [line(40_000)] })])?.agreed).toBe(680_000);
  });

  it("leaves out purchases passed on, a care plan's retainer, sales tax, drafts, and voided bills", () => {
    const items = [
      fixed, deposit, rec("p1", "purchase", "done", { buyer: "neon1", amount: 120 }),
      inv("i2", "issued", { type: "final", taxCents: 33_000, lines: [line(480_000, "d1"), line(12_000, "p1")] }),
      inv("i3", "issued", { type: "reimbursement", lines: [line(70_000)] }), inv("i4", "issued", { type: "credit", appliesTo: "i3", lines: [line(5_000)] }),
      inv("i5", "issued", { type: "retainer", lines: [line(90_000)] }), inv("i6", "draft", { type: "progress", lines: [line(60_000)] }), inv("i7", "void", { type: "final", lines: [line(60_000)] }),
    ];
    expect(workPrice(items)?.final).toBe(680_000);
  });

  it("follows the hours on an estimate until the final invoice, and what was asked for when the work ends early", () => {
    const hours = rec("t1", "time", "done", { hours: 12, date: "2026-12-05" });
    expect(workPrice([hourly, hours, change("c1", { amount: 300 })])).toEqual({ agreed: 150_000, final: 150_000 });
    expect(workPrice([hourly, hours, inv("i2", "paid", { type: "final", lines: [line(110_000, "d1")] })])?.final).toBe(110_000);
    expect(workPrice([fixed, deposit], true)?.final).toBe(200_000);
  });
});


describe("the tax on a run of partial credits", () => {
  it("adds up to the invoice's own tax, to the cent, however it's split and whichever way it's entered", () => {
    let seed = 7;
    const int = (low: number, high: number) => { seed = (seed * 48_271) % 2_147_483_647; return low + (seed % (high - low + 1)); };
    for (let run = 0; run < 400; run++) {
      const lines = int(3, 90_000), taxCents = Math.round((lines * int(1, 1_100)) / 10_000);
      const bill = inv("b", "issued", { type: "final", number: "INV-1", taxCents, lines: [{ text: "Work", qty: 1, unitCents: lines }] });
      const items = [bill];
      for (let n = 0; n < 60 && linesLeftOn(bill, items) > 0; n++) {
        const left = linesLeftOn(bill, items);
        let cents = n > 5 ? left : int(1, left), tax: number;
        if (int(0, 1)) tax = creditTax(bill, cents, items);
        else {
          // Tax included, as a dispute is answered
          const whole = n > 5 ? left + taxCents - items.slice(1).reduce((sum, i) => sum + Number(i.fields.taxCents), 0) : cents;
          tax = taxWithin(bill, whole, items);
          cents = whole - tax;
        }
        expect(tax).toBeGreaterThanOrEqual(0);
        expect(Math.abs(tax - (cents * taxCents) / lines), `run ${run}`).toBeLessThanOrEqual(items.length + 1);
        if (cents) items.push(inv(`c${n}`, "issued", { type: "credit", appliesTo: "b", taxCents: tax, lines: [{ text: "Off", qty: 1, unitCents: -cents }] }));
        else break;
      }
      expect(items.slice(1).reduce((n, i) => n + Number(i.fields.taxCents), 0), `run ${run}: ${JSON.stringify(items.map((i) => i.fields))}`).toBe(taxCents);
    }
  });
});


describe("a change's cost in words", () => {
  it("says its dollars when the words carry none", () => {
    expect(changeCostWords({ cost: "About 3 more hours" }, 12_000)).toBe("About 3 more hours ($360 at $120 an hour)");
    expect(changeCostWords({ cost: "3 to 5 hours" }, 12_000)).toBe("3 to 5 hours ($360 to $600 at $120 an hour)");
    expect(changeCostWords({ cost: "About 3 more hours", amount: 400 }, 12_000)).toBe("About 3 more hours ($400)");
    expect(changeCostWords({ cost: "", amount: 400 })).toBe("$400");
  });

  it("leaves words that already say dollars, or that no rate can price", () => {
    expect(changeCostWords({ cost: "$360 more", amount: 360 }, 12_000)).toBe("$360 more");
    expect(changeCostWords({ cost: "About 3 more hours" })).toBe("About 3 more hours");
    expect(changeCostWords({ cost: "One more license" }, 12_000)).toBe("One more license");
  });
});

describe("invoiceSearch", () => {
  const find = (words: string, number = "INV-0039-01") => Boolean(invoiceSearch(words)?.(number));
  it("reads a number as copied off a check", () => {
    for (const words of ["INV-0039-01", "inv 0039 01", "0039-01", "0039 01", "inv#0039-01", "Invoice 0039-01", "INV003901", "0039", "inv-0039", "#0039"]) expect(find(words), words).toBe(true);
    for (const words of ["0039-02", "39", "inv", "retail", "MORPH-1", "900"]) expect(find(words), words).toBe(false);
  });
  it("leaves a project key to the project search", () => {
    expect(find("MORPH-1", "INV-MORPH-1-01")).toBe(false);
    expect(find("inv-morph-1", "INV-MORPH-1-01")).toBe(true);
    expect(find("morph-1-01", "INV-MORPH-1-01")).toBe(true);
  });
});
