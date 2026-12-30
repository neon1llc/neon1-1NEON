// packages/domain/src/dates-held.test.ts - Which dates held: the approval as the start, and what counts as a move.

import { describe, expect, it } from "vitest";
import { deliverableChanges, projectChanges } from "./changes.ts";
import { dateChange, datesHeld, doneWords, heldSpan, heldWords } from "./dates-held.ts";
import type { Item, Project } from "./model.ts";
import type { Deliverable } from "./work.ts";

const TZ = "America/New_York";
const project = { id: "p1", createdAt: "2026-10-01T15:00:00Z", targetDate: "2026-12-18" };
const outcome = (id: string, dueDate?: string) => ({ id, name: id, summary: "", dueDate }) as Deliverable;
const task = (deliverableId: string, completedAt?: string) => ({ id: `t-${deliverableId}-${completedAt}`, kind: "task", status: completedAt ? "done" : "open", deliverableId, completedAt, fields: {} }) as unknown as Item;
const approved = (at: string) => ({ id: "d", kind: "decision", title: "d", status: "approved", fields: { approvedAt: at }, createdAt: at }) as unknown as Item;
// Written by the same function the API writes them with, so a change to its words fails here
const moved = (target: string, at: string, from?: string, to?: string, by = "Tomas") => ({
  at, target, by, action: target === "p1" ? "project.updated" : "deliverable.updated",
  details: target === "p1" ? projectChanges({ people: [], targetDate: from } as unknown as Project, { people: [], targetDate: to } as unknown as Project, String)
    : deliverableChanges(outcome("x", from), outcome("x", to)),
});
const read = (outcomes: Deliverable[], items: Item[], events: ReturnType<typeof moved>[], p = project, cut?: string, today = "2026-11-01") => datesHeld(p, outcomes, items, events, { today, timeZone: TZ, readFrom: cut });

describe("which dates held", () => {
  it("reads both kinds of change, a clearing, and nothing else", () => {
    expect(dateChange(moved("m", "x", "2026-11-03", "2026-11-10"))).toEqual({ from: "2026-11-03", to: "2026-11-10" });
    expect(dateChange(moved("p1", "x", undefined, "2027-01-08"))).toEqual({ from: undefined, to: "2027-01-08" });
    expect(dateChange(moved("m", "x", "2026-11-03"))).toEqual({ from: "2026-11-03", to: undefined });
    expect(dateChange({ details: ['renamed "due Nov 3, 2026 → Nov 9, 2026" → "b"', "starts Nov 3, 2026"] })).toBeUndefined();
    expect(dateChange({})).toBeUndefined();
  });
  it("counts from the first approval, so changes while planning are not moves", () => {
    const out = read([outcome("a", "2026-11-24")], [approved("2026-11-03T15:00:00Z"), approved("2026-11-20T15:00:00Z")],
      [moved("a", "2026-10-20T15:00:00Z", "2026-11-01", "2026-11-17"), moved("a", "2026-11-12T15:00:00Z", "2026-11-17", "2026-11-24")]);
    expect(out).toMatchObject({ from: "2026-11-03", approved: true, held: 1 });
    expect(out.dates[0]).toMatchObject({ id: "finish", days: 0, moves: [] });
    expect(out.dates[1]).toEqual({ id: "a", title: "a", first: "2026-11-17", now: "2026-11-24", days: 7, moves: [{ on: "2026-11-12", by: "Tomas", from: "2026-11-17", to: "2026-11-24" }] });
  });
  it("counts a day once, in the organization's own day, by its last date", () => {
    // 11:30 PM on the 12th and half past midnight on the 13th, Eastern, are two days; one hour apart on the 12th is one
    const list = [moved("a", "2026-11-13T03:30:00Z", "2026-11-17", "2026-12-17"), moved("a", "2026-11-13T04:30:00Z", "2026-12-17", "2026-11-17")];
    expect(read([outcome("a", "2026-11-17")], [], list).dates[1]).toMatchObject({ days: 0, moves: [] });
    const later = [list[0]!, moved("a", "2026-11-13T05:30:00Z", "2026-12-17", "2026-11-17")];
    const back = read([outcome("a", "2026-11-17")], [], later).dates[1]!;
    expect(back.moves).toHaveLength(2);
    expect(heldWords(back)).toBe("Moved, then moved back");
  });
  it("takes a first date as a first date, even corrected that day, and measures past a clearing", () => {
    expect(read([outcome("a", "2026-11-20")], [], [moved("a", "2026-10-05T15:00:00Z", undefined, "2026-11-02"), moved("a", "2026-10-05T16:00:00Z", "2026-11-02", "2026-11-20")]).dates[1]).toMatchObject({ days: 0, moves: [] });
    expect(read([outcome("a", "2026-11-25")], [], [moved("a", "2026-10-05T15:00:00Z", "2026-11-20"), moved("a", "2026-10-09T15:00:00Z", undefined, "2026-11-25")]).dates[1]).toMatchObject({ first: "2026-11-20", days: 5 });
  });
  it("leaves out what has no date, and other work's records", () => {
    expect(read([outcome("a")], [], [moved("t", "2026-10-20T15:00:00Z", "2026-11-01", "2026-11-09")]).dates.map((d) => d.id)).toEqual(["finish"]);
    expect(read([], [], [], { ...project, targetDate: undefined as unknown as string })).toMatchObject({ held: 0, of: 0, dates: [] });
  });
  it("claims nothing about a deliverable edited before edits said what they changed", () => {
    const old = { ...moved("a", "2026-10-20T15:00:00Z"), details: undefined as unknown as string[] };
    const out = read([outcome("a", "2026-11-09"), outcome("b", "2026-11-10")], [], [old]);
    expect(out).toMatchObject({ held: 2, of: 2 });
    expect(heldWords(out.dates[1]!)).toBe("Changed before 1NEON recorded what moved");
    // One from before the approval says nothing about what came after it
    expect(read([outcome("a", "2026-11-09")], [approved("2026-10-25T15:00:00Z")], [old])).toMatchObject({ of: 2 });
  });
  it("says what was done, against its first date, by its last piece of work", () => {
    const list = [task("a", "2026-11-05T15:00:00Z"), task("a", "2026-11-11T02:00:00Z")];
    const out = read([outcome("a", "2026-11-10")], list, [moved("a", "2026-10-20T15:00:00Z", "2026-11-03", "2026-11-10")]);
    expect(doneWords(out.dates[1]!)).toBe("Done Nov 10, 7 days after its first date");
    expect(read([outcome("a", "2026-11-10")], [...list, task("a")], []).dates[1]!.done).toBeUndefined();
    expect(doneWords({ done: "2026-11-03", first: "2026-11-03", days: 0 })).toBe("Done Nov 3, on time");
    expect(doneWords({ done: "2026-11-04", first: "2026-11-03", days: 0 })).toBe("Done Nov 4, 1 day late");
    expect([heldWords({ days: 1, moves: [] }), heldWords({ days: -3, moves: [] }), heldWords({ days: 0, moves: [] })]).toEqual(["1 day later", "3 days earlier", "Held"]);
  });
  it("doesn't call a date held once it is past due, or was finished late", () => {
    const out = read([outcome("a", "2026-11-10"), outcome("b", "2026-11-12"), outcome("c", "2026-11-20")], [task("b", "2026-11-14T15:00:00Z")], [], project, undefined, "2026-11-17");
    expect(out.dates.map((d) => [d.id, d.late])).toEqual([["finish", undefined], ["a", 7], ["b", undefined], ["c", undefined]]);
    expect(out.held).toBe(2);
    expect(heldWords(out.dates[1]!)).toBe("Not moved");
    expect(datesHeld(project, [], [], [], { today: "2027-01-08", closed: true, timeZone: TZ }).held).toBe(1);
  });
  it("starts from the day a long record was read back to, and says it isn't the approval", () => {
    expect(read([outcome("a", "2026-11-24")], [approved("2026-11-03T15:00:00Z")], [], project, "2026-11-09T15:00:00.000Z")).toMatchObject({ from: "2026-11-09", approved: false });
  });
  it("spans every date and today", () => {
    expect(heldSpan(read([outcome("a", "2026-11-24")], [], []), "2026-11-01")).toEqual({ from: "2026-11-01", to: "2026-12-18" });
    expect(heldSpan({ from: "", approved: false, held: 0, of: 0, dates: [] }, "2026-11-01")).toEqual({ from: "2026-11-01", to: "2026-11-02" });
  });
});
