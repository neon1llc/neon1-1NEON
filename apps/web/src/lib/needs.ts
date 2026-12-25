// apps/web/src/lib/needs.ts - Needs you, grouped by when: Late, Today, This week, Later, No date.
// Dates are plain days (YYYY-MM-DD) compared as text, so the reader's time zone never shifts a row.


// When something is due, as Home groups it, and the order the groups show
export type When = "late" | "today" | "week" | "later" | "none";
export const WHEN_LABEL: Record<When, string> = { late: "Late", today: "Today", week: "This week", later: "Later", none: "No date" };
const ORDER: When[] = ["late", "today", "week", "later", "none"];

// What a dated thing tells: its due date and whether it's late or failed
interface Dated { dueDate?: string; overdue?: boolean; failed?: boolean }

/** The day `n` days after a plain date */
export function addDays(day: string, n: number): string {
  return new Date(Date.parse(`${day}T12:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);
}

/** Which group a waiting item belongs in. A flagged item (overdue, failed) is late whatever its date says */
export function whenOf(w: Dated, today: string): When {
  const d = w.dueDate?.slice(0, 10);
  if (w.overdue || w.failed || (d && d < today)) return "late";
  if (!d) return "none";
  if (d === today) return "today";
  return d <= addDays(today, 7) ? "week" : "later";
}

/** The rows under their heads, only heads that hold something, each group in date order (the oldest late first) */
export function groupNeeds<T extends Dated>(rows: T[], today: string): { when: When; label: string; rows: T[] }[] {
  const by = new Map<When, T[]>();
  for (const r of rows) {
    const k = whenOf(r, today);
    by.set(k, [...(by.get(k) ?? []), r]);
  }
  // Dated rows before undated flagged ones, and a stable order inside a day
  const key = (r: T) => r.dueDate?.slice(0, 10) ?? "9999-12-31";
  return ORDER.filter((k) => by.has(k)).map((k) => ({ when: k, label: WHEN_LABEL[k], rows: by.get(k)!.map((r, i) => ({ r, i })).sort((a, b) => key(a.r).localeCompare(key(b.r)) || a.i - b.i).map((x) => x.r) }));
}

/** What the greeting can say from the same rows: how many are late and how many fall due from today to a week on */
export function dueSummary(rows: Dated[], today: string): { late: number; week: number } {
  let late = 0, week = 0;
  for (const r of rows) {
    const k = whenOf(r, today);
    if (k === "late") late++;
    else if (k === "today" || k === "week") week++;
  }
  return { late, week };
}

// Made once: a formatter built on every call is a large part of Home's first draw on a slow phone
const DAY = new Intl.DateTimeFormat("en-US", { weekday: "long", month: "long", day: "numeric", timeZone: "UTC" });


/** "Wednesday, December 16" for a plain date */
export function dayName(day: string): string {
  return DAY.format(new Date(`${day}T12:00:00Z`));
}
