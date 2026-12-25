// apps/api/src/store/seen.ts - What a client may see. A draft invoice and a draft option are neon1's working copies:
// they, what was said or done on them before they were the client's, and anything naming them aren't there for a client

import { neon1Only, ProposalFields, saidOnDraft, unshared, withheldAt, type AuditEvent, type Item, type Relation } from "@1neon/domain";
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


const itemsOf = (repo: Repo, viewer: Viewer, tid: string) => once(viewer, `items:${tid}`, async () => {
  const projects = await repo.raw.listProjectsWithTrash(tid);
  const all = (await Promise.all(projects.map(async (p) => [...(await projectItems(repo, viewer, tid, p.id)).values()]))).flat();
  const relations = (await Promise.all(projects.map((p) => repo.raw.listRelations(tid, p.id)))).flat();
  const items = new Map<string, Item>(all.map((i) => [i.id, i]));
  return {
    items,
    relations: new Map<string, Relation>(relations.map((r) => [r.id, r])),
    // What an issued proposal carried was the client's to see, whatever became of the option
    issued: new Set(all.flatMap((i) => (i.kind === "proposal" ? ProposalFields.parse(i.fields).snapshot.options.map((o) => o.id) : []))),
  };
});

/** Said or done at `at`, was this still neon1's? */
const before = (item: Item, at: string) => saidOnDraft(item, at) || withheldAt(item, at);

/** Items and relations carry these first letters (newId), so other records need no reads to judge */
const namesWork = (e: AuditEvent) => Boolean(e.target?.startsWith("i")) || e.action.startsWith("relation.");

export async function seenEvents(repo: Repo, viewer: Viewer, tid: string, only?: AuditEvent): Promise<(e: AuditEvent) => boolean> {
  if (only && !namesWork(only)) return (e) => !neon1Only(e.action);
  const { items, relations, issued } = await itemsOf(repo, viewer, tid);
  const shown = (id: string) => { const i = items.get(id); return Boolean(i && !unshared(i)); };
  return (e) => {
    if (neon1Only(e.action)) return false;
    if (e.action.startsWith("relation.")) {
      const r = relations.get(e.target);
      // A line naming an option while it was neon1's carries what it was called then
    const open = (id: string) => shown(id) && !(items.get(id) && withheldAt(items.get(id)!, e.at));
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

export async function seenComments(repo: Repo, viewer: Viewer, tid: string, comments: Comment[]): Promise<Comment[]> {
  const { items, issued } = await itemsOf(repo, viewer, tid);
  const gone = comments.some((c) => c.itemId !== THREAD && !items.has(c.itemId));
  // The client's own words stay theirs after the item goes; neon1's stay when the item was never a draft's to hide
  const [members, deleted] = gone ? await once(viewer, `gone:${tid}`, async () => Promise.all([
    repo.raw.listMembers(tid).then((m) => new Set(m.filter((x) => !viewer.operators.includes(x.email.toLowerCase())).map((x) => x.userId))),
    repo.raw.listAllAudit(tid).then((x) => new Set(x.filter((e) => e.action.endsWith(".deleted") && !/^(invoice|option)\./.test(e.action)).map((e) => e.target))),
  ])) : [new Set<string>(), new Set<string>()];
  // Comments from before the mark: the audit line written with one says when it went on a draft
  const unmarked = comments.some((c) => c.neon1 === undefined && /^(option|invoice)$/.test(items.get(c.itemId)?.kind ?? ""));
  const drafted = unmarked ? await once(viewer, `drafted:${tid}`, () => repo.raw.listAllAudit(tid).then((x) => x.filter((e) => e.action === "comment.drafted"))) : [];
  const onDraft = (c: Comment) => drafted.some((e) => e.target === c.itemId && e.actorId === c.authorId && Math.abs(Date.parse(e.at) - Date.parse(c.at)) < 2_000);
  return comments.filter((c) => {
    if (c.neon1) return false;
    if (c.itemId === THREAD) return true;
    const item = items.get(c.itemId);
    if (item) return !unshared(item) && (c.neon1 === false || (!before(item, c.at) && !onDraft(c)));
    return members.has(c.authorId) || issued.has(c.itemId) || deleted.has(c.itemId);
  });
}

/** A moved item can leave a reference behind. Check the whole organization on a miss, including Trash */
export async function hiddenIds(repo: Repo, viewer: Viewer, tid: string, pid: string | undefined, ids: string[]): Promise<Set<string>> {
  if (!ids.length) return new Set();
  const local = pid ? await projectItems(repo, viewer, tid, pid) : undefined;
  const items = local && ids.every((id) => local.has(id)) ? local : (await itemsOf(repo, viewer, tid)).items;
  return new Set(ids.filter((id) => {
    const item = items.get(id);
    return item && unshared(item);
  }));
}
