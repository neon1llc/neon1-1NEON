// apps/web/src/plan/plan-logic.ts - The words and order of the Plan lens, as pure functions so a page and a test read the
// same ones: days left in a part, its dates, "3 of 8 done", an overdue deliverable, which part is current and which
// come next, the line above both, and the open work that can join a part. Days are calendar days in the
// organization's time zone (the caller passes `today`, as todayIn gives it), never the browser's.


import { isOpenWork, isPlannable, RECORD_KINDS, type Item } from "@1neon/domain";
import type { DeliverableRow, PartRow, Progress } from "../lib/work.ts";


// One day in milliseconds, and short month names
const DAY = 86_400_000;
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] as const;


/** Whole days from one calendar day to another (negative when `to` is earlier) */
export const daysBetween = (from: string, to: string): number => Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / DAY);


// "1 day" or "3 days"
const days = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;


/** The day `n` days after (or before) a calendar day */
export const addDays = (iso: string, n: number): string => new Date(Date.parse(`${iso}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);


/** The days a new part starts with: the day after the last part ends (or today, if that's later), for two weeks */
export function nextPartDates(parts: readonly Pick<PartRow, "endDate">[], today: string): { start: string; end: string } {
  const last = parts.reduce((m, p) => (p.endDate > m ? p.endDate : m), "");
  const start = last && addDays(last, 1) > today ? addDays(last, 1) : today;
  return { start, end: addDays(start, 13) };
}


/** "Dec 8", or "Dec 8, 2027" for a day outside the current year */
export function dayWords(iso: string, today: string): string {
  const [y, m, d] = iso.split("-").map(Number) as [number, number, number];
  return `${MONTHS[m - 1]} ${d}${iso.slice(0, 4) === today.slice(0, 4) ? "" : `, ${y}`}`;
}


/** A part's dates as "Dec 8 to Dec 19" */
export const rangeWords = (part: Pick<PartRow, "startDate" | "endDate">, today: string): string => `${dayWords(part.startDate, today)} to ${dayWords(part.endDate, today)}`;


/** Where a part that is over before its dates ran out stands: its work finished early, or the project closed first.
 * Undefined for a part that ended on its dates, or one still to come or running */
export function overWords(part: Pick<PartRow, "state" | "progress">, ended = false): string | undefined {
  if (part.state === "past") return undefined;
  if (isComplete(part.progress) && (ended || part.state === "upcoming")) return "Done early";
  return ended ? "Project closed first" : undefined;
}


/** Where a part is in time, in words: "5 days left", "Last day", "Starts tomorrow", "Ended 3 days ago" */
export function timingWords(part: Pick<PartRow, "startDate" | "endDate">, today: string): string {
  if (today < part.startDate) {
    const n = daysBetween(today, part.startDate);
    return n === 1 ? "Starts tomorrow" : `Starts in ${days(n)}`;
  }
  if (today > part.endDate) {
    const n = daysBetween(part.endDate, today);
    return n === 1 ? "Ended yesterday" : `Ended ${days(n)} ago`;
  }
  const left = daysBetween(today, part.endDate);
  return left === 0 ? "Last day" : `${days(left)} left`;
}


/** "3 of 8 done", or "No work yet" when nothing counts */
export const progressWords = (p: Pick<Progress, "done" | "total" | "carried">): string =>
  `${p.total ? `${p.done} of ${p.total} done` : "No work yet"}${p.carried ? `, ${p.carried} carried forward` : ""}`;


/** The bar's fill, 0 to 100 */
export const fillOf = (p: Pick<Progress, "done" | "total">): number => (p.total ? Math.round((100 * p.done) / p.total) : 0);


/** A deliverable is done once it holds work and all of it is finished */
export const isComplete = (p: Pick<Progress, "done" | "total">): boolean => p.total > 0 && p.done === p.total;


/** A deliverable's due date as words, with how late it is: only open ones are ever late */
export function dueWords(due: string | undefined, today: string, complete: boolean): { text: string; late: number } | undefined {
  if (!due) return undefined;
  const late = !complete && due < today ? daysBetween(due, today) : 0;
  return { text: `Due ${dayWords(due, today)}`, late };
}


/** What a deliverable's count says: "3 of 8 done", "No work yet" while nothing is due, "Nothing linked" once it is late with no work in it */
export const deliverableWords = (p: Pick<Progress, "done" | "total" | "carried">, late: number): string =>
  !p.total && late > 0 ? "Nothing linked" : progressWords(p);


/** "3d late", as every due date says it */
export const lateWords = (late: number): string => `${late}d late`;


/** Deliverables in the order they're read: dated ones by due date (the nearest first), then undated ones, each in the order given; finished ones last */
export function orderDeliverables(list: readonly DeliverableRow[]): DeliverableRow[] {
  const rank = (d: DeliverableRow) => (isComplete(d.progress) ? 2 : d.dueDate ? 0 : 1);
  return list.map((d, at) => ({ d, at })).sort((a, b) => rank(a.d) - rank(b.d) || (a.d.dueDate && b.d.dueDate ? a.d.dueDate.localeCompare(b.d.dueDate) : 0) || a.at - b.at).map((x) => x.d);
}


/** The open deliverable due soonest (an overdue one counts as soonest), or undefined when none that's open has a date */
export function nearestDeliverable(list: readonly DeliverableRow[]): DeliverableRow | undefined {
  return list.filter((d) => d.dueDate && !isComplete(d.progress)).sort((a, b) => a.dueDate!.localeCompare(b.dueDate!))[0];
}


/** A project's parts by where they stand: those running now (the one ending soonest first), those to come (soonest first), and those over (latest
 * first). A part to come whose work is all finished early is over too: it no longer "starts in 126 days". Once the project
 * is closed, every part is over */
export function orderParts(list: readonly PartRow[], ended = false): { running: PartRow[]; upcoming: PartRow[]; past: PartRow[] } {
  const byStart = (a: PartRow, b: PartRow) => a.startDate.localeCompare(b.startDate);
  const early = (p: PartRow) => ended || (p.state === "upcoming" && isComplete(p.progress));
  return {
    running: ended ? [] : list.filter((p) => p.state === "current").sort((a, b) => a.endDate.localeCompare(b.endDate)),
    upcoming: list.filter((p) => p.state === "upcoming" && !early(p)).sort(byStart),
    past: list.filter((p) => p.state === "past" || early(p)).sort((a, b) => byStart(b, a)),
  };
}


/** A part's place among all of them in date order: "Part 2 of 4" */
export function partNumber(list: readonly PartRow[], id: string): { n: number; of: number } {
  const sorted = [...list].sort((a, b) => a.startDate.localeCompare(b.startDate));
  return { n: sorted.findIndex((p) => p.id === id) + 1, of: sorted.length };
}


/** The quiet line above both sections: "Deliverables 3 of 8 done · Part 2 of 4". Empty when nothing is planned */
export function summaryLine(deliverables: readonly DeliverableRow[], parts: readonly PartRow[], today: string, ended = false): string {
  const out: string[] = [];
  if (deliverables.length) out.push(`Deliverables ${deliverables.filter((d) => isComplete(d.progress)).length} of ${deliverables.length} done`);
  const { running, upcoming } = orderParts(parts, ended);
  if (running.length > 1) out.push(`${running.length} parts under way`);
  else if (running[0]) {
    const { n, of } = partNumber(parts, running[0].id);
    out.push(`Part ${n} of ${of}`);
  } else if (upcoming[0]) out.push(`Next part starts ${dayWords(upcoming[0].startDate, today)}`);
  return out.join(" · ");
}


// --- Items ------------------------------------------------------------------------

/** Work a person plans: the Work view's own rule, so the two lenses count the same things. Not records, options, measures, or purchases */
export const isWork = (i: Pick<Item, "kind">): boolean => !RECORD_KINDS.has(i.kind) && !["option", "metric", "purchase"].includes(i.kind);


/** What counts toward a deliverable: its work that isn't cancelled (the API's rule, domain deliverableProgress), kept in the project's order */
export function itemsIn(list: readonly Item[], deliverableId: string): Item[] {
  return list.filter((i) => i.deliverableId === deliverableId && isPlannable(i.kind) && i.status !== "cancelled" && !i.archivedAt);
}


// What a deliverable is made of. Requests, questions, risks, and handover steps are never missing from one
const DELIVERS = new Set<string>(["task", "milestone", "change"]);
/** Open work that isn't in any deliverable */
export const unassignedCount = (list: readonly Item[]): number => list.filter((i) => DELIVERS.has(i.kind) && isWork(i) && isOpenWork(i) && !i.deliverableId).length;


/** Open work that isn't in a part, which the picker offers */
export const pickable = (list: readonly Item[]): Item[] => list.filter((i) => isWork(i) && isOpenWork(i) && !i.partId);
