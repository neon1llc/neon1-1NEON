// apps/web/src/plan/Deliverables.tsx - What the client is getting, as Plane's Modules page lays it out and Linear's project
// list reads: one card per deliverable with its due date, a bar and "3 of 8 done", and the items under it behind a
// fold. Everyone on the project reads it; only neon1 adds, changes, and deletes. Late is said in words, not color alone.


import { CloseAll } from "../lib/portal/close-all.tsx";
import { Plus } from "lucide-react";
import { Link } from "react-router";
import type { Item } from "@1neon/domain";
import { RowMenu } from "../components/RowMenu.tsx";
import { useAsk } from "../components/ui.tsx";
import type { DeliverableRow } from "../lib/work.ts";
import { Bar, Fold } from "./bits.tsx";
import { deliverableWords, dueWords, isComplete, itemsIn, lateWords, orderDeliverables, unassignedCount } from "./planLogic.ts";


// The deliverables, their items, and what editing may do
export interface DeliverablesProps {
  rows: DeliverableRow[];
  // The project's work address: where the open items outside a deliverable are listed
  work?: string;
  items: Item[];
  today: string;
  // neon1, on a project that can still change: shows Add, Edit, and Delete
  editable: boolean;
  onOpen: (itemId: string) => void;
  // The words for an item's state
  statusOf: (i: Item) => string;
  onAdd: () => void;
  onEdit: (d: DeliverableRow) => void;
  onRemove: (d: DeliverableRow) => void;
}


/** One deliverable's items, each a link that opens the item's panel through its address (#item-<id>) */
function ItemList({ list, onOpen, statusOf }: { list: Item[]; onOpen: (id: string) => void; statusOf: (i: Item) => string }) {
  return (
    <ul className="plan-items">
      {list.map((i) => (
        <li key={i.id} className={i.status === "done" ? "done" : ""}>
          <a href={`#item-${i.id}`} onClick={(e) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return; e.preventDefault(); onOpen(i.id); }}>{i.title}</a>
          <span className="small muted">{statusOf(i)}</span>
        </li>
      ))}
    </ul>
  );
}


// The deliverables list, with progress from their items
export function Deliverables({ rows, items, today, work, editable, onOpen, statusOf, onAdd, onEdit, onRemove }: DeliverablesProps) {
  const ask = useAsk();
  // A client with nothing planned sees nothing here: no empty scaffold
  if (!editable && rows.length === 0) return null;
  const loose = unassignedCount(items);
  const remove = async (d: DeliverableRow) => {
    const all = items.filter((i) => i.deliverableId === d.id).length;
    if (!(await ask({ title: `Delete ${d.name}?`, body: all ? `Its ${all} ${all === 1 ? "item stays" : "items stay"} in the project, outside any deliverable.` : "Nothing is in it.", yes: "Delete", danger: true }))) return;
    onRemove(d);
  };
  return (
    <section className="plan-sec" aria-labelledby="plan-d">
      <h2 className="section-h" id="plan-d">Deliverables{rows.length > 0 && <small>{rows.length}</small>}{editable && <button type="button" className="btn btn-ghost btn-sm plan-add" onClick={onAdd}><Plus size={14} aria-hidden="true" />Add deliverable</button>}</h2>
      {rows.length === 0 && <p className="small muted">None yet.</p>}
      {/* One box for the group and its arrow: a grid gives a hidden arrow a row of its own, and so a second gap */}
      <div>
        <div className="plan-cards">
          {orderDeliverables(rows).map((d) => {
            const mine = itemsIn(items, d.id);
            const due = dueWords(d.dueDate, today, isComplete(d.progress));
            return (
              <article className="card plan-card" key={d.id} aria-labelledby={`pd-${d.id}`}>
                <header className="plan-head">
                  <h3 id={`pd-${d.id}`}>{d.name}</h3>
                  {editable && (
                    <RowMenu label={`More for ${d.name}`} actions={[
                      { label: "Edit", run: () => onEdit(d) },
                      { label: "Delete", danger: true, run: () => void remove(d) },
                    ]} />
                  )}
                </header>
                {d.summary && <p className="small muted plan-sum-line">{d.summary}</p>}
                <p className="plan-meta small">
                  {due && <span className="plan-due"><span className="muted">{due.text}</span>{due.late > 0 && <span className="tag plan-late due-late">{lateWords(due.late)}</span>}</span>}
                  <span className="mono">{deliverableWords(d.progress, due?.late ?? 0)}</span>
                </p>
                <Bar progress={d.progress} late={due?.late ?? 0} />
                {mine.length > 0 && <Fold name="Items" count={mine.length}><ItemList list={mine} onOpen={onOpen} statusOf={statusOf} /></Fold>}
              </article>
            );
          })}
        </div>
        {orderDeliverables(rows).filter((d) => itemsIn(items, d.id).length > 0).length > 1 && <CloseAll />}
      </div>
      {rows.length > 0 && loose > 0 && <p className="small muted plan-loose">{work ? <Link className="tap-link" to={work}>{loose} open {loose === 1 ? "item isn't" : "items aren't"} in a deliverable</Link> : <>{loose} open {loose === 1 ? "item isn't" : "items aren't"} in a deliverable</>}.</p>}
    </section>
  );
}
