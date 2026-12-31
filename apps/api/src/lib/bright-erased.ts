// apps/api/src/lib/bright-erased.ts - bright erased a person's data there (neon1-bright, a direct invoke). Their sign-in
// account, which both share, ends too when 1NEON holds nothing for them. Anything unsure keeps it.

import { SIGNUP_PK } from "./claim-signup.ts";
import { PURGE_PK, type PurgeJob } from "../routes/prospects.ts";
import type { SignInAccount } from "../services.ts";
import type { Kit } from "./kit.ts";

const GROUP = "bright";

export interface Ended {
  done: "deleted" | "kept" | "missing";
  // bright asks again after "error" and "rejoined"
  why?: "invalid" | "unsure" | "operator" | "account" | "signup" | "deletion" | "credit" | "group" | "rejoined" | "error";
}

type Ctx = Pick<Kit, "repo" | "d" | "cfg">;

/** Why 1NEON knows this person, in any way it keeps people; undefined when it holds nothing */
async function known({ repo, cfg }: Ctx, sub: string, email: string): Promise<Ended["why"]> {
  if (cfg.operatorEmails.includes(email)) return "operator";
  // Members (joined, invited, or removed, in any organization, suspended or not), deciders, and prospects all have these
  if (await repo.userIdForSubject(sub) || await repo.userIdForEmail(email)) return "account";
  if (await repo.table.get(SIGNUP_PK, email)) return "signup";
  const jobs = await repo.table.query(PURGE_PK) as unknown as PurgeJob[];
  if (jobs.some((j) => j.inventory?.accounts.some((a) => a.email.toLowerCase() === email))) return "deletion";
  return undefined;
}

async function end(k: Ctx, sub: unknown): Promise<Ended> {
  // Cognito's subjects are UUIDs; nothing else goes into its search
  if (typeof sub !== "string" || !/^[\w-]{1,64}$/.test(sub)) return { done: "kept", why: "invalid" };
  const { directory, credits } = k.d;
  if (!directory.bySubject || !directory.leaveGroup || !directory.removeUser) return { done: "kept", why: "unsure" };
  const user: SignInAccount | undefined = await directory.bySubject(sub);
  if (!user) return { done: "missing" };
  const email = user.email.toLowerCase();
  if (!email) return { done: "kept", why: "unsure" };
  const why = await known(k, sub, email);
  if (why) {
    await directory.leaveGroup(user.username, GROUP);
    return { done: "kept", why };
  }
  // Paid credit is kept under this account, and another of neon1's groups is another use of it
  if (credits && (await credits.ledger.balance(sub)).paid > 0) return { done: "kept", why: "credit" };
  if (user.groups.some((g) => g !== GROUP)) return { done: "kept", why: "group" };
  // Out of the group, then removed as any account is: removeUser looks at the groups again, so someone bright has
  // taken back in the meantime is kept
  await directory.leaveGroup(user.username, GROUP);
  // Asked again on both sides of the removal: an invitation or sign-up saved meanwhile found the account there and made none.
  // Those look for the account again once they are saved (members.ts, signup.ts), so one side always sees the other
  const since = await known(k, sub, email);
  if (since) return { done: "kept", why: since };
  if (await directory.removeUser(user.username) !== "deleted") return { done: "kept", why: "rejoined" };
  const late = await known(k, sub, email).catch(() => "unsure" as const);
  if (!late) return { done: "deleted" };
  await directory.ensureUser(email);
  return { done: "kept", why: late };
}

/** Safe to repeat. Only the outcome is logged */
export async function brightErased(k: Ctx, sub: unknown): Promise<Ended> {
  const ended = await end(k, sub).catch((e): Ended => {
    console.error(JSON.stringify({ level: "error", message: "bright erasure not finished", error: (e as Error).name || "Error" }));
    return { done: "kept", why: "error" };
  });
  console.log(JSON.stringify({ level: "info", message: "bright erasure", ...ended }));
  return ended;
}
