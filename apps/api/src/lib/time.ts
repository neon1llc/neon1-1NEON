// apps/api/src/lib/time.ts - The time a request runs at. Real time, except on dev for a machine session in a test
// organization, which runs on that organization's own clock (clock.ts sets it for the request). Writes made in such a
// request are stamped with that time too, so activity, notices, and the passes that read them agree.


import { AsyncLocalStorage } from "node:async_hooks";


// How far the current request's clock runs ahead, in milliseconds; unset outside a clocked request
export const clockAhead = new AsyncLocalStorage<number>();


/** Now, for the current request */
export const timeNow = (): Date => new Date(Date.now() + (clockAhead.getStore() ?? 0));
