// apps/api/src/lib/pause.ts - The 1NEON-wide pause (docs/clients.md "Pause 1NEON"): one row super sets in All
// clients Settings. While it's on, everyone but neon1 reads only, sign-up is closed, and GET /status says so for
// the sign-in page, neon1.tech, and the admin console. Only status reads can use a cached answer.


import { Pause, endedSpans, pauseOn, pauseText, suspendedMay, type PauseSpan } from "@1neon/domain";
import type { Context } from "hono";
import { fail, who, type Env } from "./http.ts";
import type { Kit } from "./kit.ts";


// The one row that holds a pause of 1NEON
export const PAUSE_ROW = { PK: "CONFIG", SK: "PAUSE" } as const;

// Status can lag by up to 15 seconds on another instance
const TTL_MS = 15_000;
let cached: { until: number; pause: Pause | undefined; spans: PauseSpan[] } | undefined;

// Drop the cached pause so the next read sees a change at once
export const forgetPause = () => { cached = undefined; };

async function row(k: Pick<Kit, "repo">, fresh = false) {
  if (!fresh && cached && cached.until > Date.now()) return cached;
  const r = await k.repo.table.get(PAUSE_ROW.PK, PAUSE_ROW.SK);
  const parsed = r?.pause ? Pause.safeParse(r.pause) : undefined;
  cached = { until: Date.now() + TTL_MS, pause: parsed?.success ? parsed.data : undefined, spans: (r?.spans as PauseSpan[] | undefined) ?? [] };
  return cached;
}

/** The pause row as saved, whether or not its end has passed */
export const readPause = async (k: Pick<Kit, "repo">) => (await row(k)).pause;

/** The pauses that have ended */
export const readEndedSpans = async (k: Pick<Kit, "repo">) => (await row(k)).spans;

/** Every pause up to `now`, the one in force counted as far as `now`: what a deadline is moved back by (afterPauses) */
export async function pauseSpans(k: Pick<Kit, "repo">, now: string): Promise<PauseSpan[]> {
  const r = await row(k, true);
  return endedSpans(r.spans, r.pause, now);
}

/** The pause in force now, if any */
export async function activePause(k: Pick<Kit, "repo">) {
  // A pause set by a different worker cannot clear this process's cache
  const p = (await row(k, true)).pause;
  return pauseOn(p) ? p : undefined;
}

// Requests that only read pass a pause
const reading = (c: Context<Env>) => ["GET", "HEAD", "OPTIONS"].includes(c.req.method);

/** Inside an organization while 1NEON is paused: reads, marking notifications read, and paying an invoice; no
 * other change. neon1 is never paused */
export function pauseGuard(k: Pick<Kit, "repo">) {
  return async (c: Context<Env>, next: () => Promise<void>) => {
    if (reading(c) || who(c).actor.operator) return next();
    const p = await activePause(k);
    // The suspension allowlist without chat: asking to recommission and paying stay open
    if (p && !suspendedMay(c.req.method, c.req.path.replace(/^.*?\/t\/[^/]+/, ""), "abuse")) fail(403, "paused", pauseText(p));
    await next();
  };
}
