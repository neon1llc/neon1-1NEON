// apps/api/src/lib/idle.ts - A sign-in nobody uses ends by itself. Each keeps when it was last used in a row of its own,
// so marking use never races the row that says how it was proved. A page left open asks for news every few seconds; it
// says nobody is there (x-1neon: away), and that isn't use.


import type { Context } from "hono";
import { keys, type Repo } from "../store/repo.ts";


/** How long a sign-in lasts unused, in seconds. Remember me, or a sign-in from before this was kept, gets the longer one */
export const IDLE_S = { remembered: 14 * 24 * 3600, browser: 4 * 3600 } as const;
// Use is written down at most this often
const NOTE_EVERY_MS = 5 * 60_000;
// The row outlives the 30 days a sign-in can last at the most
const KEEP_S = 31 * 24 * 3600;

export const AWAY = "away";
const away = (c: Context) => c.req.header("x-1neon")?.split(";")[0] === AWAY;

type Seen = { at: number; remembered: boolean };


/** When this session was last used, or undefined for one that began before it was kept */
export async function lastUsed(repo: Repo, jti: string): Promise<Seen | undefined> {
  const key = keys.sessionSeen(jti);
  const row = await repo.table.get(key.PK, key.SK);
  const at = typeof row?.at === "string" ? Date.parse(row.at) : NaN;
  return Number.isNaN(at) ? undefined : { at, remembered: row!.remembered !== false };
}

/** Start or restart the clock */
export async function noteUse(repo: Repo, jti: string, remembered: boolean) {
  await repo.table.write([{ put: { ...keys.sessionSeen(jti), at: new Date().toISOString(), remembered, ttl: Math.floor(Date.now() / 1000) + KEEP_S }, guard: { always: true } }]);
}

/** Unused past its limit */
export const expired = (seen: Seen | undefined): boolean => Boolean(seen && Date.now() - seen.at > (seen.remembered ? IDLE_S.remembered : IDLE_S.browser) * 1000);

/** Whether this session has gone unused too long; if not, and someone is there, note it. A note that can't be saved
 * is only logged: the next request makes it */
export async function idle(repo: Repo, c: Context, jti: string, seen: Seen | undefined): Promise<boolean> {
  if (expired(seen)) return true;
  if (!seen || (Date.now() - seen.at > NOTE_EVERY_MS && !away(c))) {
    await noteUse(repo, jti, seen?.remembered ?? true).catch((e: unknown) => console.error(JSON.stringify({ level: "error", message: "session use not noted", name: (e as Error).name })));
  }
  return false;
}
