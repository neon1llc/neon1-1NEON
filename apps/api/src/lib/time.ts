// apps/api/src/lib/time.ts - The time a request runs at. Real time, except on dev for a machine session in a test
// organization, which runs on that organization's own clock (clock.ts sets it for the request). Writes made in such a
// request are stamped with that time too, so activity, notices, and the passes that read them agree. The store is
// Node's AsyncLocalStorage, handed in by the Lambda entry (handlers/api.ts), so the browser build never imports Node
export interface ClockStore { getStore(): number | undefined; run<R>(ahead: number, f: () => R): R }


// The clock store this process uses, if any
let store: ClockStore | undefined;


/** Hand in the per-request store; without one every request runs on real time */
export const useClockStore = (s: ClockStore) => { store = s; };
export const clockStore = () => store;


/** Now, for the current request */
export const timeNow = (): Date => new Date(Date.now() + (store?.getStore() ?? 0));
