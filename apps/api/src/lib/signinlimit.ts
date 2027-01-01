// apps/api/src/lib/signinlimit.ts - How many sign-in tries one connection may make. Cognito has limits of its own
// behind these. Counted by connection, and by address from that connection, never by address alone: a limit on the
// address would let anyone who knows it keep its owner out.


import type { Context } from "hono";
import type { Repo } from "../store/repo.ts";
import type { Config } from "../config.ts";
import { network, viewerIp } from "./edge.ts";
import { keyedHash } from "./hash.ts";
import { fail } from "./http.ts";


const WINDOW_S = 15 * 60;

/** Tries in a quarter of an hour. An office shares one connection, so its limits are wide */
export const SIGNIN_LIMITS = {
  // Sign-ins begun, and codes picked partway, whatever the address
  starts: 100,
  // Codes mailed to one address
  codes: 12,
  // Codes and passkeys answered, whatever the address
  answers: 150,
  // Answers for one address: typing slips are far below this, guessing six digits is far above it
  answersEach: 20,
} as const;

type SignInTry = "start" | "code" | "answer";


/** Count this try, and refuse it with 429 once its connection has made too many, or with 503 when it can't be counted */
export async function limitSignIn(repo: Repo, cfg: Pick<Config, "sessionKey">, c: Context, tries: SignInTry[], email?: string): Promise<void> {
  const from = network(viewerIp(c));
  const window = Math.floor(Date.now() / 1000 / WINDOW_S);
  const until = (window + 2) * WINDOW_S;
  const over = async (what: string, limit: number) => {
    try {
      // Hashed under the session key, so the counters name no one
      const key = await keyedHash(`${what}|${from}`, cfg.sessionKey, 32);
      return (await repo.table.increment("COUNTER", `SIGNIN#${key}#${window}`, 1, until)) > limit;
    } catch (e) {
      // A try that can't be counted isn't let through, or the limits would end whenever the counts fail. The same
      // table holds the session the try would open
      console.error(JSON.stringify({ level: "error", message: "sign-in count failed", name: (e as Error).name }));
      // Its own code, so the page keeps the step for this and not for a busy table after the answer was taken
      return fail(503, "signin_busy", "Sign-in is busy right now. Try again in a minute.");
    }
  };
  const counts: Promise<boolean>[] = [];
  if (tries.includes("start")) counts.push(over("start", SIGNIN_LIMITS.starts));
  if (tries.includes("code") && email) counts.push(over(`code|${email}`, SIGNIN_LIMITS.codes));
  if (tries.includes("answer")) {
    counts.push(over("answer", SIGNIN_LIMITS.answers));
    if (email) counts.push(over(`answer|${email}`, SIGNIN_LIMITS.answersEach));
  }
  if ((await Promise.all(counts)).some(Boolean)) {
    const wait = Math.max(1, Math.ceil(((window + 1) * WINDOW_S - Date.now() / 1000) / 60));
    fail(429, "too_many", `Too many sign-in tries from this connection. Try again in ${wait === 1 ? "a minute" : `${wait} minutes`}.`);
  }
}
