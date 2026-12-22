// packages/domain/src/work.ts - Planning on work items, after Plane's project model: priority, dates,
// sub-items with roll-up, hours, intake triage, archive, deliverables, and parts. The rules are pure so the API and the web
// app apply the same ones.


import { z } from "zod";
import { ItemKind, Priority, RECORD_KINDS, TriageState, id, isFinished, isoDate, versioned, type Item } from "./model.ts";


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


/** The day a project's due dates are read against: today, or the day work paused or ended, since the agreement
 * stops the clock then. Work late before the pause stays late; nothing falls late while it lasts */
export const clockDay = (p: { paused?: { at: string }; ended?: { at: string } }, today: string) => {
  const stop = (p.ended ?? p.paused)?.at.slice(0, 10);
  return stop && stop < today ? stop : today;
};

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


// --- Labels -----------------------------------------------------------------------

/** A label's color is one of the portal's own status and layer tokens (app.css), never a free color, so
 * it stays readable in every theme */
export const LabelColor = z.enum(["red", "amber", "ok", "info", "l1", "l2", "l3", "l4"]);
export type LabelColor = z.infer<typeof LabelColor>;


/** A project's label. A label with a parent sits under it as a group; groups go one level deep */
export const Label = z.object({
  tenantId: id,
  projectId: id,
  id: id,
  name: z.string().trim().min(1).max(40),
  color: LabelColor,
  parentId: id.optional(),
  ...versioned,
});
export type Label = z.infer<typeof Label>;


/** Why a label can't be saved as `next`, or undefined when it can. `others` are the project's other labels */
export function labelProblem(next: { id?: string; name: string; parentId?: string | null }, others: readonly Pick<Label, "id" | "name" | "parentId">[]): string | undefined {
  const rest = others.filter((l) => l.id !== next.id);
  if (rest.some((l) => l.name.toLowerCase() === next.name.trim().toLowerCase())) return "This project already has a label with that name.";
  if (!next.parentId) return undefined;
  if (next.parentId === next.id) return "A label can't be its own parent.";
  const parent = rest.find((l) => l.id === next.parentId);
  if (!parent) return "That parent label is not in this project.";
  if (parent.parentId) return "Labels group one level deep. Choose a top-level label as the parent.";
  // A label that already holds others is a group itself, and can't sit under one (it would make a loop or a third level)
  if (next.id && rest.some((l) => l.parentId === next.id)) return "This label groups others, so it can't have a parent.";
  return undefined;
}


/** The labels an item shows: those still in the project, in the project's order */
export function labelsOf(i: Pick<Item, "labelIds">, labels: readonly Label[]): Label[] {
  const on = new Set(i.labelIds ?? []);
  return labels.filter((l) => on.has(l.id));
}


// --- Relations --------------------------------------------------------------------

/** How two items relate, as stored once: `from` blocks `to`, is related to it, or duplicates it */
export const RelationType = z.enum(["blocks", "relates_to", "duplicate_of"]);
export type RelationType = z.infer<typeof RelationType>;

/** What a request names: the stored types, plus blocked_by, which is "blocks" seen from the other side */
export const RelationInput = z.enum(["blocks", "blocked_by", "relates_to", "duplicate_of"]);
export type RelationInput = z.infer<typeof RelationInput>;

/** What one item reads: each stored type from the side it is on */
export type RelationView = RelationInput | "duplicated_by";


/** One stored relation between two items of a project. There is one row per pair of items, whichever way it is read */
export const Relation = z.object({
  tenantId: id,
  projectId: id,
  id: id,
  // Named kind, not type: a stored row's own `type` is its record class (store/repo.ts)
  kind: RelationType,
  from: id,
  to: id,
  ...versioned,
});
export type Relation = z.infer<typeof Relation>;


/** A requested relation as it is stored: blocked_by turns around into blocks, and a mutual one keeps its ids in order */
export function normalizeRelation(type: RelationInput, a: string, b: string): { kind: RelationType; from: string; to: string } {
  if (type === "blocked_by") return { kind: "blocks", from: b, to: a };
  if (type === "relates_to" && b < a) return { kind: type, from: b, to: a };
  return { kind: type, from: a, to: b };
}


/** The two items in a pair, in order: the one key a pair is stored under, so it can't be stored twice */
export const pairOf = (a: string, b: string) => (a < b ? `${a}|${b}` : `${b}|${a}`);


/** Why `a` and `b` can't be related, or undefined when they can. `existing` are the project's relations */
export function relationProblem(a: string, b: string, items: readonly Pick<Item, "id" | "kind">[], existing: readonly Pick<Relation, "from" | "to">[]): string | undefined {
  if (a === b) return "An item can't relate to itself.";
  for (const x of [a, b]) {
    const it = items.find((i) => i.id === x);
    if (!it) return "Both items must be in this project.";
    if (!isPlannable(it.kind)) return "Records can't be related.";
  }
  const pair = pairOf(a, b);
  if (existing.some((r) => pairOf(r.from, r.to) === pair)) return "These two items are already related. Remove that relation to choose another.";
  return undefined;
}


/** Every relation an item is in, read from its side: blocks and blocked_by are each other's inverse, as are duplicate_of and duplicated_by */
export function relationsOf(itemId: string, relations: readonly Relation[]): { id: string; type: RelationView; itemId: string }[] {
  const inverse: Record<RelationType, RelationView> = { blocks: "blocked_by", relates_to: "relates_to", duplicate_of: "duplicated_by" };
  return relations
    .filter((r) => r.from === itemId || r.to === itemId)
    .map((r) => (r.from === itemId ? { id: r.id, type: r.kind, itemId: r.to } : { id: r.id, type: inverse[r.kind], itemId: r.from }));
}


// --- Deliverables -----------------------------------------------------------------

/** A named group of a project's items that counts toward one thing the client is getting. Everyone on the
 * project reads it, with its progress; an item joins by naming it (Item.deliverableId) */
export const Deliverable = z.object({
  tenantId: id,
  projectId: id,
  id: id,
  name: z.string().trim().min(1).max(120),
  summary: z.string().max(500).default(""),
  dueDate: z.string().date().optional(),
  ...versioned,
});
export type Deliverable = z.infer<typeof Deliverable>;


/** How far a deliverable is: its items done out of those that count (cancelled ones are left out) */
export function deliverableProgress(d: Pick<Deliverable, "id">, items: readonly Pick<Item, "kind" | "status" | "deliverableId">[]): { done: number; total: number; percent: number | undefined } {
  const mine = items.filter((i) => i.deliverableId === d.id && isPlannable(i.kind) && i.status !== "cancelled");
  const done = mine.filter((i) => i.status === "done").length;
  return { done, total: mine.length, percent: mine.length ? Math.round((100 * done) / mine.length) : undefined };
}


// --- Parts ------------------------------------------------------------------------

/** A time-boxed slice of a project's work, like a sprint, that neon1 plans. Everyone on the project reads
 * it, with its progress; an item joins by naming it (Item.partId). A project's parts never overlap */
export const Part = z.object({
  tenantId: id,
  projectId: id,
  id: id,
  name: z.string().trim().min(1).max(60),
  summary: z.string().max(500).default(""),
  startDate: z.string().date(),
  endDate: z.string().date(),
  ...versioned,
});
export type Part = z.infer<typeof Part>;


/** Why a part's end can't stand with its start, or undefined when they agree */
export const partDatesProblem = (startDate: string, endDate: string): string | undefined => (endDate < startDate ? "The end date can't be before the start date." : undefined);


const MONTH_ABBR = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "Jan 5", or "Jan 5, 2028" when `iso` falls in another year than `near` */
const dayName = (iso: string, near: string) => {
  const [y, m, d] = iso.split("-").map(Number) as [number, number, number];
  return `${MONTH_ABBR[m - 1]} ${d}${iso.slice(0, 4) === near.slice(0, 4) ? "" : `, ${y}`}`;
};

/** The other part that shares a day with `next` (days are inclusive, so a part that ends the day another
 * starts overlaps it), or undefined. `next` itself is skipped by id */
export function partClash<T extends Pick<Part, "id" | "name" | "startDate" | "endDate">>(next: { id?: string; startDate: string; endDate: string }, others: readonly T[]): T | undefined {
  return others.find((o) => o.id !== next.id && o.startDate <= next.endDate && next.startDate <= o.endDate);
}

/** The refusal for a clash, naming the part and its dates, and where the dates could go instead */
export function clashWords(next: { startDate: string }, clash: Pick<Part, "name" | "startDate" | "endDate">): string {
  const span = `${dayName(clash.startDate, next.startDate)} to ${dayName(clash.endDate, next.startDate)}`;
  const pick = next.startDate < clash.startDate ? `before ${dayName(clash.startDate, next.startDate)}` : `after ${dayName(clash.endDate, next.startDate)}`;
  return `Overlaps ${clash.name}, ${span}. Pick dates ${pick}.`;
}

/**
 * Why `next` can't be saved as a part, or undefined when it can: its dates agree, and no other part of the
 * project shares a day with it. `others` are the project's parts
 */
export function partProblem(next: { id?: string; startDate: string; endDate: string }, others: readonly Pick<Part, "id" | "name" | "startDate" | "endDate">[]): string | undefined {
  const dates = partDatesProblem(next.startDate, next.endDate);
  if (dates) return dates;
  const clash = partClash(next, others);
  return clash ? clashWords(next, clash) : undefined;
}


/** Where a part stands on `today`: not begun, running (both end days count), or over */
export function partState(part: Pick<Part, "startDate" | "endDate">, today: string): "upcoming" | "current" | "past" {
  return today < part.startDate ? "upcoming" : today > part.endDate ? "past" : "current";
}


/** How far a part is: its items done out of those that count (cancelled ones are left out) */
export function partProgress(part: Pick<Part, "id">, items: readonly Pick<Item, "kind" | "status" | "partId" | "carriedFrom">[]): { done: number; total: number; percent: number | undefined; carried: number } {
  const mine = items.filter((i) => i.partId === part.id && isPlannable(i.kind) && i.status !== "cancelled");
  const done = mine.filter((i) => i.status === "done").length;
  // Work moved on to a later part while still open: the slip shows beside the percent
  const carried = items.filter((i) => i.partId !== part.id && i.carriedFrom?.includes(part.id) && i.status !== "cancelled").length;
  return { done, total: mine.length, percent: mine.length ? Math.round((100 * done) / mine.length) : undefined, carried };
}


/** The value of a deliverable or part filter that keeps work with none */
export const NONE = "none";


// --- Saved views ------------------------------------------------------------------

/** What a saved view keeps: which items, how they are grouped, and in what order */
export const ViewFilter = z.object({
  kinds: z.array(ItemKind).max(30).optional(),
  statuses: z.array(z.string().max(24)).max(10).optional(),
  priorities: z.array(Priority).max(5).optional(),
  labelIds: z.array(id).max(20).optional(),
  // A person, or null for unassigned
  assigneeId: id.nullable().optional(),
  // "none" keeps the work that has no deliverable (or no part)
  deliverableId: id.optional(),
  partId: id.optional(),
  triage: z.array(TriageState).max(5).optional(),
  dueBefore: z.string().date().optional(),
  dueAfter: z.string().date().optional(),
  text: z.string().trim().max(80).optional(),
  // Put-away work stays out unless the view asks for it
  archived: z.enum(["hide", "include", "only"]).default("hide"),
});
export type ViewFilter = z.infer<typeof ViewFilter>;

export const ViewGroup = z.enum(["none", "status", "priority", "assignee", "label", "deliverable", "part", "kind", "parent"]);
export type ViewGroup = z.infer<typeof ViewGroup>;

export const ViewSort = z.object({ field: z.enum(["priority", "dueDate", "startDate", "status", "title", "updated", "created", "rank"]), dir: z.enum(["asc", "desc"]).default("asc") });
export type ViewSort = z.infer<typeof ViewSort>;

export const ViewVisibility = z.enum(["personal", "shared"]);
export type ViewVisibility = z.infer<typeof ViewVisibility>;

/** A person's saved view in one organization, optionally for one project. It is neon1's working tool, so
 * only neon1 reads and writes them */
export const SavedView = z.object({
  tenantId: id,
  userId: id,
  id: id,
  name: z.string().trim().min(1).max(60),
  projectId: id.optional(),
  // Personal: its maker's alone. Shared: everyone with access to the project reads it; only its maker or
  // neon1 changes it. Views from before this existed are personal
  visibility: ViewVisibility.default("personal"),
  filter: ViewFilter.default({ archived: "hide" }),
  group: ViewGroup.default("none"),
  sort: z.array(ViewSort).max(3).default([]),
  ...versioned,
});
export type SavedView = z.infer<typeof SavedView>;


/** Saved views one person may keep in an organization */
export const MAX_VIEWS = 50;


/** The items a view's filter keeps, in its sort order, then grouped. Items pass the filter all at once, so a
 * group only holds what the filter kept; groups come in the order their first item sorts */
export function runView(view: Pick<SavedView, "filter" | "group" | "sort">, items: readonly Item[], today: string): { key: string; items: Item[] }[] {
  const f = view.filter;
  const text = f.text?.toLowerCase();
  const kept = items.filter((i) => {
    if (f.archived === "hide" ? i.archivedAt : f.archived === "only" ? !i.archivedAt : false) return false;
    if (f.kinds?.length && !f.kinds.includes(i.kind)) return false;
    if (f.statuses?.length && !f.statuses.includes(i.status)) return false;
    if (f.priorities?.length && !f.priorities.includes(priorityOf(i))) return false;
    if (f.labelIds?.length && !f.labelIds.some((l) => i.labelIds?.includes(l))) return false;
    if (f.assigneeId !== undefined && (i.assigneeId ?? null) !== f.assigneeId) return false;
    if (f.deliverableId && (f.deliverableId === NONE ? i.deliverableId : i.deliverableId !== f.deliverableId)) return false;
    if (f.partId && (f.partId === NONE ? i.partId : i.partId !== f.partId)) return false;
    // Only requests are triaged, so a triage filter keeps requests alone
    if (f.triage?.length) { const t = triageOf(i, today); if (!t || !f.triage.includes(t)) return false; }
    if (f.dueBefore && !(i.dueDate && i.dueDate <= f.dueBefore)) return false;
    if (f.dueAfter && !(i.dueDate && i.dueDate >= f.dueAfter)) return false;
    return !text || i.title.toLowerCase().includes(text) || i.body.toLowerCase().includes(text);
  });
  // An item with no value for a field sorts last, in either direction
  const value = (i: Item, field: ViewSort["field"]): string | number | undefined => {
    switch (field) {
      case "priority": return PRIORITY_ORDER.indexOf(priorityOf(i));
      case "dueDate": return i.dueDate;
      case "startDate": return i.startDate;
      case "status": return i.status;
      case "title": return i.title.toLowerCase();
      case "updated": return i.updatedAt;
      case "created": return i.createdAt;
      case "rank": return i.rank;
    }
  };
  const order = view.sort.length ? view.sort : [{ field: "rank" as const, dir: "asc" as const }];
  const sorted = [...kept].sort((a, b) => {
    for (const s of order) {
      const x = value(a, s.field), y = value(b, s.field);
      if (x === y) continue;
      if (x === undefined) return 1;
      if (y === undefined) return -1;
      return (x < y ? -1 : 1) * (s.dir === "desc" ? -1 : 1);
    }
    return 0;
  });
  if (view.group === "none") return [{ key: "all", items: sorted }];
  // An item with several labels sits in each label's group
  const keysOf = (i: Item): string[] => {
    switch (view.group) {
      case "status": return [i.status];
      case "priority": return [priorityOf(i)];
      case "assignee": return [i.assigneeId ?? "unassigned"];
      case "label": return i.labelIds?.length ? i.labelIds : ["none"];
      case "deliverable": return [i.deliverableId ?? "none"];
      case "part": return [i.partId ?? "none"];
      case "kind": return [i.kind];
      default: return [i.parentId ?? "none"];
    }
  };
  const groups = new Map<string, Item[]>();
  for (const i of sorted) for (const k of keysOf(i)) groups.set(k, [...(groups.get(k) ?? []), i]);
  return [...groups].map(([key, list]) => ({ key, items: list }));
}


/** The field a closed project's set-aside starter keeps its status in, so reopening puts it back */
export const SET_ASIDE = "notNeededFrom";


/**
 * What closing a project sets aside, as Linear cancels a completed project's leftover issues: starter
 * items from its template that nobody changed (still on their first version, made with the project)
 * and that are still waiting to be done. Measures, options, purchases, and records stay as they are
 */
export function untouchedStarters(p: { createdAt: string }, items: readonly Item[]): Item[] {
  return items.filter((i) => i.version === 1 && i.createdAt === p.createdAt && !i.archivedAt && (i.status === "open" || i.status === "backlog")
    && !RECORD_KINDS.has(i.kind) && !["option", "metric", "purchase"].includes(i.kind));
}


/** A set-aside starter as it was before the project closed, or undefined for any other item */
export function restoredStarter(i: Item): Item | undefined {
  const was = i.fields[SET_ASIDE];
  if (i.status !== "cancelled" || typeof was !== "string") return undefined;
  const { [SET_ASIDE]: _gone, ...fields } = i.fields;
  return { ...i, status: was, fields };
}
