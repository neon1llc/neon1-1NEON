// apps/web/src/components/neon-path.tsx - The NEON path: a project's four phases in order, Needs to
// Normalize, with the stage it's in, how long it has been there, and how much of each phase is done.
// Each phase opens its work. References: Salesforce Path and HubSpot's deal stage bar (one row of
// stages, the current one filled, earlier ones ticked), Linear's project milestones (progress per step).


import type { Layer } from "@1neon/domain";
import { Check } from "lucide-react";
import type { MouseEvent as ReactMouseEvent } from "react";
import { Link } from "react-router";
import { LAYERS, LAYER_COLOR, layerHint, layerName, layerSlug } from "./ui.tsx";
import { LAYER_LETTER } from "@1neon/domain";


/** One stage as the path draws it */
export interface PathStage { id: string; name: string; layer: Layer }


/** Where a project stands on the path: the phase index of its stage, or past the end once closed */
export function phaseAt(stages: readonly PathStage[], stageId: string, closed: boolean) {
  if (closed) return LAYERS.length;
  const layer = stages.find((s) => s.id === stageId)?.layer ?? "needs";
  return LAYERS.indexOf(layer);
}


/**
 * The path. `phases` are the ones this project shows (a Workbench shows Execute and whatever else holds
 * something), `open` is the phase on screen in the NEON view, and `names` renames a phase (Workbench)
 */
export function NeonPath({ base, stages, stageId, since, closed, ended, progress, phases = LAYERS, open, names, slim, onGo }: {
  base: string;
  stages: readonly PathStage[];
  stageId: string;
  since: string;
  closed: boolean;
  /** Ended before it closed: no phase is the current one */
  ended?: boolean;
  progress: Record<Layer, [number, number]>;
  phases?: readonly Layer[];
  open?: Layer;
  names?: Partial<Record<Layer, string>>;
  /** One quiet line: phase names with the current stage, no counts or ticks. The full path shows in the NEON view */
  slim?: boolean;
  onGo?: (e: ReactMouseEvent, to: string, layer: Layer) => void;
}) {
  const stopped = !!ended && !closed;
  const at = stopped ? -1 : phaseAt(stages, stageId, closed);
  const stageIndex = stages.findIndex((s) => s.id === stageId);
  return (
    <nav className={`neon-path${slim ? " slim" : ""}`} aria-label="NEON path" data-tour="layers">
      <ol>
        {phases.map((l) => {
          const i = LAYERS.indexOf(l);
          const state = i < at ? "done" : i === at ? "now" : "ahead";
          const mine = stages.filter((s) => s.layer === l);
          const here = stopped ? undefined : mine.find((s) => s.id === stageId);
          const [done, total] = progress[l];
          // A phase passed with none of its work done was skipped; one partly done says its count alone
          const finished = done === total;
          const skipped = total > 0 && done === 0;
          const to = `${base}/${layerSlug(l)}`;
          const name = names?.[l] ?? layerName(l);
          return (
            <li key={l} className={`np-${state}`} style={{ "--np": LAYER_COLOR[l] } as React.CSSProperties}>
              <Link to={to} viewTransition className={open === l ? "np-open" : ""} aria-current={open === l ? "page" : state === "now" ? "step" : undefined} onClick={(e) => onGo?.(e, to, l)}>
                <span className="np-badge" aria-hidden="true">{state === "done" ? <Check size={14} strokeWidth={3} /> : LAYER_LETTER[l]}</span>
                <span className="np-text">
                  <span className="np-name">{name}</span>
                  <span className="np-sub">
                    <span className="sr">, </span>
                    {/* The slim line says what each phase means; the full path says Done only where its work is done. A lane named for its phase says only how long, and nothing on the day it started */}
                    {state === "now" && here ? (here.name === name ? (since ? <span className="np-since">{since.charAt(0).toUpperCase() + since.slice(1)}</span> : layerHint(l, closed || ended)) : <>{here.name}{since && <> <span className="np-since">{since}</span></>}</>) : state === "done" && !slim && finished ? "Done" : state === "done" && !slim && skipped ? "Skipped" : <>{state === "done" && finished && <span className="sr">Done, </span>}{layerHint(l, closed || ended)}</>}
                  </span>
                </span>
                {total > 0 && !(state === "done" && skipped) && <span className="np-count">{done} of {total} done</span>}
                {/* One tick per stage of the phase: passed, current, or ahead */}
                {mine.length > 0 && (
                  <span className="np-stages" aria-hidden="true">
                    {mine.map((s) => {
                      const si = stages.indexOf(s);
                      return <i key={s.id} className={closed || si < stageIndex ? "past" : si === stageIndex && !stopped ? "here" : ""} title={s.name} />;
                    })}
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
