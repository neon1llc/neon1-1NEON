// packages/domain/src/refunds.test.ts - What a refund made in Stripe does to an invoice's sums and to the price of the work.


import { describe, expect, it } from "vitest";
import { ANSWER_DAYS, allRefunded, balanceOf, duePartsOn, finalLines, gaveBackWhole, invoiceState, overBilled, refundCredit, refundedDeposit, refundsOn, toSendBack, workAccount, workPrice } from "./billing.ts";
import { optionHistory } from "./history.ts";
import { plusDays } from "./timing.ts";

const rec = (id: string, kind: string, status: string, fields: Record<string, unknown>, createdAt = "2027-01-01T12:00:00.000Z") => ({ id, kind, status, title: id, fields, createdAt, version: 1 });
const d = rec("d1", "decision", "approved", { optionId: "o1", code: "0039-r1-B", approvedAt: "2027-01-01T10:00:00.000Z", terms: { title: "B. Portal", cost: "$1,000 fixed" } });
const bill = (id: string, type: string, cents: number, o: Record<string, unknown> = {}, status = "paid") => rec(id, "invoice", status, { type, number: `INV-${id}`, issuedAt: "2027-01-02T12:00:00.000Z", dueDate: "2027-01-17", lines: [{ text: "Work", qty: 1, unitCents: cents, ref: "d1" }], ...o });
const made = (day: number) => `2027-01-${String(day).padStart(2, "0")}T15:00:00.000Z`;
const back = (cents: number, day = 5, state = "succeeded") => ({ id: `re_${cents}_${day}`, cents, state, at: made(day).slice(0, 10), made: made(day) });
const took = (cents: number, day: number, state = "lost") => ({ id: `du_${day}`, cents, state, reason: "fraudulent", at: made(day).slice(0, 10) });
const pay = (id: string, on: string, cents: number, o: Record<string, unknown> = {}) => rec(id, "payment", "done", { invoiceId: on, amountCents: cents, method: "card", receivedAt: "2027-01-03", recordedBy: "stripe", ...o });
const credit = (on: string, cents: number, o: Record<string, unknown> = {}) => rec(`c-${cents}`, "invoice", "issued", { type: "credit", appliesTo: on, number: `INV-c${cents}`, lines: [{ text: "Goodwill", qty: 1, unitCents: cents }], ...o });
const sent = (cents: number, method = "card", ref = "") => ({ sent: { cents, method, ref, on: "2027-01-05", by: "u1" } });


describe("a refund on an invoice", () => {
  it("leaves the balance as it was, whatever came in, was credited, or was sent", () => {
    for (const paid of [300, 700, 1000, 1600]) for (const off of [0, 200, 1000]) for (const refunded of [100, 300]) {
      const i = bill("a", "progress", 1000, {}, "issued"), base = [i, pay("p", "a", paid), ...(off ? [credit("a", off)] : [])];
      const after = base.map((x) => (x.id === "p" ? { ...x, fields: { ...x.fields, refunds: [back(refunded)] } } : x));
      expect(balanceOf(i, after), `${paid} ${off} ${refunded}`).toBe(balanceOf(i, base));
      expect(toSendBack(i, after)).toBe(Math.max(0, toSendBack(i, base) - refunded));
    }
  });

  it("a second payment after it pays for what was given up", () => {
    const i = bill("a", "deposit", 1000);
    expect(refundsOn(i, [i, pay("p", "a", 1000, { refunds: [back(1000)] }), pay("q", "a", 1000)])).toEqual({ sent: 1000, waived: 0 });
    expect(balanceOf(i, [i, pay("p", "a", 1000, { refunds: [back(1000)] }), pay("q", "a", 1000)])).toBe(0);
  });

  it("of a payment made twice isn't money given up", () => {
    const i = bill("a", "deposit", 1000), items = [i, pay("p", "a", 1000), pay("q", "a", 1000, { refunds: [back(1000)] })];
    expect(refundsOn(i, items)).toEqual({ sent: 1000, waived: 0 });
    expect([balanceOf(i, items), toSendBack(i, items), invoiceState(i, items, "2027-02-01")]).toEqual([0, 0, "paid"]);
  });

  it("of a payment made after the bank took back an earlier one isn't owed again", () => {
    const i = bill("a", "deposit", 1000), items = [i, pay("p", "a", 1000, { reversals: [took(1000, 4)] }), pay("q", "a", 1000, { refunds: [back(1000, 8)] })];
    expect([balanceOf(i, items), allRefunded(i, items)]).toEqual([0, true]);
  });

  it("of a payment made the same day the bank took back an earlier one isn't owed again", () => {
    const i = bill("a", "deposit", 1000), items = [i, pay("p", "a", 1000, { reversals: [{ ...took(1000, 8), taken: "2027-01-08T10:00:00.000Z" }] }), pay("q", "a", 1000, { refunds: [back(1000, 8)] })];
    expect(balanceOf(i, items)).toBe(0);
    // Part of it refunded days before, and the rest taken back
    expect(balanceOf(i, [i, pay("p", "a", 1000, { refunds: [back(100, 2)], reversals: [{ ...took(900, 8), taken: "2027-01-08T10:00:00.000Z" }] }), pay("q", "a", 900, { refunds: [back(900, 8)] })])).toBe(0);
    // Taken back later that day than another payment's refund for a credit, it is owed
    expect(balanceOf(i, [i, pay("p", "a", 500, { reversals: [{ ...took(500, 8), taken: "2027-01-08T20:00:00.000Z" }] }), pay("q", "a", 500, { refunds: [back(300, 8)] }), credit("a", 300)])).toBe(500);
  });

  it("made before neon1 reversed a payment recorded by hand came from money that still counted, so all of that payment is owed", () => {
    const hand = (cents: number, day: number) => ({ id: "hand-p", cents, state: "lost", reason: "reversed", at: made(day).slice(0, 10), hand: { by: "u1", name: "Pradeep", at: made(day), note: "Returned unpaid" } });
    const i = bill("a", "progress", 2250), rest = [pay("q", "a", 1250, { refunds: [back(300, 5)] }), credit("a", 300)], check = (day: number) => pay("p", "a", 1000, { method: "check", reversals: [hand(1000, day)] });
    expect(balanceOf(i, [i, check(8), ...rest])).toBe(1000);
    // Paid twice, the card given back, and then the check returned: nothing is held, and all of it is owed
    const twice = bill("b", "progress", 1000), card = pay("q", "b", 1000, { refunds: [back(1000, 5)] }), one = (day: number) => pay("p", "b", 1000, { method: "check", reversals: [hand(1000, day)] });
    expect(balanceOf(twice, [twice, one(8), card])).toBe(1000);
    // Reversed before the refund, the card was the only payment, so giving it back is money given up
    expect(balanceOf(twice, [twice, one(4), card])).toBe(0);
  });

  it("counts a check that came in before it and was recorded after it, so a returned check is owed in full", () => {
    const hand = { id: "hand-p", cents: 1000, state: "lost", reason: "reversed", at: "2027-01-08", hand: { by: "u1", name: "Pradeep", at: made(8), note: "Returned unpaid" } };
    const i = bill("a", "progress", 2250), rest = [pay("q", "a", 1250, { refunds: [back(300, 5)] }), credit("a", 300)];
    const check = (receivedAt: string, recorded: string) => ({ ...pay("p", "a", 1000, { method: "check", receivedAt, reversals: [hand] }), createdAt: recorded });
    expect(balanceOf(i, [i, check("2027-01-04", made(6)), ...rest])).toBe(1000);
    // Received the day of the refund, when it was recorded says which came first
    expect(balanceOf(i, [i, check("2027-01-05", "2027-01-05T14:00:00.000Z"), ...rest])).toBe(1000);
    expect(balanceOf(i, [i, check("2027-01-05", "2027-01-05T16:00:00.000Z"), ...rest])).toBe(700);
  });

  it("isn't owed again when a check is reversed as mistyped and recorded again under the day it came in", () => {
    const undone = (id: string, cents: number, recorded: number, day: number) => ({ ...pay(id, "a", cents, { method: "check", receivedAt: "2027-01-04", reversals: [{ id: `hand-${id}`, cents, state: "lost", reason: "reversed", at: made(day).slice(0, 10), hand: { by: "u1", name: "Pradeep", at: made(day), note: "Mistyped" } }] }), createdAt: made(recorded) });
    const again = (cents: number, day: number) => ({ ...pay("r", "a", cents, { method: "check", receivedAt: "2027-01-04" }), createdAt: `2027-01-0${day}T16:00:00.000Z` });
    const i = bill("a", "progress", 2250), card = pay("q", "a", 1250, { refunds: [back(300, 5)] });
    expect(balanceOf(i, [i, card, undone("p", 1000, 4, 6), again(1000, 6)])).toBe(0);
    // Corrected twice
    expect(balanceOf(i, [i, card, undone("p", 1000, 4, 6), { ...undone("s", 1000, 6, 7), createdAt: "2027-01-06T16:00:00.000Z" }, again(1000, 7)])).toBe(0);
    // Entered by hand as $900, then Stripe's own $1,000 arrives, and only then is the wrong one reversed
    expect(balanceOf(i, [i, pay("q", "a", 1000, { refunds: [back(300, 5)] }), undone("p", 900, 4, 7), { ...pay("s", "a", 1000, { receivedAt: "2027-01-04" }), createdAt: made(6) }])).toBe(250);
    // A late $100 check first typed as $400
    const b = bill("b", "progress", 2300), on = (x: ReturnType<typeof undone>) => ({ ...x, fields: { ...x.fields, invoiceId: "b" } });
    expect(balanceOf(b, [b, credit("b", 800), pay("q", "b", 1200, { refunds: [back(800, 5)] }), on(undone("p", 400, 6, 7)), on({ ...again(100, 7), fields: { ...again(100, 7).fields, reversals: [] } })])).toBe(200);
    // Typed as $100 and corrected to $1,000: with a credit and the corrected check returned, all of it is owed
    const r = again(1000, 6), returned = { ...r, fields: { ...r.fields, reversals: [{ id: "hand-r", cents: 1000, state: "lost", reason: "reversed", at: "2027-01-08", hand: { by: "u1", name: "Pradeep", at: made(8), note: "Returned unpaid" } }] } };
    expect(balanceOf(i, [i, card, undone("p", 100, 4, 6), returned, credit("a", 300)])).toBe(1000);
  });

  it("doesn't change what an earlier refund was for", () => {
    const i = bill("a", "progress", 1000), at = (refunds: unknown[]) => [i, pay("p", "a", 500, { refunds }), pay("q", "a", 500, { reversals: [took(500, 8)] }), credit("a", 300)];
    expect(balanceOf(i, at([back(300, 5)]))).toBe(500);
    expect(balanceOf(i, at([back(300, 5), back(100, 12)]))).toBe(500);
    expect(balanceOf(i, at([back(100, 12), back(300, 5)]))).toBe(500);
  });

  it("stays given up when a payment taken back after it is made again", () => {
    const i = bill("a", "progress", 2250), lost = { ...took(1950, 8), taken: made(8) };
    expect(balanceOf(i, [i, pay("p", "a", 2250, { refunds: [back(300, 5)], reversals: [lost] }), { ...pay("q", "a", 1950, { receivedAt: "2027-01-09" }), createdAt: made(9) }])).toBe(0);
    // Made again the day of the refund
    const hand = { id: "hand-p", cents: 1000, state: "lost", reason: "reversed", at: "2027-01-05", hand: { by: "u1", name: "Pradeep", at: "2027-01-05T16:00:00.000Z", note: "Returned unpaid" } };
    const all = [i, pay("p", "a", 1000, { method: "check", reversals: [hand] }), pay("q", "a", 1250, { refunds: [back(300, 5)] })];
    expect(balanceOf(i, all)).toBe(1000);
    expect(balanceOf(i, [...all, { ...pay("r", "a", 1000, { method: "check", receivedAt: "2027-01-05" }), createdAt: "2027-01-05T17:00:00.000Z" }])).toBe(0);
  });

  it("put on record by a later refund credit counts once on a part-paid invoice, and a plain discount is still a discount", () => {
    const i = bill("a", "progress", 2250, {}, "issued"), paid = pay("p", "a", 400, { refunds: [back(400, 5)] });
    expect(balanceOf(i, [i, paid])).toBe(1850);
    expect(balanceOf(i, [i, paid, credit("a", 400, { refund: true, issuedAt: made(6) })])).toBe(1850);
    expect(balanceOf(i, [i, paid, credit("a", 400, { issuedAt: made(6) })])).toBe(1450);
    expect(balanceOf(i, [i, paid, credit("a", 400, { refund: true, issuedAt: made(4) })])).toBe(1450);
  });

  it("isn't all given back while a bank holds the rest", () => {
    const i = bill("a", "deposit", 1000), p = pay("p", "a", 1000, { refunds: [back(300)], reversals: [took(700, 6, "held")] });
    expect([gaveBackWhole(p), allRefunded(i, [i, p])]).toEqual([false, false]);
  });

  it("recorded as sent under Stripe's number counts once, whatever way was picked", () => {
    const i = bill("a", "deposit", 1000), items = (method: string, ref = "") => [i, pay("p", "a", 1000, { refunds: [back(200)] }), credit("a", 200, sent(200, method, ref))];
    for (const x of [items("card"), items("ach"), items("other"), items("wire", "re_123")]) expect(refundsOn(i, x)).toEqual({ sent: 200, waived: 0 });
    expect(refundsOn(i, items("check", "1002"))).toEqual({ sent: 200, waived: 200 });
  });

  it("doesn't count once it failed or was canceled", () => {
    const i = bill("a", "deposit", 1000);
    for (const state of ["failed", "canceled"]) expect(refundsOn(i, [i, pay("p", "a", 1000, { refunds: [back(1000, 5, state)] })])).toEqual({ sent: 0, waived: 0 });
    expect(invoiceState(i, [i, pay("p", "a", 1000, { refunds: [back(1000, 5, "pending")] })], "2027-02-01")).toBe("refunded");
  });
});


describe("the price of the work", () => {
  const dep = bill("dep", "deposit", 50_000), paid = (refunds: unknown[] = []) => pay("p", "dep", 50_000, { refunds });
  const final = (cents: number, day: number) => bill("fin", "final", cents, { issuedAt: made(day) }, "issued");

  it("a deposit refunded before the final is billed by it, tax left out", () => {
    const taxed = { ...dep, fields: { ...dep.fields, taxCents: 4_000 } };
    expect(finalLines(d, [d, dep, paid()])[0]!.unitCents).toBe(50_000);
    expect(finalLines(d, [d, dep, paid([back(50_000)])])[0]!.unitCents).toBe(100_000);
    expect(finalLines(d, [d, taxed, pay("p", "dep", 54_000, { refunds: [back(27_000)] })])[0]!.unitCents).toBe(75_000);
    expect(workPrice([d, dep, paid([back(50_000)])])).toMatchObject({ agreed: 100_000, final: 100_000 });
    expect(workPrice([d, dep, paid([back(50_000)]), final(100_000, 9)])).toMatchObject({ final: 100_000 });
  });

  it("a refund after the final, or on any other invoice, is money given up", () => {
    const after = [d, dep, paid([back(50_000, 20)]), final(50_000, 9)];
    expect(finalLines(d, after)).toEqual([]);
    expect(workPrice(after)).toMatchObject({ final: 50_000 });
    const progress = [d, bill("dep", "progress", 50_000), paid([back(10_000)])];
    expect(finalLines(d, progress)[0]!.unitCents).toBe(50_000);
    expect(workPrice(progress)).toMatchObject({ final: 90_000 });
  });

  it("a refund made while a final stood stays given up when that final is voided, and one made after the void doesn't", () => {
    const gone = bill("fin", "final", 50_000, { issuedAt: made(9), voided: { by: "u1", name: "Pradeep", at: made(15), reason: "Typo" } }, "void");
    expect(finalLines(d, [d, dep, paid([back(50_000, 12)]), gone])[0]!.unitCents).toBe(50_000);
    expect(finalLines(d, [d, dep, paid([back(50_000, 20)]), gone])[0]!.unitCents).toBe(100_000);
  });

  it("two refunds, one on each side of the final, are told apart", () => {
    const x = workAccount(d, [d, dep, paid([back(20_000, 5), back(30_000, 20)]), final(70_000, 9)]);
    expect([x.billed, x.discounts, x.unbilled]).toEqual([100_000, 30_000, 20_000]);
  });

  it("a final that still takes the refunded deposit off is caught, unless it says it's a discount", () => {
    const items = [d, dep, paid([back(50_000)])], ask = (cents: number, more: { text: string; qty: number; unitCents: number; off?: "discount" }[] = []) => ({ type: "final" as const, lines: [{ text: "Balance", qty: 1, unitCents: cents, ref: "d1" }, ...more] });
    expect(refundedDeposit(ask(50_000), items)?.id).toBe("dep");
    expect(refundedDeposit(ask(100_000), items)).toBeUndefined();
    expect(refundedDeposit(ask(100_000, [{ text: "For the wait", qty: 1, unitCents: -50_000, off: "discount" }]), items)).toBeUndefined();
    expect(refundedDeposit(ask(50_000), [d, dep, paid()])).toBeUndefined();
    // The refund failed: asking for all of it is now too much
    expect(overBilled(ask(100_000), [d, dep, paid([back(50_000, 5, "failed")])], "2027-01-01")).toBeTruthy();
  });

  it("a refund credit for the same money isn't taken off twice, and none is suggested for a refunded deposit", () => {
    const items = [d, dep, paid([back(50_000)])];
    expect(workAccount(d, [...items, credit("dep", 50_000, { refund: true, lines: [{ text: "Refund", qty: 1, unitCents: 50_000, ref: "d1" }] })]).billed).toBe(0);
    expect(refundCredit(d, items)).toBeUndefined();
  });

  it("the option's history says it", () => {
    expect(optionHistory({ ...rec("o1", "option", "approved", {}), updatedAt: made(1) } as never, [d, dep, paid([back(20_000)])] as never).map((m) => m.text)).toContain("$200.00 on INV-dep refunded");
  });
});


it("what a bank took back from a part-paid invoice gets a day of its own, and what it holds doesn't", () => {
  const i = bill("a", "progress", 1000, {}, "issued"), at = (state: string) => [i, pay("p", "a", 400, { reversals: [took(400, 20, state)] })];
  expect(duePartsOn(i, at("lost"))).toEqual([{ cents: 600, due: "2027-01-17" }, { cents: 400, due: plusDays("2027-01-20", ANSWER_DAYS), reversed: true }]);
  expect(duePartsOn(i, at("held"))).toEqual([{ cents: 600, due: "2027-01-17" }]);
});


describe("a payment recorded by mistake after a refund", () => {
  const i = bill("a", "progress", 1000, {}, "issued"), first = pay("p", "a", 1000, { refunds: [back(1000)] });
  // Recorded on January 6, and dated before the refund of January 5
  const undone = (why?: string, createdAt = made(6)) => ({ ...pay("q", "a", 1000, { method: "check", recordedBy: "u1", receivedAt: "2027-01-02", reversals: [{ id: "hand", cents: 1000, state: "lost", reason: "", at: "2027-01-06", hand: { by: "u1", name: "Pat", at: made(6), note: "Typed on the wrong invoice", ...(why ? { why } : {}) } }] }), createdAt });
  const owed = (...more: ReturnType<typeof rec>[]) => balanceOf(i, [i, first, ...more]);

  it("leaves the refund as it was, and the client owes nothing again", () => {
    expect(owed()).toBe(0);
    expect(owed(undone("mistake"))).toBe(0);
  });

  it("is owed when the bank returned it, and reads as it did when nobody was asked", () => {
    expect(owed(undone("returned"))).toBe(1000);
    expect(owed(undone())).toBe(owed(undone("returned")));
  });

  it("isn't taken for the correction of a check its bank returned", () => {
    const check = { ...pay("r", "a", 1000, { method: "check", recordedBy: "u1", receivedAt: "2027-01-02", reversals: [{ id: "hand", cents: 1000, state: "lost", reason: "", at: "2027-01-10", hand: { by: "u1", name: "Pat", at: made(10), note: "Returned", why: "returned" } }] }), createdAt: made(6) };
    const wrong = { ...pay("s", "a", 1000, { method: "check", recordedBy: "u1", receivedAt: "2027-01-09", reversals: [{ id: "hand", cents: 1000, state: "lost", reason: "", at: "2027-01-12", hand: { by: "u1", name: "Pat", at: made(12), note: "Wrong invoice", why: "mistake" } }] }), createdAt: made(11) };
    expect([owed(check), owed(check, wrong)]).toEqual([1000, 1000]);
  });

  it("is owed when the mistake was on record before the refund, which can be why the money went back", () => {
    expect(owed(undone("mistake", made(4)))).toBe(1000);
  });
});
