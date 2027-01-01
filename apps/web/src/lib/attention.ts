// apps/web/src/lib/attention.ts - what Home says about late work and recent project news.
// Needs you holds only what the reader must act on. Work that is late but someone else's (a neon1 target,
// a colleague's task) is listed apart as late, and nothing on Home says "all caught up" while any exists.

import type { CalEntry, CalendarMonth, Workspace } from "./types.ts";

/** One late thing the reader doesn't own */
interface LateRow { key: string; title: string; date: string; projectKey?: string; personId?: string; target: boolean }

/** Everything overdue on the calendar that isn't the reader's own work, oldest first, each once */
export function lateElsewhere(cal: Pick<CalendarMonth, "entries" | "overdue"> | undefined, glanceLate = 0, waiting: { itemId: string }[] = []): { rows: LateRow[]; count: number } {
  // What already waits on the reader is listed under Needs you, not again here
  const waits = new Set<string>(waiting.map((w) => w.itemId)), seen = new Set<string>();
  const rows: LateRow[] = [];
  const all: CalEntry[] = [...(cal?.overdue ?? []), ...(cal?.entries ?? []).filter((e) => e.overdue)];
  for (const e of all) {
    if (e.done || e.source === "event" || e.mine) continue;
    const key = e.itemId ? `${e.itemId}${e.part ?? ""}` : `${e.projectKey ?? ""}|${e.title}|${e.date}`;
    if (seen.has(key) || (e.itemId && waits.has(e.itemId))) continue;
    seen.add(key);
    rows.push({ key, title: e.title, date: e.date, projectKey: e.projectKey, personId: e.personId, target: e.source === "target" });
  }
  rows.sort((a, b) => a.date.localeCompare(b.date));
  // Late or blocked work the projects report that the calendar didn't list still counts as late
  return { rows, count: Math.max(rows.length, glanceLate) };
}

/** "All caught up" is true only once the reads answered and nothing waits, is overdue, or is blocked */
export function caughtUp(o: { loaded: boolean; waiting: number; calendarLoaded: boolean; late: number }): boolean {
  return o.loaded && o.calendarLoaded && o.waiting === 0 && o.late === 0;
}

type Update = NonNullable<Workspace["updates"]>[number];
type Glance = NonNullable<Workspace["glance"]>[number];
interface NewsRow { projectKey: string; projectName: string; title: string; at?: string; closed: boolean }

/** Project updates: each project's latest written update; with none, closed projects and the newest
 *  activity stand in, so a long history never reads "No updates yet" */
export function projectNews(updates: Update[] | undefined, glance: Glance[] | undefined, activity: Workspace["activity"] | undefined, max = 5): NewsRow[] {
  if (updates?.length) return updates.slice(0, max).map((u) => ({ projectKey: u.projectKey, projectName: u.projectName, title: u.title, at: u.at, closed: Boolean(u.closed) }));
  const closed = (glance ?? []).filter((g) => g.closed).map((g) => ({ projectKey: g.key, projectName: g.name, title: "Closed", closed: true }));
  const recent = (activity ?? []).slice(0, max).map((a) => ({ projectKey: "", projectName: "", title: a.summary, at: a.at, closed: false }));
  return [...closed, ...recent].slice(0, max);
}
