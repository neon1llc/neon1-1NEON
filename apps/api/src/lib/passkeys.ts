// apps/api/src/lib/passkeys.ts - Which passkeys 1NEON knows. A passkey can be added at Cognito
// without passing through 1NEON, so only one it has seen counts as proof.
//
// If someone's own passkey isn't recognized or is lost and they have no other second step: confirm it's
// them, delete the passkeys in Cognito that aren't theirs, then delete their PASSKEYS row and every
// PASSKEY# row (USER#<id>). Their next sign-in takes the list again.
//
// "This wasn't me" marks recent ones revoked: they sign nobody in, and are deleted at Cognito straight away
// (clean-account.ts), with a second look at the next sign-in. From then on only passkeys 1NEON
// knows are accepted for that account; to lift that, delete its REPORTED row too.

import type { User } from "@1neon/domain";
import { RECENT_MS } from "./hold.ts";
import { keys, type Repo } from "../store/repo.ts";
import type { Directory } from "../services.ts";
import { ConflictError, type Row } from "../store/types.ts";

export const PASSKEY_ASK = "Confirm it's you with your passkey. Lost it? Email security@neon1.tech.";

/** The page a passkey's answer, or a new passkey, says it was made on, or undefined when it can't be read. The browser
 * writes it, and an answer's signature covers it */
export function madeAt(credential: { response?: unknown }): { origin: unknown; framed: boolean } | undefined {
  const said = (credential.response as { clientDataJSON?: unknown } | null | undefined)?.clientDataJSON;
  if (typeof said !== "string") return undefined;
  const bytes = Buffer.from(said, "base64url");
  // Only the one spelling of these bytes, so nothing else can be read out of it later
  if (bytes.toString("base64url") !== said) return undefined;
  try {
    const client = JSON.parse(bytes.toString("utf8")) as { origin?: unknown; crossOrigin?: unknown };
    return { origin: client.origin, framed: client.crossOrigin === true };
  } catch {
    return undefined;
  }
}

/** Whether that page was on 1NEON's own address, and not framed by another site */
export function madeHere(credential: { response?: unknown }, publicUrl: string): boolean {
  const page = madeAt(credential);
  return page?.origin === new URL(publicUrl).origin && !page.framed;
}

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

/** What the clean-up at Cognito goes by (lib/clean-account.ts). Without a full list, one 1NEON never saw may be the person's own */
export async function passkeysToKeep(repo: Repo, uid: string) {
  const rows = await passkeyRows(repo, uid);
  const marker = keys.passkeysListed(uid);
  const listed = Boolean(await repo.table.get(marker.PK, marker.SK));
  const ids = (revoked: boolean) => rows.filter((r) => (r.revoked === true) === revoked).map(idOf);
  return { since: Date.now() - RECENT_MS, revoked: ids(true), own: ids(false), ...(listed ? { known: ids(false) } : {}) };
}

/** After "This wasn't me": stop trusting every passkey added in the last seven days */
export async function revokeRecentPasskeys(repo: Repo, uid: string) {
  const since = Date.now() - RECENT_MS;
  const recent = (await passkeyRows(repo, uid)).filter((r) => r.revoked !== true && Date.parse(String(r.added)) > since);
  const reported = { ...keys.reported(uid), at: new Date().toISOString() };
  await repo.table.write([{ put: reported, guard: { always: true } }, ...recent.slice(0, 99).map((r) => ({ put: { ...r, revoked: true }, guard: { always: true as const } }))]);
}

export async function reportedAt(repo: Repo, uid: string): Promise<number | undefined> {
  const key = keys.reported(uid);
  const row = await repo.table.get(key.PK, key.SK);
  return row ? Date.parse(String(row.at)) : undefined;
}

/**
 * Whether this sign-in must be turned away: with a revoked passkey; after a report, with one 1NEON
 * doesn't know, or through Cognito's own page, which doesn't say how the person proved it (Google does)
 */
export async function refusedSignIn(repo: Repo, uid: string, method: string, credentialId: string | undefined, google?: boolean) {
  if (method === "hosted") return !google && (await reportedAt(repo, uid)) !== undefined;
  if (method !== "passkey") return false;
  if (credentialId && (await revokedPasskeys(repo, uid)).has(credentialId)) return true;
  return (await reportedAt(repo, uid)) !== undefined && !(await knownPasskey(repo, uid, credentialId));
}

/** Delete at Cognito what a report revoked, and, while it's fresh, any passkey 1NEON never saw */
export async function sweepPasskeys(repo: Repo, directory: Directory, uid: string, accessToken: string) {
  if (!directory.listPasskeys || !directory.removePasskey) return;
  const revoked = await revokedPasskeys(repo, uid);
  const marker = keys.passkeysListed(uid);
  // Only with a list to compare against can an unseen one be told from the person's own
  const unseen = (await reportedAt(repo, uid)) !== undefined && Boolean(await repo.table.get(marker.PK, marker.SK));
  if (!revoked.size && !unseen) return;
  const known = new Set((await passkeyRows(repo, uid)).map(idOf));
  const found = await directory.listPasskeys(accessToken);
  for (const p of found) if (revoked.has(p.id) || (unseen && !known.has(p.id))) await directory.removePasskey(accessToken, p.id);
  for (const id of revoked) await forgetPasskey(repo, uid, id);
}

// From v0.29.5 on, a passkey added outside 1NEON is never taken into the list
const LIST_BEFORE = Date.parse("2026-12-27T15:30:00Z");

/** Once per person, take the passkeys they already have. A lookup that fails tries again next time */
export async function listKnown(repo: Repo, directory: Directory, uid: string, accessToken: string) {
  const marker = keys.passkeysListed(uid);
  if (!directory.listPasskeys || (await repo.table.get(marker.PK, marker.SK))) return;
  const found = (await directory.listPasskeys(accessToken)).filter((p) => !p.added || Date.parse(p.added) < LIST_BEFORE);
  // A first list taken after a report can't vouch for one added around or since it
  const report = await reportedAt(repo, uid);
  for (const p of found) {
    const added = p.added ?? new Date(0).toISOString();
    if (report !== undefined && !(Date.parse(p.added ?? "") <= report - RECENT_MS)) await repo.table.write([{ put: { ...keys.passkey(uid, p.id), added, revoked: true }, guard: { create: true } }]).catch((e) => {
      // One added here since is already trusted
      if (!(e instanceof ConflictError)) throw e;
    });
    else await knowPasskey(repo, uid, p.id, added);
  }
  // None left where the profile says there was one: it was deleted straight at Cognito, so keep counting it
  if (!found.length && (await repo.getUser(uid))?.passkey) return;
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
