// apps/web/src/lib/add-to-calendar.ts - "Add to calendar": one dated thing as a calendar file, made in the browser
// from what the page already shows. Nothing is asked of the API and nothing is kept. Loaded on the first press.

import { calendarEvent, icsFile } from "@1neon/domain/src/ics.ts";
import type { CalEntry } from "./types.ts";


/** A plain name any system accepts (an accented letter keeps its letter), ending on a whole word: "approve-option-b-due" */
export function fileName(title: string): string {
  const plain = title.toLowerCase().normalize("NFKD").replace(/\p{M}/gu, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  // A long title loses the word that crosses 60 characters, never half of it; one with no spaces is cut at 60
  return (plain.length > 60 ? plain.slice(0, 61).replace(/(-[^-]*|.)$/, "") : plain) || "date";
}


/** Hand the browser a calendar file for one entry */
export function addToCalendar(e: CalEntry, org: { id: string; timeZone?: string | undefined }, url?: string): void {
  const ev = calendarEvent(e, org.id, url);
  const file = icsFile([ev], { now: new Date(), timeZone: org.timeZone });
  const href = URL.createObjectURL(new Blob([file], { type: "text/calendar;charset=utf-8" }));
  const a = Object.assign(document.createElement("a"), { href, download: `${fileName(ev.title)}.ics` });
  a.click();
  setTimeout(() => URL.revokeObjectURL(href), 1000);
}
