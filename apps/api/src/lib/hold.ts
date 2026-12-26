// apps/api/src/lib/hold.ts - After "This wasn't me": agreement, payment, and people changes wait a
// day, or until a passkey is used. Reading and messages carry on.

import type { User } from "@1neon/domain";
import { heldEmail, when } from "../emails.ts";
import { keys, type Repo } from "../store/repo.ts";
import type { Kit } from "./kit.ts";

export const HOLD_S = 24 * 3600;

/** The changes a hold covers, by path under /1NEON/api. Reads are never held */
const HELD = [
  /^\/t\/[^/]+\/(members|neon1|agreement)(\/|$)/,
  /^\/t\/[^/]+\/billing\/(method|details)(\/|$)/,
  /^\/t\/[^/]+\/projects\/[^/]+\/invoices\/[^/]+\/(pay|payments|autopay)(\/|$)/,
  /^\/orgs\/[^/]+\/members(\/|$)/,
  /^\/invite$/,
];
export const heldChange = (method: string, path: string) => !["GET", "HEAD", "OPTIONS"].includes(method) && HELD.some((p) => p.test(path.replace(/^\/1NEON\/api/, "")));

export async function hold(repo: Repo, uid: string) {
  const now = Date.now();
  await repo.table.write([{ put: { ...keys.hold(uid), at: new Date(now).toISOString(), until: new Date(now + HOLD_S * 1000).toISOString(), ttl: Math.floor(now / 1000) + HOLD_S }, guard: { always: true } }]);
}

/**
 * When the hold ends, or undefined when there is none. A passkey used after the report lifts it, unless
 * a sign-in method was added since: that one could be the intruder's
 */
export async function heldUntil(repo: Repo, uid: string, jti: string | undefined): Promise<string | undefined> {
  const key = keys.hold(uid);
  const row = await repo.table.get(key.PK, key.SK);
  if (!row || Date.parse(String(row.until)) <= Date.now()) return undefined;
  const provedAt = (await repo.sessionState(jti, uid)).provedAt;
  if (provedAt && provedAt > String(row.at)) {
    const added = (await repo.listSecurityEvents(uid)).some((e) => /\.(added|replaced)$/.test(e.action) && e.at > String(row.at));
    if (!added) {
      await repo.table.write([{ delete: key }]);
      return undefined;
    }
  }
  return String(row.until);
}

export const heldWords = (until: string, zone?: string) => `Held after a reported sign-in until ${when(new Date(until), zone)}. Use your passkey to continue now.`;

/** Tell the admins of this person's organizations, and neon1 */
export async function tellAdmins(k: Kit, user: User) {
  const to = new Set(k.cfg.operatorEmails);
  for (const m of await k.repo.membershipsOf(user.id)) {
    if (m.status === "deactivated") continue;
    for (const other of await k.repo.listMembers(m.tenantId)) {
      if (other.access !== "admin" || other.status !== "joined") continue;
      const admin = await k.repo.getUser(other.userId);
      if (admin) to.add(admin.email);
    }
  }
  to.delete(user.email);
  for (const address of to) {
    const mail = heldEmail({ name: user.name || user.email, email: user.email, url: `${k.cfg.publicUrl}/1NEON/` });
    await k.d.mailer.send(address, mail.subject, mail.text, mail.html, mail.replyTo, AbortSignal.timeout(5_000), undefined, mail.as);
  }
}
