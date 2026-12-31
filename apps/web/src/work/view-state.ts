// apps/web/src/work/view-state.ts - The Work view's state as plain functions: read it from the address, write
// it back, tell whether it differs from a saved view, and run it over a project's items. No React here, so
// the address round-trip and the grouping are tested directly.


import { ItemKind, PRIORITY_ORDER, Priority, TriageState, ViewGroup, isFinished, runView, type Item, type SavedView, type ViewFilter, type ViewSort } from "@1neon/domain";
import { PROPS, type LayoutId, type WorkGroup, type WorkViewState } from "./types.ts";


/** A view with nothing filtered, grouped, or ordered; rows show every property */
export const blankView = (layout: LayoutId): WorkViewState => ({ layout, filter: { archived: "hide" }, group: "none", sort: [], subItems: true, props: [...PROPS] });


// Statuses in the order work moves through them; others (a purchase's, an option's) follow
const STATUS_ORDER = ["backlog", "open", "doing", "blocked", "done", "cancelled"];
// The statuses a status-grouped list always shows for someone who can add work, even when empty
const LANES = ["open", "doing", "blocked", "done"];


// --- The address ----------------------------------------------------------------

// A comma list from the address, trimmed, without blanks
const list = (sp: URLSearchParams, key: string) => (sp.get(key) ?? "").split(",").map((s) => s.trim()).filter(Boolean);

/** Whether the address holds any of the view's own parameters (not just the layout or a saved view's id) */
export const hasViewParams = (sp: URLSearchParams) => ["status", "priority", "label", "assignee", "deliverable", "part", "kind", "triage", "q", "archived", "group", "order", "dir", "subs", "props"].some((k) => sp.has(k));


/** The view the address describes. Unknown or malformed values are ignored, so an old or edited link still opens */
export function parseView(sp: URLSearchParams, layouts: readonly string[], fallback: LayoutId): WorkViewState {
  const view = blankView(fallback);
  const asked = sp.get("layout");
  if (asked && layouts.includes(asked)) view.layout = asked as LayoutId;
  const f = view.filter;
  const statuses = list(sp, "status");
  if (statuses.length) f.statuses = statuses.filter((s) => s.length <= 24);
  const priorities = list(sp, "priority").filter((p) => Priority.safeParse(p).success) as Priority[];
  if (priorities.length) f.priorities = priorities;
  const labels = list(sp, "label");
  if (labels.length) f.labelIds = labels;
  const assignee = sp.get("assignee");
  if (assignee) f.assigneeId = assignee === "none" ? null : assignee;
  if (sp.get("deliverable")) f.deliverableId = sp.get("deliverable")!;
  if (sp.get("part")) f.partId = sp.get("part")!;
  const kinds = list(sp, "kind").filter((k) => ItemKind.safeParse(k).success) as ViewFilter["kinds"];
  if (kinds?.length) f.kinds = kinds;
  const triage = list(sp, "triage").filter((t) => TriageState.safeParse(t).success) as ViewFilter["triage"];
  if (triage?.length) f.triage = triage;
  const q = sp.get("q")?.trim().slice(0, 80);
  if (q) f.text = q;
  const day = (k: string) => (/^\d{4}-\d{2}-\d{2}$/.test(sp.get(k) ?? "") ? sp.get(k)! : undefined);
  if (day("due-before")) f.dueBefore = day("due-before");
  if (day("due-after")) f.dueAfter = day("due-after");
  const archived = sp.get("archived");
  if (archived === "include" || archived === "only") f.archived = archived;
  const group = ViewGroup.safeParse(sp.get("group"));
  if (group.success) view.group = group.data;
  const field = sp.get("order");
  const fields: ViewSort["field"][] = ["priority", "dueDate", "startDate", "status", "title", "updated", "created", "rank"];
  if (field && (fields as string[]).includes(field)) view.sort = [{ field: field as ViewSort["field"], dir: sp.get("dir") === "desc" ? "desc" : "asc" }];
  if (sp.get("subs") === "0") view.subItems = false;
  const props = list(sp, "props");
  if (sp.has("props")) view.props = PROPS.filter((p) => props.includes(p));
  return view;
}


/** The address for a view: only what differs from a blank one, plus the layout and the saved view it came from */
export function writeView(v: WorkViewState, savedId?: string): URLSearchParams {
  const sp = new URLSearchParams();
  sp.set("layout", v.layout);
  if (savedId) sp.set("view", savedId);
  const f = v.filter;
  if (f.statuses?.length) sp.set("status", f.statuses.join(","));
  if (f.priorities?.length) sp.set("priority", f.priorities.join(","));
  if (f.labelIds?.length) sp.set("label", f.labelIds.join(","));
  if (f.assigneeId !== undefined) sp.set("assignee", f.assigneeId === null ? "none" : f.assigneeId);
  if (f.deliverableId) sp.set("deliverable", f.deliverableId);
  if (f.partId) sp.set("part", f.partId);
  if (f.kinds?.length) sp.set("kind", f.kinds.join(","));
  if (f.triage?.length) sp.set("triage", f.triage.join(","));
  if (f.text) sp.set("q", f.text);
  if (f.dueBefore) sp.set("due-before", f.dueBefore);
  if (f.dueAfter) sp.set("due-after", f.dueAfter);
  if (f.archived !== "hide") sp.set("archived", f.archived);
  if (v.group !== "none") sp.set("group", v.group);
  if (v.sort[0]) { sp.set("order", v.sort[0].field); if (v.sort[0].dir === "desc") sp.set("dir", "desc"); }
  if (!v.subItems) sp.set("subs", "0");
  if (v.props.length !== PROPS.length) sp.set("props", v.props.join(","));
  return sp;
}


/** A view's address while a past day plays back: the date line stays open through a new layout, filter, or search */
export function keepPast(next: URLSearchParams, now: URLSearchParams): URLSearchParams {
  const past = now.get("past");
  if (past !== null) next.set("past", past);
  return next;
}


// --- Saved views ----------------------------------------------------------------

/** A view's filter, group, and order in one comparable form: empty lists and defaults dropped, lists sorted */
export function canon(v: Pick<WorkViewState, "filter" | "group" | "sort">): string {
  const f = v.filter;
  const arr = <T extends string>(a?: readonly T[]) => (a?.length ? [...a].sort() : undefined);
  const sort = v.sort;
  return JSON.stringify({
    kinds: arr(f.kinds), statuses: arr(f.statuses), priorities: arr(f.priorities), labelIds: arr(f.labelIds), assigneeId: f.assigneeId,
    deliverableId: f.deliverableId || undefined, partId: f.partId || undefined, triage: arr(f.triage), dueBefore: f.dueBefore, dueAfter: f.dueAfter,
    text: f.text || undefined, archived: f.archived ?? "hide", group: v.group, sort: sort.map((s) => [s.field, s.dir ?? "asc"]),
  });
}

/** The working view's parts a saved view keeps, laid over a blank view. Display choices and layout stay the person's */
export function fromSaved(s: Pick<SavedView, "filter" | "group" | "sort">, layout: LayoutId): WorkViewState {
  return { ...blankView(layout), filter: { ...s.filter }, group: s.group, sort: [...s.sort] };
}

/** What gets saved: the working view's filter, group, and order */
export const toSaved = (v: WorkViewState): Pick<SavedView, "filter" | "group" | "sort"> => ({ filter: v.filter, group: v.group, sort: v.sort });

/** Whether the working view differs from the saved one it was opened from */
export const differs = (v: WorkViewState, s: Pick<SavedView, "filter" | "group" | "sort">) => canon(v) !== canon(s);

/** How many filters are on, for the bar's count */
export function filterCount(f: ViewFilter): number {
  return [f.kinds?.length, f.statuses?.length, f.priorities?.length, f.labelIds?.length, f.assigneeId !== undefined, f.deliverableId, f.partId, f.triage?.length, f.text, f.archived !== "hide"].filter(Boolean).length;
}


// --- Running a view -------------------------------------------------------------

/** What a group's key stands for, to name its section */
export interface Names {
  status: (s: string) => string;
  kind: (k: Item["kind"]) => string;
  priority: Record<string, string>;
  label: (id: string) => string | undefined;
  member: (id: string) => string | undefined;
  deliverable: (id: string) => string | undefined;
  part: (id: string) => string | undefined;
  parent: (id: string) => string | undefined;
}


/** The section name for a group's key */
function groupLabel(group: WorkViewState["group"], key: string, n: Names): string {
  switch (group) {
    case "status": return n.status(key);
    case "priority": return n.priority[key] ?? key;
    case "assignee": return key === "unassigned" ? "Unassigned" : n.member(key) ?? "Someone";
    case "label": return key === "none" ? "No label" : n.label(key) ?? "A removed label";
    case "deliverable": return key === "none" ? "No deliverable" : n.deliverable(key) ?? "A removed deliverable";
    case "part": return key === "none" ? "No part" : n.part(key) ?? "A removed part";
    case "kind": return n.kind(key as Item["kind"]);
    case "parent": return key === "none" ? "Top level" : n.parent(key) ?? "A removed item";
    default: return "";
  }
}


/** Only the default rows fold. A closed child still belongs beside its visible open parent */
export function splitRows(v: WorkViewState, rows: Item[], settling?: ReadonlySet<string>): WorkGroup[] | undefined {
  if ((v.layout !== "list" && v.layout !== "sheet") || v.group !== "none" || v.sort.length || v.filter.statuses?.length) return;
  const open = new Set(rows.filter((i) => !isFinished(i.status) || settling?.has(i.id)).map((i) => i.id));
  const children = new Map<string, Item[]>();
  const done: Item[] = [];
  for (const i of rows) {
    if (open.has(i.id)) continue;
    if (i.parentId && open.has(i.parentId)) {
      const siblings = children.get(i.parentId) ?? [];
      siblings.push(i);
      children.set(i.parentId, siblings);
    } else done.push(i);
  }
  const main = rows.flatMap((i) => open.has(i.id) ? [i, ...children.get(i.id) ?? []] : []);
  const groups: WorkGroup[] = [{ key: "all", label: "", items: main }];
  if (done.length) groups.push({ key: "finished", label: "Done", items: done });
  return groups;
}


/** The items the view keeps, in order, and the sections they fall into. `lanes` adds the empty To do to Done sections a status list offers for adding */
export function runWork(v: WorkViewState, items: readonly Item[], today: string, n: Names, lanes = false, settling?: ReadonlySet<string>): { items: Item[]; groups: WorkGroup[] } {
  // Without sub-items, an item under another one in this project shows only under its parent
  const ids = new Set(items.map((i) => i.id));
  const shown = v.subItems ? items : items.filter((i) => !i.parentId || !ids.has(i.parentId));
  const ran = runView(v, shown, today);
  let groups = ran;
  if (v.group === "status") {
    const have = new Map(ran.map((g) => [g.key, g.items]));
    const keys = new Set([...have.keys(), ...(lanes ? LANES : [])]);
    const rank = (s: string) => { const at = STATUS_ORDER.indexOf(s); return at < 0 ? STATUS_ORDER.length : at; };
    groups = [...keys].sort((a, b) => rank(a) - rank(b)).map((key) => ({ key, items: have.get(key) ?? [] }));
  } else if (v.group === "priority") {
    groups = [...ran].sort((a, b) => PRIORITY_ORDER.indexOf(a.key as never) - PRIORITY_ORDER.indexOf(b.key as never));
  } else if (v.group !== "none") {
    // The group for "nothing set" goes last
    const last = new Set(["none", "unassigned"]);
    groups = [...ran].sort((a, b) => Number(last.has(a.key)) - Number(last.has(b.key)));
  }
  const flat = v.group === "none" ? ran[0]?.items ?? [] : [...new Map(ran.flatMap((g) => g.items).map((i) => [i.id, i])).values()];
  return { items: flat, groups: splitRows(v, flat, settling) ?? groups.map((g) => ({ ...g, label: groupLabel(v.group, g.key, n) })) };
}


/** The fields a quick add in this group starts with, so the new item lands where it was added */
export function addIn(group: WorkViewState["group"], key: string): Record<string, unknown> {
  if (key === "all" || key === "none" || key === "unassigned") return {};
  switch (group) {
    case "status": return { status: key };
    case "priority": return { priority: key };
    case "assignee": return { assigneeId: key };
    case "label": return { labelIds: [key] };
    case "deliverable": return { deliverableId: key };
    case "part": return { partId: key };
    case "parent": return { parentId: key };
    default: return {};
  }
}


/** The ids of rows that sit one step in: a sub-item whose parent is the row above it, or a sibling already in under that parent */
export function nestedIds(rows: readonly Pick<Item, "id" | "parentId">[]): Set<string> {
  const nested = new Set<string>();
  rows.forEach((r, at) => {
    const above = rows[at - 1];
    if (!r.parentId || !above) return;
    if (above.id === r.parentId || (nested.has(above.id) && above.parentId === r.parentId)) nested.add(r.id);
  });
  return nested;
}
