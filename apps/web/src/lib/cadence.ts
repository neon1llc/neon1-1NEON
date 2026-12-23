// apps/web/src/lib/cadence.ts - The words for where a project's next status update stands (docs/specs/update-cadence.md).
// State is always written, never shown by color alone.

import { dateIn, updateState, type UpdateCadence } from "@1neon/domain";

type Input = { running: boolean; closed: boolean; paused: boolean; ended: boolean; archived: boolean; deleted: boolean;
  health: string; assessedAt?: string; stageEnteredAt: string; cadence: UpdateCadence };

const day = (date: string, weekday: boolean) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-US", { timeZone: "UTC", month: "short", day: "numeric", ...(weekday ? { weekday: "long" } : {}) });

/** The Overview's one line, and whether it asks something of an editor. Nothing while updates aren't expected */
export function cadenceLine(p: Input, now: Date, timeZone: string): { text: string; ask: boolean } | undefined {
  const expects = p.cadence.every !== "never" && p.running && !p.closed && !p.paused && !p.ended && !p.archived && !p.deleted;
  const { state, dueAt } = updateState({ expects, since: p.assessedAt ?? p.stageEnteredAt, health: p.health, cadence: p.cadence }, now, timeZone);
  if (state === "none" || !dueAt) return undefined;
  const due = dateIn(dueAt, timeZone);
  if (state === "fresh" || state === "due") return { text: `Next update due ${day(due, true)}`, ask: state === "due" };
  if (state === "late") {
    const days = Math.max(1, Math.round((Date.parse(`${dateIn(now.toISOString(), timeZone)}T00:00:00Z`) - Date.parse(`${due}T00:00:00Z`)) / 864e5));
    return { text: `Update due ${days} ${days === 1 ? "day" : "days"} ago`, ask: true };
  }
  if (state === "missing") return { text: "Update missing", ask: true };
  return { text: p.assessedAt ? `Last update ${day(dateIn(p.assessedAt, timeZone), false)}` : "No update yet", ask: true };
}
