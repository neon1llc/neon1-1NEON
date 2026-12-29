// apps/web/src/lib/care.ts - Hours used against the hours a care plan includes each month.


import { CareFields, isFinished, type Item } from "@1neon/domain";


/** One care plan's month: the hours it includes, the hours logged in it, and when it renews */
export interface CareBurn { id: string; title: string; included: number; used: number; left: number; over: boolean; from: string; renews: string; lapsed: boolean }

/** The same day one month earlier, as a date-only string (Mar 31 → Feb 28) */
function monthBefore(date: string) {
  const [y, m, d] = date.split("-").map(Number) as [number, number, number];
  const last = new Date(Date.UTC(y, m - 1, 0)).getUTCDate();
  return new Date(Date.UTC(y, m - 2, Math.min(d, last))).toISOString().slice(0, 10);
}

/** The first day of the month after `today` */
function nextMonthStart(today: string) {
  const [y, m] = today.split("-").map(Number) as [number, number];
  return new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 10);
}

/**
 * Hours used in the current month of each open care plan that includes hours. The month ends the day
 * the plan renews (the calendar month when no day is set); hours come from the project's time entries
 * in that month. A renewal date that has passed is reported as lapsed, with its last month's use.
 */
export function careBurn(items: Item[], today: string): CareBurn[] {
  const time = items.filter((i) => i.kind === "time").map((i) => ({ date: String(i.fields.date ?? ""), hours: Number(i.fields.hours ?? 0) }));
  return items.filter((i) => i.kind === "care" && !isFinished(i.status)).flatMap((item) => {
    const f = CareFields.safeParse(item.fields);
    if (!f.success || !f.data.hours) return [];
    const renews = f.data.renews ?? nextMonthStart(today);
    // A renewal more than a month out: count the month of that cycle that holds today
    let end = renews;
    while (monthBefore(end) > today) end = monthBefore(end);
    const from = monthBefore(end);
    const used = time.filter((t) => t.date >= from && t.date < end).reduce((n, t) => n + t.hours, 0);
    return [{ id: item.id, title: item.title, included: f.data.hours, used, left: Math.max(0, f.data.hours - used), over: used > f.data.hours, from, renews, lapsed: renews <= today }];
  });
}
