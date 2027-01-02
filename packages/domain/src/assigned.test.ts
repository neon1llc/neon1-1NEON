// packages/domain/src/assigned.test.ts - Which assigned work is late or due soon.


import { describe, expect, it } from "vitest";
import { asksFileOf, assignedDueSoon, assignedForEmail, daysToNextBusinessDay, onlyWatched } from "./assigned.ts";


const row = (title: string, over: Record<string, unknown> = {}) => ({ kind: "task", status: "open", assigneeId: "me", title, ...over });
const today = "2026-12-22";

describe("assignedDueSoon", () => {
  it("lists overdue first, then the soonest, within seven days", () => {
    const list = assignedDueSoon([row("c", { dueDate: "2026-12-29" }), row("b", { dueDate: "2026-12-23" }), row("a", { dueDate: "2026-12-01" }), row("late", { dueDate: "2026-12-20" })], "me", today);
    expect(list.map((i) => i.title)).toEqual(["a", "late", "b", "c"]);
  });

  it("leaves out later, undated, finished, put-away, option, and other people's work", () => {
    const list = assignedDueSoon([
      row("later", { dueDate: "2026-12-30" }), row("undated"), row("done", { status: "done", dueDate: "2026-12-22" }),
      row("cancelled", { status: "cancelled", dueDate: "2026-12-22" }), row("away", { archivedAt: "2026-12-01T00:00:00.000Z", dueDate: "2026-12-22" }),
      row("option", { kind: "option", dueDate: "2026-12-22" }), row("theirs", { assigneeId: "you", dueDate: "2026-12-22" }), row("mine", { dueDate: "2026-12-22" }),
    ], "me", today);
    expect(list.map((i) => i.title)).toEqual(["mine"]);
  });

  it("breaks a tie on the same day by title", () => {
    expect(assignedDueSoon([row("b", { dueDate: today }), row("a", { dueDate: today })], "me", today).map((i) => i.title)).toEqual(["a", "b"]);
  });
});

describe("assignedForEmail", () => {
  it("is overdue and due tomorrow, not the rest of the week", () => {
    const list = assignedForEmail([row("late", { dueDate: "2026-12-21" }), row("tomorrow", { dueDate: "2026-12-23" }), row("friday", { dueDate: "2026-12-25" })], "me", today);
    expect(list.map((i) => i.title)).toEqual(["late", "tomorrow"]);
  });
});

describe("the next business day", () => {
  it("is tomorrow on a weekday and Monday from Friday", () => {
    expect(daysToNextBusinessDay("2026-12-22")).toBe(1);
    // Monday, January 18, 2027 is a holiday, and so are Christmas Day and, seen on Friday, New Year's Day
    expect(daysToNextBusinessDay("2027-01-15")).toBe(4);
    expect(daysToNextBusinessDay("2026-12-24")).toBe(4);
    expect(daysToNextBusinessDay("2026-12-31")).toBe(4);
    expect(daysToNextBusinessDay("2026-12-25")).toBe(3);
    expect(assignedForEmail([row("mon", { dueDate: "2026-12-28" }), row("tue", { dueDate: "2026-12-29" })], "me", "2026-12-25").map((i) => i.title)).toEqual(["mon"]);
  });
});

describe("asksFileOf", () => {
  it("asks the named person, or everyone when no one is named", () => {
    const file = (over: Record<string, unknown> = {}) => row("export", { kind: "file_request", ...over });
    expect(asksFileOf(file(), "me")).toBe(true);
    expect(asksFileOf(file(), "you")).toBe(false);
    expect(asksFileOf(file({ assigneeId: undefined }), "you")).toBe(true);
    expect(asksFileOf(file({ status: "done" }), "me")).toBe(false);
  });
});

describe("onlyWatched", () => {
  it("asks about a risk only once its review is near", () => {
    const risk = (dueDate?: string) => onlyWatched(row("outage", { kind: "risk", dueDate }), today);
    expect([risk(), risk("2026-12-30"), risk("2026-12-29"), risk("2026-12-01")]).toEqual([true, true, false, false]);
    expect(onlyWatched(row("task"), today)).toBe(false);
  });
});
