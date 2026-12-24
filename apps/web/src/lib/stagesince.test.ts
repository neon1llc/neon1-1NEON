// apps/web/src/lib/stagesince.test.ts - The stage chip names the day in the reader's time zone.


import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { stageSince } from "../components/ui.tsx";


describe("the day on the stage chip", () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date("2026-12-10T15:00:00Z")); });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllEnvs(); });

  it("is the local day west of UTC, just after UTC midnight", () => {
    vi.stubEnv("TZ", "America/New_York");
    // 9pm on Dec 2 in New York
    expect(stageSince("2026-12-03T02:00:00.000Z")).toBe("since Dec 2");
  });

  it("is the local day east of UTC, just before UTC midnight", () => {
    vi.stubEnv("TZ", "Asia/Tokyo");
    // 8am on Dec 3 in Tokyo
    expect(stageSince("2026-12-02T23:00:00.000Z")).toBe("since Dec 3");
  });
});
