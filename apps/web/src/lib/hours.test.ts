// apps/web/src/lib/hours.test.ts - When neon1 answers: the line and the week come from one table, in Eastern time.

import { afterEach, describe, expect, it } from "vitest";
import { answering, hourWord, WEEK } from "./hours.ts";

const at = (iso: string) => answering(new Date(iso)).line;

describe("answering", () => {
  // Wednesday, December 16, 2026: EST, so 23:30Z is 6:30pm
  it("says it is answering until the day's end", () => {
    expect(at("2026-12-16T23:30:00Z")).toBe("Answering now, until 9pm");
    expect(at("2026-12-19T15:00:00Z")).toBe("Answering now, until 8pm");
  });
  it("says today when the hours have not begun", () => {
    expect(at("2026-12-16T20:00:00Z")).toBe("Next: today, 6pm");
  });
  it("names the next day once today's hours are over, and ends on the hour", () => {
    expect(at("2026-12-17T02:30:00Z")).toBe("Next: Thursday, 6pm"); // Wednesday 9:30pm
    expect(at("2026-12-17T02:00:00Z")).toBe("Next: Thursday, 6pm"); // Wednesday 9pm exactly: over
    expect(at("2026-12-19T01:00:00Z")).toBe("Next: Saturday, 8am"); // Friday 8pm exactly: over
  });
  // Around midnight, by the Eastern clock and not the reader's
  it("rolls over at Eastern midnight, Sunday into Monday", () => {
    expect(at("2026-12-21T04:59:00Z")).toBe("Next: Monday, 6pm"); // Sunday 11:59pm
    expect(at("2026-12-21T05:01:00Z")).toBe("Next: today, 6pm"); // Monday 12:01am
  });
  // Spring forward 2027-03-14 (2am to 3am) and fall back 2026-11-01
  it("follows a change of daylight saving", () => {
    expect(at("2027-03-14T11:59:00Z")).toBe("Next: today, 8am"); // 7:59am EDT
    expect(at("2027-03-14T12:00:00Z")).toBe("Answering now, until 8pm"); // 8:00am EDT
    expect(at("2026-11-01T11:59:00Z")).toBe("Next: today, 8am"); // 6:59am EST
    expect(at("2026-11-01T13:00:00Z")).toBe("Answering now, until 8pm"); // 8:00am EST
  });
  describe("for a reader elsewhere", () => {
    const tz = process.env.TZ;
    afterEach(() => { process.env.TZ = tz; });
    it("does not change with the reader's time zone", () => {
      for (const z of ["Pacific/Auckland", "Asia/Kolkata", "America/Los_Angeles"]) {
        process.env.TZ = z;
        expect(at("2026-12-16T23:30:00Z")).toBe("Answering now, until 9pm");
        expect(at("2026-12-21T04:59:00Z")).toBe("Next: Monday, 6pm");
      }
    });
  });
});

describe("the table", () => {
  it("holds seven days from Monday, each with hours that end after they begin", () => {
    expect(WEEK.map((w) => w.day[0]).join("")).toBe("MTWTFSS");
    for (const w of WEEK) expect(w.until).toBeGreaterThan(w.from);
  });
  it("writes hours as words", () => { expect([hourWord(18), hourWord(8), hourWord(12), hourWord(24)]).toEqual(["6pm", "8am", "12pm", "12am"]); });
});
