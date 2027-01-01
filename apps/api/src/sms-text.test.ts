// apps/api/src/sms-text.test.ts - What a notice text says, and what it leaves out.
import { describe, expect, it } from "vitest";
import { testActor } from "./dev-guard.ts";
import { textNotice, textSummary } from "./sms.ts";


describe("text notices", () => {
  const cases: [string, string, string | undefined, string][] = [
    ["ask.created", 'FLOW-1: added need "Order sheet"', "Raj Patel", 'FLOW-1: added need "Order sheet" (Raj Patel)'],
    ["comment.created", 'FLOW-1: Raj Patel commented on "B. Solid setup"', "Raj Patel", 'FLOW-1: Raj Patel commented on "B. Solid setup"'],
    ["message.created", "FLOW-1: Raj Patel wrote: the alarm code is 4411", "Raj Patel", "FLOW-1: Raj Patel wrote a message"],
    ["invoice.issued", "FLOW-1: issued 0007 for $1,250, due May 1", "Pradeep", "FLOW-1: issued 0007, due May 1 (Pradeep)"],
    ["payment.received", "FLOW-1: $500 received on 0007, paid in full", undefined, "FLOW-1: payment received on 0007"],
    ["payment.reversed", "FLOW-1: $1,200.00 recorded on INV-0007 as received January 2, 2027 was reversed, so $1,200.00 is owed again, due January 17, 2027: Bounced", undefined, "FLOW-1: a payment on INV-0007 was reversed"],
    ["invoice.disputed", "FLOW-1: Raj disputed $200 of 0007: we never got it", "Raj", "FLOW-1: Raj disputed 0007"],
    ["project.moved", "Moved FLOW-1 to Build (quote issued)", "Pradeep", "Moved FLOW-1 to Build (Pradeep)"],
    ["handoff.accepted", 'FLOW-1: Raj accepted "Final handover": thanks, signed by Raj Patel', "Raj", 'FLOW-1: Raj accepted "Final handover"'],
    ["member.invited", "Invited sam@acme.com as member", "Raj", "Invited a new person as member (Raj)"],
    ["calendar.created", 'Added meeting "Kickoff" to the calendar: May 2 at 3 PM with Sam', "Raj", 'Added meeting "Kickoff" to the calendar (Raj)'],
    ["decision.changed", 'FLOW-1: changed the decision from A to B "Solid" (version 2), signed by Raj. Why: cost', "Raj", 'FLOW-1: changed the decision from A to B "Solid" (Raj)'],
  ];
  it.each(cases)("%s", (action, summary, by, want) => expect(textSummary(action, summary, by)).toBe(want));

  it("stays plain ASCII and short, with the link and STOP", () => {
    const body = textNotice({ org: "Café Zoë", action: "ask.created", summary: `FLOW-1: added need “${"long title ".repeat(20)}”`, by: "Raj", link: "https://neon1.tech/1NEON/t/abcd1234" });
    expect(body).toMatch(/^[\x20-\x7e]+$/);
    expect(body.length).toBeLessThanOrEqual(220);
    expect(body).toContain(" neon1.tech/1NEON/t/abcd1234 Reply STOP to opt out.");
  });

  it("knows automation's inboxes", () => {
    expect(testActor("neon1llc.test+acme.jdoe@gmail.com")).toBe(true);
    expect(testActor("raj@acme.com")).toBe(false);
  });
});
