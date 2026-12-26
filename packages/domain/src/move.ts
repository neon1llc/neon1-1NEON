// packages/domain/src/move.ts - Moving work to another project of the same organization: which items may
// go, what moves with one, and what each move carries or drops. A duplicate follows the same kind rules and
// copies the same set into a project. Pure, so the API and the web app apply the same rules.


import { rankBetween } from "./rank.ts";
import type { Item } from "./model.ts";
import type { Label, Relation } from "./work.ts";


/** Work that can change projects: tasks and their kin. Everything else is a record of, or tied to, its own project */
export const MOVABLE_KINDS: ReadonlySet<string> = new Set(["task", "milestone", "risk", "check", "incident", "request"]);

/** Most writes one transaction holds; a move that needs more is refused with a way to split it */
export const MOVE_WRITES = 100;


/** Why an item of this kind stays where it is (or, for a copy, isn't copied), in the words the API and the menu use */
function whyStays(kind: string, copy = false): string {
  const end = copy ? "aren't copied" : "stay";
  switch (kind) {
    case "decision": case "option": case "proposal":
      return `Options, decisions, and proposal revisions are the record of this project's agreement, so they ${end}.`;
    case "invoice": case "payment": case "time":
      return `Invoices, payments, and hours belong to this project's billing, so they ${end}.`;
    case "change": case "purchase": case "handoff": case "signoff":
      return `Approvals, purchases, and sign-offs hold signatures for this project, so they ${end}.`;
    default:
      return copy ? "This kind of item isn't copied." : "This kind of item stays in its project.";
  }
}


/** The request kind moves only while nobody has decided it: a decision (accepted, declined, duplicate) is this project's */
const undecided = (i: Pick<Item, "kind" | "triage">) => i.kind !== "request" || !["accepted", "declined", "duplicate"].includes(i.triage?.state ?? "");


/** Why one item can't move as it stands, or undefined when it can; `copy` words the reasons for a duplicate */
export function movableProblem(i: Pick<Item, "kind" | "title" | "archivedAt" | "triage">, copy = false): string | undefined {
  if (!MOVABLE_KINDS.has(i.kind)) return whyStays(i.kind, copy);
  if (i.archivedAt) return `This item is archived. Restore it to ${copy ? "duplicate" : "move"} it.`;
  if (!undecided(i)) return copy ? "A decided request isn't copied. Ask again in the other project." : "A decided request stays in the project that decided it. Ask again in the other project.";
  return undefined;
}


/** An item and everything under it, parent first and each level in order: what moves together */
export function moveSet<T extends Pick<Item, "id" | "parentId" | "rank">>(items: readonly T[], rootId: string): T[] {
  const root = items.find((i) => i.id === rootId);
  if (!root) return [];
  const out: T[] = [root];
  const seen = new Set([root.id]);
  for (let at = 0; at < out.length && out.length <= items.length; at++) {
    const kids = items.filter((i) => i.parentId === out[at]!.id && !seen.has(i.id)).sort((a, b) => a.rank.localeCompare(b.rank));
    for (const k of kids) { seen.add(k.id); out.push(k); }
  }
  return out;
}


/** Why the item and its sub-items can't move together, naming the one that blocks it, or undefined when all can */
export function moveProblem(items: readonly Item[], rootId: string): string | undefined {
  const set = moveSet(items, rootId);
  if (!set.length) return "That item no longer exists.";
  for (const i of set) {
    const why = movableProblem(i);
    if (why) return i.id === rootId ? why : `Its sub-item "${i.title}" can't move. ${why}`;
  }
  // A request another request is marked a duplicate of would point at nothing
  const ids = new Set(set.map((i) => i.id));
  const pointed = items.find((i) => i.triage?.duplicateOf && ids.has(i.triage.duplicateOf) && !ids.has(i.id));
  if (pointed) return `"${pointed.title}" is marked a duplicate of this request, so it stays.`;
  return undefined;
}


/** The items one move takes, ready to store in the target project: their sub-items go along, the item itself leaves its
 * parent, and what only the old project knows (deliverable, part, page, carried-forward parts) is cleared. Labels
 * are replaced through `labelMap`, one the target doesn't have is dropped. They land after `lastRank` in the target,
 * in their old order */
export function movedItems(set: readonly Item[], to: { projectId: string; lastRank?: string; labelMap: ReadonlyMap<string, string>; at: string; by: string }): Item[] {
  let rank = to.lastRank ?? "";
  return set.map((i, n) => {
    rank = rankBetween(rank, "");
    // A copy has no page of its own yet, and hasn't turned into anything
    const { page: _page, became: _became, ...fields } = i.fields as Record<string, unknown>;
    void _page, void _became;
    const labelIds = [...new Set((i.labelIds ?? []).flatMap((l) => (to.labelMap.has(l) ? [to.labelMap.get(l)!] : [])))];
    const next: Item = { ...i, projectId: to.projectId, rank, labelIds, fields, version: i.version + 1, updatedAt: to.at, updatedBy: to.by };
    delete next.deliverableId;
    delete next.partId;
    delete next.carriedFrom;
    if (n === 0) delete next.parentId;
    return next;
  });
}


/** A label the move makes in the target project, with the source label it stands for */
export interface NewLabel { id: string; name: string; color: Label["color"]; parentId?: string; from: string }

/**
 * How the moved items' labels land in the target: a label with the same name there (any letter case) is used, one
 * missing is made with its color, and under its group when the group is a top-level label there or can be made. `room` is how many more
 * labels the target may hold; a label past it is dropped and counted in `lost`
 */
export function planLabels(used: readonly string[], source: readonly Label[], target: readonly Pick<Label, "id" | "name" | "parentId">[], makeId: () => string, room: number) {
  const map = new Map<string, string>();
  const make: NewLabel[] = [];
  const have = new Map(target.map((l) => [l.name.toLowerCase(), l]));
  let lost = 0;
  // The target's label for a source label: the one it has, else one made now (its group first)
  const land = (l: Label): string | undefined => {
    const found = have.get(l.name.toLowerCase());
    if (found) return found.id;
    const made = make.find((m) => m.from === l.id);
    if (made) return made.id;
    const group = l.parentId ? source.find((s) => s.id === l.parentId) : undefined;
    let parentId: string | undefined;
    if (group) {
      const g = have.get(group.name.toLowerCase());
      if (g ? !g.parentId : room - make.length > 1) parentId = g ? g.id : land(group);
    }
    if (make.length >= room) return undefined;
    const next: NewLabel = { id: makeId(), name: l.name, color: l.color, ...(parentId ? { parentId } : {}), from: l.id };
    make.push(next);
    have.set(l.name.toLowerCase(), { id: next.id, name: next.name, parentId: next.parentId });
    return next.id;
  };
  for (const id of used) {
    const l = source.find((s) => s.id === id);
    const to = l && land(l);
    if (to) map.set(id, to); else lost++;
  }
  return { map, make, lost };
}


/** What a move leaves behind: relations to items that stay are removed, relations inside the moving group go along */
export function splitRelations<R extends Pick<Relation, "from" | "to">>(relations: readonly R[], moving: ReadonlySet<string>) {
  const along: R[] = [];
  const dropped: R[] = [];
  for (const r of relations) {
    const a = moving.has(r.from), b = moving.has(r.to);
    if (a && b) along.push(r); else if (a || b) dropped.push(r);
  }
  return { along, dropped };
}


/** The activity lines, one for each project: where it went, and what stayed behind */
export function moveLines(from: string, to: string, i: Pick<Item, "title">, took: { subs: number; relations: number; labels: number }) {
  const bits = [
    took.subs ? `with ${took.subs} sub-${took.subs === 1 ? "item" : "items"}` : "",
    took.relations ? `${took.relations} ${took.relations === 1 ? "relation" : "relations"} left behind` : "",
    took.labels ? `${took.labels} ${took.labels === 1 ? "label" : "labels"} not carried` : "",
  ].filter(Boolean);
  const tail = bits.length ? ` (${bits.join(", ")})` : "";
  return { out: `${from}: moved "${i.title}" to ${to}${tail}`, in: `${to}: moved "${i.title}" here from ${from}${tail}` };
}



/** Why the item and its sub-items can't be duplicated together, naming the one that blocks it, or undefined when all can */
export function duplicateProblem(items: readonly Item[], rootId: string): string | undefined {
  const set = moveSet(items, rootId);
  if (!set.length) return "That item no longer exists.";
  for (const i of set) {
    const why = movableProblem(i, true);
    if (why) return i.id === rootId ? why : `Its sub-item "${i.title}" can't be copied. ${why}`;
  }
  return undefined;
}


/**
 * The copy of an item and everything under it, ready to store in the target project: new ids (`makeId`), the copy
 * of each sub-item under the copy of its parent, the top copy parentless. Labels go through `labelMap` as in a
 * move. What belongs to the original's progress or its old project is cleared: status starts again as open, hours
 * logged are zero, a request is pending again, and deliverable, part, and page are dropped; dates and the assignee
 * stay. They land after `lastRank` (and before `before`, when the copy sits beside its original), in their order
 */
export function duplicatedItems(set: readonly Item[], to: { projectId: string; lastRank?: string; before?: string; labelMap: ReadonlyMap<string, string>; makeId: () => string; at: string; by: string }): Item[] {
  const ids = new Map(set.map((i) => [i.id, to.makeId()]));
  let rank = to.lastRank ?? "";
  return set.map((i, n) => {
    rank = rankBetween(rank, to.before ?? "");
    const { page: _page, ...fields } = i.fields as Record<string, unknown>;
    void _page;
    const labelIds = [...new Set((i.labelIds ?? []).flatMap((l) => (to.labelMap.has(l) ? [to.labelMap.get(l)!] : [])))];
    const next: Item = { ...i, id: ids.get(i.id)!, projectId: to.projectId, rank, status: "open", labelIds, fields, version: 1, createdAt: to.at, updatedAt: to.at, updatedBy: to.by };
    for (const k of ["deliverableId", "partId", "carriedFrom", "completedAt", "archivedAt", "triage", "parentId"] as const) delete next[k];
    if (n > 0 && i.parentId && ids.has(i.parentId)) next.parentId = ids.get(i.parentId)!;
    if (i.loggedHours !== undefined) next.loggedHours = 0;
    return next;
  });
}


/** The activity lines, one for each project: where the copy went, and where it came from */
export function duplicateLines(from: string, to: string, i: Pick<Item, "title">) {
  return from === to
    ? { out: `${from}: duplicated "${i.title}"`, in: undefined }
    : { out: `${from}: duplicated "${i.title}" to ${to}`, in: `${to}: duplicated from ${from}: "${i.title}"` };
}
