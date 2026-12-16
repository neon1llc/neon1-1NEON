// apps/web/src/lib/needs.test.ts - Needs you groups by when, in date order, and the greeting's line.

import { describe, expect, it } from "vitest";
import { dayName, dueSummary, groupNeeds, whenOf } from "./needs.ts";

const today = "2026-12-16";

describe("whenOf", () => {
  it("puts past days and flagged rows in Late", () => {
    expect(whenOf({ dueDate: "2026-12-13" }, today)).toBe("late");
    expect(whenOf({ overdue: true }, today)).toBe("late");
    expect(whenOf({ failed: true, dueDate: "2027-01-30" }, today)).toBe("late");
  });
  it("splits today, the next seven days, later, and no date", () => {
    expect(whenOf({ dueDate: "2026-12-16" }, today)).toBe("today");
    expect(whenOf({ dueDate: "2026-12-23" }, today)).toBe("week");
    expect(whenOf({ dueDate: "2026-12-24" }, today)).toBe("later");
    expect(whenOf({}, today)).toBe("none");
  });
  // A day a week on across a month and a year end
  it("counts a week across the end of the year", () => {
    expect(whenOf({ dueDate: "2027-01-02" }, "2026-12-26")).toBe("week");
    expect(whenOf({ dueDate: "2027-01-03" }, "2026-12-26")).toBe("later");
  });
});

describe("groupNeeds", () => {
  const rows = [{ id: "a", dueDate: "2026-12-30" }, { id: "b" }, { id: "c", dueDate: "2026-12-19" }, { id: "d", dueDate: "2026-12-13" }, { id: "e", dueDate: "2026-12-10" }, { id: "f", overdue: true }];
  it("lists only groups that hold something, late first, each in date order", () => {
    const g = groupNeeds(rows, today);
    expect(g.map((x) => x.label)).toEqual(["Late", "This week", "Later", "No date"]);
    expect(g[0]!.rows.map((r) => r.id)).toEqual(["e", "d", "f"]);
  });
  it("is empty for no rows", () => { expect(groupNeeds([], today)).toEqual([]); });
});

describe("the greeting", () => {
  it("counts what is late and what falls due from today", () => {
    expect(dueSummary([{ dueDate: "2026-12-13" }, { dueDate: "2026-12-16" }, { dueDate: "2026-12-20" }, { dueDate: "2026-12-30" }], today)).toEqual({ late: 1, week: 2 });
    expect(dueSummary([{ dueDate: "2026-12-30" }], today)).toEqual({ late: 0, week: 0 });
    expect(dueSummary([], today)).toEqual({ late: 0, week: 0 });
  });
  it("names the day", () => { expect(dayName("2026-12-16")).toBe("Wednesday, December 16"); });
});
