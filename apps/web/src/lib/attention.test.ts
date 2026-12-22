// apps/web/src/lib/attention.test.ts - late work that isn't the reader's, "all caught up", and project news.

import { describe, expect, it } from "vitest";
import { caughtUp, lateElsewhere, projectNews } from "./attention.ts";
import type { CalEntry } from "./types.ts";

const e = (o: Partial<CalEntry>): CalEntry => ({ date: "2027-03-15", title: "t", kind: "task", source: "work", done: false, overdue: true, mine: false, ...o });

describe("lateElsewhere", () => {
  it("leaves out what already waits on the reader", () => {
    const own = e({ title: "Photos", date: "2027-01-11", itemId: "w1" });
    expect(lateElsewhere({ overdue: [own], entries: [] }, 0, [{ itemId: "w1" }]).rows).toEqual([]);
  });
  it("lists an overdue neon1 target as late, once, oldest first", () => {
    const target = e({ source: "target", title: "Research archive target", date: "2028-09-15", projectKey: "CLD-1" });
    const r = lateElsewhere({ overdue: [target], entries: [target, e({ title: "Older", date: "2028-01-02", itemId: "i1" })] });
    expect(r.rows.map((x) => x.title)).toEqual(["Older", "Research archive target"]);
    expect(r.rows[1]!.target).toBe(true);
    expect(r.count).toBe(2);
  });
  it("leaves out the reader's own work, done items, and events", () => {
    const r = lateElsewhere({ overdue: [e({ mine: true }), e({ done: true }), e({ source: "event" })], entries: [] });
    expect(r).toEqual({ rows: [], count: 0 });
  });
  it("counts late work the projects report even when the calendar has none", () => {
    expect(lateElsewhere({ overdue: [], entries: [] }, 3).count).toBe(3);
  });
});

describe("caughtUp", () => {
  const base = { loaded: true, calendarLoaded: true, waiting: 0, late: 0 };
  it("is true only with nothing waiting or late", () => {
    expect(caughtUp(base)).toBe(true);
  });
  it("is never true with anything overdue or waiting", () => {
    expect(caughtUp({ ...base, late: 1 })).toBe(false);
    expect(caughtUp({ ...base, waiting: 1 })).toBe(false);
  });
  it("waits for both reads before claiming it", () => {
    expect(caughtUp({ ...base, loaded: false })).toBe(false);
    expect(caughtUp({ ...base, calendarLoaded: false })).toBe(false);
  });
});

describe("projectNews", () => {
  const glance = [{ key: "CDA-1", name: "Archive", stage: "Closed", layer: "needs", closed: true, health: "on_track", done: 5, total: 5, overdue: 0, blocked: 0 }, { key: "X-1", name: "Live", stage: "Build", layer: "execution", closed: false, health: "on_track", done: 0, total: 1, overdue: 0, blocked: 0 }] as never;
  const activity = [{ id: "a", summary: "Ellen approved the change", at: "2027-03-01T10:00:00Z" }] as never;
  it("shows the written updates when there are some, a closed project's included", () => {
    const rows = projectNews([{ projectKey: "CDA-1", projectName: "Archive", title: "Handed over", body: "", health: "on_track", closed: true, at: "2027-03-02T00:00:00Z", by: "u" }], glance, activity);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ title: "Handed over", closed: true });
  });
  it("falls back to closed projects and recent activity, never nothing while there is history", () => {
    const rows = projectNews([], glance, activity);
    expect(rows.map((r) => r.title)).toEqual(["Closed", "Ellen approved the change"]);
  });
  it("is empty only with no history at all", () => {
    expect(projectNews([], [], [])).toEqual([]);
  });
});
