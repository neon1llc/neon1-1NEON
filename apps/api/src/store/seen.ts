// apps/api/src/store/seen.ts - What a client may see. A draft invoice and a draft option are neon1's working copies:
// they, what was said or done on them before they were the client's, and anything naming them aren't there for a client

import { neon1Only, ProposalFields, saidOnDraft, unshared, withheldAt, type AuditEvent, type Item, type Project, type Relation } from "@1neon/domain";
import type { Viewer } from "../lib/viewer.ts";
import { THREAD } from "../lib/reply.ts";
import type { Comment, Repo } from "./repo.ts";


// Actions that carry an item's own words, so they aren't shown once the item is gone: what was neon1's went with it.
// What an issued proposal carried stays in the proposal
const GONE_WITH_ITEM = /^(option|comment|item)\.|^invoice\.opened$|\.assigned$/;

// Money held on, or refused by, the client's own card is theirs to know, even while the invoice is still a draft
const THEIR_MONEY = /^payment\./;

/** Read once per request, past the viewer's own filter (`raw` is the repo's unfiltered read) */
function once<T>(viewer: Viewer, key: string, read: () => Promise<T>): Promise<T> {
  let found = viewer.seen.get(key) as Promise<T> | undefined;
  if (!found) viewer.seen.set(key, (found = read()));
  return found;
}

// A client read can ask for the items, files and editing markers at once. All three need the same draft state
const projectItems = (repo: Repo, viewer: Viewer, tid: string, pid: string) => once(viewer, `items:${tid}:${pid}`, async () =>
  new Map((await repo.raw.listItems(tid, pid)).map((i) => [i.id, i])));


/** Keep the unfiltered index private and give callers their own sortable list */
export async function seenItems(repo: Repo, viewer: Viewer, tid: string, pid: string) {
  return [...(await projectItems(repo, viewer, tid, pid)).values()].filter((i) => !unshared(i));
}


/** The bell needs the same project list for visibility and links. Only visibility includes Trash */
export const projectsWithTrash = (repo: Repo, viewer: Viewer, tid: string): Promise<Project[]> =>
  once(viewer, `projects:${tid}`, () => repo.raw.listProjectsWithTrash(tid));


const itemsOf = (repo: Repo, viewer: Viewer, tid: string) => once(viewer, `items:${tid}`, async () => {
  const projects = await projectsWithTrash(repo, viewer, tid);
  const maps = await Promise.all(projects.map((p) => projectItems(repo, viewer, tid, p.id)));
  return new Map(maps.flatMap((m) => [...m]));
});


const projectRelations = (repo: Repo, viewer: Viewer, tid: string, pid: string) => once(viewer, `relations:${tid}:${pid}`, async () =>
  new Map((await repo.raw.listRelations(tid, pid)).map((r) => [r.id, r])));


/** Said or done at `at`, was this still neon1's? */
const before = (item: Item, at: string) => saidOnDraft(item, at) || withheldAt(item, at);

/** Items and relations carry these first letters (newId), so other records need no reads to judge */
const namesWork = (e: AuditEvent) => Boolean(e.target?.startsWith("i")) || e.action.startsWith("relation.");


// The leading project key is only a hint. A move can leave an old key on an event, so a miss needs
// the organization-wide lookup before we can decide that an item or a relation is gone
async function eventWork(repo: Repo, viewer: Viewer, tid: string, events: AuditEvent[]) {
  const items = new Map<string, Item>();
  const relations = new Map<string, Relation>();
  const work = events.filter((e) => !neon1Only(e.action) && !THEIR_MONEY.test(e.action) &&
    (namesWork(e) || GONE_WITH_ITEM.test(e.action) || e.action.startsWith("invoice.")));
  if (!work.length) return { items, relations };
  const projects = await projectsWithTrash(repo, viewer, tid);
  const byKey = new Map(projects.map((p) => [p.key, p.id]));
  const pidOf = (e: AuditEvent) => byKey.get(/^([A-Z][A-Z0-9]*-\d+):/.exec(e.summary)?.[1] ?? "");
  const links = work.filter((e) => e.action.startsWith("relation."));
  const ids = new Set(work.map(pidOf));
  const linked = new Set(links.map(pidOf));
  await Promise.all([...ids].map(async (pid) => {
    if (!pid) return;
    const local = await projectItems(repo, viewer, tid, pid);
    for (const [id, item] of local) items.set(id, item);
    if (linked.has(pid)) for (const [id, r] of await projectRelations(repo, viewer, tid, pid)) relations.set(id, r);
  }));
  if (links.some((e) => !relations.has(e.target))) {
    const all = await Promise.all(projects.map((p) => projectRelations(repo, viewer, tid, p.id)));
    for (const map of all) for (const [id, r] of map) relations.set(id, r);
  }
  const missing = work.some((e) => {
    if (!e.action.startsWith("relation.")) return !items.has(e.target);
    const r = relations.get(e.target);
    return r && (!items.has(r.from) || !items.has(r.to));
  });
  return { items: missing ? await itemsOf(repo, viewer, tid) : items, relations };
}


/** Check a page before counting visible events toward the limit. The outbox checks a single notice */
export async function seenEvents(repo: Repo, viewer: Viewer, tid: string, batch: AuditEvent | AuditEvent[]): Promise<(e: AuditEvent) => boolean> {
  if (!Array.isArray(batch) && !namesWork(batch)) return (e) => !neon1Only(e.action);
  const { items, relations } = await eventWork(repo, viewer, tid, Array.isArray(batch) ? batch : [batch]);
  return (e) => {
    if (neon1Only(e.action)) return false;
    if (e.action.startsWith("relation.")) {
      const r = relations.get(e.target);
      // A line naming an option while it was neon1's carries what it was called then
      const open = (id: string) => {
        const item = items.get(id);
        return item && !unshared(item) && !withheldAt(item, e.at);
      };
      return Boolean(r && open(r.from) && open(r.to));
    }
    const item = items.get(e.target);
    if (!item) return !GONE_WITH_ITEM.test(e.action);
    if (THEIR_MONEY.test(e.action)) return true;
    // Everything on an option from a stretch when it was neon1's, whatever the line is called
    if (item.kind === "option" && withheldAt(item, e.at)) return false;
    return !unshared(item) && !(/^(comment|option)\.|^invoice\.opened$/.test(e.action) && before(item, e.at));
  };
}


const allAudit = (repo: Repo, viewer: Viewer, tid: string) => once(viewer, `audit:${tid}`, () => repo.raw.listAllAudit(tid));


/** History exports also need the unfiltered audit to decide which comments belong to the client */
export async function seenAudit(repo: Repo, viewer: Viewer, tid: string) {
  const all = await allAudit(repo, viewer, tid);
  return all.filter(await seenEvents(repo, viewer, tid, all));
}


const DRAFT_WINDOW_MS = 2_000;


/** Only a missing item needs the proposal and deletion history of the whole organization */
export async function seenComments(repo: Repo, viewer: Viewer, tid: string, pid: string, comments: Comment[]): Promise<Comment[]> {
  const ids = comments.filter((c) => !c.neon1 && c.itemId !== THREAD).map((c) => c.itemId);
  if (!ids.length) return comments.filter((c) => !c.neon1);
  const items = await referencedItems(repo, viewer, tid, pid, ids);
  const gone = ids.some((id) => !items.has(id));
  // What an issued proposal carried was the client's to see, whatever became of the option
  const issued = gone ? await once(viewer, `issued:${tid}`, async () => {
    const first = new Map<string, string>();
    for (const i of items.values()) if (i.kind === "proposal") {
      const f = ProposalFields.parse(i.fields);
      for (const o of f.snapshot.options) if (f.issuedAt < (first.get(o.id) ?? "~")) first.set(o.id, f.issuedAt);
    }
    return first;
  }) : new Map<string, string>();
  // The client's own words stay theirs after the item goes; neon1's stay when the item was never a draft's to hide
  const members = gone ? await once(viewer, `members:${tid}`, () =>
    repo.raw.listMembers(tid).then((m) => new Set(m.filter((x) => !viewer.operators.includes(x.email.toLowerCase())).map((x) => x.userId)))) : new Set<string>();
  // On an option that went, what neon1 wrote before the proposal carrying it was issued was said on a draft
  const carried = (c: Comment) => issued.has(c.itemId) && (c.neon1 === false || c.at >= issued.get(c.itemId)!);
  // Only the whole trail says what a missing item was, so it's read only when nothing cheaper settles it
  const asks = comments.some((c) => !c.neon1 && c.itemId !== THREAD && !items.has(c.itemId) && !members.has(c.authorId) && !issued.has(c.itemId));
  const deleted = asks ? await once(viewer, `deleted:${tid}`, () =>
    allAudit(repo, viewer, tid).then((x) => new Set(x.filter((e) => e.action.endsWith(".deleted") && !/^(invoice|option)\./.test(e.action)).map((e) => e.target)))) : new Set<string>();
  // Comments from before the mark: the audit line written with one says when it went on a draft
  const times = comments.flatMap((c) => {
    const item = items.get(c.itemId);
    if (c.neon1 !== undefined || c.itemId === THREAD) return [];
    return (item ? (item.kind === "option" || item.kind === "invoice") && !before(item, c.at) : !members.has(c.authorId) && carried(c)) ? [Date.parse(c.at)] : [];
  });
  const history = !times.length ? [] : viewer.seen.has(`audit:${tid}`)
    ? await allAudit(repo, viewer, tid) : await repo.raw.auditNear(tid, times, DRAFT_WINDOW_MS);
  const drafted = history.filter((e) => e.action === "comment.drafted");
  const onDraft = (c: Comment) => drafted.some((e) => e.target === c.itemId && e.actorId === c.authorId && Math.abs(Date.parse(e.at) - Date.parse(c.at)) < DRAFT_WINDOW_MS);
  return comments.filter((c) => {
    if (c.neon1) return false;
    if (c.itemId === THREAD) return true;
    const item = items.get(c.itemId);
    if (item) return !unshared(item) && (c.neon1 === false || (!before(item, c.at) && !onDraft(c)));
    return members.has(c.authorId) || (carried(c) && (c.neon1 === false || !onDraft(c))) || deleted.has(c.itemId);
  });
}

/** A moved item can leave a reference behind. Check the whole organization on a miss, including Trash */
async function referencedItems(repo: Repo, viewer: Viewer, tid: string, pid: string | undefined, ids: string[]) {
  const local = pid ? await projectItems(repo, viewer, tid, pid) : undefined;
  return local && ids.every((id) => local.has(id)) ? local : itemsOf(repo, viewer, tid);
}


/** Files, edit markers and relations can point at drafts without carrying the item's own status */
export async function hiddenIds(repo: Repo, viewer: Viewer, tid: string, pid: string | undefined, ids: string[]): Promise<Set<string>> {
  if (!ids.length) return new Set();
  const items = await referencedItems(repo, viewer, tid, pid, ids);
  return new Set(ids.filter((id) => {
    const item = items.get(id);
    return item && unshared(item);
  }));
}
