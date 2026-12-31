// apps/web/src/work/work-view.tsx - The project's work in one place: a layout switch, a Display menu, the filter
// bar, neon1's saved views, and the chosen layout over one set of items. After Plane's work item layouts and
// display options, Linear's issue list with its filter pills, and GitHub Projects' view tabs. It runs the
// view over the items once (view-state.ts), owns the item panel and every write, and gives the layout only
// what it draws (types.ts has the contract). A client sees the same list, read-mostly.


import { RECORD_KINDS, boardOn, clockDay, rollups, stagesFor, todayIn, type Item, type ItemKind, type Project } from "@1neon/domain";
import { History } from "lucide-react";
import { lazy, Suspense, useEffect, useMemo, useState, type ReactNode, useRef } from "react";
import { useLocation, useSearchParams } from "react-router";
import { ItemPanel } from "../components/item-panel.tsx";
import { BoardZoom } from "../components/board-zoom.tsx";
import { useToast } from "../components/ui.tsx";
import { api, clashed } from "../lib/api.ts";
import { problem, useMembers, useRefresh } from "../lib/hooks.ts";
import { useItemRoute, useOpenItem } from "../lib/item-route.ts";
import { workZoom } from "../lib/zoom.ts";
import { triageCount, useDeliverables, useLabels, useParts, usePlayback, useViews } from "../lib/work.ts";
import { pastItems } from "./past-items.ts";
import { setPastLane } from "../lib/past.ts";
import { useDoneFold } from "./done-fold.tsx";
import { Display } from "./display.tsx";
import { Filters, type FilterOptions } from "./filters.tsx";
import { LabelsManager } from "./labels-manager.tsx";
import { WorkWait } from "./work-wait.tsx";
import { LAYOUTS, WarmLayouts } from "./layouts.tsx";
import { PRIORITY_WORDS } from "./list-layout.tsx";
import { UnsavedBar, useStrip, ViewTabs } from "./saved-views.tsx";
import { TriageInbox, useMayTriage } from "./triage.tsx";
import type { WorkLayoutProps } from "./types.ts";
import { useWorkView } from "./use-work-view.ts";
import { blankView, differs, type Names } from "./view-state.ts";
import { STATUS_WORDS, statusWord } from "../lib/statuswords.ts";
import { useOrg, useSession } from "../lib/context.ts";
import "./work.css";
import "./layouts.css";
import "./planning.css";
import "../styles/split/work.css";
import "../styles/split/public-work.css";
import "../styles/split/home-public-work.css";


// Work a person moves or dates: not records (decisions, invoices, hours) and not options, measures, or purchases
const WORK = (i: Item) => !RECORD_KINDS.has(i.kind) && !["option", "metric", "purchase"].includes(i.kind);
const LAYOUT_IDS = LAYOUTS.map((l) => l.id);
// The date line loads when someone opens it
const DateLine = lazy(() => import("./playback.tsx").then((m) => ({ default: m.DateLine })));
// The states a status filter offers, in the order work moves through them
const STATES = ["backlog", "open", "doing", "blocked", "done", "cancelled"];


/** The one open item's panel; its open state is the address (#item-<id>) */
function OpenPanel({ item, path, label }: { item: Item; path: string; label: string }) {
  const [open, setOpen] = useItemRoute(item.id);
  return <ItemPanel item={item} label={label} path={path} open={open} onClose={() => setOpen(false)} />;
}


/** The Work view of a project. `implied` is the layout an old Board or Timeline address asked for; `request` is the client's way to ask for work */
export function WorkView({ project: p, items, kindLabel, implied, request }: { project: Project; items: Item[]; kindLabel: (k: ItemKind) => string; implied?: string; request?: ReactNode }) {
  const { org, canWrite } = useOrg();
  const me = useSession();
  const toast = useToast();
  const refresh = useRefresh(org.id);
  const { hash } = useLocation();
  const [sp, setSp] = useSearchParams();
  const [managing, setManaging] = useState(false);
  const open = useOpenItem();
  const operator = me.operator;
  const mayTriage = useMayTriage(p);
  const mayEdit = canWrite && !p.archived;
  const realToday = clockDay(p, todayIn(org.timeZone), org.timeZone);
  const path = `/t/${org.id}/projects/${p.id}`;

  // What the view's keys stand for
  const { data: members, isLoading: membersLoading } = useMembers(org.id);
  const { data: labels, isLoading: labelsLoading } = useLabels(org.id, p.id);
  const { data: deliverables, isLoading: deliverablesLoading } = useDeliverables(org.id, p.id);
  const { data: parts, isLoading: partsLoading } = useParts(org.id, p.id);
  const { data: views, isLoading: viewsLoading } = useViews(org.id, true);
  const maps = useMemo(() => ({
    members: new Map((members ?? []).map((m) => [m.userId, m])),
    labels: new Map((labels ?? []).map((l) => [l.id, l])),
    deliverables: new Map((deliverables ?? []).map((d) => [d.id, d])),
    parts: new Map((parts ?? []).map((s) => [s.id, s])),
    items: new Map(items.map((i) => [i.id, i])),
  }), [members, labels, deliverables, parts, items]);
  // Play it back (?past=1): the date line is open, and while it shows a past day the work is that day's and nothing is changed
  const replaying = sp.has("past");
  const { data: pb } = usePlayback(org.id, p.id, replaying);
  const [pastDay, setPastDay] = useState<string>();
  // From the closeout record it opens on the project's first day (?past=first)
  const shown = replaying && pb ? pastDay ?? (sp.get("past") === "first" ? pb.from : pb.to) : undefined;
  const past = pb && shown !== undefined && shown < pb.to ? shown : undefined;
  const work = useMemo(() => (pb && past ? pastItems(pb, past, maps.items, maps.members) : items).filter(WORK), [items, pb, past, maps]);
  const titles = useMemo(() => new Map(items.map((i) => [i.id, i.title])), [items]);
  const pastStage = pb && past ? boardOn(pb, past).stageId : undefined;
  useEffect(() => { setPastLane(p.id, pastStage); return () => setPastLane(p.id, undefined); }, [p.id, pastStage]);
  const names: Names = useMemo(() => ({
    status: (s) => statusWord("task", s),
    kind: kindLabel,
    priority: PRIORITY_WORDS,
    label: (id) => maps.labels.get(id)?.name,
    member: (id) => maps.members.get(id)?.name || maps.members.get(id)?.email,
    deliverable: (id) => maps.deliverables.get(id)?.name,
    part: (id) => maps.parts.get(id)?.name,
    parent: (id) => maps.items.get(id)?.title,
  }), [maps, kindLabel]);
  // This project's views: neon1's own and the ones shared with it; a client sees the shared ones, read-only
  const mine = useMemo(() => (views ?? []).filter((v) => v.projectId === p.id && (v.visibility === "shared" || (operator && v.userId === me.user.id))), [views, p.id, operator, me.user.id]);

  const editable = mayEdit && !past, today = past ?? realToday;
  const fold = useDoneFold(work);
  const v = useWorkView({ settling: fold.settling, pid: p.id, items: work, today, names, layouts: LAYOUT_IDS, implied, saved: mine, lanes: editable && operator, calm: !operator });
  const roll = useMemo(() => rollups(items), [items]);

  // Writes shared by the layouts: add a task, change one field
  const add = async (title: string, extra: Record<string, unknown> = {}) => {
    try {
      await api(`${path}/items`, { method: "POST", body: { kind: "task", title, ...extra } });
      refresh();
      return true;
    } catch (e) {
      toast(problem(e));
      return false;
    }
  };
  const patch = async (i: Item, body: Record<string, unknown>) => {
    let version: number | undefined;
    try {
      version = (await api<Item | undefined>(`${path}/items/${i.id}`, { method: "PATCH", body: { version: i.version, ...body } }))?.version;
      if (body.status === "done" && v.groups[0]?.key === "all" && (v.state.layout === "list" || v.state.layout === "sheet")) fold.hold(i.id);
      // A tick or a reopen is said aloud: the row only changes its icon or moves
      if (body.status === "done") toast(`Done: ${i.title}`);
      else if (i.status === "done" && body.status) toast(`Reopened: ${i.title}`);
    } catch (e) {
      toast(clashed(e) ? `Someone changed "${i.title}" first. Showing the latest.` : problem(e));
    }
    refresh();
    return version;
  };

  const options: FilterOptions = {
    statuses: STATES.map((s) => [s, STATUS_WORDS[s] ?? s]),
    priorities: PRIORITY_WORDS,
    labels: (labels ?? []).map((l) => [l.id, l.name]),
    people: (members ?? []).map((m) => [m.userId, m.name || m.email]),
    deliverables: (deliverables ?? []).map((d) => [d.id, d.name]),
    parts: (parts ?? []).map((s) => [s.id, s.name]),
    kinds: [...new Set(work.map((i) => i.kind))].sort().map((k) => [k, kindLabel(k)]),
  };

  // Open the date line on the board, or put it away and return to today
  const replay = () => {
    setPastDay(undefined);
    if (!replaying) v.set({ layout: "board" });
    setSp((now) => { const next = new URLSearchParams(now); if (replaying) next.delete("past"); else next.set("past", "1"); return next; }, { replace: true, preventScrollReset: true });
  };
  const layout = LAYOUTS.find((l) => l.id === v.state.layout) ?? LAYOUTS[0]!;
  const Layout = layout.component;
  const strip = useStrip<HTMLDivElement>(sp.get("inbox") ?? layout.id);
  const loading = membersLoading || labelsLoading || deliverablesLoading || partsLoading || viewsLoading;
  const wait = <WorkWait layout={layout.id} today={today} />;
  const props: WorkLayoutProps = {
    project: p, items: v.items, groups: v.groups, fold,
    labelsById: maps.labels, membersById: maps.members, deliverablesById: maps.deliverables, partsById: maps.parts,
    // A past card has no panel of its own: the panel is the card as it is now
    onOpen: (i) => { if (!past) open(i.id); },
    view: v.state, rollups: roll, today, ...(past ? { past: true as const } : {}), kindLabel, editable, operator, patch, add, setSort: (sort) => v.set({ sort }),
  };
  // The view as it is when a save lands, not as it was when Save was pressed
  const latest = useRef(v);
  latest.current = v;
  const openItem = items.find((i) => hash === `#item-${i.id}`);
  // The request inbox, first in the strip, for whoever decides requests: its own address (?inbox=1), so Back and a link keep it
  const inbox = mayTriage && sp.get("inbox") === "1";
  const waiting = triageCount(past ? items.filter(WORK) : work, realToday);
  // The working view isn't the saved one it came from, or isn't saved at all
  const unsaved = operator && (v.dirty || (!v.loaded && differs(v.state, blankView(v.state.layout))));

  return (
    <section className="wk" aria-label="Work" data-past={inbox ? undefined : past}>
      <ViewTabs tid={org.id} views={mine} current={v.savedId} onOpen={v.open} canChange={operator} triage={mayTriage && (operator || waiting > 0 || inbox) ? { count: waiting, on: inbox, open: () => setSp((now) => { const next = new URLSearchParams(now); next.set("inbox", "1"); return next; }, { replace: true, preventScrollReset: true }) } : undefined} />
      {inbox ? <TriageInbox items={past ? items.filter(WORK) : work} tid={org.id} pid={p.id} today={realToday} onOpen={(i) => open(i.id)} /> : <>
      <Filters filter={v.state.filter} onChange={v.setFilter} options={options} operator={operator}
        onManageLabels={editable ? () => setManaging(true) : undefined}
        display={<>{v.state.layout === "board" && <BoardZoom zoom={workZoom} />}<button type="button" className="wk-add" aria-label="Play it back" title="Play it back" aria-pressed={replaying} onClick={replay}><History size={16} aria-hidden="true" /><span>Play it back</span></button><Display view={v.state} onChange={v.set} /></>}
        request={!operator && !past && request}
        layouts={<>
          <select className="wk-layout" aria-label="Layout" value={v.state.layout} onChange={(e) => v.set({ layout: e.target.value as typeof v.state.layout })}>
            {LAYOUTS.map((l) => <option key={l.id} value={l.id}>{l.label}</option>)}
          </select>
          <div ref={strip} className="switch wk-layouts" role="group" aria-label="Layout">
            {LAYOUTS.map((l) => {
              const Icon = l.icon;
              return <button key={l.id} title={l.label} aria-label={l.label} type="button" aria-pressed={v.state.layout === l.id} onClick={() => v.set({ layout: l.id })}><Icon size={16} aria-hidden="true" /><span>{l.label}</span></button>;
            })}
          </div>
        </>}
      />
      {unsaved && <UnsavedBar tid={org.id} projectId={p.id} view={v.state} loaded={v.loaded} onSaved={(s) => latest.current.attach(s.id)} onDiscard={() => void v.discard()} />}
      {loading ? wait : <Suspense fallback={wait}><Layout {...props} /><WarmLayouts /></Suspense>}
      {replaying && pb && shown && <Suspense fallback={null}><DateLine pb={pb} day={shown} go={setPastDay} close={replay} lanes={stagesFor(org, p)} names={titles} /></Suspense>}
      </>}
      {openItem && (!past || inbox) && <OpenPanel key={openItem.id} item={openItem} path={path} label={kindLabel(openItem.kind)} />}
      {editable && <LabelsManager open={managing} onClose={() => setManaging(false)} tid={org.id} pid={p.id} labels={labels ?? []} items={items} />}
    </section>
  );
}
