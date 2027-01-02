// packages/domain/src/workdays.ts - Which days are business days: weekdays that aren't US federal holidays. It reads no schema,
// so a module the first page loads can use it.


/** US federal holidays in a year, on the weekday they're observed (a Saturday's on Friday, a Sunday's on Monday) */
export function federalHolidays(year: number): Set<string> {
  const iso = (m: number, d: number) => new Date(Date.UTC(year, m, d)).toISOString().slice(0, 10);
  // The nth given weekday of a month (n = -1: the last one)
  const nth = (m: number, weekday: number, n: number) => {
    if (n < 0) { const last = new Date(Date.UTC(year, m + 1, 0)); return iso(m, last.getUTCDate() - ((last.getUTCDay() - weekday + 7) % 7)); }
    const first = new Date(Date.UTC(year, m, 1)).getUTCDay();
    return iso(m, 1 + ((weekday - first + 7) % 7) + (n - 1) * 7);
  };
  const observed = (m: number, d: number) => {
    const day = new Date(Date.UTC(year, m, d)).getUTCDay();
    return iso(m, d + (day === 6 ? -1 : day === 0 ? 1 : 0));
  };
  return new Set([
    observed(0, 1), nth(0, 1, 3), nth(1, 1, 3), nth(4, 1, -1), observed(5, 19), observed(6, 4),
    nth(8, 1, 1), nth(9, 1, 2), observed(10, 11), nth(10, 4, 4), observed(11, 25),
  ]);
}

// US federal holidays by year, worked out once per year asked
const holidays = new Map<number, Set<string>>();
const isHoliday = (date: string) => {
  const y = Number(date.slice(0, 4));
  if (!holidays.has(y)) holidays.set(y, new Set([...federalHolidays(y), ...federalHolidays(y + 1)]));
  return holidays.get(y)!.has(date);
};

/** Is this calendar date a business day: a weekday that isn't a US federal holiday? */
export function isBusinessDay(date: string): boolean {
  const day = new Date(`${date}T00:00:00Z`).getUTCDay();
  return day !== 0 && day !== 6 && !isHoliday(date);
}
