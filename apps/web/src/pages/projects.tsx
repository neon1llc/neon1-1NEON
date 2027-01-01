// apps/web/src/pages/projects.tsx - Projects hub: every project as a sortable, filterable list, on the
// stage board (workflow.tsx), or on a timeline from start to target date. The list and timeline views
// follow Kaneo and Plane; one page with three views follows Linear's Projects.


import { approversOf, todayIn, type Health, clientMayArchive, isClosed, isOver, isOwnOrg, nextMove, ownerOf, type Layer, type Project, stagesFor, waitingOn } from "@1neon/domain";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, Navigate, useParams, useSearchParams } from "react-router";
import { Workflow } from "./workflow.tsx";
import { BoardBySwitch, readBoardBy } from "../components/board-by.tsx";
import { BoardZoom } from "../components/board-zoom.tsx";
import { ListWait } from "../components/list-wait.tsx";
import { FilterBar } from "../components/filter-bar.tsx";
import { gate, Stale } from "../components/reads.tsx";
import { RowMenu } from "../components/row-menu.tsx";
import { Trail, useTopBar } from "../components/shell.tsx";
import { Empty, HEALTH_LABEL, inStageFor, Standing, Target, WaitingOn, worstFirst, LAYERS, layerFromSlug, layerName, layerSlug, SelectTitle, useAsk, useToast } from "../components/ui.tsx";
import { api } from "../lib/api.ts";
import { problem, useMembers, useProjects, useRefresh } from "../lib/hooks.ts";
import { slide } from "../lib/motion.ts";
import { useDrafts } from "../lib/drafts.ts";
import { prefs } from "../lib/prefs.ts";
import { projectZoom } from "../lib/zoom.ts";
import { useOrg, useSession } from "../lib/context.ts";
import "../styles/split/work.css";
import "../styles/split/public-work.css";
import "../styles/split/home-public-work.css";


// How the list can be ordered, in plain words
const SORTS = {
  stage: "Phase",
  health: "Worst first",
  target: "Target date",
  updated: "Recently changed",
  name: "Name",
} as const;
type Sort = keyof typeof SORTS;

// The health filter, worst first, as Worst first sorts
const HEALTHS = ["off_track", "at_risk", "on_track", "not_started"] as const satisfies readonly Health[];


// The views, left to right; switching pans that way
const VIEWS = ["list", "board", "timeline"] as const;
type View = (typeof VIEWS)[number];

// The person's last view and sort, kept in this browser only
const VIEW_KEY = "1neon.projects.view";
const read = (k: string, d: string) => prefs.get(k, d);
const write = (k: string, v: string) => prefs.set(k, v);


/** The old per-layer pages (/layer/needs): Projects, filtered to that layer */
export function LayerRedirect() {
  const { layer } = useParams();
  return <Navigate to={`../../projects?layer=${layer ?? ""}`} relative="path" replace />;
}


// Every project in the organization, as a list, a board, or a timeline
export function Projects() {
  const { org, summary, canWrite, prospect } = useOrg();
  const drafts = useDrafts(org.id, prospect && canWrite);
  const projects = useProjects(org.id);
  const [q, setQ] = useState("");
  const [archived, setArchived] = useState(false);
  const [params, setParams] = useSearchParams();
  // The filters live in the address (?layer=needs&health=at_risk), so a shared link, Back, and Forward keep them.
  // Health shows open projects with that health; closed work reads "Closed", so it drops out
  const askedLayer = LAYERS.find((l) => l === layerFromSlug(params.get("layer") ?? undefined));
  const layer: Layer | "all" = askedLayer ?? "all";
  const health: Health | "all" = HEALTHS.find((h) => h === params.get("health")) ?? "all";
  // One filter changed, the rest of the address kept; replacing the entry, so Back leaves the page as before
  const picked = useRef(false);
  const filter = (k: "layer" | "health", v: string | undefined) => { if (k === "layer") picked.current = true; setParams((now) => { const next = new URLSearchParams(now); if (v) next.set(k, v); else next.delete(k); next.delete("view"); return next; }, { replace: true }); };
  // Whether the board groups cards under phases or lanes; the page head holds the switch, the board reads it
  const [by, setBy] = useState(() => readBoardBy());
  const [sort, setSort] = useState<Sort>(() => read(`${VIEW_KEY}.sort`, "stage") as Sort);
  // ?view=board (the old Board address lands here) wins over the remembered view
  const [view, setView] = useState<View>(() => (VIEWS.find((v) => v === params.get("view")) ?? read(VIEW_KEY, "list")) as View);
  // A link to ?view=board (search, Home's shortcut) switches the view even when Projects is already open
  const asked = VIEWS.find((v) => v === params.get("view"));
  useEffect(() => { if (asked) setView(asked); }, [asked]);
  // A phase link from elsewhere shows the list unless it asks for the Board; a phase picked here keeps the view
  useEffect(() => { if (askedLayer && view === "board" && asked !== "board" && !picked.current) setView("list"); picked.current = false; }, [askedLayer]); // eslint-disable-line react-hooks/exhaustive-deps
  useTopBar(<Trail full={<>{org.name} · Projects</>} short={org.name} />, [org.name]);
  // Stage lookup for each row's layer and stage name, and each stage's place on the board
  // Who a row names: the viewer as "You", a member by name, and nobody for someone no longer here
  const me = useSession();
  const members = useMembers(org.id);
  const nameOf = (userId: string | undefined) => userId === me.user.id ? "You" : members.data?.find((m) => m.userId === userId)?.name || undefined; // a name, never an email address in a list
  // Whose move it is: neon1, or for the client its decision maker by name
  const holder = (p: Project, lane: ReturnType<typeof laneOf>, closed: boolean) => {
    const on = waitingOn(p, lane, closed);
    if (on && on !== "paused" && lane?.at === 0 && drafts.has(p.key)) return "draft";
    if (on !== "client") return on;
    return nameOf(approversOf(p.people)[0]?.userId) ?? (isOwnOrg(summary.slug) ? "neon1" : org.name);
  };
  const laneOf = (p: Project) => { const lanes = stagesFor(org, p); const at = lanes.findIndex((s) => s.id === p.stageId); return at < 0 ? undefined : { ...lanes[at]!, at }; };
  const PHASE_AT = { needs: 0, execution: 1, observation: 2, next: 3 } as const;

  // What needs attention first: off track, at risk, past target; closed work last
  const worst = worstFirst<Project>((p) => isOver(p, stagesFor(org, p)));

  // What the filters keep, on the list, the timeline, and the board alike
  const matches = (p: Project) => (layer === "all" || laneOf(p)?.layer === layer)
    && (health === "all" || (p.health === health && !isOver(p, stagesFor(org, p))))
    && (p.key + p.name + p.summary).toLowerCase().includes(q.toLowerCase());
  const clear = q || layer !== "all" || health !== "all" || (archived && view !== "board") ? () => {
    setQ("");
    setArchived(false);
    if (askedLayer) picked.current = true;
    setParams((now) => { const next = new URLSearchParams(now); next.delete("layer"); next.delete("health"); return next; }, { replace: true });
  } : undefined;

  // Archived or live, then the filters, then sort
  const list = useMemo(() => (projects.data ?? [])
    .filter((p) => p.archived === archived && matches(p))
    .sort((a, b) => {
      if (sort === "target") return (a.targetDate ?? "9999").localeCompare(b.targetDate ?? "9999");
      if (sort === "updated") return b.updatedAt.localeCompare(a.updatedAt);
      if (sort === "name") return a.name.localeCompare(b.name);
      if (sort === "health") { const w = worst(a, b); if (w) return w; }
      // Workflows differ in their lanes, so order by phase first, then by the lane's place in its own workflow
      const la = laneOf(a), lb = laneOf(b);
      return PHASE_AT[la?.layer ?? "needs"] - PHASE_AT[lb?.layer ?? "needs"] || (la?.at ?? 0) - (lb?.at ?? 0) || a.key.localeCompare(b.key);
    }),
  // eslint-disable-next-line react-hooks/exhaustive-deps
  [projects.data, archived, layer, health, q, sort, org]);

  // Archive from the list, after the same question the project page asks; restore at once. Behind each
  // row's quiet dots menu, for editors only
  const ask = useAsk();
  const toast = useToast();
  const refresh = useRefresh(org.id);
  const setArchived_ = async (p: Project, on: boolean) => {
    if (on && !(await ask({
      title: `Archive ${p.key}?`,
      body: `${p.name} leaves the project list, the Board, Coming up, and search, and can't be changed or take new files while it's archived. Nothing is deleted: its items, files, invoices, and history stay readable, and you can restore it at any time from the Archived list.`,
      yes: "Archive it",
    }))) return;
    try {
      await api(`/t/${org.id}/projects/${p.id}`, { method: "PATCH", body: { version: p.version, archived: on } });
      toast(on ? `${p.key} archived` : `${p.key} restored`);
    } catch (e) {
      toast(problem(e));
    }
    refresh();
  };
  // Work under way is neon1's to shelve, so a client's row has no menu then
  const menu = (p: Project) => canWrite && (p.archived || me.operator || clientMayArchive(stagesFor(org, p), p.stageId)) && <RowMenu label={`More for ${p.key}`} actions={[p.archived ? { label: "Restore from archive", run: () => void setArchived_(p, false) } : { label: "Archive…", run: () => void setArchived_(p, true) }]} />;

  // Picking a view drops ?view from the address, so it no longer overrides the remembered one
  const pick = (v: View) => { if (v === view) return; write(VIEW_KEY, v); if (params.has("view")) setParams((now) => { const next = new URLSearchParams(now); next.delete("view"); return next; }, { replace: true }); slide(VIEWS.indexOf(v) > VIEWS.indexOf(view) ? "next" : "back", () => setView(v)); };
  const pickLayer = (l: Layer | "all") => filter("layer", l === "all" ? undefined : layerSlug(l));
  const order = (s: Sort) => { setSort(s); write(`${VIEW_KEY}.sort`, s); };
  // Loading, or failed with nothing to show: no empty list and no "No projects yet" until it answers
  const wait = gate([projects]);
  return (
    <>
      {/* Title, the list, board, or timeline switch, and New project for editors */}
      <div className="page-head">
        <h1 className="page-title">Projects</h1>
        {/* Two plain toggle buttons: Tab reaches each, Enter or Space picks it, and the pressed one is announced */}
        <div className="switch" role="group" aria-label="View">
          <button type="button" aria-pressed={view === "list"} onClick={() => pick("list")}>List</button>
          <button type="button" aria-pressed={view === "board"} onClick={() => pick("board")} data-tour="nav-board">Board</button>
          <button type="button" aria-pressed={view === "timeline"} onClick={() => pick("timeline")}>Timeline</button>
        </div>
        {/* The board's columns: its own switch beside the views, once there is a board to switch */}
        {view === "board" && (projects.data ?? []).some((p) => !p.archived) && <div className="board-how"><BoardBySwitch by={by} setBy={setBy} /><BoardZoom zoom={projectZoom} /></div>}
        {canWrite && <Link className="btn btn-primary" data-tour="new-project" to={`/o/${summary.slug}/projects/new`}>New project</Link>}
      </div>
      {/* Search, phase, health, sort, and archived: one line, each filter that is on tinted and reading its value */}
      <FilterBar search={{ label: "Search projects", value: q, set: setQ }} clear={clear}>
        <select aria-label="Phase" data-on={layer !== "all" || undefined} value={layer} onChange={(e) => pickLayer(e.target.value as Layer | "all")}>
          {layer === "all" && <SelectTitle>Phase</SelectTitle>}
          <option value="all">Any phase</option>
          {LAYERS.map((l) => <option key={l} value={l}>{layerName(l)}</option>)}
        </select>
        <select aria-label="Health" data-on={health !== "all" || undefined} value={health} onChange={(e) => filter("health", e.target.value === "all" ? undefined : e.target.value)}>
          {health === "all" && <SelectTitle>Health</SelectTitle>}
          <option value="all">Any health</option>
          {HEALTHS.map((h) => <option key={h} value={h}>{HEALTH_LABEL[h]}</option>)}
        </select>
        {view === "list" && (
          <select aria-label="Sort by" data-on={sort !== "stage" || undefined} value={sort} onChange={(e) => order(e.target.value as Sort)}>
            <SelectTitle>Sort: {SORTS[sort]}</SelectTitle>
            {(Object.keys(SORTS) as Sort[]).map((s) => <option key={s} value={s}>{SORTS[s]}</option>)}
          </select>
        )}
        {/* The board holds live projects only */}
        {view !== "board" && <button type="button" className={`chip${archived ? " on" : ""}`} aria-pressed={archived} onClick={() => setArchived(!archived)}>Archived</button>}
      </FilterBar>
      {/* The board is every live project by stage, with its own moves */}
      {view === "board" ? <div className="slide-stage"><Workflow embedded by={by} setBy={setBy} only={matches} clear={clear} /></div> : <>
      <Stale reads={[projects]} />
      {/* Loading the list view shows its head and pale rows; the timeline, and a failure, keep the plain gate */}
      {wait && projects.data === undefined && !projects.isError && view === "list" ? <ListWait heads={["Project", "Lane", "Health", "Waiting on", "Owner", "Target"]} /> : wait}
      {!wait && list.length === 0 && (
        clear ? <Empty text="No project matches." action={<button type="button" className="btn btn-ghost" onClick={clear}>Clear filters</button>} />
          : projects.data?.some((p) => p.archived) ? <Empty text="All projects are archived." action={<button type="button" className="btn btn-ghost" onClick={() => setArchived(true)}>Show archived</button>} />
          : <Empty text="No projects yet." action={canWrite && <Link className="btn btn-primary" to={`/o/${summary.slug}/projects/new`}>Start the first one</Link>} />
      )}
      {wait ? null : view === "list" ? (
        // One row per project: key and name, lane with its days, health (or closed and when), whose move it is, its owner, and target date
        <div className="ptable slide-stage" data-tour="project-list" role="table" aria-label="Projects">
          {list.length > 0 && (
            <div className="ptr head" role="row">
              <span role="columnheader">Project</span><span role="columnheader">Lane</span><span role="columnheader">Health</span><span role="columnheader">Waiting on</span><span role="columnheader">Owner</span><span role="columnheader">Target</span><span role="columnheader"><span className="sr">Actions</span></span>
            </div>
          )}
          {list.map((p) => {
            const s = laneOf(p);
            const closed = isClosed(stagesFor(org, p), p.stageId);
            const on = holder(p, s, closed);
            const owner = nameOf(ownerOf(p)?.userId);
            return (
              // The whole row opens the project (its link stretches over it); the dots menu sits above that
              <div key={p.id} className="ptr" role="row">
                <span role="cell"><Link className="ptr-link" to={`/o/${summary.slug}/projects/${p.key}`}><span className="s">{p.key}</span><span className="t">{p.name}</span></Link></span>
                {/* The facts after the name: columns on a wide screen, one wrapping line under the name on a phone */}
                <span className="ptr-facts">
                  <span role="cell" className="small stage-cell">{s?.name ?? p.stageId} {!closed && !p.ended && <span className="muted">{inStageFor(p.stageEnteredAt)}</span>}</span>
                  <span role="cell"><Standing health={p.health} closed={closed} since={p.stageEnteredAt} ended={p.ended} /></span>
                  <span role="cell" className={`small move-cell${on ? "" : " none"}`}>{on === "draft" ? <Link to={`/o/${summary.slug}/workspace?ask=${p.key}#first-read`}>Draft · Review and request a first read</Link> : <WaitingOn who={on === "paused" ? undefined : on} paused={on === "paused"} note={p.waiting?.need} next={nextMove(p, s, closed)} />}</span>
                  <span role="cell" className={`small owner-cell${owner ? "" : " none"}`}>{owner ?? <span className="sr">None</span>}</span>
                  <span role="cell" className={`small${p.targetDate ? "" : " none"}`}><Target date={p.targetDate} closed={closed || !!p.ended} today={todayIn(org.timeZone)} /></span>
                </span>
                <span role="cell" className="ptr-more">{menu(p)}</span>
              </div>
            );
          })}
        </div>
      ) : (
        <Timeline projects={list} slug={summary.slug} menu={menu} stageOf={(p) => { const st = laneOf(p); return { name: st?.name ?? "", layer: st?.layer ?? "needs", last: isOver(p, stagesFor(org, p)) }; }} />
      )}
      </>}
    </>
  );
}


/**
 * Projects as bars from when they started to their target date. A week grid with dated ticks (months
 * when the span is long), today as a dashed line, time still ahead lighter, each target as a
 * diamond, and time past a target in red. Each row says its stage and how the date stands, and a legend explains the colors
 */
function Timeline({ projects, slug, stageOf, menu }: { projects: Project[]; slug: string; stageOf: (p: Project) => { name: string; layer: Layer; last: boolean }; menu: (p: Project) => ReactNode }) {
  const day = 86_400_000;
  const today = new Date(new Date().toDateString()).getTime();
  // Projects without a target date run to today (at least two weeks), faded at the end
  const spans = projects.map((p) => {
    const start = new Date(new Date(p.createdAt).toDateString()).getTime();
    const target = p.targetDate ? Date.parse(`${p.targetDate}T00:00`) : undefined;
    const end = target ?? Math.max(today, start + 14 * day);
    return { p, start, end, target, stage: stageOf(p) };
  });
  if (!spans.length) return null;
  // The range fits the open work, a week before its first start (looking back a quarter at most) and two
  // weeks past its last date. Older starts, a care plan a year in or closed work, are cut square at the left
  // edge and keep their start date, as a roadmap's quarter view does
  const open = spans.filter((s) => !s.stage.last);
  const fit = open.length ? open : spans;
  const min = Math.max(Math.min(...fit.map((s) => s.start), today), today - 91 * day) - 7 * day;
  const max = Math.max(...fit.map((s) => s.end), today) + 14 * day;
  const pct = (t: number) => ((Math.min(Math.max(t, min), max) - min) / (max - min)) * 100;
  // Ticks: every Monday with its date while the span is under about four months, else each month
  const weekly = max - min <= 120 * day;
  const ticks: { at: number; label: string }[] = [];
  if (weekly) {
    const d = new Date(min);
    d.setDate(d.getDate() + ((8 - d.getDay()) % 7 || 7));
    for (; d.getTime() < max; d.setDate(d.getDate() + 7)) ticks.push({ at: d.getTime(), label: d.toLocaleDateString(undefined, { month: "short", day: "numeric" }) });
  } else {
    for (let d = new Date(new Date(min).getFullYear(), new Date(min).getMonth() + 1, 1); d.getTime() < max; d.setMonth(d.getMonth() + 1)) ticks.push({ at: d.getTime(), label: d.toLocaleString(undefined, { month: "short" }) });
  }
  // A date from another year says its year: a cut bar's start may be a year back
  const short = (t: number) => new Date(t).toLocaleDateString(undefined, { month: "short", day: "numeric", year: new Date(t).getFullYear() === new Date(today).getFullYear() ? undefined : "numeric" });
  // How a project's date stands, in words: days left, days late, or no date yet
  const standing = (target: number | undefined, last: boolean) => {
    if (target === undefined) return "no target date";
    const n = Math.round((target - today) / day);
    if (last) return `target ${short(target)}`;
    return n > 0 ? `${n}d left, target ${short(target)}` : n === 0 ? "due today" : `${-n}d past target`;
  };
  // The grid lines every row draws behind its bar
  const grid = ticks.map((t) => <i key={t.at} className="tl-tick" style={{ left: `${pct(t.at)}%` }} aria-hidden="true" />);
  return (
    <div className="timeline slide-stage" data-tour="project-list">
      {/* What the colors and marks mean */}
      <div className="tl-legend small muted" aria-hidden="true">
        <span><i className="tl-key bar" />Started</span>
        <span><i className="tl-key diamond" />Target</span>
        <span><i className="tl-key late" />Past target</span>
        <span><i className="tl-key now" />Today</span>
      </div>
      {/* Date ticks and today, lined up with the bars below */}
      <div className="tl-row head" aria-hidden="true">
        <span className="small muted">Started → target</span>
        <span className="tl-track">
          {ticks.map((m) => <span key={m.at} className="tl-month" style={{ left: `${pct(m.at)}%` }}>{m.label}</span>)}
          <span className="tl-month today" style={{ left: `${pct(today)}%` }}>Today</span>
        </span>
      </div>
      <div className="tl-rows">
        {spans.map(({ p, start, end, target, stage }) => {
          const late = target !== undefined && target < today && !stage.last;
          const words = `${p.key} ${p.name}: started ${short(start)}, ${stage.name}, ${standing(target, stage.last)}`;
          return (
            // The row opens the project (its link stretches over it); the dots menu sits above that
            <div key={p.id} className="tl-row">
              <span className="tl-name">
                <Link className="tl-link" to={`/o/${slug}/projects/${p.key}`} aria-label={words}><span className="s">{p.key}</span> {p.name}</Link>
                {/* A row without a target says only its lane; the bar's faded end already shows it is open */}
                <span className={`tl-sub${late ? " late" : ""}`}>{stage.name}{target !== undefined && ` · ${standing(target, stage.last)}`}</span>
              </span>
              <span className="tl-track" title={words}>
                {grid}
                <i className="tl-now" style={{ left: `${pct(today)}%` }} aria-hidden="true" />
                {/* Work that ended before the range draws no bar; its row still says its lane and target */}
                {end >= min && <span className={`tl-bar${target === undefined ? " open" : ""}${start < min ? " cut" : ""}${pct(start) < 12 ? " first" : ""}`} style={{ left: `${pct(start)}%`, width: `${Math.max(1.5, pct(end) - pct(start))}%` }}>
                  <span className="tl-date">{short(start)}</span>
                </span>}
                {/* Time still ahead shows lighter, so the solid part is how far along the calendar it is */}
                {target !== undefined && today < end && <span className="tl-ahead" style={{ left: `${pct(Math.max(start, today))}%`, width: `${pct(end) - pct(Math.max(start, today))}%` }} aria-hidden="true" />}
                {/* Time past the target, from the target to today */}
                {late && <span className="tl-late" style={{ left: `${pct(target)}%`, width: `${pct(today) - pct(target)}%` }} aria-hidden="true" />}
                {target !== undefined && target >= min && <i className="tl-target" style={{ left: `${pct(target)}%` }} aria-hidden="true" />}
              </span>
              <span className="tl-more">{menu(p)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
