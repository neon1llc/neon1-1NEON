// apps/api/src/lib/passforget.ts - Forgetting a person's human-check passes when they sign a device or everything out.
// The service that keeps them (neon1-verify) can be down just then, so what is owed is written down first and tried
// again each minute until it answers.


import { newId, type User } from "@1neon/domain";
import { ConflictError, type Row } from "../store/types.ts";
import type { Kit } from "./kit.ts";


export const FORGET_PK = "PASSFORGET";
export const forgetKey = (uid: string) => ({ PK: FORGET_PK, SK: uid });
// The first try is the request's own, so the schedule waits until that one is over
const FIRST_MS = 60_000;
// Tries are spaced out during a long outage, and never further apart than this, so the pass goes soon after it ends
const MOST_MS = 15 * 60_000;
// A pass lasts 90 days, so after that there is nothing left to forget
const KEEP_S = 90 * 24 * 3600;


type Forgets = Pick<Kit, "repo"> & { d: Pick<Kit["d"], "pass"> };


// Only this ask: a sign-out made meanwhile has its own `id`, and still stands
const settle = async (repo: Kit["repo"], row: Row, next?: Partial<Row>) => {
  const guard = { version: Number(row.version), id: String(row.id) };
  await repo.table.write([next ? { put: { ...row, ...next, version: Number(row.version) + 1 }, guard } : { delete: { PK: row.PK, SK: row.SK }, guard }])
    .catch((e) => { if (!(e instanceof ConflictError)) throw e; });
};


/**
 * Write down that every pass this person's browsers hold is to be forgotten, and return the try itself. Called before the
 * sign-out, so one that fails part way still leaves the ask for the schedule. Neither half throws: a sign-out stands
 * whether or not this works. Trying again may also drop a pass given after the sign-out, which costs that browser one more check
 */
export async function owePasses({ repo, d }: Forgets, user: Pick<User, "id" | "email">): Promise<() => Promise<void>> {
  const failed = (message: string) => (e: unknown) => { console.error(JSON.stringify({ level: "error", message, name: (e as Error).name })); return false; };
  const now = Date.now();
  // One row a person: a later sign-out covers an earlier one still owed
  const row: Row = { ...forgetKey(user.id), id: newId("pf"), email: user.email, tries: 0, nextAt: now + FIRST_MS, version: 1, ttl: Math.floor(now / 1000) + KEEP_S };
  const owed = await repo.table.write([{ put: row, guard: { always: true } }]).then(() => true, failed("pass forget not queued"));
  // With the check switched off there is nobody to ask, and the row waits until it's on again
  const pass = d.pass;
  return async () => {
    if (!pass) return;
    const done = await pass.forget(user.email).then(() => true, failed("pass forget failed"));
    if (owed && done) await settle(repo, row).catch(failed("pass forget not settled"));
  };
}


/** The scheduled retry. It stops at the first failure, since the service is down for everyone, and that row waits longer
 * so one that keeps failing never holds up the rest */
export async function sweepPassForgets({ repo, d }: Forgets, opts: { deadline?: number } = {}) {
  let forgotten = 0;
  if (!d.pass) return { forgotten };
  const due = (await repo.table.query(FORGET_PK)).filter((r) => Number(r.nextAt) <= Date.now()).sort((a, b) => Number(a.nextAt) - Number(b.nextAt));
  for (const r of due) {
    if (opts.deadline !== undefined && Date.now() >= opts.deadline) break;
    const why = await d.pass.forget(String(r.email)).then(() => undefined, (e) => (e as Error).name || "Error");
    if (why) {
      const tries = Number(r.tries) + 1;
      await settle(repo, r, { tries, nextAt: Date.now() + Math.min(MOST_MS, 2 ** (tries - 1) * 60_000) });
      return { forgotten, failed: why };
    }
    await settle(repo, r);
    forgotten++;
  }
  return { forgotten };
}
