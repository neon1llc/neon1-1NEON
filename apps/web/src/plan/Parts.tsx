// apps/web/src/plan/Parts.tsx - A project's time-boxed parts, as Plane's Cycles page and GitHub Projects' iterations lay them
// out: the part running now at the top (its dates, days left, and progress), then Upcoming and Past as compact rows.
// Everyone on the project reads it; only neon1 adds, changes, and deletes parts, and adds work to one. There is no
// burndown chart: an item doesn't record the day it joined a part, so a chart of done against total would only guess.


import { Plus } from "lucide-react";
import type { Item } from "@1neon/domain";
import { RowMenu } from "../components/RowMenu.tsx";
import { useAsk } from "../components/ui.tsx";
import type { PartRow } from "../lib/work.ts";
import { Bar, Fold } from "./bits.tsx";
import { orderParts, overWords, partNumber, progressWords, rangeWords, timingWords } from "./planLogic.ts";


// The parts, their items, and what editing may do
export interface PartsProps {
  rows: PartRow[];
  items: Item[];
  // The project is closed: every part is over, and nothing is upcoming
  ended?: boolean;
  today: string;
  editable: boolean;
  onAdd: () => void;
  onEdit: (p: PartRow) => void;
  onRemove: (p: PartRow) => void;
  // Opens the picker of open work not yet in a part
  onAddWork: (p: PartRow) => void;
}


/** Edit, Delete, and Add work for one part, for neon1 */
function PartActs({ part, items, onEdit, onRemove, onAddWork, addWork = true }: { part: PartRow; items: Item[]; onEdit: PartsProps["onEdit"]; onRemove: PartsProps["onRemove"]; onAddWork: PartsProps["onAddWork"]; addWork?: boolean }) {
  const ask = useAsk();
  const n = items.filter((i) => i.partId === part.id).length;
  const remove = async () => {
    if (!(await ask({ title: `Delete ${part.name}?`, body: n ? `Its ${n} ${n === 1 ? "item leaves" : "items leave"} it and stay${n === 1 ? "s" : ""} in the project.` : "Nothing is in it.", yes: "Delete", danger: true }))) return;
    onRemove(part);
  };
  return (
    <RowMenu label={`More for ${part.name}`} actions={[
      ...(addWork ? [{ label: "Add work", run: () => onAddWork(part) }] : []),
      { label: "Edit", run: () => onEdit(part) },
      { label: "Delete", danger: true, run: () => void remove() },
    ]} />
  );
}


/** A part as a compact row, laid out as the running part's card is: name and actions, then its dates and count, then its bar */
function PartRowView({ part, today, ended, ...rest }: { part: PartRow; today: string; ended?: boolean; items: Item[]; editable: boolean; onEdit: PartsProps["onEdit"]; onRemove: PartsProps["onRemove"]; onAddWork: PartsProps["onAddWork"] }) {
  return (
    <li className="plan-part" aria-labelledby={`pp-${part.id}`}>
      <div className="plan-head">
        <h4 id={`pp-${part.id}`}>{part.name}</h4>
        {rest.editable && <PartActs part={part} items={rest.items} onEdit={rest.onEdit} onRemove={rest.onRemove} onAddWork={rest.onAddWork} addWork={part.state !== "past"} />}
      </div>
      <p className="plan-meta small"><span className="muted">{rangeWords(part, today)} · {overWords(part, ended) ?? timingWords(part, today)}</span><span className="mono">{progressWords(part.progress)}</span></p>
      <Bar progress={part.progress} />
    </li>
  );
}


// The parts list; nothing to show when it's empty and read-only
export function Parts({ rows, items, today, ended, editable, onAdd, onEdit, onRemove, onAddWork }: PartsProps) {
  if (!editable && rows.length === 0) return null;
  const { running, upcoming, past } = orderParts(rows, ended);
  const row = { today, ended, items, editable, onEdit, onRemove, onAddWork };
  return (
    <section className="plan-sec" aria-labelledby="plan-p">
      <h2 className="section-h" id="plan-p">Parts{rows.length > 0 && <small>{rows.length}</small>}{editable && <button type="button" className="btn btn-ghost btn-sm plan-add" onClick={onAdd}><Plus size={14} aria-hidden="true" />Add part</button>}</h2>
      {rows.length === 0 && <p className="small muted">None yet.</p>}
      {running.map((current) => (
        <article key={current.id} className="card plan-now" aria-labelledby={`pp-${current.id}`}>
          <header className="plan-head">
            <div>
              <p className="eyebrow">Now · Part {partNumber(rows, current.id).n} of {rows.length}</p>
              <h3 id={`pp-${current.id}`}>{current.name}</h3>
            </div>
            {editable && <PartActs part={current} items={items} onEdit={onEdit} onRemove={onRemove} onAddWork={onAddWork} />}
          </header>
          {current.summary && <p className="small muted plan-sum-line">{current.summary}</p>}
          <p className="plan-meta small"><span className="muted">{rangeWords(current, today)} · {timingWords(current, today)}</span><span className="mono">{progressWords(current.progress)}</span></p>
          <Bar progress={current.progress} />
        </article>
      ))}
      {upcoming.length > 0 && (
        <div className="plan-group">
          <h3 className="plan-group-h">Upcoming <small>{upcoming.length}</small></h3>
          <ul className="plan-parts card">{upcoming.map((p) => <PartRowView key={p.id} part={p} {...row} />)}</ul>
        </div>
      )}
      {past.length > 0 && <Fold name="Past" count={past.length}><ul className="plan-parts card">{past.map((p) => <PartRowView key={p.id} part={p} {...row} />)}</ul></Fold>}
    </section>
  );
}
