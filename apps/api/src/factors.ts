// apps/api/src/factors.ts - Which strong sign-in methods an account has enrolled. This answers "does
// this person have a passkey, authenticator, or text codes?", never "did this session prove one?" (that is the
// session's own assurance, in repo.sessionStrong).


import type { User } from "@1neon/domain";
import { hasPasskey, passkeysListed, revokedPasskeys } from "./lib/passkeys.ts";
import { smsFactorOn } from "./sms.ts";
import type { Directory } from "./services.ts";
import type { Repo } from "./store/repo.ts";


/** Yes, no, or "we couldn't tell"; an unknown answer is never read as no */
export type Known = boolean | "unknown";


/** The enrolled factors, from the app's own authenticator record and from Cognito */
export interface FactorInventory {
  // The authenticator app that 1NEON itself checks (its seed lives in our table)
  totp: boolean;
  // Codes texted to the verified number, when turned on
  sms: boolean;
  // Passkeys and Cognito's own authenticator setting
  passkey: Known;
  cognitoTotp: Known;
  // Any of the above; "unknown" when nothing is known enrolled and a lookup failed
  any: Known;
}


/**
 * Read the inventory. The app's own record is authoritative and a failed read of it throws, so the
 * request fails rather than guessing. A failed Cognito lookup becomes "unknown"; a passkey the
 * profile already recorded still counts, so an outage can only make an account look more enrolled.
 */
export async function factorInventory(repo: Repo, directory: Directory, user: User, accessToken: string, smsAllowlist?: string[]): Promise<FactorInventory> {
  const totp = Boolean((await repo.getTotp(user.id))?.confirmed);
  const sms = smsFactorOn(user, smsAllowlist);
  const cognito = await directory.factors(accessToken).catch(() => undefined);
  // What 1NEON knows counts too: a passkey deleted straight at Cognito, with nothing proved here, must
  // not make the account look new. Ones "This wasn't me" revoked don't count while Cognito still has them
  const revoked = await revokedPasskeys(repo, user.id);
  let count = cognito?.passkeys ?? 0;
  if (count && revoked.size) count = (await directory.listPasskeys?.(accessToken).catch(() => undefined))?.filter((p) => !revoked.has(p.id)).length ?? count;
  // Once 1NEON has a list, a passkey it never saw (made in bright, or by an intruder straight at Cognito) is no
  // second step here: no proof from it is taken, so counting it would leave no way to add one that is
  if (count && !(await hasPasskey(repo, user)) && (await passkeysListed(repo, user.id))) count = 0;
  const passkey: Known = (await hasPasskey(repo, user)) || count > 0 ? true : cognito ? false : user.passkey ? true : "unknown";
  const cognitoTotp: Known = cognito ? cognito.totp : "unknown";
  const any: Known = totp || sms || passkey === true || cognitoTotp === true ? true : passkey === "unknown" || cognitoTotp === "unknown" ? "unknown" : false;
  return { totp, sms, passkey, cognitoTotp, any };
}
