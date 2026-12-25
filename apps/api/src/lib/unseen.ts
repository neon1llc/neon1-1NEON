// apps/api/src/lib/unseen.ts - What was said or done on an invoice before the client could see it stays neon1's, after
// it's issued and after its draft is deleted. Every read that could show a client those records goes through here.

import { saidOnDraft, type AuditEvent, type Item } from "@1neon/domain";
import type { Repo } from "../store/repo.ts";
import { THREAD } from "./reply.ts";


// A record on an item, and when. `invoice` marks one that only an invoice can have
export type OnItem = { id: string; at: string; key?: string | undefined; invoice?: boolean };

/** The record an audit event is about, if it's one that could be on a draft */
export const eventOnItem = (e: Pick<AuditEvent, "action" | "target" | "at" | "summary">): OnItem | undefined =>
  e.action === "invoice.opened" ? { id: e.target, at: e.at, invoice: true }
  : e.action === "comment.created" ? { id: e.target, at: e.at, key: /^([A-Z][A-Z0-9]*-\d+):/.exec(e.summary)?.[1] }
  : undefined;

/**
 * The rows a client may have. A record on a draft, or from before its invoice was issued, is dropped. One whose item is
 * gone is kept only when the trail shows the item was something else, since only an unissued invoice can be deleted
 */
export async function shownToClient<T>(repo: Repo, tid: string, rows: T[], of: (row: T) => OnItem | undefined): Promise<T[]> {
  const asked = rows.map(of);
  const wanted = asked.filter((x) => x !== undefined && x.id !== THREAD) as OnItem[];
  if (!wanted.length) return rows;
  const items = new Map<string, Item>(), read = new Set<string>();
  const projects = [...(await repo.listProjects(tid)), ...(await repo.listTrashedProjects(tid))];
  const load = async (list: typeof projects) => {
    const fresh = list.filter((p) => !read.has(p.id));
    fresh.forEach((p) => read.add(p.id));
    for (const i of (await Promise.all(fresh.map((p) => repo.listItems(tid, p.id)))).flat()) items.set(i.id, i);
  };
  // The projects the records name first, and the rest only for what isn't there
  const keys = new Set(wanted.map((x) => x.key));
  await load(projects.filter((p) => keys.has(p.key)));
  if (wanted.some((x) => !items.has(x.id))) await load(projects);
  const gone = wanted.some((x) => !x.invoice && !items.has(x.id))
    ? new Set((await repo.listAllAudit(tid)).filter((e) => e.action.endsWith(".deleted") && e.action !== "invoice.deleted").map((e) => e.target))
    : new Set<string>();
  return rows.filter((_, n) => {
    const x = asked[n];
    if (!x || x.id === THREAD) return true;
    const item = items.get(x.id);
    return item ? !saidOnDraft(item, x.at) : !x.invoice && gone.has(x.id);
  });
}
