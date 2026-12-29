// apps/web/src/lib/work.ts - Reads and writes for planning a project's work: labels, deliverables, parts,
// roll-up progress, intake triage, archive, and neon1's saved views (apps/api/src/routes/work.ts).


import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { type DatesHeld, archiveProblem, isOpenWork, STATUSES, WORK_STATUSES, type ItemKind, isPlannable, isFinished, isRelatable, triageOf, type Deliverable, type Item, type Label, type Part, type Project, type Relation, type RelationInput, type RelationView, type Rollup, type SavedView, type ViewVisibility, type TriageState, type ViewFilter, type ViewGroup, type ViewSort } from "@1neon/domain";
import { api } from "./api.ts";
import { read } from "./reads.ts";


// --- Shapes -----------------------------------------------------------------------

/** How far a deliverable or part is */
export interface Progress { done: number; total: number; percent: number | undefined; carried?: number }

/** A deliverable as the API lists it, with its progress */
export type DeliverableRow = Deliverable & { progress: Progress };

/** A part as the API lists it, with where it stands today and its progress */
export type PartRow = Part & { state: "upcoming" | "current" | "past"; progress: Progress };

/** GET /progress: roll-ups for items that have sub-items or hours, and each deliverable's and part's progress */
export interface ProgressReply {
  items: Record<string, Rollup>;
  deliverables: Record<string, Progress>;
  parts: Record<string, Progress>;
}

/** What a saved view keeps, as created or replaced */
export interface ViewBody { name?: string; projectId?: string | null; visibility?: ViewVisibility; filter?: ViewFilter; group?: ViewGroup; sort?: ViewSort[] }


// --- Keys -------------------------------------------------------------------------

// A project's planning reads sit under its own key, so the refresh after any write (hooks.ts) covers them
export const wk = {
  labels: (tid: string, pid: string) => ["project", tid, pid, "labels"] as const,
  deliverables: (tid: string, pid: string) => ["project", tid, pid, "deliverables"] as const,
  parts: (tid: string, pid: string) => ["project", tid, pid, "parts"] as const,
  progress: (tid: string, pid: string) => ["project", tid, pid, "progress"] as const,
  dates: (tid: string, pid: string) => ["project", tid, pid, "dates"] as const,
  views: (tid: string) => ["views", tid] as const,
  relations: (tid: string, pid: string, iid: string) => ["project", tid, pid, "relations", iid] as const,
};


// --- Fetchers ---------------------------------------------------------------------

// A project's API path
const base = (tid: string, pid: string) => `/t/${tid}/projects/${pid}`;

/** The project's labels, in its order */
export async function fetchLabels(tid: string, pid: string): Promise<Label[]> {
  return (await read<{ labels: Label[] }>(`${base(tid, pid)}/labels`, { labels: "array" })).labels;
}

/** The project's deliverables, each with its progress */
export async function fetchDeliverables(tid: string, pid: string): Promise<DeliverableRow[]> {
  return (await read<{ deliverables: DeliverableRow[] }>(`${base(tid, pid)}/deliverables`, { deliverables: "array" })).deliverables;
}

/** The project's parts in date order, each with its state and progress */
export async function fetchParts(tid: string, pid: string): Promise<PartRow[]> {
  return (await read<{ parts: PartRow[] }>(`${base(tid, pid)}/parts`, { parts: "array" })).parts;
}

/** Roll-up progress and hours for the project */
export function fetchProgress(tid: string, pid: string): Promise<ProgressReply> {
  return read<ProgressReply>(`${base(tid, pid)}/progress`, { items: "object", deliverables: "object", parts: "object" });
}

/** The saved views in the organization this person may see: neon1's own and the shared ones, or a client's shared ones */
export async function fetchViews(tid: string): Promise<SavedView[]> {
  return (await read<{ views: SavedView[] }>(`/t/${tid}/views`, { views: "array" })).views;
}


/** One of an item's relations, read from its side, with the other item's title (GET .../items/:iid/relations) */
export interface RelationRow { id: string; type: RelationView; itemId: string; title: string }

/** A project's relations of one item, as the API lists them */
export async function fetchRelations(tid: string, pid: string, iid: string): Promise<RelationRow[]> {
  return (await read<{ relations: RelationRow[] }>(`${base(tid, pid)}/items/${iid}/relations`, { relations: "array" })).relations;
}


// --- Reads ------------------------------------------------------------------------

/** A project's labels */
export function useLabels(tid: string, pid: string | undefined) {
  return useQuery({ queryKey: wk.labels(tid, pid ?? ""), queryFn: () => fetchLabels(tid, pid!), enabled: Boolean(pid) });
}

/** A project's deliverables with progress */
export function useDeliverables(tid: string, pid: string | undefined) {
  return useQuery({ queryKey: wk.deliverables(tid, pid ?? ""), queryFn: () => fetchDeliverables(tid, pid!), enabled: Boolean(pid) });
}

/** A project's parts with state and progress */
export function useParts(tid: string, pid: string | undefined) {
  return useQuery({ queryKey: wk.parts(tid, pid ?? ""), queryFn: () => fetchParts(tid, pid!), enabled: Boolean(pid) });
}

/** A project's roll-ups */
export function useProgress(tid: string, pid: string | undefined) {
  return useQuery({ queryKey: wk.progress(tid, pid ?? ""), queryFn: () => fetchProgress(tid, pid!), enabled: Boolean(pid) });
}

/** Which of a project's dates have moved since the work was approved */
export function useDatesHeld(tid: string, pid: string) {
  return useQuery({ queryKey: wk.dates(tid, pid), queryFn: () => read<DatesHeld>(`${base(tid, pid)}/dates`, { dates: "array" }) });
}

/** One item's relations; they load while the item's panel is open */
export function useItemRelations(tid: string, pid: string, iid: string, enabled: boolean) {
  return useQuery({ queryKey: wk.relations(tid, pid, iid), queryFn: () => fetchRelations(tid, pid, iid), enabled });
}

/** The saved views this person may see; clients get the shared ones, read-only */
export function useViews(tid: string, enabled: boolean) {
  return useQuery({ queryKey: wk.views(tid), queryFn: () => fetchViews(tid), enabled: enabled && Boolean(tid) });
}


// --- Writes -----------------------------------------------------------------------

/** One write to a project's planning data; the project's reads (items, labels, parts...) refetch after it */
function useProjectWrite<V, T = unknown>(tid: string, pid: string, run: (v: V) => Promise<T>) {
  const qc = useQueryClient();
  return useMutation({ mutationFn: run, onSuccess: () => qc.invalidateQueries({ queryKey: ["project", tid, pid] }) });
}

/** Add, change, and remove labels. Changes name the version last seen, so a clash is refused */
export function useLabelWrites(tid: string, pid: string) {
  const p = `${base(tid, pid)}/labels`;
  return {
    create: useProjectWrite(tid, pid, (b: { name: string; color: Label["color"]; parentId?: string }) => api<Label>(p, { method: "POST", body: b })),
    update: useProjectWrite(tid, pid, ({ id, ...b }: { id: string; version: number; name?: string; color?: Label["color"]; parentId?: string | null }) => api<Label>(`${p}/${id}`, { method: "PATCH", body: b })),
    remove: useProjectWrite(tid, pid, ({ id, version }: { id: string; version: number }) => api(`${p}/${id}?version=${version}`, { method: "DELETE" })),
  };
}

/** Relate two items, or remove a relation. `from` is `type` `to`, so "a blocked_by b" reads as written */
export function useRelationWrites(tid: string, pid: string) {
  const p = `${base(tid, pid)}/relations`;
  return {
    add: useProjectWrite(tid, pid, (b: { from: string; to: string; type: RelationInput }) => api<Relation>(p, { method: "POST", body: b })),
    remove: useProjectWrite(tid, pid, (id: string) => api(`${p}/${id}`, { method: "DELETE" })),
  };
}

/** Add, change, and remove deliverables (neon1 only) */
export function useDeliverableWrites(tid: string, pid: string) {
  const p = `${base(tid, pid)}/deliverables`;
  return {
    create: useProjectWrite(tid, pid, (b: { name: string; summary?: string; dueDate?: string }) => api<Deliverable>(p, { method: "POST", body: b })),
    update: useProjectWrite(tid, pid, ({ id, ...b }: { id: string; version: number; name?: string; summary?: string; dueDate?: string | null }) => api<Deliverable>(`${p}/${id}`, { method: "PATCH", body: b })),
    remove: useProjectWrite(tid, pid, ({ id, version }: { id: string; version: number }) => api(`${p}/${id}?version=${version}`, { method: "DELETE" })),
  };
}

/** Add, change, and remove parts (neon1 only) */
export function usePartWrites(tid: string, pid: string) {
  const p = `${base(tid, pid)}/parts`;
  return {
    create: useProjectWrite(tid, pid, (b: { name: string; summary?: string; startDate: string; endDate: string }) => api<Part>(p, { method: "POST", body: b })),
    update: useProjectWrite(tid, pid, ({ id, ...b }: { id: string; version: number; name?: string; summary?: string; startDate?: string; endDate?: string }) => api<Part>(`${p}/${id}`, { method: "PATCH", body: b })),
    remove: useProjectWrite(tid, pid, ({ id, version }: { id: string; version: number }) => api(`${p}/${id}?version=${version}`, { method: "DELETE" })),
  };
}

/** The projects work can move to from `pid`: open ones, not trashed, archived, or ended */
export const targetsFor = (projects: readonly Project[] | undefined, pid: string) => (projects ?? []).filter((x) => x.id !== pid && !x.archived && !x.deletedAt && !x.ended);

/** Move an item to another project of the organization. No refetch here: the caller closes what shows the item first */
export const moveItem = (tid: string, pid: string, id: string, version: number, toProjectId: string) => api<MoveResult>(`${base(tid, pid)}/items/${id}/move`, { method: "POST", body: { version, toProjectId } });

/** The projects a copy may go to: this one first (when it is open), then the others */
export const copyTargetsFor = (projects: readonly Project[] | undefined, pid: string) => {
  const open = (x: Project) => !x.archived && !x.deletedAt && !x.ended;
  const here = (projects ?? []).filter((x) => x.id === pid && open(x));
  return [...here, ...targetsFor(projects, pid)];
};

/** Copy an item (with its sub-items) into a project of the organization, its own included. The item stays */
export const duplicateItem = (tid: string, pid: string, id: string, version: number, toProjectId: string) => api<DuplicateResult>(`${base(tid, pid)}/items/${id}/duplicate`, { method: "POST", body: { version, toProjectId } });

/** What a duplicate answers: the new top item, how many items were made, where, and what wasn't carried */
export interface DuplicateResult { item: Item; copied: number; to: { id: string; key: string; name: string }; left: { labels: number } }

/** What a move answers: the item as it now stands, how many items moved, where, and what stayed behind */
export interface MoveResult { item: Item; moved: number; to: { id: string; key: string; name: string }; left: { relations: number; labels: number } }

/** Triage a request (canTriage), and put finished work away or bring it back (neon1 only) */
export function useItemWrites(tid: string, pid: string) {
  const p = `${base(tid, pid)}/items`;
  return {
    triage: useProjectWrite(tid, pid, ({ id, ...b }: { id: string; version: number; state: TriageState; until?: string; duplicateOf?: string; note?: string }) => api<Item>(`${p}/${id}/triage`, { method: "POST", body: b })),
    archive: useProjectWrite(tid, pid, ({ id, version }: { id: string; version: number }) => api<Item>(`${p}/${id}/archive`, { method: "POST", body: { version } })),
    unarchive: useProjectWrite(tid, pid, ({ id, version }: { id: string; version: number }) => api<Item>(`${p}/${id}/unarchive`, { method: "POST", body: { version } })),
  };
}

/** Create, change, and delete saved views; the list refetches after each */
export function useViewWrites(tid: string) {
  const qc = useQueryClient();
  const done = () => qc.invalidateQueries({ queryKey: wk.views(tid) });
  return {
    create: useMutation({ mutationFn: (b: ViewBody & { name: string }) => api<SavedView>(`/t/${tid}/views`, { method: "POST", body: b }), onSuccess: done }),
    update: useMutation({ mutationFn: ({ id, ...b }: ViewBody & { id: string; version: number }) => api<SavedView>(`/t/${tid}/views/${id}`, { method: "PATCH", body: b }), onSuccess: done }),
    remove: useMutation({ mutationFn: ({ id, version }: { id: string; version: number }) => api(`/t/${tid}/views/${id}?version=${version}`, { method: "DELETE" }), onSuccess: done }),
  };
}


// --- Pure rules the planning controls share -----------------------------------------

/** Priority in words; "none" reads as no priority */
export const PRIORITY_WORDS: Record<string, string> = { urgent: "Urgent", high: "High", medium: "Medium", low: "Low", none: "No priority" };


/** Work a person plans: not a record, and not an option, measure, or purchase (they carry their own fields) */
export const isWorkKind = (kind: string) => isPlannable(kind) && !["option", "metric", "purchase"].includes(kind);


/** Each way two items relate, in the words an item reads from its own side */
export const RELATION_WORDS: Record<RelationView, string> = { blocks: "Blocks", blocked_by: "Blocked by", relates_to: "Relates to", duplicate_of: "Duplicate of", duplicated_by: "Duplicated by" };

/** The order a panel lists them in; Duplicated by is only ever read, never chosen */
export const RELATION_ORDER: readonly RelationView[] = ["blocks", "blocked_by", "relates_to", "duplicate_of", "duplicated_by"];

/** The four a person can add */
export const RELATION_CHOICES: readonly RelationInput[] = ["blocks", "blocked_by", "relates_to", "duplicate_of"];


/** An item's relation rows under their heading, in RELATION_ORDER, leaving out the headings with none */
export function relationGroups<T extends { type: RelationView }>(rows: readonly T[]): { type: RelationView; rows: T[] }[] {
  return RELATION_ORDER.map((type) => ({ type, rows: rows.filter((r) => r.type === type) })).filter((g) => g.rows.length > 0);
}


/** Items that hold this one up: those it is "blocked by" that are still open work. A finished or put-away blocker no longer counts */
export function openBlockers(rows: readonly { type: RelationView; itemId: string }[], items: ReadonlyMap<string, Pick<Item, "id" | "title" | "kind" | "status" | "archivedAt">>): Item["title"][] {
  return rows.filter((r) => r.type === "blocked_by").flatMap((r) => {
    const x = items.get(r.itemId);
    return x && isRelatable(x.kind) && !isFinished(x.status) && !x.archivedAt ? [x.title] : [];
  });
}


/** Items still free to relate to `item`: work in the project, not itself, not already related to it */
export function relatable<T extends Pick<Item, "id" | "kind" | "title">>(item: Pick<Item, "id">, items: readonly T[], rows: readonly { itemId: string }[], text: string): T[] {
  const taken = new Set([item.id, ...rows.map((r) => r.itemId)]);
  const q = text.trim().toLowerCase();
  return items.filter((i) => !taken.has(i.id) && isRelatable(i.kind) && (!q || i.title.toLowerCase().includes(q)));
}


/** The project's labels as the picker lists them: each top-level label in the project's order, its nested ones right after it. A label whose parent is gone reads as top-level */
export function labelTree<T extends Pick<Label, "id" | "parentId">>(labels: readonly T[]): { label: T; depth: 0 | 1 }[] {
  const ids = new Set(labels.map((l) => l.id));
  const top = labels.filter((l) => !l.parentId || !ids.has(l.parentId));
  return top.flatMap((l) => [{ label: l, depth: 0 as const }, ...labels.filter((k) => k.parentId === l.id).map((k) => ({ label: k, depth: 1 as const }))]);
}


/** A label's name with its parent's ahead of it ("Area / Billing") */
export function labelName(label: Pick<Label, "name" | "parentId">, byId: ReadonlyMap<string, Pick<Label, "name">>): string {
  const parent = label.parentId ? byId.get(label.parentId) : undefined;
  return parent ? `${parent.name} / ${label.name}` : label.name;
}


/** How many items carry a label, for the question before it is deleted */
export const labelUse = (labelId: string, items: readonly Pick<Item, "labelIds">[]) => items.filter((i) => i.labelIds?.includes(labelId)).length;


/** Requests waiting on neon1: pending today (a snooze that has come due counts) and not put away */
export const pendingRequests = <T extends Pick<Item, "kind" | "triage" | "archivedAt">>(items: readonly T[], today: string): T[] => items.filter((i) => !i.archivedAt && triageOf(i, today) === "pending");

/** The count the Triage tab carries */
export const triageCount = (items: readonly Pick<Item, "kind" | "triage" | "archivedAt">[], today: string) => pendingRequests(items, today).length;


/** What the person who asked reads of neon1's decision: a quiet word, with the reason or date after it. Pending says nothing */
export function triageWords(i: Pick<Item, "kind" | "triage">, today: string, names: { item: (id: string) => string | undefined; date: (iso: string) => string }): string | undefined {
  const state = triageOf(i, today);
  const t = i.triage;
  if (!state || state === "pending" || !t) return undefined;
  if (state === "accepted") return t.note.trim() ? (/^accepted\b/i.test(t.note.trim()) ? t.note.trim() : `Accepted: ${t.note.trim()}`) : "Accepted";
  if (state === "declined") return t.note.trim() ? (/^declined\b/i.test(t.note.trim()) ? t.note.trim() : `Declined: ${t.note.trim()}`) : "Declined";
  if (state === "snoozed") return t.until ? `Snoozed until ${names.date(t.until)}` : "Snoozed";
  const of = t.duplicateOf ? names.item(t.duplicateOf) : undefined;
  return of ? `Duplicate of ${of}` : "Duplicate";
}


/** One line for a write that lost to someone else's save: what changed, and that the latest is showing */
export const staleLine = (what: string) => `Someone changed ${what} first. Showing the latest.`;


/** Archive or restore, as the panel's menu offers it: the action, and why it can't be taken now */
export function archiveChoice(i: Pick<Item, "kind" | "status" | "archivedAt">): { label: "Archive" | "Unarchive"; reason?: string } {
  return i.archivedAt ? { label: "Unarchive" } : { label: "Archive", reason: archiveProblem(i) };
}


/** The day after an ISO day: the earliest a snooze can end */
export function dayAfter(iso: string): string {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + 1);
  return d.toISOString().slice(0, 10);
}


/** The states this kind of item allows, as the panel's Status shows them (an approved option keeps its own) */
export const statusChoices = (kind: string, status: string): string[] => (status === "approved" ? ["approved"] : [...(STATUSES[kind as ItemKind] ?? WORK_STATUSES)]);

/** Log hours on a project's estimate (a time item): the one write behind Hours and the palette's Log hours */
export const logHours = (path: string, entry: { what: string; date: string; hours: number; noCharge?: string; phase?: string }) =>
  api(`${path}/items`, { method: "POST", body: { kind: "time", title: entry.what, fields: { date: entry.date, hours: entry.hours, ...(entry.noCharge ? { noCharge: entry.noCharge } : {}), ...(entry.phase ? { phase: entry.phase } : {}) } } });
