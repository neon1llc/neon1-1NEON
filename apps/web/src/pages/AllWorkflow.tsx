// apps/web/src/pages/AllWorkflow.tsx - All clients: every organization's projects in one read-only
// view. A plain list by client (Linear's and GitHub Projects' grouped lists: one row per project under
// its group's heading, what needs attention first), or every project on one board.


import { type Health, type Layer, isClosed, isOwnOrg, waitingOn } from "@1neon/domain";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import { Board, PHASE_LANES, inPhases } from "../components/Board.tsx";
import { ListWait } from "../components/ListWait.tsx";
import { FilterBar } from "../components/FilterBar.tsx";
import { BoardBySwitch, readBoardBy } from "../components/BoardBy.tsx";
import { BoardZoom } from "../components/BoardZoom.tsx";
import { useTopBar } from "../components/Shell.tsx";
import { gate, Stale } from "../components/Reads.tsx";
import { Dialog, Empty, HEALTH_LABEL, inStageFor, LAYERS, layerFromSlug, layerName, layerSlug, SelectTitle, Standing, Target, WaitingOn, worstFirst } from "../components/ui.tsx";
import { api } from "../lib/api.ts";
import { problem, useSubmit } from "../lib/hooks.ts";
import { prefs } from "../lib/prefs.ts";
import { read } from "../lib/reads.ts";
import { projectZoom } from "../lib/zoom.ts";
import type { AllProjects } from "../lib/types.ts";


// One remembered view for lists of projects, shared with the Projects page
const VIEW_KEY = "1neon.projects.view";


// A new organization with neon1 as its only person. Name only; the address follows from it. Nobody is
// emailed or invited: People is where invitations go out, whenever neon1 chooses. References: Linear's and
// GitHub's create dialogs (one required field, the rest later) and Slack's "create a workspace" (private until invited)
function NewOrg({ open, onClose }: { open: boolean; onClose: () => void }) {
  const qc = useQueryClient();
  const nav = useNavigate();
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [pending, run] = useSubmit();
  const create = (e: React.FormEvent) => {
    e.preventDefault();
    void run(async () => {
      setError("");
      try {
        const t = await api<{ slug: string }>("/orgs", { method: "POST", body: { name: name.trim() } });
        await Promise.all([qc.invalidateQueries({ queryKey: ["me"] }), qc.invalidateQueries({ queryKey: ["all-projects"] })]);
        setName("");
        onClose();
        nav(`/o/${t.slug}/workspace`);
      } catch (x) {
        setError(problem(x));
      }
    });
  };
  return (
    <Dialog open={open} onClose={onClose} label="New organization" className="ask">
      <h2>New organization</h2>
      <form onSubmit={create}>
        <label htmlFor="org-name">Name</label>
        <input id="org-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={80} required autoComplete="off" autoFocus />
        {error && <p className="warn" role="alert">{error}</p>}
        <div className="actions">
          <button className="btn btn-primary" disabled={pending || !name.trim()}>{pending ? "Creating…" : "Create"}</button>
          <button type="button" className="btn btn-ghost" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </Dialog>
  );
}


// The operator's read-only board across every client, refreshed every 30 seconds
export function AllWorkflow() {
  const [adding, setAdding] = useState(false);
  const all = useQuery({ queryKey: ["all-projects"], queryFn: () => read<AllProjects>("/all/projects", { orgs: "array", projects: "array", stages: "array" }), refetchInterval: 30_000 });
  const [params, setParams] = useSearchParams();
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
  // Every card under its NEON phase, or on neon1's lanes with what the client calls its workflow and lane
  const [by, setBy] = useState(() => readBoardBy("phases"));
  // Health filter, as on Projects: open projects with that health, kept in the address (?health=at_risk)
  const health = (["off_track", "at_risk", "on_track", "not_started"] as const).find((h) => h === params.get("health")) ?? "all";
  const setHealth = (h: Health | "all") => setParams((now) => { const next = new URLSearchParams(now); if (h === "all") next.delete("health"); else next.set("health", h); return next; }, { replace: true });
  // The phase too, kept in the address (?layer=needs), so the filter that is on is always on screen
  const setPhase = (v: string) => setParams((now) => { const next = new URLSearchParams(now); if (v === "all") next.delete("layer"); else next.set("layer", layerSlug(v as Layer)); return next; }, { replace: true });
  const clear = phaseFilter || health !== "all" ? () => setParams((now) => { const next = new URLSearchParams(now); next.delete("layer"); next.delete("health"); return next; }, { replace: true }) : undefined;
  useTopBar(<span>All clients</span>, []);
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
  return (
    <>
      {/* Archived projects and inactive organizations are left out; closed projects stay */}
      <div className="page-head">
        <h1 className="page-title">All clients</h1>
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setAdding(true)}>New organization</button>
        {/* Two plain toggle buttons, as on Projects: Tab reaches each, Enter or Space picks it */}
        <div className="switch" role="group" aria-label="View">
          <button type="button" aria-pressed={view === "list"} onClick={() => setView("list")}>List</button>
          <button type="button" aria-pressed={view === "board"} onClick={() => setView("board")}>Board</button>
        </div>
        {/* The list names both phase and lane on every row, so only the board asks which to group by */}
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
      </FilterBar>
      <NewOrg open={adding} onClose={() => setAdding(false)} />
      <Stale reads={[all]} />
      {wait && all.data === undefined && !all.isError && view === "list" ? <ListWait all heads={["Project", "Phase and lane", "Health", "Waiting on", "Target"]} /> : wait}
      {data && data.projects.length === 0 && (view === "board" || clear || data.orgs.length === 0) && <Empty text={clear ? "No project matches." : "No projects in any organization yet."} action={clear && <button type="button" className="btn btn-ghost" onClick={clear}>Clear filters</button>} />}
      {/* One board: the default stages, each card tagged with its client ID */}
      {data && data.projects.length > 0 && view === "board" && (
        by === "phases"
          ? <Board key="phases" place="all:phases" stages={PHASE_LANES} projects={inPhases(data.projects, (p) => data.stages.find((s) => s.id === p.stageId))} hrefFor={(p) => href(p.tenantId, p.key)} orgName={(p) => slugOf.get(p.tenantId)?.clientId} phaseFilter={phaseFilter} />
          : <Board key="lanes" place="all:lanes" stages={data.stages} projects={data.projects} hrefFor={(p) => href(p.tenantId, p.key)} orgName={(p) => slugOf.get(p.tenantId)?.clientId} note={own} phaseFilter={phaseFilter} />
      )}
      {/* The list: one group per client, one row per project; empty clients are skipped */}
      {data && view === "list" && (
        <div className="lanes">
          {data.orgs.map((o) => {
            const mine = data.projects.filter((p) => p.tenantId === o.id);
            // A client without projects shows only when nothing is filtered, so a new organization is never lost
            if (mine.length === 0) return clear ? null : <section className="lane" key={o.id}><h3 aria-level={2}><Link to={`/o/${o.slug}/workspace`}>{o.name}</Link> <span className="tag client">{o.clientId}</span> <span className="muted small">No projects yet</span></h3></section>;
            // What needs attention reads first: off track, at risk, past target; then by lane, earliest first
            const place = new Map(o.stages.map((st, i) => [st.id, i]));
            const worst = worstFirst<(typeof mine)[number]>((p) => isClosed(o.stages, p.stageId));
            const rows = [...mine].sort((a, b) => worst(a, b) || (place.get(a.stageId) ?? 0) - (place.get(b.stageId) ?? 0) || a.key.localeCompare(b.key));
            // The count says what is still open and what is finished, never calling closed work active
            const closed = mine.filter((p) => isClosed(o.stages, p.stageId)).length;
            const counts = [mine.length - closed > 0 && `${mine.length - closed} open`, closed > 0 && `${closed} closed`].filter(Boolean).join(" · ");
            return (
              <section className="lane" key={o.id}>
                <h3 aria-level={2}><Link to={`/o/${o.slug}/workspace`}>{o.name}</Link> <span className="tag client">{o.clientId}</span> <span className="muted small">{counts}</span></h3>
                <div className="ptable all" role="table" aria-label={`${o.name} projects`}>
                  {/* Column names show once, over the first client; the rest keep them for screen readers */}
                  <div className="ptr head" role="row">
                    <span role="columnheader">Project</span><span role="columnheader">Phase and lane</span><span role="columnheader">Health</span><span role="columnheader">Waiting on</span><span role="columnheader">Target</span>
                  </div>
                  {rows.map((p) => {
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
                        <span role="cell"><Link className="ptr-link" to={href(p.tenantId, p.key)}><span className="s">{p.key}</span><span className="t">{p.name}</span></Link></span>
                        <span className="ptr-facts">
                          <span role="cell" className="small stage-cell" title={own(p)}>{lane === phase || done ? lane : `${phase} · ${lane}`} {!done && <span className="muted">{inStageFor(p.stageEnteredAt)}</span>}</span>
                          <span role="cell"><Standing health={p.health} closed={done} since={p.stageEnteredAt} /></span>
                          <span role="cell" className={`small${on ? "" : " none"}`}><WaitingOn who={who} paused={on === "paused"} note={p.waiting?.need} /></span>
                          <span role="cell" className={`small${p.targetDate ? "" : " none"}`}><Target date={p.targetDate} closed={done} /></span>
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}
