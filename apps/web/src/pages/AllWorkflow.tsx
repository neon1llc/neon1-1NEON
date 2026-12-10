// apps/web/src/pages/AllWorkflow.tsx - All clients: every organization's projects in one read-only
// view. A plain list by client (Linear's and GitHub Projects' grouped lists: one row per project under
// its group's heading), or every project on one board.


import { isClosed } from "@1neon/domain";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { Board, PHASE_LANES, inPhases } from "../components/Board.tsx";
import { BoardBySwitch, readBoardBy } from "../components/BoardBy.tsx";
import { useTopBar } from "../components/Shell.tsx";
import { gate, Stale } from "../components/Reads.tsx";
import { dateLabel, Empty, layerFromSlug, layerName, stageAge, Standing } from "../components/ui.tsx";
import { read } from "../lib/reads.ts";
import type { AllProjects } from "../lib/types.ts";


// The operator's read-only board across every client, refreshed every 30 seconds
export function AllWorkflow() {
  const all = useQuery({ queryKey: ["all-projects"], queryFn: () => read<AllProjects>("/all/projects", { orgs: "array", projects: "array", stages: "array" }), refetchInterval: 30_000 });
  const [params] = useSearchParams();
  const phaseFilter = layerFromSlug(params.get("layer") ?? undefined);
  // A list by client or one combined board
  const [view, setView] = useState<"list" | "board">("list");
  // Every card under its NEON phase, or on neon1's lanes with what the client calls its workflow and lane
  const [by, setBy] = useState(() => readBoardBy("phases"));
  useTopBar(<span>All clients</span>, []);
  // Nothing renders from the data while the gate shows loading or a failure
  const wait = gate([all]);
  const data = wait ? undefined : all.data;
  // Cards link into their own organization, where changes are allowed
  const slugOf = new Map(data?.orgs.map((o) => [o.id, o]) ?? []);
  // A project's page inside its own organization
  const href = (tenantId: string, key: string) => `/o/${slugOf.get(tenantId)?.slug}/projects/${key}`;
  // What the client calls a project's place, where that differs from neon1's lane: "Full: Kickoff"
  const own = (p: { id: string }) => { const x = data?.projects.find((y) => y.id === p.id); const mine = data?.stages.find((s) => s.id === x?.stageId)?.name; return x?.lane && (x.flowId !== "established" || x.lane !== mine) ? `${x.flowName}: ${x.lane}` : ""; };
  return (
    <>
      {/* Archived projects and inactive organizations are left out; closed projects stay */}
      <div className="page-head">
        <h1 className="page-title">All clients</h1>
        {/* Two plain toggle buttons, as on Projects: Tab reaches each, Enter or Space picks it */}
        <div className="switch" role="group" aria-label="View">
          <button type="button" aria-pressed={view === "list"} onClick={() => setView("list")}>List</button>
          <button type="button" aria-pressed={view === "board"} onClick={() => setView("board")}>Board</button>
        </div>
        <BoardBySwitch by={by} setBy={setBy} />
      </div>
      <Stale reads={[all]} />
      {wait}
      {data && data.projects.length === 0 && <Empty text="No projects in any organization yet." />}
      {/* One board: the default stages, each card tagged with its client ID */}
      {data && view === "board" && (
        by === "phases"
          ? <Board stages={PHASE_LANES} projects={inPhases(data.projects, (p) => data.stages.find((s) => s.id === p.stageId))} hrefFor={(p) => href(p.tenantId, p.key)} orgName={(p) => slugOf.get(p.tenantId)?.clientId} phaseFilter={phaseFilter} />
          : <Board stages={data.stages} projects={data.projects} hrefFor={(p) => href(p.tenantId, p.key)} orgName={(p) => [slugOf.get(p.tenantId)?.clientId, own(p)].filter(Boolean).join(" · ")} phaseFilter={phaseFilter} />
      )}
      {/* The list: one group per client, one row per project; empty clients are skipped */}
      {data && view === "list" && (
        <div className="lanes">
          {data.orgs.map((o) => {
            const mine = data.projects.filter((p) => p.tenantId === o.id);
            if (mine.length === 0) return null;
            // Rows follow the client's stage order, so the earliest work reads first
            const place = new Map(o.stages.map((st, i) => [st.id, i]));
            const rows = mine
              .filter((p) => !phaseFilter || o.stages.find((st) => st.id === p.stageId)?.layer === phaseFilter)
              .sort((a, b) => (place.get(a.stageId) ?? 0) - (place.get(b.stageId) ?? 0) || a.key.localeCompare(b.key));
            if (rows.length === 0) return null;
            // The count says what is still open and what is finished, never calling closed work active
            const closed = mine.filter((p) => isClosed(o.stages, p.stageId)).length;
            const counts = [mine.length - closed > 0 && `${mine.length - closed} open`, closed > 0 && `${closed} closed`].filter(Boolean).join(" · ");
            return (
              <section className="lane" key={o.id}>
                <h3 aria-level={2}><Link to={`/o/${o.slug}/workspace`}>{o.name}</Link> <span className="tag client">{o.clientId}</span> <span className="muted small">{counts}</span></h3>
                <div className="ptable all" role="table" aria-label={`${o.name} projects`}>
                  {rows.map((p) => {
                    const st = o.stages.find((x) => x.id === p.stageId);
                    const done = isClosed(o.stages, p.stageId);
                    return (
                      <div key={p.id} className="ptr" role="row">
                        <span role="cell"><Link className="ptr-link" to={href(p.tenantId, p.key)}><span className="s">{p.key}</span><span className="t">{p.name}</span></Link></span>
                        <span role="cell" className="small stage-cell">{by === "phases" ? layerName(st?.layer ?? "needs") : (own(p) || st?.name || p.stageId)} {!done && <span className="muted">{stageAge(p.stageEnteredAt)}</span>}</span>
                        <span role="cell"><Standing health={p.health} closed={done} since={p.stageEnteredAt} /></span>
                        <span role="cell" className={`small muted${p.targetDate ? "" : " none"}`}>{p.targetDate ? dateLabel(p.targetDate) : "–"}</span>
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
