// apps/web/src/components/engagement.tsx - The engagement's own checks, shown where the work is: the
// kickoff checklist and care hours on a project's Overview, and a change's approval under the change.
//
// References: Salesforce Path's "guidance for success" and Linear's project overview (a short list of
// what the stage needs, read from the record); APM change control (impact before the baseline moves,
// then a named approval); Accelo's retainer usage (hours used against hours included, per period).


import { changeCostWords, approvedWords, type PastAgreement, CareFields, ChangeFields, canApprove, changesTheDeal, dollars, isOwnOrg, type Item, type Project } from "@1neon/domain";
import { Check } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { api } from "../lib/api.ts";
import { careBurn } from "../lib/care.ts";
import { problem, useRefresh } from "../lib/hooks.ts";
import { kickoff, kickoffOpen } from "../lib/kickoff.ts";
import { useDeliverables } from "../lib/work.ts";
import { dateLabel, useToast } from "./ui.tsx";
import { useOrg, useSession } from "../lib/context.ts";


/** Hours with at most two decimals and no trailing zeros (6.5, 10) */
const hours = (n: number) => String(Math.round(n * 100) / 100);


/** What to settle before the work starts, each line read from the project and linked to where it's settled */
export function KickoffCard({ project, items, base, closed }: { project: Project; items: Item[]; base: string; closed: boolean }) {
  const { org } = useOrg();
  const deliverables = useDeliverables(org.id, project.id).data ?? [];
  const steps = kickoff(project, items, deliverables);
  if (!kickoffOpen(steps, items, closed)) return null;
  const done = steps.filter((s) => s.done).length;
  return (
    <div className="in-motion"><section className="card kickoff" id="card-kickoff" aria-labelledby="kickoff-h">
      <h2 id="kickoff-h" className="card-h">Kickoff <small>{done} of {steps.length} settled</small></h2>
      <ul className="im-list">
        {steps.map((s) => (
          <li key={s.id} className={s.done ? "settled" : undefined}>
            <Link to={`${base}/${s.to}`}>
              <span className={`kick-mark${s.done ? " done" : ""}`} aria-hidden="true">{s.done ? <Check size={14} strokeWidth={3} /> : "–"}</span>
              <span>{s.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section></div>
  );
}


/** Hours used this month against the hours each open care plan includes */
export function CareHours({ items, today, timeZone }: { items: Item[]; today: string; timeZone?: string }) {
  const plans = careBurn(items, today, timeZone);
  if (!plans.length) return null;
  return (
    <div className="card care-hours" id="card-care">
      <h2 className="card-h">Care hours</h2>
      {plans.map((p) => (
        <div key={p.id} className="care-plan">
          <div className="care-line"><span>{p.title}</span><b className={p.over ? "late" : undefined}>{hours(p.used)} of {hours(p.included)} used</b></div>
          <div className={`progress${p.over ? " over" : ""}`} role="img" aria-label={`${hours(p.used)} of ${hours(p.included)} hours used`}><i style={{ width: `${Math.min(1, p.used / p.included) * 100}%` }} /></div>
          <p className="small muted">{p.lapsed ? `Renewal was due ${dateLabel(p.renews)}` : `${p.over ? `${hours(p.used - p.included)} over` : `${hours(p.left)} left`} · renews ${dateLabel(p.renews)}`}</p>
        </div>
      ))}
    </div>
  );
}


/** Under a change or purchase: the words its approval was given for when they were edited since, and approvals an edit ended */
export function ApprovalHistory({ item }: { item: Item }) {
  const words = approvedWords(item);
  const past = (item.fields.past as PastAgreement[] | undefined) ?? [];
  if (!words && !past.length) return null;
  return (
    <div className="small muted">
      {words && <details className="n1-fold n1-more"><summary>Wording edited since approval</summary><p>Approved as “{words.title}”{words.body ? `: ${words.body}` : ""}</p></details>}
      {past.map((a) => {
        const c = a.covers;
        const terms = [c?.time, c?.cost || c?.estimate || (c?.amount ? dollars(c.amount * 100) : "")].filter(Boolean).join(", ");
        return <p key={`${a.at}${a.endedAt}`} style={{ margin: "var(--sp-1) 0 0" }}>Earlier approval: {a.name} ({a.initials}), {dateLabel(a.at)}{terms && `, for ${terms}`}. Ended {dateLabel(a.endedAt)}, when {a.endedBy} changed it.</p>;
      })}
    </div>
  );
}


/** Under a change: what it does to the agreed time and cost, and the decision maker's initials */
export function ChangeApproval({ item, path, project, phase, rateCents, effect }: { item: Item; path: string; project: Project; phase?: string; rateCents?: number; effect?: string }) {
  const { org, access } = useOrg();
  const me = useSession();
  const toast = useToast();
  const refresh = useRefresh(org.id);
  const [initials, setInitials] = useState("");
  const f = ChangeFields.safeParse(item.fields);
  if (!f.success) return null;
  // Asked for and not priced yet: say whose turn it is
  if (!changesTheDeal(f.data)) {
    if (f.data.agreed || project.ended || ["done", "declined", "cancelled"].includes(item.status)) return null;
    return <div className="purchase-meta">{me.operator ? <span className="tag warn">Add the effect on time or cost</span> : <span className="small muted">neon1 adds the effect on time and cost for you to approve.</span>}</div>;
  }
  const { time, agreed } = f.data;
  // Hours in words also say their dollars, at the rate in force
  const cost = changeCostWords(f.data, rateCents);
  const decider = canApprove({ userId: me.user.id, operator: me.operator, strongSession: false }, access, project.people, isOwnOrg(org.slug), f.data.amount).ok;
  // A change that was declined or cancelled no longer asks for anything
  const dropped = !agreed && (["declined", "cancelled"].includes(item.status) || !!project.ended);
  const approve = async () => {
    try {
      await api(`${path}/items/${item.id}/approve-change`, { method: "POST", body: { version: item.version, initials } });
      toast(`Approved: ${item.title}`);
    } catch (e) {
      toast(problem(e));
    }
    refresh();
  };
  return (
    <>
      <div className="purchase-meta">
        {time && <span>Time: {time}</span>}
        {cost && <span>Cost: {cost}</span>}
        {phase && <span>Added to: {phase}</span>}
        {agreed ? <span className="small muted">Approved by {agreed.name} ({agreed.initials}), {dateLabel(agreed.at)}</span> : !dropped && <span className="tag warn">Needs approval</span>}
        {!agreed && project.ended && <span className="small muted">Not approved before the project ended</span>}
      </div>
      <ApprovalHistory item={item} />
      {/* Said before the initials: what they do to the price in force, read from the same code as the price */}
      {!agreed && !dropped && effect && <p className="small muted approve-effect">{decider ? effect : effect.replace(/^Your initials/, "Their initials")}</p>}
      {!agreed && !dropped && decider && (
        <form className="line to-approve" onSubmit={(e) => { e.preventDefault(); if (initials.trim()) void approve(); }}>
          <label className="small" htmlFor={`chg-${item.id}`}>Your initials to approve this change:</label>
          <input id={`chg-${item.id}`} value={initials} onChange={(e) => setInitials(e.target.value.toUpperCase())} maxLength={8} style={{ width: "5rem" }} autoComplete="off" />
          <button className="btn btn-ghost" disabled={!initials.trim()}>Approve with initials</button>
        </form>
      )}
      {!agreed && !dropped && !decider && <p className="small muted" style={{ margin: "var(--sp-1) 0 0" }}>Waiting on the decision maker's initials.</p>}
    </>
  );
}


/** A care plan's hours as one short phrase for its row, when it includes any */
export function careTag(item: Item) {
  const f = CareFields.safeParse(item.fields);
  return f.success && f.data.hours ? `${hours(f.data.hours)} ${f.data.hours === 1 ? "hour" : "hours"} a month` : undefined;
}
