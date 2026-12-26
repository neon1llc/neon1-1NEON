// apps/api/src/lib/passkeys.ts - Which passkeys 1NEON knows. A passkey can be added at Cognito
// without passing through 1NEON, so only one it has seen counts as proof.
//
// If someone's own passkey isn't recognized and they have no other second step: confirm it's them,
// delete the passkeys in Cognito they don't know, then delete their PASSKEYS row (USER#<id>). Their
// next sign-in takes the list again.

import type { User } from "@1neon/domain";
import { keys, type Repo } from "../store/repo.ts";
import type { Directory } from "../services.ts";

export const PASSKEY_ASK = "Confirm it's you with your passkey. Lost it? Email security@neon1.tech.";

/** Record a passkey added here */
export async function knowPasskey(repo: Repo, uid: string, id: string, added = new Date().toISOString()) {
  await repo.table.write([{ put: { ...keys.passkey(uid, id), added }, guard: { always: true } }]);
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
  if ((await repo.table.query(`USER#${user.id}`, "PASSKEY#", { limit: 1 })).length) return true;
  const marker = keys.passkeysListed(user.id);
  return !(await repo.table.get(marker.PK, marker.SK)) && Boolean(user.passkey);
}

/** When this passkey was added, or undefined if 1NEON doesn't know it */
export async function knownPasskey(repo: Repo, uid: string, id: string | undefined): Promise<string | undefined> {
  if (!id) return undefined;
  const key = keys.passkey(uid, id);
  const row = await repo.table.get(key.PK, key.SK);
  return row ? String(row.added) : undefined;
}
