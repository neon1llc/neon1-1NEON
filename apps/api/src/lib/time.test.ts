// apps/api/src/lib/time.test.ts - Sending hour and test organization date calculations.
import { describe, expect, it, vi } from "vitest";
vi.mock("@1neon/domain", async () => {
  const timing = await import("../../../../packages/domain/src/timing.ts");
  const workdays = await import("../../../../packages/domain/src/workdays.ts");
  return { todayIn: timing.todayIn, isBusinessDay: workdays.isBusinessDay };
});

import { inSendingHours, testUntilFrom } from "./time.ts";


describe("sending hours", () => {
  it("uses the organization's time zone and includes 9am but excludes 5pm", () => {
    expect(inSendingHours(new Date("2027-06-07T13:00:00Z"), "America/New_York")).toBe(true);
    expect(inSendingHours(new Date("2027-06-07T12:59:00Z"), "America/New_York")).toBe(false);
    expect(inSendingHours(new Date("2027-06-07T21:00:00Z"), "America/New_York")).toBe(false);
  });

  it("excludes weekends in the organization's time zone", () => {
    expect(inSendingHours(new Date("2027-06-05T15:00:00Z"), "America/New_York")).toBe(false);
  });
});

describe("test organization expiry", () => {
  it("adds seven days to the given timestamp", () => {
    expect(testUntilFrom("2027-01-02T12:34:56.000Z")).toBe("2027-01-09T12:34:56.000Z");
  });
});
