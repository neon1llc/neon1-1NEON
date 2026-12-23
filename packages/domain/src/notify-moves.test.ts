// packages/domain/src/notify-moves.test.ts - A run of lane moves is one notice, and neon1's account numbering stays out of notices.
import { describe, expect, it } from "vitest";
import { clientEssentials, noticeSummary, settledMoves } from "./notify.ts";

const ev = (action: string, target: string, at: string) => ({ action, target, at });

describe("settledMoves", () => {
  it("keeps the latest of a project's moves made within half an hour of each other, and every other event", () => {
    const events = [
      ev("project.moved", "p1", "2026-12-22T15:20:00.000Z"),
      ev("agreement.signed", "t1", "2026-12-22T15:15:00.000Z"),
      ev("project.moved", "p1", "2026-12-22T15:10:00.000Z"),
      ev("project.moved", "p2", "2026-12-22T15:09:00.000Z"),
      ev("project.moved", "p1", "2026-12-22T15:00:00.000Z"),
      ev("project.moved", "p1", "2026-12-22T09:00:00.000Z"),
    ];
    expect(settledMoves(events).map((e) => `${e.target} ${e.at.slice(11, 16)} ${e.action}`)).toEqual([
      "p1 15:20 project.moved", "t1 15:15 agreement.signed", "p2 15:09 project.moved", "p1 09:00 project.moved",
    ]);
  });
});

describe("noticeSummary", () => {
  it("leaves neon1's account numbers out, and still says Quote on a quick fix", () => {
    expect(noticeSummary("Harborline became a client (NP-0235 → N1-0902)", false)).toBe("Harborline became a client");
    expect(noticeSummary("FLOW-1: Proposal 0041-r1 issued", true)).toBe("FLOW-1: Quote 0041-r1 issued");
    expect(noticeSummary("Moved FLOW-1 to Build (quote issued)", false)).toBe("Moved FLOW-1 to Build (quote issued)");
  });
});

describe("clientEssentials", () => {
  it("folds becoming a client and its agreement into one welcome, and drops options, logged time, and a paid invoice's issue", () => {
    const e = (action: string, summary: string, at: string) => ({ action, summary, at: `2026-12-22T${at}:00.000Z` });
    const events = [
      e("payment.received", "PRJ-1: $270.00 received on INV-0571-01, paid in full", "15:30"),
      e("time.created", "PRJ-1: added time \"Set up\"", "15:29"),
      e("invoice.issued", "PRJ-1: issued INV-0571-02 for $630.00, due January 6, 2027", "15:28"),
      e("invoice.issued", "PRJ-1: issued INV-0571-01 for $270.00, due December 22, 2026", "15:27"),
      e("decision.approved", "PRJ-1: approved 0571-r1-A", "15:07"),
      e("agreement.signed", "Morgan signed neon1's service agreement", "15:06"),
      e("proposal.issued", "PRJ-1: issued Proposal 0571-r1", "15:06"),
      e("option.created", "PRJ-1: added option \"Nightly backup\"", "15:05"),
      e("prospect.promoted", "Reyes Family Dental became a client (NP-0242 → N1-0913)", "15:05"),
      e("agreement.signed", "Morgan signed neon1's service agreement, edition 2.5", "09:00"),
    ];
    expect(clientEssentials(events).map((x) => x.summary)).toEqual([
      "PRJ-1: $270.00 received on INV-0571-01, paid in full",
      "PRJ-1: issued INV-0571-02 for $630.00, due January 6, 2027",
      "PRJ-1: approved 0571-r1-A",
      "PRJ-1: issued Proposal 0571-r1",
      "Welcome. Reyes Family Dental is now a client, with the service agreement signed",
      "Morgan signed neon1's service agreement, edition 2.5",
    ]);
  });
});
