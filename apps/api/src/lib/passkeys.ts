// apps/api/src/lib/passkeys.ts - Which passkeys 1NEON knows. A passkey can be added at Cognito
// without passing through 1NEON, so only one it has seen counts as proof.
//
// If someone's own passkey isn't recognized or is lost and they have no other second step: confirm it's
// them, delete the passkeys in Cognito that aren't theirs, then delete their PASSKEYS row and every
// PASSKEY# row (USER#<id>). Their next sign-in takes the list again.
//
// "This wasn't me" marks recent ones revoked: they sign nobody in, and are deleted at Cognito at the
// next sign-in, the first time there is an access token to do it with.

import type { User } from "@1neon/domain";
import { keys, type Repo } from "../store/repo.ts";
import type { Directory } from "../services.ts";
import { ConflictError, type Row } from "../store/types.ts";

export const PASSKEY_ASK = "Confirm it's you with your passkey. Lost it? Email security@neon1.tech.";

/** Record a passkey added here. One already known keeps its first date, and a revoked one stays revoked */
export async function knowPasskey(repo: Repo, uid: string, id: string, added = new Date().toISOString()) {
  try {
    await repo.table.write([{ put: { ...keys.passkey(uid, id), added }, guard: { create: true } }]);
  } catch (e) {
    if (!(e instanceof ConflictError)) throw e;
  }
}

const passkeyRows = (repo: Repo, uid: string) => repo.table.query(`USER#${uid}`, "PASSKEY#");
const idOf = (r: Row) => String(r.SK).slice("PASSKEY#".length);

/** The ids "This wasn't me" revoked that Cognito may still hold */
export async function revokedPasskeys(repo: Repo, uid: string): Promise<Set<string>> {
  return new Set((await passkeyRows(repo, uid)).filter((r) => r.revoked === true).map(idOf));
}

const REPORT_KEEP_S = 30 * 24 * 3600;
// A passkey added this recently may be the intruder's (the line lib/hold.ts draws)
export const RECENT_MS = 7 * 24 * 3600 * 1000;

/** After "This wasn't me": stop trusting every passkey added in the last seven days */
export async function revokeRecentPasskeys(repo: Repo, uid: string) {
  const since = Date.now() - RECENT_MS;
  const recent = (await passkeyRows(repo, uid)).filter((r) => r.revoked !== true && Date.parse(String(r.added)) > since);
  const reported = { ...keys.reported(uid), at: new Date().toISOString(), ttl: Math.floor(Date.now() / 1000) + REPORT_KEEP_S };
  await repo.table.write([{ put: reported, guard: { always: true } }, ...recent.slice(0, 99).map((r) => ({ put: { ...r, revoked: true }, guard: { always: true as const } }))]);
}

async function reportedLately(repo: Repo, uid: string) {
  const key = keys.reported(uid);
  const row = await repo.table.get(key.PK, key.SK);
  return Boolean(row) && Date.parse(String(row!.at)) > Date.now() - REPORT_KEEP_S * 1000;
}

/**
 * Whether this sign-in must be turned away: with a revoked passkey; with one 1NEON doesn't know while a
 * report is fresh; or through Cognito's own page, which doesn't say which passkey, while a revoked one is
 * still there
 */
export async function refusedSignIn(repo: Repo, uid: string, method: string, credentialId: string | undefined) {
  if (method === "hosted") return (await revokedPasskeys(repo, uid)).size > 0;
  if (method !== "passkey") return false;
  if (credentialId && (await revokedPasskeys(repo, uid)).has(credentialId)) return true;
  return (await reportedLately(repo, uid)) && !(await knownPasskey(repo, uid, credentialId));
}

/** Delete at Cognito what a report revoked, and, while it's fresh, any passkey 1NEON never saw */
export async function sweepPasskeys(repo: Repo, directory: Directory, uid: string, accessToken: string) {
  if (!directory.listPasskeys || !directory.removePasskey) return;
  const revoked = await revokedPasskeys(repo, uid);
  const marker = keys.passkeysListed(uid);
  // Only with a list to compare against can an unseen one be told from the person's own
  const unseen = (await reportedLately(repo, uid)) && Boolean(await repo.table.get(marker.PK, marker.SK));
  if (!revoked.size && !unseen) return;
  const known = new Set((await passkeyRows(repo, uid)).map(idOf));
  const found = await directory.listPasskeys(accessToken);
  for (const p of found) if (revoked.has(p.id) || (unseen && !known.has(p.id))) await directory.removePasskey(accessToken, p.id);
  for (const id of revoked) await forgetPasskey(repo, uid, id);
}

/** Once per person, take the passkeys they already have. A lookup that fails tries again next time */
export async function listKnown(repo: Repo, directory: Directory, uid: string, accessToken: string) {
  const marker = keys.passkeysListed(uid);
  if (!directory.listPasskeys || (await repo.table.get(marker.PK, marker.SK))) return;
  const found = await directory.listPasskeys(accessToken);
  for (const p of found) await knowPasskey(repo, uid, p.id, p.added ?? new Date(0).toISOString());
  await repo.table.write([{ put: { ...marker, at: new Date().toISOString() }, guard: { always: true } }]);
}

/** Removed here, so no longer asked for */
export async function forgetPasskey(repo: Repo, uid: string, id: string) {
  await repo.table.write([{ delete: keys.passkey(uid, id) }]);
}

/**
 * Whether this person's sensitive steps need their passkey. Goes by what 1NEON knows, so one removed
 * straight at Cognito still counts; the profile's hint only until the first list is taken
 */
export async function hasPasskey(repo: Repo, user: User) {
  if ((await passkeyRows(repo, user.id)).some((r) => r.revoked !== true)) return true;
  const marker = keys.passkeysListed(user.id);
  return !(await repo.table.get(marker.PK, marker.SK)) && Boolean(user.passkey);
}

/** When this passkey was added, or undefined if 1NEON doesn't know it */
export async function knownPasskey(repo: Repo, uid: string, id: string | undefined): Promise<string | undefined> {
  if (!id) return undefined;
  const key = keys.passkey(uid, id);
  const row = await repo.table.get(key.PK, key.SK);
  return row && row.revoked !== true ? String(row.added) : undefined;
}
