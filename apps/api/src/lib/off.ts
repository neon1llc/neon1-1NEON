// apps/api/src/lib/off.ts - Whether an organization or account is turned off right now.


/** Off until its end, if it has one. An end that has passed counts as on, ahead of the hourly pass that
 * clears it (routes/clients.ts liftDue) */
export const offNow = (off?: { until?: string }) => Boolean(off && (!off.until || !(Date.parse(off.until) <= Date.now())));
