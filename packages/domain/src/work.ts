// packages/domain/src/work.ts - Planning on work items, after Plane's project model: priority, dates,
// sub-items with roll-up, hours, intake triage, and archive. The rules are pure so the API and the web
// app apply the same ones.


import { RECORD_KINDS, isFinished, type Item, type Priority, type TriageState } from "./model.ts";


/** Priorities from most to least urgent; the order sorts and groups them */
export const PRIORITY_ORDER: readonly Priority[] = ["urgent", "high", "medium", "low", "none"];


/** An item's priority; rows stored before priorities existed read as none */
export const priorityOf = (i: Pick<Item, "priority">): Priority => i.priority ?? "none";


/** Records (decisions, invoices, hours...) are not work to plan, so they take none of these fields */
export const isPlannable = (kind: string) => !RECORD_KINDS.has(kind);


/** Work still to do: planned work that isn't done, cancelled, or put away. Cancelled is never open */
export function isOpenWork(i: Pick<Item, "kind" | "status" | "archivedAt">): boolean {
  return isPlannable(i.kind) && !isFinished(i.status) && !i.archivedAt;
}


/** Open work past its due date. Cancelled and archived work is never overdue */
export const isOverdue = (i: Pick<Item, "kind" | "status" | "archivedAt" | "dueDate">, today: string) => isOpenWork(i) && Boolean(i.dueDate) && i.dueDate! < today;


/** Why a start date can't stand with a due date, or undefined when they agree or one is missing */
export function datesProblem(startDate: string | undefined | null, dueDate: string | undefined | null): string | undefined {
  return startDate && dueDate && startDate > dueDate ? "The start date can't be after the due date." : undefined;
}


// --- Sub-items ------------------------------------------------------------------

/** How many levels of sub-items an item may sit under, counting the top one */
export const MAX_DEPTH = 5;


type Node = Pick<Item, "id" | "kind" | "status" | "parentId" | "estimateHours" | "loggedHours">;


/** Each item's children, by parent. A parent that isn't in the list leaves its children at the top */
function childrenOf<T extends Node>(items: readonly T[]): Map<string, T[]> {
  const ids = new Set(items.map((i) => i.id));
  const out = new Map<string, T[]>();
  for (const i of items) if (i.parentId && ids.has(i.parentId)) out.set(i.parentId, [...(out.get(i.parentId) ?? []), i]);
  return out;
}


/** Levels from the item up to the top, itself included. Stops at a loop, which can't be stored */
function depthOf(items: ReadonlyMap<string, Node>, id: string): number {
  const seen = new Set<string>();
  let n = 0;
  for (let at = items.get(id); at && !seen.has(at.id); at = at.parentId ? items.get(at.parentId) : undefined) {
    seen.add(at.id);
    n++;
  }
  return n;
}


/** Levels in the subtree under the item, itself included */
function heightOf(kids: ReadonlyMap<string, Node[]>, id: string, seen = new Set<string>()): number {
  if (seen.has(id)) return 0;
  seen.add(id);
  return 1 + Math.max(0, ...(kids.get(id) ?? []).map((k) => heightOf(kids, k.id, seen)));
}


/**
 * Why `parentId` can't be the parent of `itemId` (undefined for an item not yet made), or undefined
 * when it can: the parent is in the project, is work and not a record, isn't the item or anything under
 * it (no loops), and the tree stays within MAX_DEPTH
 */
export function parentProblem(items: readonly (Node & { id: string })[], itemId: string | undefined, parentId: string): string | undefined {
  const byId = new Map(items.map((i) => [i.id, i]));
  const parent = byId.get(parentId);
  if (!parent) return "That parent is not in this project.";
  if (!isPlannable(parent.kind)) return "A record can't have sub-items.";
  if (itemId === undefined) return depthOf(byId, parentId) + 1 > MAX_DEPTH ? `Sub-items go ${MAX_DEPTH} levels deep at most.` : undefined;
  const self = byId.get(itemId);
  if (self && !isPlannable(self.kind)) return "A record can't be a sub-item.";
  if (itemId === parentId) return "An item can't be its own parent.";
  // Walking up from the parent must never meet the item: that would make a loop
  for (let at: Node | undefined = parent, hops = 0; at && hops <= items.length; at = at.parentId ? byId.get(at.parentId) : undefined, hops++) {
    if (at.id === itemId) return "That would make a loop: the parent is already under this item.";
  }
  return depthOf(byId, parentId) + heightOf(childrenOf(items), itemId) > MAX_DEPTH ? `Sub-items go ${MAX_DEPTH} levels deep at most.` : undefined;
}


/** What an item adds up to with everything under it */
export interface Rollup {
  // Leaf sub-items finished, and all counted (cancelled ones are left out); percent is undefined with none to count
  done: number;
  total: number;
  percent: number | undefined;
  // Hours on the item and everything under it. Cancelled work keeps the hours already logged but no longer counts toward the estimate
  estimateHours: number;
  loggedHours: number;
}


/**
 * Progress and hours for every plannable item, each counting its own and all of its descendants'. An
 * option is a parent like any other, so its sub-items' hours roll up to the proposal option. An item with
 * no sub-items has no progress of its own (percent is undefined)
 */
export function rollups(items: readonly Node[]): Map<string, Rollup> {
  const kids = childrenOf(items);
  // What each subtree holds: its finished and counted leaves, and its hours
  type Sum = { done: number; total: number; estimateHours: number; loggedHours: number };
  const sums = new Map<string, Sum>();
  const walk = (i: Node, path: ReadonlySet<string>): Sum => {
    const known = sums.get(i.id);
    if (known) return known;
    const sub = path.has(i.id) ? [] : (kids.get(i.id) ?? []).map((k) => walk(k, new Set([...path, i.id])));
    const counted = i.status !== "cancelled" && isPlannable(i.kind);
    const sum = {
      done: sub.length ? sub.reduce((a, r) => a + r.done, 0) : counted && i.status === "done" ? 1 : 0,
      total: sub.length ? sub.reduce((a, r) => a + r.total, 0) : counted ? 1 : 0,
      estimateHours: (i.status === "cancelled" ? 0 : (i.estimateHours ?? 0)) + sub.reduce((a, r) => a + r.estimateHours, 0),
      loggedHours: (i.loggedHours ?? 0) + sub.reduce((a, r) => a + r.loggedHours, 0),
    };
    sums.set(i.id, sum);
    return sum;
  };
  const out = new Map<string, Rollup>();
  for (const i of items) {
    if (!isPlannable(i.kind)) continue;
    const s = walk(i, new Set());
    const parent = kids.has(i.id);
    out.set(i.id, { done: parent ? s.done : 0, total: parent ? s.total : 0, percent: parent && s.total ? Math.round((100 * s.done) / s.total) : undefined, estimateHours: s.estimateHours, loggedHours: s.loggedHours });
  }
  return out;
}


// --- Intake triage ----------------------------------------------------------------

/** Where a request stands today. A snooze that has reached its date reads as pending again; items that
 * aren't requests have no triage */
export function triageOf(i: Pick<Item, "kind" | "triage">, today: string): TriageState | undefined {
  if (i.kind !== "request") return undefined;
  const t = i.triage;
  if (!t) return "pending";
  return t.state === "snoozed" && (!t.until || t.until <= today) ? "pending" : t.state;
}


/** Why a triage choice can't be recorded, or undefined when it can. `others` are the project's other requests */
export function triageProblem(
  item: Pick<Item, "id" | "kind">,
  input: { state: TriageState; until?: string; duplicateOf?: string },
  others: readonly Pick<Item, "id" | "kind" | "triage">[],
  today: string,
): string | undefined {
  if (item.kind !== "request") return "Only requests are triaged.";
  if (input.state === "snoozed") {
    if (!input.until) return "Say the day a snoozed request comes back.";
    if (input.until <= today) return "A snooze must end after today.";
  } else if (input.until) return "Only a snoozed request has a day it comes back.";
  if (input.state === "duplicate") {
    if (!input.duplicateOf) return "Say which request this repeats.";
    if (input.duplicateOf === item.id) return "A request can't repeat itself.";
    const of = others.find((o) => o.id === input.duplicateOf);
    if (!of || of.kind !== "request") return "That request is not in this project.";
    // The original must stand on its own, or a chain of repeats could loop back
    if (of.triage?.state === "duplicate") return "That request is itself a duplicate. Point to the original.";
  } else if (input.duplicateOf) return "Only a duplicate names the request it repeats.";
  return undefined;
}


// --- Archive ----------------------------------------------------------------------

/** Why an item can't be put away, or undefined when it can: only finished work, never a record */
export function archiveProblem(i: Pick<Item, "kind" | "status" | "archivedAt">): string | undefined {
  if (i.archivedAt) return "This item is already archived.";
  if (!isPlannable(i.kind)) return "Records are kept in view. They can't be archived.";
  if (!isFinished(i.status)) return "Only done or cancelled work can be archived.";
  return undefined;
}
