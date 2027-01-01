// apps/api/src/routes/calendar-feed.ts - The private calendar address: a calendar app outside 1NEON reads one person's
// dates in one organization from it, with no sign-in. So it is built to give little and to stop at once:
//
// - The address holds a long random key. Only the key's hash is stored, so the address is shown once, when it
//   is made. The key travels in the query string, which neither the edge's access log nor the API's records
//   (both record the path alone). Nothing here logs the key, the hash, or the address.
// - Each read decides again what the person may see, with the same reading as Home's calendar and as a client
//   reads it. Someone removed, an organization closed, or an address turned off or replaced gets a calendar with
//   nothing in it, the same answer a key that never existed gets.
// - It carries titles and dates and a link back. No amounts, notes, file names, or people's ids.
// - Making one needs a session that has proved a second step. Signing out everywhere ends every address.

import { awaitsYes, calendarEvent, calendarPath, icsFile, isProspect, plusDays, sha256Hex, todayIn, type Tenant, type User } from "@1neon/domain";
import type { Context } from "hono";
import type { Config } from "../config.ts";
import { network, viewerIp } from "../lib/edge.ts";
import { keyedHash } from "../lib/hash.ts";
import { actorId, check, need, now, who, type Env } from "../lib/http.ts";
import type { App, Kit } from "../lib/kit.ts";
import { byHash, byPerson, endFeed, feedOf } from "../lib/calfeed.ts";
import { offNow } from "../lib/off.ts";
import { asClient } from "../lib/viewer.ts";
import type { Repo } from "../store/repo.ts";
import { datedThings } from "../lib/dated.ts";


// How far the feed reaches: a month back, so what just passed stays put, and a year ahead
const DAYS_BACK = 31;
const DAYS_AHEAD = 366;
// Allowed in each ten minutes: misses from one network (keys that don't exist), and reads of one address
// (apps ask every 15 minutes at most)
export const FEED_LIMITS = { network: 300, feed: 30 } as const;
const WINDOW_S = 600;
// The last read is kept to the hour: a date beside the address, not a record of every fetch
const READ_STEP_MS = 3600_000;
// A key is 32 random bytes in URL-safe base64
const KEY = /^[A-Za-z0-9_-]{43}$/;

/** A new key: 32 random bytes, URL-safe */
function newKey() {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}


// May this person have an address here? Clients' own people only: neon1's account opens every organization,
// and a free account's calendar opens once we're working together
const mayHave = (k: Kit, t: Tenant, user: Pick<User, "email">) => !k.cfg.operatorEmails.includes(user.email) && !isProspect(t);


/** The signed-in side: whether there is an address, making or replacing it, and turning it off */
export function calendarFeedRoutes(app: App, k: Kit) {
  const { repo, cfg } = k;

  app.get("/t/:tid/calendar/feed", async (c) => {
    need(c, "read");
    const t = c.get("tenant");
    const { user } = who(c);
    if (!mayHave(k, t, user)) return c.json({ available: false });
    return c.json({ available: true, feed: (await feedOf(repo, user.id, t.id)) ?? null });
  });

  // Make the address, or replace it: the old one stops in the same write. The address is in this answer and nowhere else
  app.post("/t/:tid/calendar/feed", async (c) => {
    need(c, "read");
    const t = c.get("tenant");
    const { user, actor } = who(c);
    if (!mayHave(k, t, user) || !c.get("member")) check({ ok: false, reason: "forbidden" });
    // An address reads without a sign-in from then on, so making one takes a proved second step
    if (!actor.strongSession) check({ ok: false, reason: "strong_auth_required" });
    const key = newKey();
    const hash = await sha256Hex(key);
    const at = now();
    const before = await repo.table.get(byPerson(user.id, t.id).PK, byPerson(user.id, t.id).SK);
    // The person's row carries a version: two makes at once can't both land, and a read that finishes late can't put an old address back
    const version = Number(before?.version ?? 0) + 1;
    await repo.table.write([
      ...(before ? [{ delete: byHash(String(before.hash)) }] : []),
      { put: { ...byHash(hash), type: "calfeed", tenantId: t.id, userId: user.id, createdAt: at }, guard: { create: true as const } },
      { put: { ...byPerson(user.id, t.id), type: "calfeed", tenantId: t.id, hash, id: hash, createdAt: at, version }, guard: before ? { version: Number(before.version ?? 0), id: String(before.hash) } : { create: true as const } },
      // On the organization's record, for its admins; it is nobody else's news, so it is kept off the bell and out of update emails
      repo.auditOp({ tenantId: t.id, actorId: actorId(c), action: before ? "calfeed.replaced" : "calfeed.made", target: user.id, summary: before ? "Replaced their private calendar address" : "Made a private calendar address" }),
    ]);
    await repo.securityEvent(user.id, before ? "calfeed.replaced" : "calfeed.made", `${before ? "Replaced the" : "Made a"} private calendar address for ${t.name}`);
    return c.json({ url: `${cfg.publicUrl}/1NEON/api/calendar.ics?key=${key}`, feed: { createdAt: at } }, 201);
  });

  app.delete("/t/:tid/calendar/feed", async (c) => {
    need(c, "read");
    const t = c.get("tenant");
    const { user } = who(c);
    if (await endFeed(repo, user.id, t.id)) {
      await repo.table.write([repo.auditOp({ tenantId: t.id, actorId: actorId(c), action: "calfeed.off", target: user.id, summary: "Turned off their private calendar address" })]);
      await repo.securityEvent(user.id, "calfeed.off", `Turned off the private calendar address for ${t.name}`);
    }
    return c.body(null, 204);
  });

  // From Account safety, where every address is listed beside the devices: turn one off without opening its organization
  app.delete("/me/security/calendar/:tid", async (c) => {
    const { user } = who(c);
    const tid = c.req.param("tid") ?? "";
    if (await endFeed(repo, user.id, tid)) {
      await repo.table.write([repo.auditOp({ tenantId: tid, actorId: user.id, action: "calfeed.off", target: user.id, summary: "Turned off their private calendar address" })]);
      await repo.securityEvent(user.id, "calfeed.off", "Turned off a private calendar address");
    }
    return c.body(null, 204);
  });
}


/** The public side: the calendar itself, for whoever holds the address */
export function calendarFeedRead(app: App, k: Kit) {
  const { repo, cfg } = k;

  app.get("/calendar.ics", async (c) => {
    const at = new Date(now());
    const answer = (text: string, status: 200 | 429 | 503 = 200) => {
      c.header("content-type", "text/calendar; charset=utf-8");
      c.header("content-disposition", 'inline; filename="1neon.ics"');
      c.header("x-robots-tag", "noindex");
      c.header("referrer-policy", "no-referrer");
      return c.body(text, status);
    };
    // The same bytes for a key that never existed, one turned off, and a person removed
    const nothing = () => answer(icsFile([], { now: at, name: "1NEON" }));
    try {
      const key = c.req.query("key") ?? "";
      // Only misses count against a network: a calendar service reads for many people from few addresses, and
      // its real reads must not be slowed by someone else's guesses from the same place
      const miss = async () => ((await over(repo, cfg, `net|${network(viewerIp(c))}`, FEED_LIMITS.network)) ? slow(c, answer) : nothing());
      if (!KEY.test(key)) return miss();
      const hash = await sha256Hex(key);
      const row = await repo.table.get(byHash(hash).PK, byHash(hash).SK);
      if (!row) return miss();
      if (await over(repo, cfg, `feed|${hash}`, FEED_LIMITS.feed)) return slow(c, answer);
      const uid = String(row.userId), tid = String(row.tenantId);
      const [own, tenant, member, user] = await Promise.all([repo.table.get(byPerson(uid, tid).PK, byPerson(uid, tid).SK), repo.getTenant(tid), repo.getMember(tid, uid), repo.getUser(uid)]);
      // Gone for good: the person, the organization, their place in it, or the address itself. It ends here, so
      // being invited back later doesn't bring an old address back to life
      if (!own || String(own.hash) !== hash || !tenant || !user || !member || member.status === "deactivated" || !mayHave(k, tenant, user)) {
        await repo.table.write([{ delete: byHash(hash) }, ...(own && String(own.hash) === hash ? [{ delete: byPerson(uid, tid) }] : [])]);
        return nothing();
      }
      // Shut for now (archived, turned off, being deleted, an invitation not accepted): nothing to read, and the address waits
      if (awaitsYes(member) || tenant.status === "archived" || tenant.deletingAt || offNow(tenant.off) || offNow(member.off)) return nothing();
      const today = todayIn(tenant.timeZone, at);
      const from = plusDays(today, -DAYS_BACK), to = plusDays(today, DAYS_AHEAD);
      // Read as this client reads Home's calendar: drafts and neon1's own records aren't there
      const { entries, overdue } = await asClient(uid, cfg.operatorEmails, () => datedThings(repo, tenant, uid, from, to, today));
      const base = `${cfg.publicUrl}/1NEON/o/${tenant.slug}`;
      const seen = new Set<string>();
      const events = [...overdue, ...entries].map((e) => calendarEvent(e, tenant.id, `${base}${calendarPath(e)}`)).filter((e) => !seen.has(e.uid) && seen.add(e.uid));
      // When it was last read, to the hour, beside the address in 1NEON
      if (!own.lastReadAt || at.getTime() - Date.parse(String(own.lastReadAt)) >= READ_STEP_MS) {
        // Kept to the hour, as Privacy in 1NEON says. Only onto the very row this read began with (same address, same version): one replaced or turned off meanwhile is left as it is now
        await repo.table.write([{ put: { ...own, lastReadAt: new Date(Math.floor(at.getTime() / 3_600_000) * 3_600_000).toISOString(), version: Number(own.version) + 1 }, guard: { version: Number(own.version), id: String(own.hash) } }]).catch(() => undefined);
      }
      return answer(icsFile(events, { now: at, timeZone: tenant.timeZone, name: `1NEON: ${tenant.name}` }));
    } catch (e) {
      // Only the error's name: a message or a stack could carry the address. A calendar app keeps what it has and asks again
      console.error(JSON.stringify({ level: "error", message: "calendar feed failed", name: (e as Error)?.name ?? typeof e }));
      c.header("retry-after", "900");
      return answer("", 503);
    }
  });
}


// Too many reads: say when to come back. A calendar app keeps what it last read
function slow(c: Context<Env>, answer: (text: string, status: 429) => Response) {
  c.header("retry-after", String(WINDOW_S));
  return answer("", 429);
}


// Count one read against a limit for this ten minutes. Hashed, so a counter names no network and no address
async function over(repo: Repo, cfg: Pick<Config, "sessionKey">, what: string, limit: number) {
  const window = Math.floor(Date.now() / 1000 / WINDOW_S);
  try {
    const key = await keyedHash(`calfeed|${what}`, cfg.sessionKey, 32);
    return (await repo.table.increment("COUNTER", `FEEDREAD#${key}#${window}`, 1, (window + 2) * WINDOW_S)) > limit;
  } catch (e) {
    console.error(JSON.stringify({ level: "error", message: "calendar feed count failed", name: (e as Error).name }));
    return false;
  }
}
