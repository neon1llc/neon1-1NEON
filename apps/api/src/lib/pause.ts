// apps/api/src/lib/pause.ts - The 1NEON-wide pause (docs/clients.md "Pause 1NEON"): one row super sets in All
// clients Settings. While it's on, everyone but neon1 reads only, sign-up is closed, and GET /status says so for
// the sign-in page, neon1.tech, and the admin console. Read through a short cache, since every change asks.


import { Pause, pauseOn, pauseText, suspendedMay } from "@1neon/domain";
import type { Context } from "hono";
import { fail, who, type Env } from "./http.ts";
import type { Kit } from "./kit.ts";


// The one row that holds a pause of 1NEON
export const PAUSE_ROW = { PK: "CONFIG", SK: "PAUSE" } as const;

// One read per warm instance every 15 seconds at most; super's own change clears it at once (forgetPause)
const TTL_MS = 15_000;
let cached: { until: number; pause: Pause | undefined } | undefined;

// Drop the cached pause so the next read sees a change at once
export const forgetPause = () => { cached = undefined; };

/** The pause row as saved, whether or not its end has passed */
export async function readPause(k: Pick<Kit, "repo">): Promise<Pause | undefined> {
  if (cached && cached.until > Date.now()) return cached.pause;
  const row = await k.repo.table.get(PAUSE_ROW.PK, PAUSE_ROW.SK);
  const parsed = row?.pause ? Pause.safeParse(row.pause) : undefined;
  const pause = parsed?.success ? parsed.data : undefined;
  cached = { until: Date.now() + TTL_MS, pause };
  return pause;
}

/** The pause in force now, if any */
export async function activePause(k: Pick<Kit, "repo">) {
  const p = await readPause(k);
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
