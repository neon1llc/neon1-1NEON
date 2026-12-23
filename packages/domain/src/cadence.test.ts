import { describe, expect, it } from "vitest";
import { cadenceOf, DEFAULT_CADENCE, expectsUpdates, updateDueAt, updateState } from "./cadence.ts";

const NY = "America/New_York", LA = "America/Los_Angeles";
const weekly = { every: "weekly", day: 5, hour: 10 } as const;
const biweekly = { every: "biweekly", day: 5, hour: 10 } as const;
const state = (since: string, now: string, health = "on_track", cadence: Parameters<typeof updateState>[0]["cadence"] = weekly, tz = NY) =>
  updateState({ expects: true, since, health, cadence }, new Date(now), tz);

describe("cadenceOf", () => {
  const org = { updateCadence: { every: "biweekly", day: 3, hour: 14 } as const };
  it("takes the project's own, then the organization's, then the default", () => {
    expect(cadenceOf({ updateCadence: { every: "weekly", day: 1, hour: 9 } }, org)).toEqual({ every: "weekly", day: 1, hour: 9 });
    expect(cadenceOf({ updateCadence: "default" }, org)).toEqual(org.updateCadence);
    expect(cadenceOf({}, org)).toEqual(org.updateCadence);
    expect(cadenceOf({}, {})).toEqual(DEFAULT_CADENCE);
    expect(cadenceOf()).toEqual({ every: "weekly", day: 5, hour: 10 });
  });
});

describe("expectsUpdates", () => {
  const ok = { cadence: weekly, closed: false, paused: false, ended: false, archived: false, deleted: false, running: true };
  it("asks only for a project that is running", () => {
    expect(expectsUpdates(ok)).toBe(true);
    for (const off of [{ cadence: { ...weekly, every: "never" as const } }, { closed: true }, { paused: true }, { ended: true }, { archived: true }, { deleted: true }, { running: false }])
      expect(expectsUpdates({ ...ok, ...off })).toBe(false);
  });
});

describe("updateDueAt", () => {
  it("is the first due weekday at the hour after the last update, in the organization's zone", () => {
    // Monday Jan 5 2026, 9am in New York: due that Friday, Jan 9, 10am (15:00Z)
    expect(updateDueAt("2026-01-05T14:00:00Z", weekly, NY)).toBe("2026-01-09T15:00:00.000Z");
    expect(updateDueAt("2026-01-05T14:00:00Z", weekly, LA)).toBe("2026-01-09T18:00:00.000Z");
  });
  it("moves a full week on when the last update came on the due day after the hour", () => {
    expect(updateDueAt("2026-01-09T16:00:00Z", weekly, NY)).toBe("2026-01-16T15:00:00.000Z");
    expect(updateDueAt("2026-01-09T14:00:00Z", weekly, NY)).toBe("2026-01-09T15:00:00.000Z");
  });
  it("holds the local hour across the March 8 and November 1, 2026 changes", () => {
    expect(updateDueAt("2026-03-02T15:00:00Z", weekly, NY)).toBe("2026-03-06T15:00:00.000Z");
    expect(updateDueAt("2026-03-09T15:00:00Z", weekly, NY)).toBe("2026-03-13T14:00:00.000Z");
    expect(updateDueAt("2026-10-26T14:00:00Z", weekly, NY)).toBe("2026-10-30T14:00:00.000Z");
    expect(updateDueAt("2026-11-02T14:00:00Z", weekly, NY)).toBe("2026-11-06T15:00:00.000Z");
    expect(updateDueAt("2026-03-02T18:00:00Z", weekly, LA)).toBe("2026-03-06T18:00:00.000Z");
    expect(updateDueAt("2026-03-09T18:00:00Z", weekly, LA)).toBe("2026-03-13T17:00:00.000Z");
  });
  it("skips one due day when every two weeks", () => {
    expect(updateDueAt("2026-01-05T14:00:00Z", biweekly, NY)).toBe("2026-01-16T15:00:00.000Z");
  });
});

describe("updateState", () => {
  const since = "2026-01-05T14:00:00Z"; // due Friday Jan 9, 10am New York (15:00Z)
  it("is none when updates aren't expected", () => {
    expect(updateState({ expects: false, since, health: "on_track", cadence: weekly }, new Date("2026-03-01T00:00:00Z"), NY).state).toBe("none");
  });
  it("is fresh up to the due time, then due, then late a business day on", () => {
    expect(state(since, "2026-01-09T14:59:00Z").state).toBe("fresh");
    expect(state(since, "2026-01-09T15:00:00Z").state).toBe("due");
    expect(state(since, "2026-01-10T15:00:00Z").state).toBe("due"); // Saturday: no business day yet
    expect(state(since, "2026-01-12T15:00:00Z").state).toBe("late"); // Monday
  });
  it("says missing a cycle plus three days past due after an On track update, and stays late for At risk", () => {
    expect(state(since, "2026-01-18T14:59:00Z").state).toBe("late");
    expect(state(since, "2026-01-19T15:00:00Z").state).toBe("missing");
    expect(state(since, "2026-01-19T15:00:00Z", "at_risk").state).toBe("late");
  });
  it("is stale two cycles past due, whatever the health", () => {
    expect(state(since, "2026-01-23T15:00:00Z", "off_track").state).toBe("stale");
    expect(state(since, "2026-01-23T15:00:00Z").state).toBe("stale");
    expect(state(since, "2026-01-23T14:59:00Z").state).toBe("missing");
  });
  it("counts a biweekly cycle as fourteen days", () => {
    // due Fri Jan 16 15:00Z; missing at 14 + 3 days later, stale at 28
    expect(state(since, "2026-02-02T14:00:00Z", "on_track", biweekly).state).toBe("late");
    expect(state(since, "2026-02-02T15:00:00Z", "on_track", biweekly).state).toBe("missing");
    expect(state(since, "2026-02-13T15:00:00Z", "on_track", biweekly).state).toBe("stale");
  });
  it("gives the due time and the last update", () => {
    expect(state(since, "2026-01-07T15:00:00Z")).toEqual({ state: "fresh", dueAt: "2026-01-09T15:00:00.000Z", lastAt: since });
  });
});
