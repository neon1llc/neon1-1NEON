import { describe, expect, it } from "vitest";
import { cadenceLine } from "./cadence.ts";

const base = { running: true, closed: false, paused: false, ended: false, archived: false, deleted: false, health: "on_track",
  assessedAt: "2026-01-05T14:00:00.000Z", stageEnteredAt: "2025-12-01T15:00:00.000Z", cadence: { every: "weekly", day: 5, hour: 10 } } as const;
const at = (now: string, patch: Record<string, unknown> = {}) => cadenceLine({ ...base, ...patch } as never, new Date(now), "America/New_York");

describe("cadenceLine", () => {
  it("says when the next update is due while it isn't late", () => {
    expect(at("2026-01-07T15:00:00Z")).toEqual({ text: "Next update due Friday, Jan 9", ask: false });
    expect(at("2026-01-09T16:00:00Z")).toEqual({ text: "Next update due Friday, Jan 9", ask: true });
  });
  it("counts days late, then says Update missing, then names the last update", () => {
    expect(at("2026-01-12T15:00:00Z")).toEqual({ text: "Update due 3 days ago", ask: true });
    expect(at("2026-01-19T15:00:00Z")).toEqual({ text: "Update missing", ask: true });
    expect(at("2026-01-23T15:00:00Z")).toEqual({ text: "Last update Jan 5", ask: true });
    expect(at("2026-01-23T15:00:00Z", { assessedAt: undefined })).toEqual({ text: "No update yet", ask: true });
  });
  it("keeps At risk out of Update missing, and says nothing when no update is expected", () => {
    expect(at("2026-01-19T15:00:00Z", { health: "at_risk" })?.text).toBe("Update due 10 days ago");
    for (const off of [{ running: false }, { closed: true }, { paused: true }, { ended: true }, { archived: true }, { cadence: { every: "never", day: 5, hour: 10 } }])
      expect(at("2026-01-23T15:00:00Z", off)).toBeUndefined();
  });
});
