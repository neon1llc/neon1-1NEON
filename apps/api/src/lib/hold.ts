// apps/api/src/lib/hold.ts - After "This wasn't me": agreement, payment, and people changes wait a
// day, or until a passkey is used. Reading and messages carry on.

import type { User } from "@1neon/domain";
import { heldEmail, when } from "../emails.ts";
import { keys, type Repo } from "../store/repo.ts";
import type { Kit } from "./kit.ts";

const HOLD_S = 24 * 3600;

/** The changes a hold covers, by path under /1NEON/api. Reads are never held */
const HELD = [
  /^\/t\/[^/]+\/(members|neon1|agreement)(\/|$)/,
  /^\/t\/[^/]+\/billing\/(method|details)(\/|$)/,
  /^\/t\/[^/]+\/projects\/[^/]+\/invoices\/[^/]+\/(pay|payments|autopay|issue|void|sent)(\/|$)/,
  /^\/orgs\/[^/]+\/members(\/|$)/,
  /^\/t\/[^/]+\/projects\/[^/]+\/(end|end-notice|pause|resume)$/,
  /^\/orgs(\/[^/]+\/(suspend|recommission|downgrade|keep|off|on|archive|reset))?$/,
  /^\/archives\/[^/]+\/[^/]+\/restore$/,
  /^\/clients\/bulk$/,
  /^\/prospects\/[^/]+\/(promote|delete|suspend)$/,
  /^\/me\/credits\/checkout$/,
];
// Moving a project to Trash is held; editing one isn't
const HELD_DELETE = /^\/t\/[^/]+\/projects\/[^/]+$/;
// Making a private calendar address is held: it would outlive the session that made it. Turning one off never is
const HELD_POST = /^\/t\/[^/]+\/calendar\/feed$/;
export const heldChange = (method: string, path: string) => {
  if (["GET", "HEAD", "OPTIONS"].includes(method)) return false;
  const at = path.replace(/^\/1NEON\/api/, "");
  return HELD.some((p) => p.test(at)) || (method === "DELETE" && HELD_DELETE.test(at)) || (method === "POST" && HELD_POST.test(at));
};

export async function hold(repo: Repo, uid: string) {
  const now = Date.now();
  await repo.table.write([{ put: { ...keys.hold(uid), at: new Date(now).toISOString(), until: new Date(now + HOLD_S * 1000).toISOString(), ttl: Math.floor(now / 1000) + HOLD_S }, guard: { always: true } }]);
}

// What was added this long before a "This wasn't me" can't be an intruder's reaction to their own sign-in; anything newer may be
export const RECENT_MS = 7 * 24 * 3600 * 1000;

/**
 * When the hold ends for this session, or undefined when nothing is held. A session that used a passkey
 * after the report, one added well before it, carries on; every other session stays held
 */
export async function heldUntil(repo: Repo, uid: string, jti: string | undefined): Promise<string | undefined> {
  const key = keys.hold(uid);
  const row = await repo.table.get(key.PK, key.SK);
  if (!row || Date.parse(String(row.until)) <= Date.now()) return undefined;
  const { provedAt, keyAt } = await repo.sessionState(jti, uid);
  const cleared = provedAt && keyAt && provedAt > String(row.at) && Date.parse(keyAt) <= Date.parse(String(row.at)) - RECENT_MS;
  return cleared ? undefined : String(row.until);
}

export const heldWords = (until: string, zone?: string) => `Held after a reported sign-in until ${when(new Date(until), zone)}. Use your passkey to continue now.`;

/** Tell the admins of the organizations this person joined, and neon1. `finished`: everything a report does went through */
export async function tellAdmins(k: Kit, user: User, finished = true) {
  const to = new Set(k.cfg.operatorEmails);
  for (const m of await k.repo.membershipsOf(user.id)) {
    // Someone only invited isn't theirs to hear about yet
    if (m.status !== "joined") continue;
    for (const other of await k.repo.listMembers(m.tenantId)) {
      if (other.access !== "admin" || other.status !== "joined") continue;
      const admin = await k.repo.getUser(other.userId);
      if (admin) to.add(admin.email);
    }
  }
  to.delete(user.email);
  // All at once: one address that fails or stalls doesn't keep the rest from hearing
  await Promise.allSettled([...to].map((address) => {
    const mail = heldEmail({ name: user.name || user.email, email: user.email, url: `${k.cfg.publicUrl}/1NEON/`, finished });
    return k.d.mailer.send(address, mail.subject, mail.text, mail.html, mail.replyTo, AbortSignal.timeout(5_000), undefined, mail.as);
  }));
}
