// apps/web/src/lib/hours.ts - When neon1 answers: one small table, in Eastern time, behind both the week on Contact and
// the line above it ("Answering now, until 9pm", "Next: Friday, 6pm"). The line is always Eastern, whatever the
// reader's clock says; the hour is read from the instant with Intl, so a change of daylight saving needs no rule here.


// neon1's time zone, which the hours below are in
export const ZONE = "America/New_York";

/** Monday first. Hours are whole hours on a 24-hour clock: from, until */
export const WEEK: { day: string; from: number; until: number }[] = [
  { day: "Monday", from: 18, until: 21 },
  { day: "Tuesday", from: 18, until: 21 },
  { day: "Wednesday", from: 18, until: 21 },
  { day: "Thursday", from: 18, until: 21 },
  { day: "Friday", from: 18, until: 20 },
  { day: "Saturday", from: 8, until: 20 },
  { day: "Sunday", from: 8, until: 20 },
];

/** 18 as "6pm", 8 as "8am", 24 as "12am" */
export const hourWord = (h: number) => `${h % 12 === 0 ? 12 : h % 12}${h % 24 < 12 ? "am" : "pm"}`;

/** The weekday (0 is Monday) and the minutes since midnight in Eastern time at an instant */
export function easternNow(now: Date): { day: number; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: ZONE, weekday: "long", hour: "numeric", minute: "numeric", hourCycle: "h23" }).formatToParts(now);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return { day: WEEK.findIndex((w) => w.day === get("weekday")), minutes: Number(get("hour")) * 60 + Number(get("minute")) };
}

/** Whether neon1 is answering at an instant, and when the next time is. `today` is the Eastern weekday, 0 for Monday */
export function answering(now: Date): { today: number; now: boolean; line: string } {
  const { day, minutes } = easternNow(now);
  const w = WEEK[day]!;
  if (minutes >= w.from * 60 && minutes < w.until * 60) return { today: day, now: true, line: `Answering now, until ${hourWord(w.until)}` };
  if (minutes < w.from * 60) return { today: day, now: false, line: `Next: today, ${hourWord(w.from)}` };
  const next = WEEK[(day + 1) % 7]!;
  return { today: day, now: false, line: `Next: ${next.day}, ${hourWord(next.from)}` };
}
