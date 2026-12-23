// packages/domain/src/notify-moves.test.ts - A run of lane moves is one notice, and neon1's account numbering stays out of notices.
import { describe, expect, it } from "vitest";
import { noticeSummary, settledMoves } from "./notify.ts";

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
