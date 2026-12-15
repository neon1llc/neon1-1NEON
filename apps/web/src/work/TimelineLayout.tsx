// apps/web/src/work/TimelineLayout.tsx - Dated work by month, with today and the target date marked, then what
// has no date yet. This is the timeline the project had before the Work view, moved here to take
// WorkLayoutProps; a fuller Timeline replaces it.


import { isFinished } from "@1neon/domain";
import { dateLabel } from "../components/ui.tsx";
import { Card, QuickAdd } from "./cards.tsx";
import type { WorkLayoutProps } from "./types.ts";


/** Dated items in date order under their month, then the undated ones with a date to set */
export function TimelineLayout(p: WorkLayoutProps) {
  const { project, today } = p;
  // Dropped work has no place on a plan
  const work = p.items.filter((i) => i.status !== "cancelled");
  const dated = work.filter((i) => i.dueDate).sort((a, b) => a.dueDate!.localeCompare(b.dueDate!));
  const undated = work.filter((i) => !i.dueDate && !isFinished(i.status));
  // Marks sit among the items by date: today, and the project's target
  const marks = [{ date: today, label: "Today" }, ...(project.targetDate ? [{ date: project.targetDate, label: "Target date" }] : [])];
  const rows = [...dated.map((i) => ({ date: i.dueDate!, item: i, mark: undefined })), ...marks.map((m) => ({ date: m.date, item: undefined, mark: m.label }))].sort((a, b) => a.date.localeCompare(b.date) || (a.mark ? -1 : 1));
  const month = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString("en-US", { month: "long", year: "numeric" });
  return (
    <section className="lens-time" aria-label="Timeline">
      {p.editable && <QuickAdd dated label="Add a dated item" onAdd={(t, due) => p.add(t, due ? { dueDate: due } : {})} />}
      <ol className="lens-track">
        {rows.flatMap((r, n) => {
          const head = n === 0 || month(rows[n - 1]!.date) !== month(r.date);
          return [
            head ? <li key={`m${r.date}`} className="lens-month">{month(r.date)}</li> : null,
            r.item
              ? <li key={r.item.id} className="lens-stop"><Card item={r.item} p={p} /></li>
              : <li key={`k${r.mark}`} className="lens-mark"><span>{r.mark}</span> <span className="helper">{dateLabel(r.date)}</span></li>,
          ];
        })}
      </ol>
      {undated.length > 0 && (
        <>
          <h2 className="section-h">No date yet <small>{undated.length}</small></h2>
          <div className="lens-undated">
            {undated.map((i) => (
              <div key={i.id} className="lens-slot">
                <Card item={i} p={p} />
                {p.editable && <input type="date" className="lens-move" aria-label={`Date for ${i.title}`} onChange={(e) => e.target.value && void p.patch(i, { dueDate: e.target.value })} />}
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
