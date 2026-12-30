// packages/domain/src/day-words.ts - A calendar date in words, as records write it ("Nov 3, 2026"). Apart from timing.ts,
// which every page of the app loads first.


export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** A calendar date (YYYY-MM-DD) as "Nov 3, 2026"; anything else as given */
export function dayWords(d: string | undefined | null): string {
  if (!d) return "none";
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d);
  return m ? `${MONTHS[Number(m[2]) - 1]} ${Number(m[3])}, ${m[1]}` : d;
}
