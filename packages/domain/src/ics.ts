// packages/domain/src/ics.ts - Calendar files (iCalendar, RFC 5545) for the dates 1NEON shows: one event to
// add to a person's own calendar, built in the browser from what is already on the screen, and the feed a
// calendar app subscribes to, built by the API (apps/api/src/routes/calendar-feed.ts). A file says less
// than the page on purpose: a title, a day or a time, and the link back. No amounts, notes, or file names.
// The writer follows neon1-bright apps/api/src/schedule.ts, with all-day dates and folding by bytes added.

import type { CalEntry } from "./calendar.ts";
import { KIND_LAYER } from "./plain.ts";
import type { ItemKind, Layer } from "./model.ts";
import { DEFAULT_TIME_ZONE, plusDays } from "./timing.ts";


/** One event in a file: a day (all day) or a day and a time in the organization's time zone */
export interface IcsEvent {
  // The same thing always carries the same id, so adding it twice updates it in calendars that match on it
  uid: string;
  date: string;
  // The last day of a span
  endDate?: string;
  // HH:MM, in the time zone given to the writer; none means all day
  time?: string;
  title: string;
  // Where it opens in 1NEON
  url?: string;
}


// How long a timed event runs when the calendar holds only its start
const MINUTES = 30;


// Minutes east of UTC that a time zone is at one instant
function offset(tz: string, at: Date) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" })
    .formatToParts(at).map((p) => [p.type, p.value]));
  const local = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day), Number(parts.hour), Number(parts.minute), Number(parts.second));
  return (local - at.getTime()) / 60000;
}


/** A wall-clock time in a time zone, as an instant (two passes settle daylight-saving edges); an unknown zone falls back to the default */
export function zoned(date: string, time: string, timeZone: string = DEFAULT_TIME_ZONE): Date {
  const [y = 0, m = 1, d = 1] = date.split("-").map(Number);
  const [h = 0, min = 0] = time.split(":").map(Number);
  const naive = Date.UTC(y, m - 1, d, h, min);
  const settle = (tz: string) => {
    const first = naive - offset(tz, new Date(naive)) * 60000;
    return new Date(naive - offset(tz, new Date(first)) * 60000);
  };
  try {
    return settle(timeZone);
  } catch {
    return settle(DEFAULT_TIME_ZONE);
  }
}


// 20261103T140000Z, and 20261103 for a whole day
const stamp = (at: Date) => at.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
const day = (date: string) => date.replace(/-/g, "");
// Text values escape the backslash, semicolon, comma, and line breaks; other control characters are dropped
const escape = (s: string) => s.replace(/[\\;,]/g, (ch) => `\\${ch}`).replace(/\r?\n/g, "\\n").replace(/[\u0000-\u001f\u007f]/g, "");


// A line holds 75 bytes at most; the rest goes on lines that start with a space. A character is never split
function fold(line: string) {
  const bytes = new TextEncoder();
  const out: string[] = [];
  let now = "", size = 0;
  for (const ch of line) {
    const n = bytes.encode(ch).length;
    // A continuation line spends one byte on its leading space
    if (size + n > (out.length ? 74 : 75)) {
      out.push(now);
      now = "";
      size = 0;
    }
    now += ch;
    size += n;
  }
  out.push(now);
  return out.join("\r\n ");
}


/**
 * A calendar file holding these events. `now` stamps them; `timeZone` is the zone their times are in. A feed
 * also carries its `name` and asks to be read again every hour, which a calendar app may or may not heed
 */
export function icsFile(events: readonly IcsEvent[], when: { now: Date; timeZone?: string | undefined; name?: string }): string {
  const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//neon1//1NEON//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH"];
  if (when.name) lines.push(`X-WR-CALNAME:${escape(when.name)}`, "REFRESH-INTERVAL;VALUE=DURATION:PT1H", "X-PUBLISHED-TTL:PT1H");
  for (const e of events) {
    lines.push("BEGIN:VEVENT", `UID:${escape(e.uid)}`, `DTSTAMP:${stamp(when.now)}`);
    // A time on a span of days is when it starts each day, not one stretch from first to last: the span shows as whole days
    if (e.time && !(e.endDate && e.endDate > e.date)) {
      const start = zoned(e.date, e.time, when.timeZone);
      const end = new Date(start.getTime() + MINUTES * 60000);
      lines.push(`DTSTART:${stamp(start)}`, `DTEND:${stamp(end)}`);
    } else {
      // A whole day ends on the next one, which is not part of it; a date on a calendar doesn't mark the person busy
      lines.push(`DTSTART;VALUE=DATE:${day(e.date)}`, `DTEND;VALUE=DATE:${day(plusDays(e.endDate && e.endDate > e.date ? e.endDate : e.date, 1))}`, "TRANSP:TRANSPARENT");
    }
    lines.push(`SUMMARY:${escape(e.title)}`);
    // Google Calendar shows the description and drops the link field, so the link goes in both
    if (e.url) lines.push(`DESCRIPTION:${escape(`Open in 1NEON: ${e.url}`)}`, `URL:${e.url.replace(/[\r\n]/g, "")}`);
    lines.push("END:VEVENT");
  }
  lines.push("END:VCALENDAR");
  return lines.map(fold).join("\r\n") + "\r\n";
}


/**
 * What a calendar outside 1NEON reads for one dated thing: "Approve option B (due)", "Invoice 0041 is due"
 * (never its amount), a project's target, or an event's own title. Open work is marked after its title, in brackets,
 * because a title can be a sentence of its own ("The vendor may not issue the login this week")
 */
// A money amount as people type it: "$4,500", "$4,500-5,000", "$10k–15k", "$1.5 million", "4,500 USD", "€900", in brackets or not
const NUM = String.raw`\d[\d,]*(?:\.\d+)?|\.\d+`;
const UNIT = String.raw`(?:\s?(?:k|m|bn|thousand|million|billion)\b)?`;
const AMOUNT = new RegExp(String.raw`\s*\(?(?:(?:US)?[$€£]\s?(?:${NUM})${UNIT}(?:\s?(?:-|–|—|to)\s?(?:US)?[$€£]?\s?(?:${NUM})${UNIT})?|(?:${NUM})${UNIT}\s?(?:USD|dollars)\b)\)?`, "gi");
export function calendarWords(e: Pick<CalEntry, "title" | "kind" | "source" | "done">): string {
  // A title is sent as it was written, less any dollar amount in it ("Pay the $4,500 deposit" reads "Pay the deposit")
  const title = e.title.replace(AMOUNT, "").replace(/\s{2,}/g, " ").replace(/\s+([,.;:])/g, "$1").trim() || "A date in 1NEON";
  if (e.kind === "invoice") {
    // The page's title carries what is still owed ("0041 due: $1,200.00"); only the number leaves 1NEON
    const number = /^(.*?) due: /.exec(e.title)?.[1];
    return `${!number || number === "Invoice" ? "Invoice" : `Invoice ${number}`} is due`;
  }
  if (e.source !== "work") return title;
  return e.done ? title : `${title} (due)`;
}


/** One dated thing as an event for a file. `org` is the organization's id; `url` is where it opens in 1NEON */
export function calendarEvent(e: CalEntry, org: string, url?: string): IcsEvent {
  // A repeating event is one thing on each day it falls, so the day is part of what it is
  const id = e.itemId ? `${e.itemId}${e.part ? `-${e.part}` : ""}` : (e.eventId ? `${e.eventId}-${e.date}` : `target-${e.projectKey ?? "project"}`);
  return { uid: `${id}.${org}@1neon.neon1.tech`, date: e.date, title: calendarWords(e), ...(e.endDate ? { endDate: e.endDate } : {}), ...(e.time ? { time: e.time } : {}), ...(url ? { url } : {}) };
}


// The word each phase has in an address (the web app's layerSlug, checked against it by a test there)
export const LAYER_WORD: Record<Layer, string> = { needs: "needs", execution: "execute", observation: "observe", next: "normalize" };


/** Where a dated thing opens, after the organization's own address: an invoice's page, work in its phase, a project, or the day on Home */
export function calendarPath(e: Pick<CalEntry, "kind" | "source" | "projectKey" | "itemId" | "date">): string {
  if (e.itemId && e.projectKey) return e.kind === "invoice" ? `/projects/${e.projectKey}/invoices/${e.itemId}` : `/projects/${e.projectKey}/${LAYER_WORD[KIND_LAYER[e.kind as ItemKind] ?? "needs"]}#item-${e.itemId}`;
  if (e.projectKey && e.source !== "event") return `/projects/${e.projectKey}`;
  return `?day=${e.date}`;
}
