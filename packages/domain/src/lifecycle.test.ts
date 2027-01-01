// packages/domain/src/lifecycle.test.ts - Whose move a project is, and who a list names as its owner.


import { describe, expect, it } from "vitest";

import { contractStates, endProblem, isOver, nextMove, ownerOf, waitingOn } from "./lifecycle.ts";


const event = { at: "2026-12-01T10:00:00.000Z", by: "u1", name: "neon1", note: "" };


describe("a project's next move, for a list", () => {
  const build = { id: "build", exit: "All planned work done." };
  it("is what neon1 asked for, then an open choice, then what finishes the lane", () => {
    const waiting = { need: "Access to the billing export", at: "2026-12-01T00:00:00Z" } as never;
    expect(nextMove({ waiting, choosing: true }, build, false)).toBe("Access to the billing export");
    expect(nextMove({ choosing: true }, build, false)).toBe("Choose an option");
    expect(nextMove({}, { id: "decide", exit: "An option approved" }, false)).toBe("Choose an option");
    expect(nextMove({}, build, false)).toBe("To finish: all planned work done");
  });
  it("is nothing for a lane with no finish set, or a project that is paused or closed", () => {
    expect(nextMove({}, { id: "build", exit: "" }, false)).toBeUndefined();
    expect(nextMove({ paused: { at: "2026-12-01T00:00:00Z" } as never }, build, false)).toBeUndefined();
    expect(nextMove({}, build, true)).toBeUndefined();
  });
});

describe("whose move a project is", () => {
  it("is neon1's while the work is neon1's to do", () => {
    expect(waitingOn({}, { id: "build" }, false)).toBe("neon1");
    expect(waitingOn({}, { id: "s_custom", step: "verify" }, false)).toBe("neon1");
    expect(waitingOn({}, undefined, false)).toBe("neon1");
  });

  it("is the client's in a lane that stands for their decision, whatever the lane is called", () => {
    expect(waitingOn({}, { id: "decide" }, false)).toBe("client");
    expect(waitingOn({}, { id: "s_signoff", step: "decide" }, false)).toBe("client");
  });

  it("is the client's once neon1 records that it is waiting on them", () => {
    expect(waitingOn({ waiting: { ...event, need: "A VPN account" } }, { id: "build" }, false)).toBe("client");
  });

  it("is the client's while an issued option waits for their choice, whatever the lane", () => {
    expect(waitingOn({ choosing: true }, { id: "propose" }, false)).toBe("client");
  });

  it("says paused before anything else, and nothing once closed", () => {
    expect(waitingOn({ paused: { ...event, reason: "waiting" }, waiting: { ...event, need: "A VPN account" } }, { id: "decide" }, false)).toBe("paused");
    expect(waitingOn({ paused: { ...event, reason: "other" } }, { id: "closed" }, true)).toBeUndefined();
  });

  it("is nobody's once the project has ended", () => {
    const ended = { ...event, reason: "other" as const };
    expect(waitingOn({ ended }, { id: "build" }, false)).toBeUndefined();
    const lanes = [{ id: "build" }, { id: "closed" }];
    expect(isOver({ stageId: "build", ended }, lanes)).toBe(true);
    expect(isOver({ stageId: "closed" }, lanes)).toBe(true);
    expect(isOver({ stageId: "build" }, lanes)).toBe(false);
  });
});


describe("a project's owner in a list", () => {
  const person = (userId: string, role: "lead_engineer" | "sponsor" | "decision_maker" | "tech_contact" | "stakeholder" | "observer") => ({ userId, role });

  it("is the sponsor, else the decision maker, else the engineer", () => {
    expect(ownerOf({ people: [person("e", "lead_engineer"), person("d", "decision_maker"), person("s", "sponsor")] })?.userId).toBe("s");
    expect(ownerOf({ people: [person("e", "lead_engineer"), person("d", "decision_maker")] })?.userId).toBe("d");
    expect(ownerOf({ people: [person("t", "tech_contact"), person("e", "lead_engineer")] })?.userId).toBe("e");
  });

  it("is nobody when only contacts and observers are on it", () => {
    expect(ownerOf({ people: [person("t", "tech_contact"), person("o", "observer")] })).toBeUndefined();
    expect(ownerOf({ people: [] })).toBeUndefined();
  });
});


describe("free fixes after handover", () => {
  const until = (fixesThrough?: string) => contractStates({ waiting: undefined, paused: undefined, ended: undefined, payNotice: undefined, endNotice: undefined, handover: { ...event, ...(fixesThrough ? { fixesThrough } : {}) } }, [], "2026-12-02").defectsUntil;
  it("run 30 days, or through a later day given at handover", () => {
    expect(until()).toBe("2026-12-31");
    expect(until("2027-01-30")).toBe("2027-01-30");
    expect(until("2026-12-10")).toBe("2026-12-31");
  });
});


describe("ending on written notice", () => {
  const s = contractStates({ waiting: undefined, paused: undefined, ended: undefined, handover: undefined, payNotice: undefined, endNotice: undefined }, [], "2027-03-01");
  it("needs the date the notice was sent", () => {
    expect(endProblem("notice", s, "2027-03-01")).toMatch(/date the written notice/);
  });
  it("waits for the notice period to run", () => {
    expect(endProblem("notice", s, "2027-03-01", "2027-02-25")).toMatch(/from March 11, 2027/);
    expect(endProblem("notice", s, "2027-03-11", "2027-02-25")).toBeUndefined();
  });
  it("refuses a notice dated in the future", () => {
    expect(endProblem("notice", s, "2027-03-01", "2027-03-05")).toMatch(/future/);
  });
});
