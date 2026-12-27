// apps/api/src/lib/passkeys.ts - Which passkeys 1NEON knows. A passkey can be added at Cognito
// without passing through 1NEON, so only one it has seen counts as proof.
//
// If someone's own passkey isn't recognized or is lost and they have no other second step: confirm it's
// them, delete the passkeys in Cognito that aren't theirs, then delete their PASSKEYS row and every
// PASSKEY# row (USER#<id>) and clear `passkey` on their profile. Their next sign-in takes the list again.

import type { User } from "@1neon/domain";
import { keys, type Repo } from "../store/repo.ts";
import type { Directory } from "../services.ts";
import { ConflictError } from "../store/types.ts";

/** Record a passkey added here. One already known keeps its first date */
export async function knowPasskey(repo: Repo, uid: string, id: string, added = new Date().toISOString()) {
  try {
    await repo.table.write([{ put: { ...keys.passkey(uid, id), added }, guard: { create: true } }]);
  } catch (e) {
    if (!(e instanceof ConflictError)) throw e;
  }
}

// From this release on, a passkey added outside 1NEON is never taken into the list
const LIST_BEFORE = Date.parse("2026-12-27T15:30:00Z");

/** Once per person, take the passkeys they already had. A lookup that fails tries again next time */
export async function listKnown(repo: Repo, directory: Directory, uid: string, accessToken: string) {
  const marker = keys.passkeysListed(uid);
  if (!directory.listPasskeys || (await repo.table.get(marker.PK, marker.SK))) return;
  const had = (await directory.listPasskeys(accessToken)).filter((p) => !p.added || Date.parse(p.added) < LIST_BEFORE);
  for (const p of had) await knowPasskey(repo, uid, p.id, p.added ?? new Date(0).toISOString());
  // None left where the profile says there was one: it was deleted straight at Cognito, so keep counting it
  if (!had.length && (await repo.getUser(uid))?.passkey) return;
  await repo.table.write([{ put: { ...marker, at: new Date().toISOString() }, guard: { always: true } }]);
}

/**
 * Whether 1NEON has a passkey on record for this person, so one deleted straight at Cognito still counts;
 * the profile's hint only until the first list is taken
 */
export async function hasPasskey(repo: Repo, user: User) {
  if ((await repo.table.query(`USER#${user.id}`, "PASSKEY#", { limit: 1 })).length) return true;
  const marker = keys.passkeysListed(user.id);
  return !(await repo.table.get(marker.PK, marker.SK)) && Boolean(user.passkey);
}

export async function knownPasskey(repo: Repo, uid: string, id: string | undefined) {
  if (!id) return false;
  const key = keys.passkey(uid, id);
  return Boolean(await repo.table.get(key.PK, key.SK));
}
