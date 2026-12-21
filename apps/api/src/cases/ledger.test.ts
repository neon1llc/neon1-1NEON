// apps/api/src/cases/ledger.test.ts - Check the financial records a case can actually represent.


import { expect, it } from "vitest";
import { checkLedger } from "./ledger.ts";
import type { Case, Event } from "./schema.ts";


const root = "/t/{org}/projects/{project:p}";

// Supply only the event fields used by the ledger.
function event(seq: number, method: NonNullable<Event["call"]>["method"], path: string, body?: unknown, bind?: string, status = 200, fit: Event["fit"] = "native"): Event {
  return { seq, at: "2027-01-01T12:00:00Z", actor: "op", src: "fill", fit,
    call: { method, path: root + path, body, bind }, expect: { status, events: [] } };
}

// A case ledger uses named references in place of generated IDs.
function findings(events: Event[]) {
  return checkLedger({ events } as Case);
}

const draft = (seq: number, name: string, type = "final", appliesTo?: string) => event(seq, "POST", "/invoices", {
  type, appliesTo, lines: [{ text: "Work", qty: 1.25, unitCents: 1001 }, { text: "Adjustment", qty: 1, unitCents: -1 }],
}, `invoice:${name}`, 201);
const issue = (seq: number, name: string) => event(seq, "POST", `/invoices/{invoice:${name}}/issue`);
const pay = (seq: number, amountCents: number, ref: string) => event(seq, "POST", "/invoices/{invoice:a}/payments", { amountCents, ref }, undefined, 201);

it("rounds each line to cents and allows partial payments through the total", () => {
  expect(findings([draft(1, "a"), issue(2, "a"), pay(3, 500, "first"), pay(4, 750, "second")])).toEqual([]);
  expect(findings([draft(1, "a"), issue(2, "a"), pay(3, 1251, "first")])).toEqual([
    { seq: 3, message: "payments on invoice:a total 1251 cents, above 1250 cents after credits" },
  ]);
});

it("applies issued credits and draft edits, and flags repeated references", () => {
  const credit = event(3, "POST", "/invoices", { type: "credit", appliesTo: "{invoice:a}", lines: [{ text: "Credit", unitCents: 250 }] }, "invoice:c", 201);
  expect(findings([draft(1, "a"), issue(2, "a"), credit, issue(4, "c"), pay(5, 1000, "check"), pay(6, 1, "check")])).toEqual([
    { seq: 6, message: "payment reference repeats on invoice:a" },
    { seq: 6, message: "payments on invoice:a total 1001 cents, above 1000 cents after credits" },
  ]);
  const edit = event(2, "PATCH", "/invoices/{invoice:a}", { lines: [{ text: "Revised", unitCents: 2000 }], taxCents: 100 });
  expect(findings([draft(1, "a"), edit, issue(3, "a"), pay(4, 2101, "check")])[0]?.message).toContain("above 2100 cents");
});

it("ignores failed, offline, hypothetical, and checkout events", () => {
  const failed = { ...pay(3, 9999, "failed"), expect: { status: 400, events: [] } };
  const gap = { ...pay(4, 9999, "gap"), fit: "gap" as const };
  const offline = { ...pay(5, 9999, "offline"), call: undefined };
  const checkout = event(6, "POST", "/invoices/{invoice:a}/pay", {}, undefined, 200);
  expect(findings([draft(1, "a", "deposit"), issue(2, "a"), failed, gap, offline, checkout, pay(7, 1250, "real")])).toEqual([]);
});

it("reports missing amounts, invalid references, and invalid time entries", () => {
  const unknown = event(1, "POST", "/invoices", { type: "final" }, "invoice:a", 201);
  const time = event(4, "POST", "/items", { kind: "time", fields: { date: "2027-01-01", hours: 1.1 } }, undefined, 201);
  expect(findings([unknown, issue(2, "a"), pay(3, 1, "check"), time])).toEqual([
    { seq: 3, message: "payment on invoice:a cannot be reconciled without explicit invoice lines" },
    { seq: 4, message: "time entry has invalid date, quarter hours, or no-charge reason" },
  ]);
  expect(findings([draft(1, "a"), pay(2, 1, "check")])[0]?.message).toContain("does not name an open bill");
  expect(findings([draft(1, "a"), issue(2, "a"), pay(3, -1, "check")])[0]?.message).toContain("positive whole-cent");
});

it("reconciles an automatic draft only after an explicit edit", () => {
  const read = event(1, "GET", "", undefined, "invoice:a", 200, "gap");
  read.call = { ...read.call!, pick: "items[title=Final invoice].id" };
  const edit = event(2, "PATCH", "/invoices/{invoice:a}", {
    lines: [{ text: "Work", qty: 2, unitCents: 500 }],
  });
  expect(findings([read, edit, issue(3, "a"), pay(4, 1000, "check")])).toEqual([]);
  expect(findings([read, issue(2, "a"), pay(3, 1000, "check")])).toEqual([
    { seq: 3, message: "payment on invoice:a cannot be reconciled without explicit invoice lines" },
  ]);
});

it("checks explicit hourly arithmetic and excludes no-charge and later time", () => {
  const time = (seq: number, hours: number, noCharge?: string) =>
    event(seq, "POST", "/items", { kind: "time", fields: { date: "2027-01-01", hours, noCharge } }, undefined, 201);
  const bill = event(3, "POST", "/invoices", {
    type: "final", lines: [{ text: "Logged work: 4 hours at $100", qty: 4, unitCents: 10000 }],
  }, "invoice:a", 201);
  expect(findings([time(1, 3.5), time(2, 2, "warranty"), bill, time(4, 1), issue(5, "a")])).toEqual([
    { seq: 5, message: "invoice invoice:a describes 4 hourly units, but only 3.5 chargeable hours were logged by the draft edit" },
  ]);
  const wrong = event(1, "POST", "/invoices", {
    type: "progress", lines: [{ text: "Change agreed: 4 hours at $100", qty: 1, unitCents: 30000 }],
  }, "invoice:a", 201);
  expect(findings([wrong, issue(2, "a")])).toEqual([
    { seq: 1, message: "invoice line describes 4 hours at 10000 cents, but totals 30000 cents" },
  ]);
});

it("does not apply draft or void credits to a payment", () => {
  const credit = event(3, "POST", "/invoices", {
    type: "credit", appliesTo: "{invoice:a}", lines: [{ text: "Credit", unitCents: 250 }],
  }, "invoice:c", 201);
  const voidCredit = event(5, "POST", "/invoices/{invoice:c}/void");
  expect(findings([draft(1, "a"), issue(2, "a"), credit, pay(4, 500, "first"), issue(5, "c"), voidCredit, pay(6, 750, "last")])).toEqual([]);
});

it("uses the draft update route for tax and the latest edit time for hours", () => {
  const time = (seq: number, hours: number) =>
    event(seq, "POST", "/items", { kind: "time", fields: { date: "2027-01-01", hours } }, undefined, 201);
  const bill = event(2, "POST", "/invoices", {
    type: "final", taxCents: 500, lines: [{ text: "Logged work: 4 hours at $100", qty: 4, unitCents: 10000 }],
  }, "invoice:a", 201);
  const note = event(4, "PATCH", "/invoices/{invoice:a}", { note: "Updated purchase order" });
  expect(findings([time(1, 3), bill, time(3, 1), note, issue(5, "a"), pay(6, 40001, "check")])).toEqual([
    { seq: 6, message: "payments on invoice:a total 40001 cents, above 40000 cents after credits" },
  ]);
});

it("rejects credits against another project", () => {
  const credit = event(3, "POST", "/invoices", {
    type: "credit", appliesTo: "{invoice:a}", lines: [{ text: "Credit", unitCents: 250 }],
  }, "invoice:c", 201);
  credit.call!.path = credit.call!.path.replace("{project:p}", "{project:q}");
  const creditIssue = issue(4, "c");
  creditIssue.call!.path = creditIssue.call!.path.replace("{project:p}", "{project:q}");
  expect(findings([draft(1, "a"), issue(2, "a"), credit, creditIssue])).toEqual([
    { seq: 4, message: "credit invoice:c does not name an issued invoice" },
  ]);
});

it("flags invalid draft tax and payment references", () => {
  const tax = event(2, "PATCH", "/invoices/{invoice:a}", { taxCents: -1 });
  expect(findings([draft(1, "a"), tax])).toEqual([
    { seq: 2, message: "invoice tax does not match the draft update contract" },
  ]);
  expect(findings([draft(1, "a"), issue(2, "a"), pay(3, 100, "x".repeat(121))])).toEqual([
    { seq: 3, message: "payment reference on invoice:a does not match the billing contract" },
  ]);
});
