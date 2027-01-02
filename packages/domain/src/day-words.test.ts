// packages/domain/src/day-words.test.ts - Calendar dates in the words used in records.

import { describe, expect, it } from "vitest";
import { dayWords } from "./day-words.ts";


describe("calendar date words", () => {
  it("formats a valid date and accepts a date suffix", () => {
    expect(dayWords("2026-11-03")).toBe("Nov 3, 2026");
    expect(dayWords("2027-01-12T14:30:00Z")).toBe("Jan 12, 2027");
  });

  it("returns none for a missing value and preserves other text", () => {
    expect(dayWords(undefined)).toBe("none");
    expect(dayWords(null)).toBe("none");
    expect(dayWords("")).toBe("none");
    expect(dayWords("date pending")).toBe("date pending");
  });
});
