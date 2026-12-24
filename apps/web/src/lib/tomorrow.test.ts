// apps/web/src/lib/tomorrow.test.ts - The earliest selectable day is tomorrow in the reader's time zone.


import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { tomorrow } from "./tomorrow.ts";


describe("tomorrow", () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllEnvs(); });

  it("is the next local day in a US evening, after UTC midnight", () => {
    vi.stubEnv("TZ", "America/Los_Angeles");
    // 8pm on Dec 31 in Los Angeles, already Jan 1 in UTC
    vi.setSystemTime(new Date("2027-01-01T04:00:00Z"));
    expect(tomorrow()).toBe("2027-01-01");
  });
});
