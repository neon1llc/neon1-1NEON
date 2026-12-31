// apps/web/src/work/use-work-view.ts - The Work view's working state. It lives in the address (?layout=,
// ?status=, ?group=...), as GitHub Projects keeps a view in its link, so Back, a bookmark, and a pasted link
// bring the same list. The person's own layout is remembered in this browser, and a saved view opens by
// putting its choices into the address.


import type { Item, SavedView } from "@1neon/domain";
import { useMemo } from "react";
import { useSearchParams } from "react-router";
import { prefs } from "../lib/prefs.ts";
import type { LayoutId, WorkViewState } from "./types.ts";
import { blankView, differs, fromSaved, hasViewParams, keepPast, parseView, runWork, writeView, type Names } from "./view-state.ts";


// A person's own layout for a project, remembered in this browser
const mine = (pid: string) => `work-layout:${pid}`;

/** The layout a project opens on: the address, else this person's last choice, else what an old Board or Timeline link implied, else the list */
function layoutFor(pid: string, layouts: readonly string[], implied?: string): LayoutId {
  const own = prefs.get(mine(pid));
  if (own && layouts.includes(own)) return own as LayoutId;
  return (implied && layouts.includes(implied) ? implied : "list") as LayoutId;
}


/** The view in the address, the items it keeps, and the ways to change it */
export function useWorkView({ pid, items, today, names, layouts, implied, saved, lanes, calm, settling }: {
  pid: string;
  items: readonly Item[];
  today: string;
  names: Names;
  layouts: readonly string[];
  // The layout an old /board or /timeline address, or a project that opened on one, asks for
  implied?: string;
  saved: readonly SavedView[];
  lanes: boolean;
  // A client's view: put-away work and triage filters are neon1's, so they never filter it
  calm?: boolean;
  settling?: ReadonlySet<string>;
}) {
  const [sp, setSp] = useSearchParams();
  const fallback = layoutFor(pid, layouts, implied);
  const savedId = sp.get("view") ?? undefined;
  const loaded = savedId ? saved.find((v) => v.id === savedId) : undefined;
  // A link to a saved view alone (no layout or filters in it) opens that view's choices; once the address holds more, it is the working view itself
  const layout = parseView(sp, layouts, fallback).layout;
  const raw: WorkViewState = loaded && !sp.has("layout") && !hasViewParams(sp) ? fromSaved(loaded, layout) : parseView(sp, layouts, fallback);
  const state: WorkViewState = calm ? { ...raw, filter: { ...raw.filter, archived: "hide", triage: undefined } } : raw;
  const dirty = Boolean(loaded && differs(state, loaded));

  // Write the view into the address. A filter tweak replaces the entry (no Back step); a new layout or saved view is a step, so Back returns to the one before
  // null is "no saved view"; left out, the current one stays
  const put = (next: WorkViewState, to: string | null = savedId ?? null) => {
    const id = to ?? undefined;
    if (next.layout !== state.layout) prefs.set(mine(pid), next.layout);
    setSp(keepPast(writeView(next, id), sp), { replace: next.layout === state.layout && id === savedId, preventScrollReset: true });
  };
  const ran = useMemo(() => runWork(state, items, today, names, lanes, settling), [settling, JSON.stringify([...sp]), loaded?.id, items, today, names, lanes]); // eslint-disable-line react-hooks/exhaustive-deps

  return {
    state,
    savedId: loaded?.id,
    loaded,
    dirty,
    ...ran,
    /** Change part of the working view */
    set: (patch: Partial<WorkViewState>) => put({ ...state, ...patch }),
    /** Change the filter alone */
    setFilter: (patch: Partial<WorkViewState["filter"]>) => put({ ...state, filter: { ...state.filter, ...patch } }),
    /** Open a saved view, or the blank one with `undefined` */
    open: (v?: SavedView) => put(v ? fromSaved(v, state.layout) : blankView(state.layout), v?.id ?? null),
    /** Put the working view back to the saved one it came from */
    discard: () => loaded && put({ ...fromSaved(loaded, state.layout), subItems: state.subItems, props: state.props }, loaded.id),
    /** Keep the working view's address but attach it to another saved view (after Save as new) */
    attach: (id: string) => put(state, id),
  };
}
