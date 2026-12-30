// apps/web/src/plan/plan-logic.test.ts - The Plan lens's words and order: days left, a part's dates, "3 of 8 done", what is overdue,
// which part is current, the line above both, and the work that can join a part.


import { Item } from "@1neon/domain";
import { describe, expect, it } from "vitest";
import type { DeliverableRow, PartRow } from "../lib/work.ts";
import { addDays, dayWords, deliverableWords, dueWords, fillOf, isComplete, itemsIn, lateWords, nearestDeliverable, nextPartDates, orderDeliverables, orderParts, overWords, partNumber, pickable, progressWords, rangeWords, summaryLine, timingWords, unassignedCount } from "./plan-logic.ts";


const TODAY = "2026-12-14";
const stamp = { tenantId: "t", projectId: "p", version: 1, createdAt: "2026-12-01T00:00:00.000Z", updatedAt: "2026-12-01T00:00:00.000Z", updatedBy: "u" };

const deliverable = (id: string, done: number, total: number, dueDate?: string): DeliverableRow => ({ ...stamp, id, name: id, summary: "", dueDate, progress: { done, total, percent: total ? Math.round((100 * done) / total) : undefined } });
const part = (id: string, startDate: string, endDate: string, done = 0, total = 0): PartRow => ({
  ...stamp, id, name: id, summary: "", startDate, endDate,
  state: TODAY < startDate ? "upcoming" : TODAY > endDate ? "past" : "current",
  progress: { done, total, percent: total ? Math.round((100 * done) / total) : undefined },
});
const item = (id: string, patch: Record<string, unknown> = {}) => Item.parse({ ...stamp, id, kind: "task", title: id, status: "open", rank: id, ...patch });


describe("days and dates", () => {
  it("counts calendar days across a month and a year", () => {
    expect(addDays("2026-12-30", 3)).toBe("2027-01-02");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
  });
  it("names a day, with the year only outside this one", () => {
    expect(dayWords("2026-12-08", TODAY)).toBe("Dec 8");
    expect(dayWords("2027-01-03", TODAY)).toBe("Jan 3, 2027");
  });
  it("writes a part's range as 'Dec 8 to Dec 19'", () => {
    expect(rangeWords({ startDate: "2026-12-08", endDate: "2026-12-19" }, TODAY)).toBe("Dec 8 to Dec 19");
  });
});


describe("days left in a part", () => {
  const run = { startDate: "2026-12-08", endDate: "2026-12-19" };
  it("says how many days are left, counting the end day as today's last", () => {
    expect(timingWords(run, TODAY)).toBe("5 days left");
    expect(timingWords(run, "2026-12-18")).toBe("1 day left");
    expect(timingWords(run, "2026-12-19")).toBe("Last day");
    expect(timingWords(run, "2026-12-08")).toBe("11 days left");
  });
  it("says when an upcoming part starts and when a past one ended", () => {
    expect(timingWords({ startDate: "2026-12-15", endDate: "2026-12-28" }, TODAY)).toBe("Starts tomorrow");
    expect(timingWords({ startDate: "2026-12-21", endDate: "2026-12-28" }, TODAY)).toBe("Starts in 7 days");
    expect(timingWords({ startDate: "2026-11-30", endDate: "2026-12-13" }, TODAY)).toBe("Ended yesterday");
    expect(timingWords({ startDate: "2026-11-16", endDate: "2026-11-29" }, TODAY)).toBe("Ended 15 days ago");
  });
});


describe("progress words", () => {
  it("reads 'done of total', and says so when nothing counts", () => {
    expect(progressWords({ done: 3, total: 8 })).toBe("3 of 8 done");
    expect(progressWords({ done: 0, total: 0 })).toBe("No work yet");
  });
  it("fills the bar by the share done", () => {
    expect(fillOf({ done: 3, total: 8 })).toBe(38);
    expect(fillOf({ done: 0, total: 0 })).toBe(0);
    expect(fillOf({ done: 4, total: 4 })).toBe(100);
  });
  it("calls a deliverable complete only when it holds work and all of it is done", () => {
    expect(isComplete({ done: 4, total: 4 })).toBe(true);
    expect(isComplete({ done: 0, total: 0 })).toBe(false);
    expect(isComplete({ done: 3, total: 4 })).toBe(false);
  });
});


describe("overdue deliverables", () => {
  it("marks an open one past its date, with the days late", () => {
    expect(dueWords("2026-12-11", TODAY, false)).toEqual({ text: "Due Dec 11", late: 3 });
    expect(lateWords(3)).toBe("3d late");
    expect(lateWords(1)).toBe("1d late");
  });
  it("is not late today, in the future, or once complete", () => {
    expect(dueWords("2026-12-14", TODAY, false)?.late).toBe(0);
    expect(dueWords("2026-12-20", TODAY, false)?.late).toBe(0);
    expect(dueWords("2026-12-01", TODAY, true)?.late).toBe(0);
  });
  it("says nothing without a date", () => {
    expect(dueWords(undefined, TODAY, false)).toBeUndefined();
  });
});


describe("order", () => {
  it("lists deliverables nearest due first, undated next, finished last", () => {
    const list = [deliverable("done", 2, 2, "2026-12-01"), deliverable("none", 0, 3), deliverable("late", 1, 3, "2026-12-01"), deliverable("soon", 0, 1, "2026-12-20")];
    expect(orderDeliverables(list).map((d) => d.id)).toEqual(["late", "soon", "none", "done"]);
  });
  it("names the open deliverable due soonest, an overdue one first, and none when nothing open is dated", () => {
    const list = [deliverable("a", 2, 2, "2026-12-01"), deliverable("b", 0, 1, "2026-12-30"), deliverable("c", 1, 3, "2026-12-10"), deliverable("d", 0, 1)];
    expect(nearestDeliverable(list)?.id).toBe("c");
    expect(nearestDeliverable([deliverable("d", 0, 1), deliverable("e", 1, 1, "2026-12-01")])).toBeUndefined();
  });
  it("sorts parts into the one running, those to come soonest first, and those over latest first", () => {
    const list = [part("p1", "2026-11-02", "2026-11-13"), part("p4", "2027-01-05", "2027-01-16"), part("p2", "2026-12-08", "2026-12-19"), part("p3", "2026-12-21", "2027-01-02"), part("p0", "2026-10-05", "2026-10-16")];
    const o = orderParts(list);
    expect(o.running.map((p) => p.id)).toEqual(["p2"]);
    expect(o.upcoming.map((p) => p.id)).toEqual(["p3", "p4"]);
    expect(o.past.map((p) => p.id)).toEqual(["p1", "p0"]);
  });
  it("numbers a part by its place in date order", () => {
    const list = [part("b", "2026-12-08", "2026-12-19"), part("a", "2026-11-02", "2026-11-13"), part("c", "2027-01-05", "2027-01-16")];
    expect(partNumber(list, "b")).toEqual({ n: 2, of: 3 });
  });
});


describe("the line above both", () => {
  const parts = [part("a", "2026-11-02", "2026-11-13"), part("b", "2026-12-08", "2026-12-19"), part("c", "2027-01-05", "2027-01-16")];
  it("counts finished deliverables and names the current part", () => {
    const ds = [deliverable("a", 2, 2), deliverable("b", 1, 2), deliverable("c", 0, 0)];
    expect(summaryLine(ds, parts, TODAY)).toBe("Deliverables 1 of 3 done · Part 2 of 3");
  });
  it("names the next part's start between parts, and drops what isn't planned", () => {
    expect(summaryLine([], [parts[0]!, parts[2]!], TODAY)).toBe("Next part starts Jan 5, 2027");
    expect(summaryLine([deliverable("a", 1, 2)], [], TODAY)).toBe("Deliverables 0 of 1 done");
    expect(summaryLine([], [], TODAY)).toBe("");
  });
});


describe("a new part's days", () => {
  it("starts today with no parts, and runs two weeks", () => {
    expect(nextPartDates([], TODAY)).toEqual({ start: "2026-12-14", end: "2026-12-27" });
  });
  it("starts the day after the last part ends when that is still ahead, else today", () => {
    expect(nextPartDates([{ endDate: "2026-12-19" }, { endDate: "2026-11-13" }], TODAY)).toEqual({ start: "2026-12-20", end: "2027-01-02" });
    expect(nextPartDates([{ endDate: "2026-11-13" }], TODAY).start).toBe("2026-12-14");
  });
});


describe("items", () => {
  const items = [
    item("a", { deliverableId: "d1", status: "done" }),
    item("b", { deliverableId: "d1", status: "cancelled" }),
    item("c", { deliverableId: "d1", archivedAt: "2026-12-10T00:00:00.000Z", status: "done" }),
    item("d", { status: "doing" }),
    item("e", { partId: "s1" }),
    item("f", { kind: "decision", status: "approved" }),
    item("g", { status: "done" }),
    item("h", { kind: "request" }),
  ];
  it("lists what counts toward a deliverable, leaving out cancelled and put-away work", () => {
    expect(itemsIn(items, "d1").map((i) => i.id)).toEqual(["a"]);
  });
  it("counts open work with no deliverable, not records or finished work", () => {
    expect(unassignedCount(items)).toBe(2);
  });
  it("offers open work that isn't in a part", () => {
    expect(pickable(items).map((i) => i.id)).toEqual(["d", "h"]);
  });
});


describe("parts finished early", () => {
  it("count as over, not as starting later", () => {
    const later = part("later", "2099-01-01", "2099-02-01", 5, 5);
    const open = part("open", "2099-03-01", "2099-04-01", 1, 4);
    const { upcoming, past } = orderParts([later, open]);
    expect(upcoming.map((p) => p.id)).toEqual(["open"]);
    expect(past.map((p) => p.id)).toEqual(["later"]);
  });
});


describe("a closed project's parts", () => {
  const later = part("later", "2099-01-01", "2099-02-01", 5, 5);
  const open = part("open", "2099-03-01", "2099-04-01", 1, 4);
  it("are all over, and nothing is next", () => {
    const { running, upcoming, past } = orderParts([later, open], true);
    expect([running.length, upcoming.length, past.length]).toEqual([0, 0, 2]);
    expect(summaryLine([], [later, open], "2026-12-21", true)).toBe("");
  });
  it("say how each one ended", () => {
    expect(overWords(later, true)).toBe("Done early");
    expect(overWords(open, true)).toBe("Project closed first");
    expect(overWords(open)).toBeUndefined();
    expect(overWords(later)).toBe("Done early");
  });
});


describe("a long engagement's deliverables (the replayed CDA-E10 shape)", () => {
  // Both due dates are behind the project's day, and nothing links to either
  const NOW = "2027-06-01";
  const both = [deliverable("archive", 0, 0, "2027-05-14"), deliverable("search", 0, 0, "2027-05-21")];
  it("flags both late, and says what is missing instead of 'No work yet'", () => {
    const late = both.map((d) => dueWords(d.dueDate, NOW, isComplete(d.progress))!);
    expect(late.map((l) => l.late)).toEqual([18, 11]);
    expect(late.map((l) => deliverableWords(both[0]!.progress, l.late))).toEqual(["Nothing linked", "Nothing linked"]);
  });
  it("says 'No work yet' only while nothing is linked and it is not late (not started, on time)", () => {
    expect(deliverableWords({ done: 0, total: 0 }, 0)).toBe("No work yet");
  });
  it("keeps the count once work is linked, late or not", () => {
    expect(deliverableWords({ done: 1, total: 4 }, 9)).toBe("1 of 4 done");
  });
  it("does not call a finished one late, even past its date (done late)", () => {
    expect(dueWords("2027-05-14", NOW, isComplete({ done: 3, total: 3 }))?.late).toBe(0);
  });
});
