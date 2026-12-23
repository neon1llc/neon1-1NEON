// packages/domain/src/cadence.ts - When a project's next status update is due, and how overdue it is.
// Follows Linear's project updates (docs/specs/update-cadence.md): a rhythm, reminders to the lead, and
// "Update missing" only when the last update said On track and a cycle plus three days have passed.
// Pure: the clock, the time zone, and the project's facts come in as arguments.

import { businessDaysBetween } from "./decisions.ts";
import { dateIn, DEFAULT_TIME_ZONE, plusDays } from "./timing.ts";

export type UpdateCadence = { every: "weekly" | "biweekly" | "never"; day: 1 | 2 | 3 | 4 | 5; hour: number };

/** Used when neither the project nor its organization chose one: Friday at 10 */
export const DEFAULT_CADENCE: UpdateCadence = { every: "weekly", day: 5, hour: 10 };

export type UpdateState = "none" | "fresh" | "due" | "late" | "missing" | "stale";

/** The project's own cadence, else the organization's, else the default */
export function cadenceOf(project?: { updateCadence?: UpdateCadence | "default" }, tenant?: { updateCadence?: UpdateCadence }): UpdateCadence {
  const own = project?.updateCadence;
  return own && own !== "default" ? own : tenant?.updateCadence ?? DEFAULT_CADENCE;
}

/** Whether a project is asked for updates: running past Needs, not never, and not closed, paused, ended, archived, or in Trash */
export function expectsUpdates(p: { cadence: UpdateCadence; closed: boolean; paused: boolean; ended: boolean; archived: boolean; deleted: boolean; running: boolean }): boolean {
  return p.cadence.every !== "never" && p.running && !p.closed && !p.paused && !p.ended && !p.archived && !p.deleted;
}

// The UTC instant of a local wall-clock time, found from the zone's offset at that time (so daylight saving is honored)
function instantAt(date: string, hour: number, timeZone: string): number {
  const wall = Date.parse(`${date}T${String(hour).padStart(2, "0")}:00:00Z`);
  const offset = (at: number) => {
    const parts = new Intl.DateTimeFormat("en-US", { timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(new Date(at));
    const v = (t: string) => Number(parts.find((x) => x.type === t)!.value);
    return Date.UTC(v("year"), v("month") - 1, v("day"), v("hour"), v("minute"), v("second")) - at;
  };
  let guess = wall - offset(wall);
  guess = wall - offset(guess);
  return guess;
}

/**
 * When the next update is due: the first due weekday at the hour that falls after the last update (or after
 * the project began its work). Every two weeks skips one: the first due time at least 8 days after
 */
export function updateDueAt(since: string, cadence: UpdateCadence, timeZone: string = DEFAULT_TIME_ZONE): string {
  const from = Date.parse(since) + (cadence.every === "biweekly" ? 8 * 864e5 - 1 : 0);
  let date = dateIn(new Date(from).toISOString(), timeZone);
  for (let i = 0; i < 16; i++, date = plusDays(date, 1)) {
    if (new Date(`${date}T00:00:00Z`).getUTCDay() !== cadence.day) continue;
    const at = instantAt(date, cadence.hour, timeZone);
    if (at > from) return new Date(at).toISOString();
  }
  throw new Error("no due day found");
}

/**
 * Where the project stands. due: past the due time, under a business day. late: a business day or more.
 * missing: past due by a cycle plus 3 days, and the last update was On track (At risk and Off track already ask
 * for attention). stale: past due by two cycles, whatever the health. none: updates aren't expected
 */
export function updateState(
  p: { expects: boolean; since: string; health: string; cadence: UpdateCadence },
  now: Date,
  timeZone: string = DEFAULT_TIME_ZONE,
): { state: UpdateState; dueAt?: string; lastAt?: string } {
  if (!p.expects) return { state: "none" };
  const dueAt = updateDueAt(p.since, p.cadence, timeZone);
  const base = { dueAt, lastAt: p.since };
  const over = now.getTime() - Date.parse(dueAt);
  if (over < 0) return { state: "fresh", ...base };
  const cycle = (p.cadence.every === "biweekly" ? 14 : 7) * 864e5;
  if (over >= 2 * cycle) return { state: "stale", ...base };
  if (over >= cycle + 3 * 864e5 && p.health === "on_track") return { state: "missing", ...base };
  const late = businessDaysBetween(dateIn(dueAt, timeZone), dateIn(now.toISOString(), timeZone)) >= 1;
  return { state: late ? "late" : "due", ...base };
}
