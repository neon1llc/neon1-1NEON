// apps/web/src/lib/calendar-words.ts - The words, dates, and links Home's calendar (components/coming-up.tsx) and a day's
// panel (components/day-panel.tsx) both say.


import type { ItemKind } from "@1neon/domain";
import { KIND_LAYER } from "@1neon/domain/src/plain.ts";
import { useMemo } from "react";
import { layerSlug } from "../components/ui.tsx";
import { useOrg } from "./context.ts";
import type { CalEntry } from "./types.ts";


// Short names for the kinds that show up here: work, targets, and the organization's own events
export const KIND_WORD: Record<string, string> = { request: "Request", target: "Target", milestone: "Milestone", task: "Task", file_request: "File", change: "Change", check: "Check", handoff: "Handoff", training: "Training", option: "Option", invoice: "Invoice",
  leave: "Leave", office: "Office", meeting: "Meeting", care: "Care plan", other: "Event" };
// Where a dated item opens: an invoice has its own page, and work opens in its layer
export const itemLink = (base: string, e: CalEntry) => e.kind === "invoice" ? `${base}/projects/${e.projectKey}/invoices/${e.itemId}` : `${base}/projects/${e.projectKey}/${layerSlug(KIND_LAYER[e.kind as ItemKind] ?? "needs")}#item-${e.itemId}`;
export const REPEAT_WORD: Record<string, string> = { none: "Doesn't repeat", weekly: "Every week", monthly: "Every month" };


// Each formatter is made once, on first use: building one for every day cell is slow on a phone
const made = new Map<string, Intl.DateTimeFormat>();
const said = (at: string, options: Intl.DateTimeFormatOptions) => {
  const key = Object.values(options).join();
  let f = made.get(key);
  if (!f) made.set(key, (f = new Intl.DateTimeFormat(undefined, { ...options, timeZone: "UTC" })));
  return f.format(new Date(at));
};
export const monthName = (m: string, style: "long" | "short" = "long") => said(m + "-15T12:00:00Z", { month: style, year: "numeric" });
export const dayName = (d: string) => said(d + "T12:00:00Z", { weekday: "long", month: "short", day: "numeric" });
export const short = (d: string) => said(d + "T12:00:00Z", { month: "short", day: "numeric" });


// A time is in the organization's time zone; its short name goes beside it, so nobody reads it in their own
export function useAt() {
  const { org } = useOrg();
  const zone = useMemo(() => new Intl.DateTimeFormat("en-US", { timeZone: org.timeZone, timeZoneName: "short" }).formatToParts(new Date()).find((x) => x.type === "timeZoneName")?.value, [org.timeZone]);
  return (time: string) => (zone ? `${time} ${zone}` : time);
}
