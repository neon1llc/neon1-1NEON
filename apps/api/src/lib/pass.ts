// apps/api/src/lib/pass.ts - A timed pass over every organization, done once an hour or once a day. The scheduled
// function has 28 seconds, so a pass can be cut short. Its row then says where it stopped, and the next minute's run
// goes on from there: a pass counts as done only after its last organization.
import type { Tenant } from "@1neon/domain";
import type { Repo } from "../store/repo.ts";
import { isSettled, settledUntil } from "./orgwork.ts";
import { ConflictError, type Row } from "../store/types.ts";

/** How a scheduled pass is run: for one organization alone (dev's test clock), or until a moment */
export interface PassOpts {
  only?: Tenant;
  /** No new organization starts after this (epoch ms) */
  deadline?: number;
}

/** What kind of pass it is. `mails` is for one that emails people before it records that it did */
interface PassKind {
  mails?: boolean;
  keepDays?: number;
}

/** One pass under way. `each` is read to its end by the caller; leaving it early keeps the place */
export interface Pass {
  each(): AsyncGenerator<Tenant, void>;
}

// Longer than the function may run, so nobody takes over a pass that is still going
const LEASE_MS = 60_000;
// A daily pass's id is asked for until midnight
const DONE_MS = 24 * 60 * 60_000;

/**
 * Take the pass named `id` (its name and its hour or day), or nothing when it's done or another run has it. A run that
 * died leaves its lease to run out. The organization it was on is done again, unless the pass `mails`: then it waits for the
 * next hour or day, so nobody gets the same email twice within minutes
 */
export async function takePass(repo: Repo, id: string, at: Date, opts: PassOpts = {}, { mails = false, keepDays = 2 }: PassKind = {}): Promise<Pass | undefined> {
  // One organization on its own clock: no claim, and no read of the others
  if (opts.only) return { each: () => repo.eachTenant(opts.only) };
  const deadline = opts.deadline ?? Infinity;
  if (Date.now() >= deadline || isSettled(repo, id)) return undefined;
  const key = { PK: "CONFIG", SK: id };
  const was = await repo.table.get(key.PK, key.SK);
  // Done stays done, so this process needn't ask again each minute until the hour or day is over
  const finished = () => settledUntil(repo, id, Date.now() + DONE_MS);
  if (was && was.state !== "running") finished();
  // A row without a state was written before passes kept their place, and means done
  if (was && (was.state !== "running" || Number(was.leaseUntil) > Date.now())) return undefined;
  if (was && !was.released) console.error(JSON.stringify({ level: "error", message: "scheduled pass died and is taken over", pass: id, after: was.after }));
  let row: Row = { ...key, state: "running", leaseUntil: Date.now() + LEASE_MS, after: (!was?.released && was?.on) || (was?.after ?? ""), version: Number(was?.version ?? 0) + 1, ttl: Math.floor(at.getTime() / 1000) + keepDays * 86_400 };
  // Another run took it first
  const taken = await repo.table.write([{ put: row, guard: was ? { version: Number(was.version) } : { create: true } }]).then(() => true, (e) => { if (e instanceof ConflictError) return false; throw e; });
  if (!taken) return undefined;
  // False when this run outlived its lease and another took over: the row is theirs
  const save = async (next: Partial<Row>) => {
    const to = { ...row, ...next, version: Number(row.version) + 1 };
    return repo.table.write([{ put: to, guard: { version: Number(row.version) } }]).then(() => { row = to; return true; }, (e) => { if (e instanceof ConflictError) return false; throw e; });
  };
  return {
    async *each() {
      let after = String(row.after), done = false;
      try {
        for await (const t of repo.eachTenant(undefined, after)) {
          if (Date.now() >= deadline) return;
          if (mails && !(await save({ on: t.id, leaseUntil: Date.now() + LEASE_MS }))) return;
          yield t;
          after = t.id;
        }
        done = true;
      } finally {
        if (await save(done ? { state: "done", after } : { after, released: true, leaseUntil: 0 }) && done) finished();
      }
    },
  };
}
