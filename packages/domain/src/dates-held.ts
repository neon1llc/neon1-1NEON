// packages/domain/src/dates-held.ts - Which of a project's dates have moved since the work was approved, by how much, and who
// moved them. Read from the records every edit already leaves (changes.ts writes "due Nov 3, 2026 → Nov 10, 2026").

import type { AuditEvent, Item, Project } from "./model.ts";
import { dayWords, MONTHS } from "./day-words.ts";
import { dateIn, plusDays } from "./timing.ts";
import { deliverableProgress, type Deliverable } from "./work.ts";

/** One move: the day it was made, by whom, and the date before and after */
export interface DateMove { on: string; by?: string; from: string; to: string }
/** One date: what it was when the count starts, what it is now, and the days it is past due while still open.
 * `unsure` is one edited before edits said what they changed, so nothing is claimed about it */
export interface HeldDate { id: string; title: string; first: string; now: string; days: number; moves: DateMove[]; done?: string; late?: number; unsure?: true }
/** `held` counts the dates kept so far: not moved later, not past due, and not finished after the first date.
 * `from` is the day the count starts; `approved` says that day is when the work was approved */
export interface DatesHeld { from: string; approved: boolean; held: number; of: number; dates: HeldDate[] }

/** The finish's row; every other row is a deliverable's own id */
export const FINISH = "finish";

const DAY = "[A-Z][a-z]{2} \\d{1,2}, \\d{4}|none";
const LINE = new RegExp(`^(?:due|target date) (${DAY}) → (${DAY})$`);
const CLEARED = new RegExp(`^(?:due date|target date) (${DAY}) cleared$`);

// dayWords, read back: "Nov 3, 2026" is 2026-11-03, and "none" is no date
function dayOf(words: string): string | undefined {
  const m = /^([A-Z][a-z]{2}) (\d{1,2}), (\d{4})$/.exec(words);
  return m ? `${m[3]}-${String(MONTHS.indexOf(m[1]!) + 1).padStart(2, "0")}-${m[2]!.padStart(2, "0")}` : undefined;
}

/** The date before and after, when an event moved one; undefined when it didn't */
export function dateChange(e: Pick<AuditEvent, "details">): { from?: string | undefined; to?: string | undefined } | undefined {
  for (const line of e.details ?? []) {
    const moved = LINE.exec(line), cleared = CLEARED.exec(line);
    if (moved) return { from: dayOf(moved[1]!), to: dayOf(moved[2]!) };
    if (cleared) return { from: dayOf(cleared[1]!), to: undefined };
  }
  return undefined;
}

/** An edit to a deliverable from before edits said what they changed */
export const unrecorded = (e: Pick<AuditEvent, "action" | "details">) => e.action === "deliverable.updated" && !e.details;

const daysFrom = (a: string, b: string) => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 864e5);

/** What the card reads: the project, its deliverables, its items, its edits in any order (`by` is the signer's name), and, when the record was
 * too long to read whole, the day the part that was read begins. `today` is the project's own day, which stops while it is paused */
export function datesHeld(project: Pick<Project, "id" | "targetDate" | "createdAt">, outcomes: readonly Pick<Deliverable, "id" | "name" | "dueDate">[], items: readonly Item[], events: readonly (Pick<AuditEvent, "at" | "action" | "target" | "details"> & { by?: string })[], when: { today: string; closed?: boolean; timeZone?: string | undefined; readFrom?: string | undefined }): DatesHeld {
  const { today, closed = false, timeZone, readFrom } = when;
  const approvals = items.filter((i) => i.kind === "decision").map((i) => String(i.fields.approvedAt ?? i.createdAt)).sort();
  const approvedAt = approvals[0], start = approvedAt ?? project.createdAt;
  const at = readFrom && readFrom > start ? readFrom : start;
  const edits = events.filter((e) => e.at > at && dateChange(e)).sort((a, b) => a.at.localeCompare(b.at));

  const row = (id: string, title: string, now: string | undefined, open: boolean, done?: string): HeldDate[] => {
    if (!now) return [];
    // The date each day ended on: a wrong date put right the same day never moved
    const days: DateMove[] = [];
    let last: string | undefined, set: string | undefined;
    for (const e of edits) {
      if (e.target !== id) continue;
      const change = dateChange(e)!, on = dateIn(e.at, timeZone), from = change.from ?? last;
      // Cleared for now: the next date is measured from the one that was cleared
      last = change.to ?? from;
      if (!change.to) continue;
      const same = days.at(-1);
      if (same?.on === on) Object.assign(same, { to: change.to }, e.by ? { by: e.by } : {});
      // A date set where there was none is a first date, not a move, and stays one for the rest of that day
      else if (!from || set === on) set = on;
      else days.push({ on, ...(e.by ? { by: e.by } : {}), from, to: change.to });
    }
    const moves = days.filter((m) => m.from !== m.to), first = moves[0]?.from ?? now, late = open ? daysFrom(now, today) : 0;
    return [{ id: id === project.id ? FINISH : id, title, first, now, days: daysFrom(first, now), moves, ...(done ? { done: dateIn(done, timeZone) } : {}), ...(late > 0 ? { late } : {}), ...(events.some((e) => e.target === id && e.at > at && unrecorded(e)) ? { unsure: true as const } : {}) }];
  };
  const rows = outcomes.flatMap((d) => {
    // Done when its last piece of work was
    const done = deliverableProgress(d, items).percent === 100 ? items.filter((i) => i.deliverableId === d.id && i.status === "done").map((i) => i.completedAt ?? i.updatedAt).sort().at(-1) : undefined;
    return row(d.id, d.name, d.dueDate, !closed && !done, done);
  }).sort((a, b) => a.now.localeCompare(b.now) || a.title.localeCompare(b.title));
  const dates = [...row(project.id, "Finish", project.targetDate, !closed), ...rows], sure = dates.filter((d) => !d.unsure);
  return { from: dateIn(at, timeZone), approved: at === approvedAt, held: sure.filter((d) => d.days <= 0 && !d.late && !(d.done && d.done > d.first)).length, of: sure.length, dates };
}

/** "7 days later", "1 day earlier", "Held"; a date that moved and came back is held, and says so */
export function heldWords(d: Pick<HeldDate, "days" | "moves" | "late" | "unsure">): string {
  if (d.unsure) return "Changed before 1NEON recorded what moved";
  if (!d.days) return d.moves.length ? "Moved, then moved back" : d.late ? "Not moved" : "Held";
  const n = Math.abs(d.days);
  return `${n} ${n === 1 ? "day" : "days"} ${d.days > 0 ? "later" : "earlier"}`;
}

/** Whether it was done by the date it had at the start: "Done on Nov 9", and how far off the first date */
export function doneWords(d: Pick<HeldDate, "done" | "first" | "days">): string | undefined {
  if (!d.done) return undefined;
  const late = daysFrom(d.first, d.done);
  return `Done ${dayWords(d.done).replace(/, \d{4}$/, "")}${late > 0 ? `, ${late} ${late === 1 ? "day" : "days"} ${d.days ? "after its first date" : "late"}` : ", on time"}`;
}

/** The stretch the lines are drawn across: every first and current date, today, and a little room */
export function heldSpan(h: DatesHeld, today: string): { from: string; to: string } {
  const all = [today, ...h.dates.flatMap((d) => [d.first, d.now, ...(d.done ? [d.done] : [])])].sort();
  return { from: all[0]!, to: all.at(-1)! === all[0] ? plusDays(all[0]!, 1) : all.at(-1)! };
}
