// packages/domain/src/timing.test.ts - Due dates, calendar periods, month ends, leap days, and zone boundaries.


import { describe, expect, it } from "vitest";
import { CreateItemInput } from "./api.ts";
import { dateIn, periodEnd, resolveTiming, todayIn } from "./timing.ts";
import { datesProblem, isOverdue } from "./work.ts";


describe("due date edges", () => {
  it("keeps a due date current through its local calendar day", () => {
    const work = { kind: "task" as const, status: "open", archivedAt: undefined, dueDate: "2028-02-29" };
    expect(isOverdue(work, "2028-02-28")).toBe(false);
    expect(isOverdue(work, "2028-02-29")).toBe(false);
    expect(isOverdue(work, "2028-03-01")).toBe(true);
  });

  it("allows start and due dates to match at month and leap-day boundaries", () => {
    expect(datesProblem("2027-01-31", "2027-01-31")).toBeUndefined();
    expect(datesProblem("2028-02-28", "2028-02-29")).toBeUndefined();
    expect(datesProblem("2028-03-01", "2028-02-29")).toMatch(/after the due date/);
  });

  it("accepts real leap days and rejects dates that do not exist", () => {
    const item = (dueDate: string) => CreateItemInput.safeParse({ kind: "task", title: "Synthetic date edge", dueDate });
    expect(item("2000-02-29").success).toBe(true);
    expect(item("2028-02-29").success).toBe(true);
    expect(item("1900-02-29").success).toBe(false);
    expect(item("2027-02-29").success).toBe(false);
    expect(item("2100-02-29").success).toBe(false);
  });
});


describe("period end edges", () => {
  it("returns the actual last date of short, long, and leap February months", () => {
    expect(periodEnd("month", new Date("2027-02-01T12:00:00Z"), "UTC")).toBe("2027-02-28");
    expect(periodEnd("month", new Date("2028-02-01T12:00:00Z"), "UTC")).toBe("2028-02-29");
    expect(periodEnd("month", new Date("2028-01-31T23:59:59Z"), "UTC")).toBe("2028-01-31");
    expect(periodEnd("month", new Date("2028-04-30T23:59:59Z"), "UTC")).toBe("2028-04-30");
  });

  it("uses calendar quarter ends across every quarter and year end", () => {
    const cases = [
      ["2027-01-01T00:00:00Z", "2027-03-31"],
      ["2027-04-30T23:59:59Z", "2027-06-30"],
      ["2027-07-01T00:00:00Z", "2027-09-30"],
      ["2027-12-31T23:59:59Z", "2027-12-31"],
    ] as const;
    for (const [now, expected] of cases) expect(periodEnd("quarter", new Date(now), "UTC")).toBe(expected);
  });

  it("resolves relative due dates once using the selected local period", () => {
    expect(resolveTiming("soon", new Date("2027-03-01T04:59:00Z"), "America/New_York")).toEqual({ dueDate: "2027-02-28", requestedTiming: "this month" });
    expect(resolveTiming("quarter", new Date("2027-12-31T23:59:00Z"), "Pacific/Kiritimati")).toEqual({ dueDate: "2028-03-31", requestedTiming: "this quarter" });
    expect(resolveTiming("later", new Date("2027-01-01T00:00:00Z"), "UTC")).toBeUndefined();
  });
});


describe("time zone date edges", () => {
  it("uses the selected zone when UTC is on the other side of a month or year", () => {
    expect(dateIn("2027-03-01T04:59:59Z", "America/New_York")).toBe("2027-02-28");
    expect(dateIn("2027-03-01T05:00:00Z", "America/New_York")).toBe("2027-03-01");
    expect(dateIn("2028-01-01T00:30:00Z", "America/Los_Angeles")).toBe("2027-12-31");
  });

  it("keeps spring-forward and fall-back instants on the correct local due date", () => {
    expect(dateIn("2026-03-08T06:59:59Z", "America/New_York")).toBe("2026-03-08");
    expect(dateIn("2026-03-08T07:00:00Z", "America/New_York")).toBe("2026-03-08");
    expect(dateIn("2026-11-01T03:59:59Z", "America/New_York")).toBe("2026-10-31");
    expect(dateIn("2026-11-01T04:00:00Z", "America/New_York")).toBe("2026-11-01");
    expect(dateIn("2026-11-01T05:30:00Z", "America/New_York")).toBe("2026-11-01");
    expect(dateIn("2026-11-01T06:30:00Z", "America/New_York")).toBe("2026-11-01");
  });

  it("keeps the period boundary attached to the local day when daylight saving changes", () => {
    expect(periodEnd("month", new Date("2026-03-01T04:59:59Z"), "America/New_York")).toBe("2026-02-28");
    expect(periodEnd("month", new Date("2026-03-01T05:00:00Z"), "America/New_York")).toBe("2026-03-31");
    expect(periodEnd("month", new Date("2026-11-01T03:59:59Z"), "America/New_York")).toBe("2026-10-31");
    expect(periodEnd("month", new Date("2026-11-01T04:00:00Z"), "America/New_York")).toBe("2026-11-30");
  });

  it("falls back to the default zone when a period gets an unknown zone", () => {
    const at = new Date("2027-03-01T04:59:00Z");
    expect(todayIn("Mars/Olympus", at)).toBe("2027-02-28");
    expect(periodEnd("month", at, "Mars/Olympus")).toBe("2027-02-28");
  });
});
