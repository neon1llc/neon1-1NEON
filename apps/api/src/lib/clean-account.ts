// apps/api/src/lib/clean-account.ts - Takes what an intruder may have added to an account straight at Cognito: passkeys,
// and a password. Cognito deletes a passkey only for someone signed in to the account, so this signs in to it, with a random
// password made here and told to nobody. Setting that password also ends any other. Only the after-report function runs
// it, whose role may do nothing else, and no token leaves it.

import { randomBytes } from "node:crypto";
import type { Passkey } from "../services.ts";

/** What the API tells the function: whose account, and which passkeys are the person's own as far as 1NEON knows */
export interface CleanAccount {
  /** The account's names at Cognito: its email address and its ids there. Two of the same account are fine */
  names: string[];
  /** Passkeys added after this, in milliseconds, go */
  since: number;
  /** So do these, whenever they were added */
  revoked: string[];
  /** With a full list, so does any passkey that isn't on it. Left out while 1NEON has no full list */
  known?: string[];
}

/** The Cognito calls it takes. Each throws when it fails */
export interface AccountKeys {
  /** False when there is no such account */
  setPassword(name: string, password: string): Promise<boolean>;
  /** Ends every sign-in, tokens included */
  signOut(name: string): Promise<void>;
  /** Switches off Cognito's own authenticator, which would ask this sign-in for a code */
  noAuthenticator(name: string): Promise<void>;
  /** "off" for an account that is switched off, which nobody can sign in to. "locked" when wrong passwords, which anyone can
   * send who knows the address, have shut password sign-in for a while. Throws Overtaken when the password is no longer this one */
  signIn(name: string, password: string): Promise<{ sub: string; token: string } | "off" | "locked">;
  /** Both throw Overtaken when that sign-in has been ended */
  passkeys(token: string): Promise<Passkey[]>;
  removePasskey(token: string, id: string): Promise<void>;
}

/** `kept` are the passkeys still there, for bright to go on trusting. `later`: the password is new and everyone is out, but
 * the passkeys couldn't be reached. 1NEON and bright refuse them, and the owner's next sign-in to 1NEON deletes them */
export interface Cleaned { done: true; removed: number; subs: string[]; kept: string[]; later: boolean }

// A passkey that was there can sign in, and add another, until it is gone. So it looks again until a look finds none
const LOOKS = 5;
// Cognito counts in whole seconds: a sign-in from the same second as a sign-out is ended with the rest, for good
const NEXT_SECOND = 1_200;

/** Another report set its own password, or something signed the account out, since this one did */
export class Overtaken extends Error {}

export const isCleanAccount = (event: unknown): event is CleanAccount => {
  const e = event as Partial<CleanAccount> | null | undefined;
  const words = (list: unknown) => Array.isArray(list) && list.every((x) => typeof x === "string" && x !== "");
  return words(e?.names) && Number.isFinite(e?.since) && words(e?.revoked) && (e?.known === undefined || words(e.known));
};

export async function cleanAccount(at: AccountKeys, { names, since, revoked, known }: CleanAccount, wait = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))): Promise<Cleaned> {
  const gone = new Set(revoked), own = known && new Set(known);
  // One with no date can't be shown to be older
  const added = (p: Passkey) => gone.has(p.id) || !(Date.parse(p.added ?? "") <= since) || (own !== undefined && !own.has(p.id));
  const done = new Set<string>(), kept = new Set<string>();
  let removed = 0, later = false;
  for (const name of names) {
    if (done.has(name)) continue;
    for (let look = 1; ; look++) {
      const password = randomBytes(48).toString("base64url");
      if (!(await at.setPassword(name, password))) break;
      await at.signOut(name);
      await at.noAuthenticator(name);
      await wait(NEXT_SECOND);
      let held: Passkey[], found: Passkey[];
      try {
        const me = await at.signIn(name, password);
        if (me === "locked") later = true;
        if (me === "off" || me === "locked") break;
        done.add(me.sub);
        held = await at.passkeys(me.token);
        found = held.filter(added);
        for (const p of found) {
          await at.removePasskey(me.token, p.id);
          removed++;
        }
      } catch (e) {
        // It starts over once another report has had time to finish, or the two would keep ending each other
        if (!(e instanceof Overtaken) || look === LOOKS) throw e;
        await wait(2_000 + Math.random() * 1_000);
        continue;
      }
      // This sign-in ends too, so its token is no use to anyone
      await at.signOut(name);
      if (!found.length) {
        for (const p of held) kept.add(p.id);
        break;
      }
      if (look === LOOKS) throw new Error("passkeys keep being added");
    }
  }
  return { done: true, removed, subs: [...done], kept: [...kept], later };
}
