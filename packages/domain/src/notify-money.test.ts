// packages/domain/src/notify-money.test.ts - Money sent back is billing news, so it emails by default; which card
// or bank account is saved stays with those who can pay.

import { describe, expect, it } from "vitest";
import { NOTIFY_GROUPS, emailDefault, hideMethod } from "./notify.ts";


describe("invoice.money_sent", () => {
  it("belongs to billing, which emails", () => {
    const group = NOTIFY_GROUPS.find((g) => g.match("invoice.money_sent"));
    expect(group?.id).toBe("billing");
    expect(emailDefault(group!, false)).toBe(true);
  });
});


describe("a notice to someone who can't pay", () => {
  const names = ["Visa •••• 4242", "bank account •••• 6789", "Bank of America, N.A. bank account •••• 6789", "1st Source Bank bank account •••• 6789", "St. Mary's Credit Union bank account •••• 6789", "U.S. Bank bank account •••• 6789", "J.P. Morgan Chase bank account •••• 6789"];
  it.each(names)("leaves out all of %s and nothing else", (name) => {
    const hidden = "a saved card or bank account";
    expect(hideMethod(`FLOW-1: issued INV-0007 for $1,200.00, due December 4, 2026. ${name} is charged that day unless you choose to pay another way`))
      .toBe("FLOW-1: issued INV-0007 for $1,200.00, due December 4, 2026. A saved card or bank account is charged that day unless you choose to pay another way");
    for (const said of [
      (m: string) => `FLOW-1: issued INV-0007 for $1,200.00, due December 4, 2026. Charged to ${m} now`,
      (m: string) => `FLOW-1: $5.00 on INV-0007 is charged to ${m} on December 4, 2026, unless you choose to pay another way`,
      (m: string) => `FLOW-1: INV-0007 won't be charged automatically: ${m} has expired. Pay it from the invoice`,
      (m: string) => `FLOW-1: Priya chose to pay INV-0007 another way, so ${m} won't be charged. It's due December 4, 2026`,
      (m: string) => `FLOW-1: $250.00 couldn't be held on ${m}. Declined`,
      (m: string) => `Priya saved ${m}, replacing ${m}, for invoices`,
      (m: string) => `Priya removed ${m}. Invoices are paid from 1NEON from now on`,
    ]) expect(hideMethod(said(name))).toBe(said(hidden));
  });
});
