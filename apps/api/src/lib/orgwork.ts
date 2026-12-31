// apps/api/src/lib/orgwork.ts - An organization's projects and items for the timed passes. Several passes an hour ask the
// same questions of the same records, so one copy is kept and used again until something in the organization is saved.


import type { Item, Project } from "@1neon/domain";
import type { Repo } from "../store/repo.ts";


/** What a pass reads. Shared between passes, so nobody changes it in place */
export interface OrgWork {
  readonly projects: readonly Project[];
  items(pid: string): Promise<readonly Item[]>;
}

interface Kept { rev: string; at: number; size: number; work: OrgWork }

// A save whose mark was lost (store/dynamo.ts) is noticed this late at the most
const KEEP_MS = 6 * 60 * 60_000;
// Young enough to act on: about one run of the passes
const FRESH_MS = 2 * 60_000;
// During a deploy the version before can still be finishing a save, and one from before the marks changes none. What a
// new process reads this early isn't used again. No request runs longer than 28 seconds (infra/modules/api/functions.tf)
const SETTLING_MS = 2 * 60_000;
const started = Date.now();
// Records held across organizations, about 100 MB. The passes go round in order, so making room by dropping the oldest
// would drop each one just before its turn: past this, the rest are read each time
const MOST = 60_000;

const kept = new WeakMap<object, { orgs: Map<string, Kept>; size: number }>();


/**
 * `fresh` before anything is sent, charged, or suspended on the answer. Without it the copy may be hours old, checked
 * against the organization's mark: enough to see that there's nothing to do
 */
export async function orgWork(repo: Repo, tid: string, { fresh = false } = {}): Promise<OrgWork> {
  let all = kept.get(repo.table);
  if (!all) kept.set(repo.table, (all = { orgs: new Map(), size: 0 }));
  const store = all;
  const rev = await repo.table.rev(tid);
  const had = store.orgs.get(tid);
  if (had && had.rev === rev && had.at - started >= SETTLING_MS && Date.now() - had.at < (fresh ? FRESH_MS : KEEP_MS)) return had.work;
  if (had) {
    store.orgs.delete(tid);
    store.size -= had.size;
  }
  const projects = await repo.listProjects(tid);
  const items = new Map<string, Promise<readonly Item[]>>();
  const entry: Kept = { rev, at: Date.now(), size: projects.length, work: {
    projects,
    items(pid) {
      let list = items.get(pid);
      if (!list) {
        list = repo.listItems(tid, pid).then((found) => {
          if (store.orgs.get(tid) === entry) store.size += found.length;
          entry.size += found.length;
          return found;
        });
        // A failed read is tried again by the next one who asks
        list.catch(() => items.delete(pid));
        items.set(pid, list);
      }
      return list;
    },
  } };
  if (store.size < MOST) {
    store.orgs.set(tid, entry);
    store.size += entry.size;
  }
  return entry.work;
}


// --- Done already ---------------------------------------------------------------

const done = new WeakMap<object, Map<string, number>>();

/** Remember that nothing is left to do for `id` until `until` (epoch ms), so each minute's run needn't ask the table */
export function settledUntil(repo: Repo, id: string, until: number) {
  let ids = done.get(repo.table);
  if (!ids) done.set(repo.table, (ids = new Map()));
  for (const [k, end] of ids) if (end <= Date.now()) ids.delete(k);
  ids.set(id, until);
}

export const isSettled = (repo: Repo, id: string) => (done.get(repo.table)?.get(id) ?? 0) > Date.now();
