// apps/web/src/lib/add-to-calendar.ts - "Add to calendar": one dated thing as a calendar file, made in the browser
// from what the page already shows. Nothing is asked of the API and nothing is kept. Loaded on the first press.

import { calendarEvent, icsFile } from "@1neon/domain/src/ics.ts";
import type { CalEntry } from "./types.ts";


/** Hand the browser a calendar file for one entry, and return the title the calendar will show */
export function addToCalendar(e: CalEntry, org: { id: string; timeZone?: string | undefined }, url?: string): string {
  const ev = calendarEvent(e, org.id, url);
  const file = icsFile([ev], { now: new Date(), timeZone: org.timeZone });
  const href = URL.createObjectURL(new Blob([file], { type: "text/calendar;charset=utf-8" }));
  // A plain name any system accepts: "approve-option-b-is-due.ics"
  const name = ev.title.toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60) || "date";
  const a = Object.assign(document.createElement("a"), { href, download: `${name}.ics` });
  a.click();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
  return ev.title;
}
