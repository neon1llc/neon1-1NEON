// packages/domain/src/pause-spans.ts - The time 1NEON was paused, left out of the clocks that delete, suspend, or
// charge. On its own so prospect.ts and clients.ts can both use it.


import type { Pause } from "./clients.ts";


/** A time 1NEON was paused. Kept after the pause ends, so the clocks that delete, suspend, or charge leave it out */
export type PauseSpan = { from: string; to: string };

/** `since` moved later by however long 1NEON was paused between it and `now`, so a clock counted from the result
 * has stood still through every pause. A date set ahead counts the pauses from when it was set (`from`) */
export function afterPauses(spans: PauseSpan[], since: string, now: string, from = since): string {
  const start = Date.parse(from), end = Date.parse(now);
  const paused = spans.reduce((n, s) => n + Math.max(0, Math.min(end, Date.parse(s.to)) - Math.max(start, Date.parse(s.from))), 0);
  return paused ? new Date(Date.parse(since) + paused).toISOString() : since;
}

/** The spans with this pause, ended at `now` or at its own end if that came first, added. The newest are kept */
export function endedSpans(spans: PauseSpan[], p: Pause | undefined, now: string): PauseSpan[] {
  return p ? [...spans, { from: p.at, to: p.until && p.until < now ? p.until : now }].slice(-50) : spans;
}
