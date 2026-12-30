// apps/web/src/pages/workflow.tsx - This organization's projects on the stage board: the Board view of
// Projects (one place for projects, viewed as a list, a board, or a timeline, as Linear's Projects page).


import { useState } from "react";
import { Link, useSearchParams } from "react-router";
import { flowOf, isOwnOrg, stagesFor, waitingOn, type Project } from "@1neon/domain";
import { Board, PHASE_LANES, inPhases, type BoardBy, type MoveRequest } from "../components/board.tsx";
import { BoardBySwitch, readBoardBy } from "../components/board-by.tsx";
import { gate, Stale } from "../components/reads.tsx";
import { Trail, useTopBar } from "../components/shell.tsx";
import { Dialog, Empty, layerFromSlug, useToast } from "../components/ui.tsx";
import { api, HttpError } from "../lib/api.ts";
import { useDrafts } from "../lib/drafts.ts";
import { problem, useProjects, useRefresh } from "../lib/hooks.ts";
import { useOrg } from "../lib/context.ts";


// The organization's board; editors can move cards. Inside Projects it leaves the title to that page
export function Workflow({ embedded = false, by: asked, setBy: setAsked, only, clear }: {
  embedded?: boolean; by?: BoardBy; setBy?: (b: BoardBy) => void;
  /** What that page's filters keep, and how to clear them */
  only?: (p: Project) => boolean; clear?: () => void;
}) {
  const { org, summary, canWrite, prospect } = useOrg();
  const drafts = useDrafts(org.id, prospect && canWrite);
  // Whose move a card is, as the Projects list words it
  const waits = (card: Project) => {
    // A card under a phase carries the phase as its stage, so the lane is read from the project itself
    const p = projects.data?.find((x) => x.id === card.id) ?? card;
    const lanes = stagesFor(org, p);
    const on = waitingOn(p, lanes.find((x) => x.id === p.stageId), false);
    if (on === "paused") return <span>Paused</span>;
    if (on && drafts.has(p.key) && lanes[0]?.id === p.stageId) return <span>Draft · Review and request a first read</span>;
    return <span>Waiting on {on === "client" && !isOwnOrg(summary.slug) ? org.name : "neon1"}</span>;
  };
  const projects = useProjects(org.id);
  const [params] = useSearchParams();
  const phaseFilter = layerFromSlug(params.get("layer") ?? undefined);
  const refresh = useRefresh(org.id);
  const toast = useToast();
  // A move waiting on a reason, and the reason being typed
  const [pending, setPending] = useState<{ move: MoveRequest; message: string; back: boolean }>();
  const [reason, setReason] = useState("");
  useTopBar(embedded ? null : <Trail full={<>{org.name} · Board</>} short={org.name} />, [org.name, embedded]);

  // Ask the API to move; it may need a reason (428) or report that someone moved the card first (409)
  const move = async (m: MoveRequest, why?: string): Promise<boolean> => {
    let ok = true;
    try {
      await api(`/t/${org.id}/projects/${m.project.id}/move`, {
        method: "POST",
        body: { version: m.project.version, stageId: m.stageId, after: m.after, before: m.before, reason: why },
      });
      const to = stagesFor(org, m.project).find((s) => s.id === m.stageId)?.name;
      if (m.stageId !== m.project.stageId) toast(`${m.project.key} moved to ${to}`);
    } catch (e) {
      // Past Decide with no approved option (or back before it with one): collect a reason and try again
      if (e instanceof HttpError && e.status === 428) {
        setReason("");
        setPending({ move: m, message: e.body.message, back: e.body.error === "reason_required_back" });
        return false;
      }
      if (e instanceof HttpError && e.status === 409) toast(`${m.project.key} changed while you were moving it. The board is up to date now.`);
      else toast(problem(e));
      ok = false;
    }
    refresh();
    return ok;
  };

  // Archived projects leave the board; until the list answers, the board waits instead of showing empty
  const all = (projects.data ?? []).filter((p) => !p.archived);
  const live = only ? all.filter(only) : all;
  const wait = gate([projects]);
  // Under their NEON phases, or in each workflow's own lanes (one board per workflow in use, in Settings' order)
  const [own, setOwn] = useState(() => readBoardBy());
  const by = asked ?? own, setBy = setAsked ?? setOwn;
  const flows = [...new Map(live.map((p) => { const w = flowOf(org, p); return [w.id, w] as const; })).values()];
  const href = (p: { key: string }) => `/o/${summary.slug}/projects/${p.key}`;
  return (
    <>
      {!embedded && <h1 className="page-title">Board</h1>}
      {!setAsked && live.length > 0 && <BoardBySwitch by={by} setBy={setBy} />}
      <Stale reads={[projects]} />
      {/* Read-only board for viewers: no onMove */}
      {wait ?? (live.length === 0 && all.length > 0 ? (
        <Empty text="No project matches." action={clear && <button type="button" className="btn btn-ghost" onClick={clear}>Clear filters</button>} />
      ) : live.length === 0 && projects.data?.some((p) => p.archived) ? (
        <Empty text="All projects are archived. The List view shows them under Archived." />
      ) : live.length === 0 ? (
        <Empty text="No projects yet." action={canWrite && <Link className="btn btn-primary" to={`/o/${summary.slug}/projects/new`}>New project</Link>} />
      ) : (
        by === "phases" ? (
          // Each card says its own lane; cards move in Lanes, where a move names a real lane
          <Board waits={waits} place={`${org.id}:phases`} stages={PHASE_LANES} projects={inPhases(live, (p) => stagesFor(org, p).find((s) => s.id === p.stageId))} hrefFor={href} orgName={(p) => { const own = live.find((x) => x.id === p.id); const lane = own && stagesFor(org, own).find((s) => s.id === own.stageId)?.name; return lane === PHASE_LANES.find((s) => s.id === p.stageId)?.name ? undefined : lane; }} phaseFilter={phaseFilter} />
        ) : flows.map((w) => (
          <section key={w.id} className="flow-board" aria-label={`${w.name} workflow`}>
            {flows.length > 1 && <h2 className="flow-name">{w.name}</h2>}
            <Board waits={waits} place={`${org.id}:${w.id}`} stages={w.stages} projects={live.filter((p) => flowOf(org, p).id === w.id)} hrefFor={href} onMove={canWrite ? (m) => void move(m) : undefined} phaseFilter={phaseFilter} />
          </section>
        ))
      ))}
      {/* The reason prompt for moving past Decide without a decision */}
      <Dialog open={Boolean(pending)} onClose={() => setPending(undefined)} label="Reason needed">
        <h2>{pending?.back ? "Move back before the decision?" : "Move on without a decision?"}</h2>
        <p className="muted small">{pending?.message}</p>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const p = pending;
            // The box stays, with its words, until the move is made
            if (p && reason.trim()) void move(p.move, reason.trim()).then((ok) => { if (ok) setPending(undefined); });
          }}
        >
          <label htmlFor="why">Reason</label>
          <textarea id="why" rows={3} value={reason} onChange={(e) => setReason(e.target.value)} maxLength={300} required autoFocus placeholder="e.g. the client chose over the phone. The option will be approved here this week" />
          <div className="actions">
            <button className="btn btn-primary" type="submit" disabled={!reason.trim()}>Move project</button>
            <button className="btn btn-ghost" type="button" onClick={() => setPending(undefined)}>Cancel</button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
