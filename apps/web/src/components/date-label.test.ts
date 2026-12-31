// components/date-label.test.ts - The year on a date, either side of New Year in a time zone behind UTC
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { dateLabel } from "./ui.tsx";

describe("dateLabel around New Year, in New York", () => {
  const zone = process.env.TZ;
  beforeEach(() => { process.env.TZ = "America/New_York"; vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); if (zone === undefined) delete process.env.TZ; else process.env.TZ = zone; });

  it("gives a time from the evening of December 31 its year once it is January", () => {
    vi.setSystemTime("2027-01-05T17:00:00Z");
    expect(dateLabel("2027-01-01T01:00:00Z")).toBe("Dec 31, 2026");
    expect(dateLabel("2027-01-01T06:00:00Z")).toBe("Jan 1");
  });
  it("leaves the year off on the evening of December 31 itself", () => {
    vi.setSystemTime("2027-01-01T01:30:00Z");
    expect(dateLabel("2027-01-01T01:00:00Z")).toBe("Dec 31");
    expect(dateLabel("2026-12-31")).toBe("Dec 31");
    expect(dateLabel("2026-12-30T17:00:00Z")).toBe("Dec 30");
    expect(dateLabel("2027-01-04")).toBe("Jan 4, 2027");
  });
});
