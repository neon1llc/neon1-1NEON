// apps/web/src/lib/calendar-read.ts - When a calendar app last read a private calendar address, in words. The API
// keeps a read to the hour (routes/calendar-feed.ts), so the words name the hour and no minute. For the
// Subscribe panel; Account safety's list words its own the same way.


const said = (at: string, zone: string | undefined, how: Intl.DateTimeFormatOptions) => new Date(at).toLocaleString("en-US", { ...how, timeZone: zone });


/** "last read Dec 31, around 3 AM"; a read in the address's first hour is kept as earlier than the address, and says so instead */
export function lastRead(readAt: string, madeAt: string, zone?: string): string {
  if (readAt < madeAt) return "read by a calendar in its first hour";
  return `last read ${said(readAt, zone, { month: "short", day: "numeric" })}, around ${said(readAt, zone, { hour: "numeric" })}`;
}
