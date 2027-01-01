// apps/web/src/pages/all-workflow.tsx - All clients' Projects: every organization's projects in one read-only
// view. A plain list by client (Linear's and GitHub Projects' grouped lists: one row per project under
// its group's heading, what needs attention first), or every project on one board.


import { type Health, type Layer, type Project, isClosed, isOwnOrg, nextMove, waitingOn } from "@1neon/domain";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Board, PHASE_LANES, inPhases } from "../components/board.tsx";
import { ListWait } from "../components/list-wait.tsx";
import { FilterBar } from "../components/filter-bar.tsx";
import { BoardBySwitch, readBoardBy } from "../components/board-by.tsx";
import { BoardZoom } from "../components/board-zoom.tsx";
import { useTopBar } from "../components/shell.tsx";
import { gate, Stale } from "../components/reads.tsx";
import { Empty, HEALTH_LABEL, inStageFor, LAYERS, layerFromSlug, layerName, layerSlug, SelectTitle, Standing, Target, WaitingOn, worstFirst, daysLate } from "../components/ui.tsx";
import { prefs } from "../lib/prefs.ts";
import { read } from "../lib/reads.ts";
import { projectZoom } from "../lib/zoom.ts";
import type { AllProjects } from "../lib/types.ts";
import "../styles/split/work.css";
import "../styles/split/public-work.css";
import "../styles/split/home-public-work.css";


// One remembered view for lists of projects, shared with the Projects page
const VIEW_KEY = "1neon.projects.view";


// The operator's read-only board across every client, refreshed every 30 seconds
export function AllWorkflow() {
  const [params, setParams] = useSearchParams();
  // Test organizations (the replayed cases) show only when asked, kept in the address (?test=1)
  const test = params.get("test") === "1";
  const setTest = (on: boolean) => setParams((now) => { const next = new URLSearchParams(now); if (on) next.set("test", "1"); else next.delete("test"); return next; }, { replace: true });
  const all = useQuery({ queryKey: ["all-projects", test], queryFn: () => read<AllProjects>(`/all/projects${test ? "?test=1" : ""}`, { orgs: "array", projects: "array", stages: "array" }), refetchInterval: 30_000 });
  const phaseFilter = layerFromSlug(params.get("layer") ?? undefined);
  // A list by client or one combined board. The last one picked on any list of projects opens, and ?view=board in a link wins
  const asked = (["list", "board"] as const).find((v) => v === params.get("view"));
  const [picked, setPicked] = useState(() => prefs.get(VIEW_KEY, "list"));
  const view = asked ?? (picked === "board" ? "board" : "list");
  const setView = (v: "list" | "board") => {
    prefs.set(VIEW_KEY, v);
    setPicked(v);
    if (asked) setParams((now) => { const next = new URLSearchParams(now); next.delete("view"); return next; }, { replace: true });
  };
  // The list by client, or one list across clients with what needs attention on top, kept in the address (?order=attention)
  const byNeed = params.get("order") === "attention";
  const setByNeed = (on: boolean) => setParams((now) => { const next = new URLSearchParams(now); if (on) next.set("order", "attention"); else next.delete("order"); return next; }, { replace: true });
  // Every card under its NEON phase, or on neon1's lanes with what the client calls its workflow and lane
  const [by, setBy] = useState(() => readBoardBy("phases"));
  // Health filter, as on Projects: open projects with that health, kept in the address (?health=at_risk)
  const health = (["off_track", "at_risk", "on_track", "not_started"] as const).find((h) => h === params.get("health")) ?? "all";
  const setHealth = (h: Health | "all") => setParams((now) => { const next = new URLSearchParams(now); if (h === "all") next.delete("health"); else next.set("health", h); return next; }, { replace: true });
  // The phase too, kept in the address (?layer=needs), so the filter that is on is always on screen
  const setPhase = (v: string) => setParams((now) => { const next = new URLSearchParams(now); if (v === "all") next.delete("layer"); else next.set("layer", layerSlug(v as Layer)); return next; }, { replace: true });
  const clear = phaseFilter || health !== "all" ? () => setParams((now) => { const next = new URLSearchParams(now); next.delete("layer"); next.delete("health"); return next; }, { replace: true }) : undefined;
  useTopBar(<span>Projects</span>, []);
  // Nothing renders from the data while the gate shows loading or a failure
  const wait = gate([all]);
  const raw = wait ? undefined : all.data;
  const stagesOf = new Map(raw?.orgs.map((o) => [o.id, o.stages]) ?? []);
  const data = raw && {
    ...raw,
    projects: raw.projects
      .filter((p) => health === "all" || (p.health === health && !isClosed(stagesOf.get(p.tenantId) ?? [], p.stageId)))
      .filter((p) => !phaseFilter || stagesOf.get(p.tenantId)?.find((s) => s.id === p.stageId)?.layer === phaseFilter),
  };
  // Cards link into their own organization, where changes are allowed
  const slugOf = new Map(data?.orgs.map((o) => [o.id, o]) ?? []);
  // A project's page inside its own organization
  const href = (tenantId: string, key: string) => `/o/${slugOf.get(tenantId)?.slug}/projects/${key}`;
  // What the client calls a project's lane, where that differs from neon1's: "Client's lane: Kickoff"
  const own = (p: { id: string }) => { const x = data?.projects.find((y) => y.id === p.id); const mine = data?.stages.find((s) => s.id === x?.stageId)?.name; return x?.lane && x.lane !== mine ? `Client's lane: ${x.lane}` : undefined; };
  // Whose move a card is, as the list below words it: neon1 or the client, never a client's own name here
  const waits = (card: Project) => {
    // A card under a phase carries the phase as its stage, so the lane is read from the project itself
    const p = data?.projects.find((x) => x.id === card.id) ?? (card as AllProjects["projects"][number]);
    const o = slugOf.get(p.tenantId);
    const on = waitingOn(p, o?.stages.find((x) => x.id === p.stageId), false);
    return on === "paused" ? <span>Paused</span> : on && o ? <span>Waiting on {on === "client" && !isOwnOrg(o.slug) ? "client" : "neon1"}</span> : null;
  };
  // One row of either list; the flat one also names the client, since nothing above it does
  const row = (p: AllProjects["projects"][number], o: AllProjects["orgs"][number], named = false) => {
    const st = o.stages.find((x) => x.id === p.stageId);
    const done = isClosed(o.stages, p.stageId);
    // The phase, then neon1's lane where its name differs: "Execute · Build"
    const phase = layerName(st?.layer ?? "needs");
    const lane = st?.name ?? p.stageId;
    // Whose move it is: neon1 or the client. neon1's own work has no client to wait on
    const on = waitingOn(p, st, done);
    const who = on === "client" && !isOwnOrg(o.slug) ? "Client" : on && on !== "paused" ? "neon1" : undefined;
    return (
      <div key={p.id} className="ptr" role="row">
        <span role="cell"><Link className="ptr-link" to={href(p.tenantId, p.key)}><span className="s">{p.key}</span><span className="t">{p.name}</span>{named && <span className="tag client">{o.clientId}</span>}</Link></span>
        <span className="ptr-facts">
          <span role="cell" className="small stage-cell" title={own(p)}>{lane === phase || done ? lane : `${phase} · ${lane}`} {!done && !p.ended && <span className="muted">{inStageFor(p.stageEnteredAt)}</span>}</span>
          <span role="cell"><Standing health={p.health} closed={done} since={p.stageEnteredAt} ended={p.ended} /></span>
          <span role="cell" className={`small move-cell${on ? "" : " none"}`}><WaitingOn who={who} paused={on === "paused"} note={p.waiting?.need} next={nextMove(p, st, done)} /></span>
          <span role="cell" className={`small${p.targetDate ? "" : " none"}`}><Target date={p.targetDate} closed={done} /></span>
        </span>
      </div>
    );
  };
  // Across every client, what to look at first: longest past its target, then health, then the next target date
  const urgent = data && [...data.projects]
    .filter((p) => !p.ended && !isClosed(stagesOf.get(p.tenantId) ?? [], p.stageId))
    .sort((a, b) => daysLate(b.targetDate, false) - daysLate(a.targetDate, false) || worstFirst<typeof a>(() => false)(a, b) || (a.targetDate ?? "9999").localeCompare(b.targetDate ?? "9999"));
  const head = (
    <div className="ptr head" role="row">
      <span role="columnheader">Project</span><span role="columnheader">Phase and lane</span><span role="columnheader">Health</span><span role="columnheader">Waiting on</span><span role="columnheader">Target</span>
    </div>
  );

  return (
    <>
      {/* Archived projects and inactive organizations are left out; closed projects stay */}
      <div className="page-head">
        <h1 className="page-title">Projects</h1>
        {/* Two plain toggle buttons, as on Projects: Tab reaches each, Enter or Space picks it */}
        <div className="switch" role="group" aria-label="View">
          <button type="button" aria-pressed={view === "list"} onClick={() => setView("list")}>List</button>
          <button type="button" aria-pressed={view === "board"} onClick={() => setView("board")}>Board</button>
        </div>
        {/* The list names both phase and lane on every row, so only the board asks which to group by */}
        {view === "list" && (
          <div className="switch" role="group" aria-label="Order">
            <button type="button" aria-pressed={!byNeed} onClick={() => setByNeed(false)}>By client</button>
            <button type="button" aria-pressed={byNeed} onClick={() => setByNeed(true)}>Needs attention</button>
          </div>
        )}
        {view === "board" && <div className="board-how"><BoardBySwitch by={by} setBy={setBy} /><BoardZoom zoom={projectZoom} /></div>}
      </div>
      <FilterBar clear={clear}>
        <select aria-label="Phase" data-on={phaseFilter ? true : undefined} value={phaseFilter ?? "all"} onChange={(e) => setPhase(e.target.value)}>
          {!phaseFilter && <SelectTitle>Phase</SelectTitle>}
          <option value="all">Any phase</option>
          {LAYERS.map((l) => <option key={l} value={l}>{layerName(l)}</option>)}
        </select>
        <select aria-label="Health" data-on={health !== "all" || undefined} value={health} onChange={(e) => setHealth(e.target.value as Health | "all")}>
          {health === "all" && <SelectTitle>Health</SelectTitle>}
          <option value="all">Any health</option>
          {(["off_track", "at_risk", "on_track", "not_started"] as const).map((h) => <option key={h} value={h}>{HEALTH_LABEL[h]}</option>)}
        </select>
        <button type="button" className="chip" aria-pressed={test} data-on={test || undefined} onClick={() => setTest(!test)}>Show test</button>
      </FilterBar>
      <Stale reads={[all]} />
      {wait && all.data === undefined && !all.isError && view === "list" ? <ListWait all heads={["Project", "Phase and lane", "Health", "Waiting on", "Target"]} /> : wait}
      {data && data.projects.length === 0 && (view === "board" || clear || data.orgs.length === 0) && <Empty text={clear ? "No project matches." : "No client projects yet."} action={clear ? <button type="button" className="btn btn-ghost" onClick={clear}>Clear filters</button> : <Link className="small" to="/all/clients">Free accounts are under Clients</Link>} />}
      {/* One board: the default stages, each card tagged with its client ID */}
      {data && data.projects.length > 0 && view === "board" && (
        by === "phases"
          ? <Board key="phases" waits={waits} place="all:phases" stages={PHASE_LANES} projects={inPhases(data.projects, (p) => data.stages.find((s) => s.id === p.stageId))} hrefFor={(p) => href(p.tenantId, p.key)} orgName={(p) => slugOf.get(p.tenantId)?.clientId} phaseFilter={phaseFilter} />
          : <Board key="lanes" waits={waits} place="all:lanes" stages={data.stages} projects={data.projects} hrefFor={(p) => href(p.tenantId, p.key)} orgName={(p) => slugOf.get(p.tenantId)?.clientId} note={own} phaseFilter={phaseFilter} />
      )}
      {/* The list: one group per client, one row per project; empty clients are skipped */}
      {urgent && view === "list" && byNeed && urgent.length === 0 && data!.projects.length > 0 && <Empty text="No open projects." />}
      {urgent && view === "list" && byNeed && urgent.length > 0 && (
        <div className="ptable all" role="table" aria-label="Projects that need attention first">
          {head}
          {urgent.map((p) => row(p, slugOf.get(p.tenantId)!, true))}
        </div>
      )}
      {data && view === "list" && !byNeed && (
        <div className="lanes">
          {data.orgs.map((o) => {
            const mine = data.projects.filter((p) => p.tenantId === o.id);
            // A client without projects shows only when nothing is filtered, so a new organization is never lost
            if (mine.length === 0) return clear ? null : <section className="lane" key={o.id}><h3 aria-level={2}><Link to={`/o/${o.slug}/workspace`}>{o.name}</Link> <span className="tag client">{o.clientId}</span>{o.showcase && <> <span className="tag client">Showcase</span></>} <span className="muted small">No projects yet</span></h3></section>;
            // What needs attention reads first: off track, at risk, past target; then by lane, earliest first
            const place = new Map(o.stages.map((st, i) => [st.id, i]));
            const worst = worstFirst<(typeof mine)[number]>((p) => isClosed(o.stages, p.stageId));
            const rows = [...mine].sort((a, b) => worst(a, b) || (place.get(a.stageId) ?? 0) - (place.get(b.stageId) ?? 0) || a.key.localeCompare(b.key));
            // The count says what is still open and what is finished, never calling closed work active
            const closed = mine.filter((p) => isClosed(o.stages, p.stageId)).length;
            const counts = [mine.length - closed > 0 && `${mine.length - closed} open`, closed > 0 && `${closed} closed`].filter(Boolean).join(" · ");
            return (
              <section className="lane" key={o.id}>
                <h3 aria-level={2}><Link to={`/o/${o.slug}/workspace`}>{o.name}</Link> <span className="tag client">{o.clientId}</span>{o.showcase && <> <span className="tag client">Showcase</span></>} <span className="muted small">{counts}</span></h3>
                <div className="ptable all" role="table" aria-label={`${o.name} projects`}>
                  {/* Column names show once, over the first client; the rest keep them for screen readers */}
                  <div className="ptr head" role="row">
                    <span role="columnheader">Project</span><span role="columnheader">Phase and lane</span><span role="columnheader">Health</span><span role="columnheader">Waiting on</span><span role="columnheader">Target</span>
                  </div>
                  {rows.map((p) => row(p, o))}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
