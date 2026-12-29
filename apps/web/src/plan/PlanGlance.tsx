// apps/web/src/plan/PlanGlance.tsx - One compact card on a project's Overview: the part running now and the open deliverable due
// soonest, each with its progress, and a link into Plan at its foot. It shows nothing until something is planned.


import type { Project } from "@1neon/domain";
import { clockDay, isClosed, stagesFor, todayIn } from "@1neon/domain";
import { Link } from "react-router";
import { useOrg } from "../components/Shell.tsx";
import { useDeliverables, useParts } from "../lib/work.ts";
import { deliverableWords, dueWords, isComplete, lateWords, nearestDeliverable, orderParts, progressWords, timingWords } from "./planLogic.ts";
import { Bar } from "./bits.tsx";
import "./plan.css";


// The plan at a glance
export function PlanGlance({ project: p, base }: { project: Project; base: string }) {
  const { org } = useOrg();
  const ds = useDeliverables(org.id, p.id).data;
  const ps = useParts(org.id, p.id).data;
  // A closed project has no work running; Plan keeps the record
  if (!ds || !ps || isClosed(stagesFor(org, p), p.stageId)) return null;
  const today = clockDay(p, todayIn(org.timeZone), org.timeZone);
  const part = orderParts(ps).running[0];
  const next = nearestDeliverable(ds);
  if (!part && !next) return null;
  const due = next && dueWords(next.dueDate, today, isComplete(next.progress));
  return (
    <section className="card plan-glance" id="card-plan" aria-labelledby="plan-g">
      <h2 className="card-h" id="plan-g">Plan</h2>
      <ul className="plan-g-list">
        {part && (
          <li className="plan-g-item">
            <span className="plan-g-top"><b>{part.name}</b><span className="small mono">{progressWords(part.progress)}</span></span>
            <span className="small muted">{timingWords(part, today)}</span>
            <Bar progress={part.progress} />
          </li>
        )}
        {next && due && (
          <li className="plan-g-item">
            <span className="plan-g-top"><b>{next.name}</b><span className="small mono">{deliverableWords(next.progress, due.late)}</span></span>
            <span className={`small ${due.late ? "due-late" : "muted"}`}>{due.late > 0 ? lateWords(due.late) : due.text}</span>
            <Bar progress={next.progress} />
          </li>
        )}
      </ul>
      {/* The same way out as Due dates beside it: a plain heading, the link at the foot */}
      <Link className="small tap-link" to={`${base}/plan`}>Full plan</Link>
    </section>
  );
}
