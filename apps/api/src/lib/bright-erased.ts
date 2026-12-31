// apps/api/src/lib/bright-erased.ts - bright erased a person's data there (neon1-bright, a direct invoke). Their sign-in
// account, which both share, ends too when 1NEON holds nothing for them. Anything unsure keeps it.

import { SIGNUP_PK } from "./claim-signup.ts";
import { PURGE_PK, type PurgeJob } from "../routes/prospects.ts";
import type { SignInAccount } from "../services.ts";
import type { Kit } from "./kit.ts";

const GROUP = "bright";
// A sign-in that was removed and couldn't be put back, by its old subject, until bright's next ask puts it back
export const OWED_PK = "SIGNIN-OWED";
const OWED_S = 30 * 24 * 3600, PAUSE_MS = 200;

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

/** Puts back a removed sign-in, in up to three tries. One that still fails is noted (by member where there is one, so no
 * address is kept twice) and answered "error", so bright asks again */
async function putBack({ repo, d }: Ctx, sub: string, email: string, why: Ended["why"]): Promise<Ended> {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      await d.directory.ensureUser(email);
      return { done: "kept", why };
    } catch { if (attempt < 3) await new Promise((done) => setTimeout(done, PAUSE_MS * attempt)); }
  }
  console.error(JSON.stringify({ level: "error", message: "bright erasure: sign-in not put back" }));
  const userId = await repo.userIdForEmail(email).catch(() => undefined);
  await repo.table.write([{ put: { PK: OWED_PK, SK: sub, ...(userId ? { userId } : { email }), ttl: Math.floor(Date.now() / 1000) + OWED_S }, guard: { always: true } }]);
  return { done: "kept", why: "error" };
}

/** No account under this subject: one still owed to someone 1NEON knows is put back now */
async function owed(k: Ctx, sub: string): Promise<Ended> {
  const row = await k.repo.table.get(OWED_PK, sub);
  if (!row) return { done: "missing" };
  const email = (row.userId ? (await k.repo.getUser(String(row.userId)))?.email : row.email as string)?.toLowerCase();
  const why = email ? await known(k, sub, email) : undefined;
  const ended: Ended = email && why ? await putBack(k, sub, email, why) : { done: "missing" };
  if (ended.why !== "error") await k.repo.table.write([{ delete: { PK: OWED_PK, SK: sub } }]);
  return ended;
}

async function end(k: Ctx, sub: unknown): Promise<Ended> {
  // Cognito's subjects are UUIDs; nothing else goes into its search
  if (typeof sub !== "string" || !/^[\w-]{1,64}$/.test(sub)) return { done: "kept", why: "invalid" };
  const { directory, credits } = k.d;
  if (!directory.bySubject || !directory.leaveGroup || !directory.removeUser) return { done: "kept", why: "unsure" };
  const user: SignInAccount | undefined = await directory.bySubject(sub);
  if (!user) return owed(k, sub);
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
  return putBack(k, sub, email, late);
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
