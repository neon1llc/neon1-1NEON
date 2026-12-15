// apps/web/src/lib/work.ts - Reads and writes for planning a project's work: labels, deliverables, parts,
// roll-up progress, intake triage, archive, and neon1's saved views (apps/api/src/routes/work.ts).


import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Deliverable, Item, Label, Part, Rollup, SavedView, TriageState, ViewFilter, ViewGroup, ViewSort } from "@1neon/domain";
import { api } from "./api.ts";
import { read } from "./reads.ts";


// --- Shapes -----------------------------------------------------------------------

/** How far a deliverable or part is */
export interface Progress { done: number; total: number; percent: number | undefined }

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
export interface ViewBody { name?: string; projectId?: string | null; filter?: ViewFilter; group?: ViewGroup; sort?: ViewSort[] }


// --- Keys -------------------------------------------------------------------------

// A project's planning reads sit under its own key, so the refresh after any write (hooks.ts) covers them
export const wk = {
  labels: (tid: string, pid: string) => ["project", tid, pid, "labels"] as const,
  deliverables: (tid: string, pid: string) => ["project", tid, pid, "deliverables"] as const,
  parts: (tid: string, pid: string) => ["project", tid, pid, "parts"] as const,
  progress: (tid: string, pid: string) => ["project", tid, pid, "progress"] as const,
  views: (tid: string) => ["views", tid] as const,
};


// --- Fetchers ---------------------------------------------------------------------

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

/** This person's saved views in the organization (neon1 only) */
export async function fetchViews(tid: string): Promise<SavedView[]> {
  return (await read<{ views: SavedView[] }>(`/t/${tid}/views`, { views: "array" })).views;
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

/** This person's saved views; off for anyone but neon1, whose API refuses them */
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

/** Triage a request, and put finished work away or bring it back (neon1 only) */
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
