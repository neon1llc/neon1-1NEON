// packages/domain/src/calendar.ts - What the calendar read returns (GET /t/:tid/calendar), shared by the API that
// builds it and the web app that draws it.

import type { CalEvent } from "./model.ts";


/** One dated thing on the calendar, whatever it comes from */
export interface CalEntry {
  date: string;
  // The last day of a span (leave over several days)
  endDate?: string;
  time?: string;
  title: string;
  // An item's kind, "target" for a project's target date, or the event's own kind
  kind: string;
  source: "work" | "target" | "event";
  projectKey?: string;
  itemId?: string;
  // A further date of one item: what stays owed of an invoice's disputed amount, or of payments reversed on one day, due after the rest
  part?: "answered" | `reversed-${string}`;
  eventId?: string;
  done: boolean;
  overdue: boolean;
  mine: boolean;
  personId?: string;
  repeat?: string;
  requestedTiming?: string;
}


/** One month: its dated things, work still overdue from before it, and the repeating events */
export interface CalendarMonth { today: string; month: string; from: string; to: string; entries: CalEntry[]; overdue: CalEntry[]; repeating: CalEvent[]; events: CalEvent[] }
