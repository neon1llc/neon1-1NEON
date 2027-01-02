// packages/domain/src/pause-spans.test.ts - Paused time extends a clock only by its overlap with the measured interval.


import { describe, expect, it } from "vitest";
import { afterPauses, endedSpans } from "./pause-spans.ts";


describe("afterPauses()", () => {
  it("adds only pause time overlapping the clock interval", () => {
    const spans = [
      { from: "2026-01-01T09:00:00.000Z", to: "2026-01-01T12:00:00.000Z" },
      { from: "2026-01-01T15:00:00.000Z", to: "2026-01-01T20:00:00.000Z" },
    ];
    expect(afterPauses(spans, "2026-01-01T10:00:00.000Z", "2026-01-01T17:00:00.000Z"))
      .toBe("2026-01-01T14:00:00.000Z");
  });

  it("uses a later clock start and keeps the original string when no pause overlaps", () => {
    const spans = [{ from: "2026-01-01T09:00:00.000Z", to: "2026-01-01T12:00:00.000Z" }];
    expect(afterPauses(spans, "2026-01-01T10:00:00.000Z", "2026-01-01T17:00:00.000Z", "2026-01-01T11:00:00.000Z"))
      .toBe("2026-01-01T11:00:00.000Z");
    const since = "2026-01-01T17:00:00.000Z";
    expect(afterPauses(spans, since, "2026-01-01T18:00:00.000Z")).toBe(since);
  });

  it("counts elapsed time across a daylight saving jump and ignores zero or reversed overlap", () => {
    const since = "2026-03-08T06:00:00.000Z";
    expect(afterPauses([
      { from: "2026-03-08T06:30:00.000Z", to: "2026-03-08T07:30:00.000Z" },
    ], since, "2026-03-08T08:00:00.000Z")).toBe("2026-03-08T07:00:00.000Z");
    expect(afterPauses([
      { from: "2026-03-08T08:00:00.000Z", to: "2026-03-08T09:00:00.000Z" },
    ], since, "2026-03-08T08:00:00.000Z")).toBe(since);
    expect(afterPauses([
      { from: "2026-03-08T07:00:00.000Z", to: "2026-03-08T06:30:00.000Z" },
    ], since, "2026-03-08T08:00:00.000Z")).toBe(since);
  });
});

describe("endedSpans()", () => {
  it("ends an open pause at now and retains only the newest 50 spans", () => {
    const spans = Array.from({ length: 50 }, (_, i) => ({ from: `2025-12-${String(i + 1).padStart(2, "0")}T00:00:00.000Z`, to: "2025-12-31T00:00:00.000Z" }));
    const result = endedSpans(spans, { at: "2026-01-01T09:00:00.000Z", by: "person" }, "2026-01-01T12:00:00.000Z");
    expect(result).toHaveLength(50);
    expect(result[0]).toEqual(spans[1]);
    expect(result.at(-1)).toEqual({ from: "2026-01-01T09:00:00.000Z", to: "2026-01-01T12:00:00.000Z" });
  });

  it("keeps an earlier scheduled end and returns the same list without a pause", () => {
    const spans = [{ from: "2025-12-31T09:00:00.000Z", to: "2025-12-31T10:00:00.000Z" }];
    expect(endedSpans(spans, { at: "2026-01-01T09:00:00.000Z", by: "person", until: "2026-01-01T10:00:00.000Z" }, "2026-01-01T12:00:00.000Z").at(-1))
      .toEqual({ from: "2026-01-01T09:00:00.000Z", to: "2026-01-01T10:00:00.000Z" });
    expect(endedSpans(spans, undefined, "2026-01-01T12:00:00.000Z")).toBe(spans);
  });
});
