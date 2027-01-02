// packages/domain/src/assigned.ts - Work assigned to one person that is late or due soon: what Home lists
// under Needs you and what the due-soon email names. Pure, so the API and the web read it the same way.


import { isFinished } from "./plain.ts";
import { plusDays } from "./timing.ts";
import { isBusinessDay } from "./workdays.ts";


/** How many days ahead counts as soon */
export const DUE_SOON_DAYS = 7;

// The least an item must tell for this to judge it
interface Assignable { kind: string; status: string; assigneeId?: string; dueDate?: string; title: string; archivedAt?: string }

/**
 * Open work assigned to `userId` that is overdue or due within `days` of `today` (plain dates), overdue first
 * and then the soonest. Options are choices, not work; done, cancelled, and put-away items are not open
 */
export function assignedDueSoon<T extends Assignable>(items: readonly T[], userId: string, today: string, days = DUE_SOON_DAYS): T[] {
  const last = plusDays(today, days);
  return items
    .filter((i) => i.assigneeId === userId && i.kind !== "option" && !isFinished(i.status) && !i.archivedAt && i.dueDate && i.dueDate <= last)
    .sort((a, b) => a.dueDate!.localeCompare(b.dueDate!) || a.title.localeCompare(b.title));
}

/** How many days ahead the next business day is: tomorrow, past a weekend or a US federal holiday */
export function daysToNextBusinessDay(today: string): number {
  let days = 1;
  while (!isBusinessDay(plusDays(today, days))) days++;
  return days;
}

/** Overdue work and work due by the next business day: what the daily email lists */
export function assignedForEmail<T extends Assignable>(items: readonly T[], userId: string, today: string): T[] {
  return assignedDueSoon(items, userId, today, daysToNextBusinessDay(today));
}

/** A file asked of a named person is theirs alone; one with no name on it is everyone's */
export const asksFileOf = (i: Pick<Assignable, "kind" | "status" | "assigneeId">, userId: string) => i.kind === "file_request" && !isFinished(i.status) && (!i.assigneeId || i.assigneeId === userId);

/** A risk is watched, not done: it is asked of its owner only when its next review (its due date) is near */
export const onlyWatched = (i: Pick<Assignable, "kind" | "dueDate">, today: string) => i.kind === "risk" && !(i.dueDate && i.dueDate <= plusDays(today, DUE_SOON_DAYS));
