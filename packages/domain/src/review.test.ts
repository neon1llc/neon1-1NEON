// packages/domain/src/review.test.ts - handover acceptance, option letters, and the day a stopped project reads its due dates on
import { describe, expect, it } from "vitest";
import { acceptanceOf } from "./lifecycle.ts";
import { clockDay } from "./work.ts";

describe("acceptance", () => {
  const step = (status: string, accepted?: boolean) => ({ kind: "handoff" as const, status, fields: accepted ? { accepted: {} } : {} });
  it("does not wait for a cancelled step", () => expect(acceptanceOf([step("done", true), step("cancelled")])).toBe("accepted"));
});

describe("a paused project's clock", () => {
  it("stops on the organization's date, not UTC's", () => {
    const paused = { at: "2026-03-02T02:30:00Z" };
    expect(clockDay({ paused }, "2026-03-10", "America/New_York")).toBe("2026-03-01");
    expect(clockDay({ paused }, "2026-03-10", "UTC")).toBe("2026-03-02");
  });
});
