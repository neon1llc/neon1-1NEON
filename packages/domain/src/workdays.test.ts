// packages/domain/src/workdays.test.ts - Weekdays excluding observed US federal holidays.

import { describe, expect, it } from "vitest";
import { federalHolidays, isBusinessDay } from "./workdays.ts";


describe("business days", () => {
  it("includes federal holidays on their observed date", () => {
    expect(federalHolidays(2027)).toEqual(new Set([
      "2027-01-01", "2027-01-18", "2027-02-15", "2027-05-31", "2027-06-18", "2027-07-05",
      "2027-09-06", "2027-10-11", "2027-11-11", "2027-11-25", "2027-12-24",
    ]));
    expect(isBusinessDay("2027-06-18")).toBe(false);
    expect(isBusinessDay("2027-06-21")).toBe(true);
  });

  it("excludes weekends and includes an ordinary weekday", () => {
    expect(isBusinessDay("2027-01-09")).toBe(false);
    expect(isBusinessDay("2027-01-10")).toBe(false);
    expect(isBusinessDay("2027-01-12")).toBe(true);
  });

  it("keeps the next year's observed New Year holiday on the prior December's last day", () => {
    expect(federalHolidays(2028).has("2027-12-31")).toBe(true);
    expect(isBusinessDay("2027-12-31")).toBe(false);
    expect(isBusinessDay("2028-01-03")).toBe(true);
  });
});
