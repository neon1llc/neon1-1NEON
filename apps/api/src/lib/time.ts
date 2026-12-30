// apps/api/src/lib/time.ts - The time a request runs at. Real time, except on dev for a machine session in a test
// organization, which runs on that organization's own clock (clock.ts sets it for the request). Writes made in such a
// request are stamped with that time too, so activity, notices, and the passes that read them agree. The store is
// Node's AsyncLocalStorage, handed in by the Lambda entry (handlers/api.ts), so the browser build never imports Node
import { todayIn } from "@1neon/domain";


export interface ClockStore { getStore(): number | undefined; run<R>(ahead: number, f: () => R): R }


// The clock store this process uses, if any
let store: ClockStore | undefined;


/** Hand in the per-request store; without one every request runs on real time */
export const useClockStore = (s: ClockStore) => { store = s; };
export const clockStore = () => store;


/** Now, for the current request */
export const timeNow = (): Date => new Date(Date.now() + (store?.getStore() ?? 0));


// Reminders arrive on weekdays from 9am to 5pm in the organization's time zone
const HOURS = { from: 9, to: 17 };

/** Is it a weekday within sending hours where the organization is? */
export function inSendingHours(at: Date, timeZone: string | undefined) {
  const day = new Date(`${todayIn(timeZone, at)}T00:00:00Z`).getUTCDay();
  const hour = Number(new Intl.DateTimeFormat("en-US", { timeZone: timeZone || "America/New_York", hour: "numeric", hourCycle: "h23" }).format(at));
  return day !== 0 && day !== 6 && hour >= HOURS.from && hour < HOURS.to;
}


/** Days a machine-made test organization lives before it is archived, and days its archive stays restorable */
export const TEST_ORG_DAYS = 7;
export const testUntilFrom = (ts: string) => new Date(Date.parse(ts) + TEST_ORG_DAYS * 864e5).toISOString();
