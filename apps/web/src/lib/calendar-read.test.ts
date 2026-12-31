// apps/web/src/lib/calendar-read.test.ts - A calendar's last read, said to the hour, and a calendar file's name.

import { describe, expect, it } from "vitest";
import { fileName } from "./add-to-calendar.ts";
import { lastRead } from "./calendar-read.ts";


describe("lastRead", () => {
  it("names the hour, in the organization's time zone, and no minute", () => {
    expect(lastRead("2027-01-12T15:00:00.000Z", "2027-01-10T09:31:00.000Z", "America/New_York")).toBe("last read Jan 12, around 10 AM");
  });
  it("never reads as earlier than the address: a read in the first hour says so", () => {
    expect(lastRead("2027-01-10T09:00:00.000Z", "2027-01-10T09:31:00.000Z", "UTC")).toBe("read by a calendar in its first hour");
  });
});


describe("fileName", () => {
  it("is plain letters, digits, and hyphens", () => {
    expect(fileName("Approve option B (due)")).toBe("approve-option-b-due");
    expect(fileName("Señor Núñez: review & sign")).toBe("senor-nunez-review-sign");
  });
  it("cuts a long title at a whole word, never on a hyphen", () => {
    const name = fileName("A week of stock exports from each system, item names only (due)");
    expect(name).toBe("a-week-of-stock-exports-from-each-system-item-names-only-due");
    expect(fileName("A week of stock exports from each system, item names only, and more words after")).toBe("a-week-of-stock-exports-from-each-system-item-names-only-and");
    expect(fileName(`${"x".repeat(80)}`)).toHaveLength(60);
  });
  it("has a name when the title has no plain letters", () => {
    expect(fileName("日程")).toBe("date");
  });
});
