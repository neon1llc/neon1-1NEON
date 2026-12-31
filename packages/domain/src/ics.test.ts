// packages/domain/src/ics.test.ts - The calendar file: valid lines, whole days, times in the organization's time zone, and nothing but a title, a date, and a link.

import { describe, expect, it } from "vitest";
import type { CalEntry } from "./calendar.ts";
import { calendarEvent, calendarWords, icsFile, zoned } from "./ics.ts";


const NOW = new Date("2026-12-30T15:00:00Z");
const entry = (over: Partial<CalEntry>): CalEntry => ({ date: "2027-01-12", title: "Approve option B", kind: "option", source: "work", projectKey: "0039", itemId: "i_1", done: false, overdue: false, mine: false, ...over });
/** The file's lines, unfolded */
const lines = (file: string) => file.replace(/\r\n /g, "").split("\r\n");
const field = (file: string, name: string) => lines(file).find((l) => l.startsWith(name))?.slice(name.length);


describe("the calendar file", () => {
  it("has the shape RFC 5545 asks for: CRLF lines, one calendar, each event with an id, a stamp, and a start", () => {
    const file = icsFile([calendarEvent(entry({}), "t_1"), calendarEvent(entry({ itemId: "i_2", time: "14:30", kind: "meeting", source: "event" }), "t_1")], { now: NOW, timeZone: "America/New_York" });
    expect(file.endsWith("END:VCALENDAR\r\n")).toBe(true);
    expect(file.replace(/\r\n/g, "")).not.toMatch(/[\r\n]/);
    const all = lines(file);
    expect(all.slice(0, 3)).toEqual(["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//neon1//1NEON//EN"]);
    expect(all.filter((l) => l === "BEGIN:VEVENT")).toHaveLength(2);
    expect(all.filter((l) => l === "END:VEVENT")).toHaveLength(2);
    expect(all.filter((l) => l.startsWith("UID:"))).toEqual(["UID:i_1.t_1@1neon.neon1.tech", "UID:i_2.t_1@1neon.neon1.tech"]);
    expect(all.filter((l) => l === "DTSTAMP:20261230T150000Z")).toHaveLength(2);
    expect(all.filter((l) => l.startsWith("DTSTART"))).toHaveLength(2);
  });

  it("makes a date with no time a whole day that ends the next day and marks nobody busy", () => {
    const file = icsFile([calendarEvent(entry({ date: "2027-01-31" }), "t_1")], { now: NOW });
    expect(field(file, "DTSTART;VALUE=DATE:")).toBe("20270131");
    expect(field(file, "DTEND;VALUE=DATE:")).toBe("20270201");
    expect(lines(file)).toContain("TRANSP:TRANSPARENT");
  });

  it("keeps a span to its last day", () => {
    const file = icsFile([calendarEvent(entry({ source: "event", kind: "leave", eventId: "e_1", itemId: undefined, title: "Tomas away", date: "2027-02-26", endDate: "2027-03-02" }), "t_1")], { now: NOW });
    expect(field(file, "DTSTART;VALUE=DATE:")).toBe("20270226");
    expect(field(file, "DTEND;VALUE=DATE:")).toBe("20270303");
    expect(field(file, "UID:")).toBe("e_1-2027-02-26.t_1@1neon.neon1.tech");
  });

  it("reads a time in the organization's time zone, on either side of a clock change", () => {
    const at = (date: string, timeZone: string) => field(icsFile([calendarEvent(entry({ date, time: "09:00" }), "t_1")], { now: NOW, timeZone }), "DTSTART:");
    expect(at("2027-01-12", "America/New_York")).toBe("20270112T140000Z");
    expect(at("2027-07-12", "America/New_York")).toBe("20270712T130000Z");
    expect(at("2027-01-12", "America/Los_Angeles")).toBe("20270112T170000Z");
    // The day the clocks go forward in New York: 9:00 is already daylight time
    expect(at("2027-03-14", "America/New_York")).toBe("20270314T130000Z");
    expect(zoned("2027-01-12", "09:00", "Not/AZone").toISOString()).toBe("2027-01-12T14:00:00.000Z");
    const file = icsFile([calendarEvent(entry({ time: "09:00" }), "t_1")], { now: NOW, timeZone: "America/New_York" });
    expect(field(file, "DTEND:")).toBe("20270112T143000Z");
    expect(lines(file)).not.toContain("TRANSP:TRANSPARENT");
  });

  it("folds long lines by bytes, never through a character, and escapes text", () => {
    const title = `Señor Núñez; review, sign \\ and file ${"é".repeat(60)}\nsecond line`;
    const file = icsFile([{ uid: "x", date: "2027-01-12", title }], { now: NOW });
    for (const l of file.split("\r\n")) expect(new TextEncoder().encode(l).length).toBeLessThanOrEqual(75);
    expect(field(file, "SUMMARY:")).toBe(`Señor Núñez\\; review\\, sign \\\\ and file ${"é".repeat(60)}\\nsecond line`);
    expect(new TextDecoder("utf-8", { fatal: true }).decode(new TextEncoder().encode(file))).toBe(file);
  });

  it("cannot be made to start a new line or a new field from a title or a link", () => {
    const file = icsFile([{ uid: "x\r\nATTENDEE:mailto:a@b.c", date: "2027-01-12", title: "Call\r\nBEGIN:VEVENT", url: "https://neon1.tech/1NEON\r\nX-EVIL:1" }], { now: NOW });
    expect(lines(file).filter((l) => /^(BEGIN:VEVENT|ATTENDEE|X-EVIL)/.test(l))).toEqual(["BEGIN:VEVENT"]);
  });
});


describe("what a calendar outside 1NEON reads", () => {
  it("says an open piece of work is due, and leaves a finished one as it is", () => {
    expect(calendarWords(entry({}))).toBe("Approve option B (due)");
    expect(calendarWords(entry({ done: true }))).toBe("Approve option B");
    // A title that is a sentence of its own still reads as written
    expect(calendarWords(entry({ title: "The vendor may not issue the login this week" }))).toBe("The vendor may not issue the login this week (due)");
  });

  it("names an invoice by its number and never its amount", () => {
    expect(calendarWords(entry({ kind: "invoice", title: "0041 due: $1,200.00" }))).toBe("Invoice 0041 is due");
    expect(calendarWords(entry({ kind: "invoice", title: "Invoice due: $80.00" }))).toBe("Invoice is due");
    expect(calendarWords(entry({ kind: "invoice", title: "something else $5" }))).toBe("Invoice is due");
  });

  it("keeps a target's and an event's own title", () => {
    expect(calendarWords(entry({ kind: "target", source: "target", title: "Front desk refresh target" }))).toBe("Front desk refresh target");
    expect(calendarWords(entry({ kind: "care", source: "event", title: "Monthly check-in call" }))).toBe("Monthly check-in call");
  });

  it("leaves a dollar amount out of a title someone typed", () => {
    expect(calendarWords(entry({ title: "Pay the $4,500.00 deposit" }))).toBe("Pay the deposit (due)");
    expect(calendarWords(entry({ kind: "target", source: "target", title: "Budget review ($12k)" }))).toBe("Budget review");
    expect(calendarWords(entry({ kind: "care", source: "event", title: "$900" }))).toBe("A date in 1NEON");
    expect(calendarWords(entry({ kind: "care", source: "event", title: "Room 4500, 3 pm" }))).toBe("Room 4500, 3 pm");
    const bare = (title: string) => calendarWords(entry({ kind: "care", source: "event", title }));
    expect(["Quote $4,500-5,000 review", "Quote $10k–15k review", "Quote $1.5 million review", "Quote 4,500 USD review", "Quote €900 review", "Quote $.50 review", "Quote $4,000 to $5,000 review"].map(bare))
      .toEqual(Array(7).fill("Quote review"));
    expect(bare("Call at 3 to 5, floor 2")).toBe("Call at 3 to 5, floor 2");
  });

  it("shows a span of days as whole days even when it has a time", () => {
    const file = icsFile([calendarEvent(entry({ date: "2027-01-12", endDate: "2027-01-14", time: "09:00", kind: "leave", source: "event" }), "t_1")], { now: NOW, timeZone: "America/New_York" });
    expect([field(file, "DTSTART;VALUE=DATE:"), field(file, "DTEND;VALUE=DATE:")]).toEqual(["20270112", "20270115"]);
    expect(file).not.toMatch(/DTSTART:\d/);
  });

  it("carries a title, a date, and the link, and nothing else from the entry", () => {
    const e = calendarEvent(entry({ personId: "u_9", requestedTiming: "soon", mine: true }), "t_1", "https://neon1.tech/1NEON/o/t_1/projects/0039/needs#item-i_1");
    expect(Object.keys(e).sort()).toEqual(["date", "title", "uid", "url"]);
    const file = icsFile([e], { now: NOW });
    expect(file).not.toContain("u_9");
    expect(field(file, "URL:")).toBe("https://neon1.tech/1NEON/o/t_1/projects/0039/needs#item-i_1");
    expect(field(file, "DESCRIPTION:")).toBe("Open in 1NEON: https://neon1.tech/1NEON/o/t_1/projects/0039/needs#item-i_1");
  });
});
