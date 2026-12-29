// apps/web/src/work/SheetLayout.tsx - The spreadsheet layout: a dense table with a row for each item and a column
// for its title and each property the view shows. After Plane's spreadsheet layout and GitHub Projects'
// table: click a header to order by it, change state, priority, assignee, date, deliverable, or part in the
// cell, and groups are full-width rows. The title and the header stay put while the rest scrolls; on a
// phone the table scrolls sideways inside its frame.


import { ArrowDown, ArrowUp } from "lucide-react";
import { Fragment, useMemo } from "react";
import { PRIORITY_ORDER, WORK_STATUSES, isFinished, isOverdue, priorityOf, settableStatus, stateRefusal, type Item } from "@1neon/domain";
import { statusWord } from "../components/ItemPanel.tsx";
import { PRIORITY_WORDS } from "../lib/work.ts";
import { Avatar, daysLate, Due } from "../components/ui.tsx";
import { LabelChips, useOptimistic } from "./cards.tsx";
import { DoneFold, keepRowFocus } from "./DoneFold.tsx";
import { nestedIds } from "./viewState.ts";
import { triageLine } from "./Triage.tsx";
import { SORT_FIELD, nextSort, setDue } from "./layoutMath.ts";
import { PROP_WORDS, type Prop, type WorkLayoutProps } from "./types.ts";
import "../styles/split/work.css";
import "../styles/split/public-work.css";
import "../styles/split/home-public-work.css";


/** A cell's own select. An empty value is the choice that clears the field. On a touch screen the value shows as text at the row's size and the select (16px, so iPhone doesn't zoom) lies over it, clear */
function Choose({ label, value, options, onPick }: { label: string; value: string; options: readonly (readonly [string, string])[]; onPick: (v: string) => void }) {
  // A value the list no longer offers is still what the item says: shown as such, so it can be changed or cleared
  const all = options.some(([v]) => v === value) ? options : [...options, [value, "Not listed"] as const];
  return (
    <span className="wk-choose">
      <select className="wk-cell" aria-label={label} value={value} onChange={(e) => onPick(e.target.value)}>
        {all.map(([v, words]) => <option key={v} value={v}>{words}</option>)}
      </select>
      <span className="wk-choose-v" aria-hidden="true">{all.find(([v]) => v === value)?.[1]}</span>
    </span>
  );
}


/** The table: one row for each item, grouped as the view says */
export function SheetLayout(p: WorkLayoutProps) {
  const o = useOptimistic(p.items);
  const { view } = p;
  const grouped = view.group !== "none";
  const first = view.sort[0];
  const cols = view.props.length + 1;
  // A sub-item under the row above it sits one step in, so it reads as that item's child
  const nested = useMemo(() => new Set(p.groups.flatMap((g) => [...nestedIds(g.items)])), [p.groups]);

  // Choices for the cells that pick from the project
  const people = [["", "Unassigned"], ...[...p.membersById.values()].map((m) => [m.userId, m.name || m.email] as const)] as const;
  const deliverables = [["", "None"], ...[...p.deliverablesById.values()].map((d) => [d.id, d.name] as const)] as const;
  const parts = [["", "None"], ...[...p.partsById.values()].sort((a, b) => a.startDate.localeCompare(b.startDate)).map((s) => [s.id, s.name] as const)] as const;

  // A header orders by its column; a second click reverses it, a third returns to the view's own order
  const head = (key: "title" | Prop, words: string) => {
    const field = key in SORT_FIELD ? SORT_FIELD[key as keyof typeof SORT_FIELD] : undefined;
    const on = field !== undefined && first?.field === field;
    const dir = on ? (first?.dir === "desc" ? "descending" : "ascending") : undefined;
    return (
      <th key={key} scope="col" className={key === "title" ? "wk-sh-title" : undefined} aria-sort={field ? (dir ?? "none") : undefined}>
        {field && p.setSort
          ? <button type="button" className="wk-sh-sort" onClick={() => p.setSort!(nextSort(first, field))}>{words}{on && (dir === "ascending" ? <ArrowUp size={14} aria-hidden="true" /> : <ArrowDown size={14} aria-hidden="true" />)}</button>
          : words}
      </th>
    );
  };

  // One cell of a row for a property
  const cell = (src: Item, prop: Prop) => {
    const i = o.of(src);
    const edit = (body: Record<string, unknown> | undefined) => { if (body) void o.change(p, src, body); };
    const open = !src.archivedAt;
    const state = p.editable && open;
    const plan = state && p.operator;
    const owner = i.assigneeId ? p.membersById.get(i.assigneeId) : undefined;
    const late = isOverdue(i, p.today) ? daysLate(i.dueDate, false, p.today) : 0;
    switch (prop) {
      case "kind": return <span className="tag">{p.kindLabel(i.kind)}</span>;
      case "status": {
        // A status the kind can't take (a purchase's) is read, not edited
        const choices = WORK_STATUSES.filter((s) => settableStatus(i.kind, s)).map((s) => [s, statusWord(i.kind, s)] as const);
        return state && !stateRefusal(i) && choices.some(([s]) => s === i.status)
          ? <Choose label={`State of ${i.title}`} value={i.status} options={choices} onPick={(v) => edit({ status: v })} />
          : statusWord(i.kind, i.status);
      }
      case "labels": return <LabelChips item={i} p={p} />;
      case "priority": {
        const prio = priorityOf(i);
        return plan
          ? <Choose label={`Priority of ${i.title}`} value={prio} options={PRIORITY_ORDER.map((k) => [k, PRIORITY_WORDS[k] ?? k] as const)} onPick={(v) => edit({ priority: v })} />
          : prio !== "none" && <span className={`wk-prio wk-prio-${prio}`}>{PRIORITY_WORDS[prio]}</span>;
      }
      case "assignee": return plan
        ? <Choose label={`Assignee of ${i.title}`} value={i.assigneeId ?? ""} options={people} onPick={(v) => edit({ assigneeId: v || null })} />
        : owner && <span className="wk-person"><Avatar id={owner.userId} name={owner.name || owner.email} size={24} />{owner.name || owner.email}</span>;
      case "due": return plan
        ? <span className="wk-due"><input type="date" className="wk-cell" aria-label={`Due date of ${i.title}`} value={i.dueDate ?? ""} onChange={(e) => edit(setDue(i, e.target.value || null))} />{late > 0 && <span className="small due-late">{late}d late</span>}</span>
        : <Due date={i.dueDate} late={late} />;
      case "deliverable": return plan
        ? <Choose label={`Deliverable of ${i.title}`} value={i.deliverableId ?? ""} options={deliverables} onPick={(v) => edit({ deliverableId: v || null })} />
        : i.deliverableId && p.deliverablesById.get(i.deliverableId)?.name;
      case "part": return plan
        ? <Choose label={`Part of ${i.title}`} value={i.partId ?? ""} options={parts} onPick={(v) => edit({ partId: v || null })} />
        : i.partId && p.partsById.get(i.partId)?.name;
      case "progress": {
        const roll = p.rollups.get(i.id);
        return roll?.percent !== undefined && <span title="Sub-items done">{roll.done}/{roll.total}</span>;
      }
    }
  };

  if (!p.groups.some((g) => g.items.length)) return <p className="helper wk-empty">Nothing here.</p>;
  return (
    <div className="wk-sh" role="region" aria-label="Spreadsheet" tabIndex={0}>
      <table className="wk-sh-table">
        <thead>
          <tr>{head("title", "Title")}{view.props.map((k) => head(k, PROP_WORDS[k]))}</tr>
        </thead>
        <tbody>
          {p.groups.map((g) => (
            <Fragment key={g.key}>
              {grouped && <tr className="wk-sh-group"><th colSpan={cols} scope="colgroup"><span>{g.label} <small>{g.items.length}</small></span></th></tr>}
              {!grouped && g.key === "finished" && (
                <tr className="wk-sh-group"><th colSpan={cols}><span className="wk-group-h"><DoneFold count={g.items.length} fold={p.fold} /></span></th></tr>
              )}
              {(grouped || g.key !== "finished" || p.fold.open) && g.items.map((src) => {
                const i = o.of(src);
                return (
                  <tr key={i.id} ref={keepRowFocus} className={`wk-sh-row${isFinished(i.status) ? " is-done" : ""}${nested.has(i.id) ? " is-child" : ""}`} data-state={i.status}>
                    <th scope="row" className="wk-sh-title"><button data-content="" type="button" className="item-open wk-title" onClick={() => p.onOpen(src)}>{i.title}</button>{triageLine(i, p.items, p.today) && <span className="tag pl-decision">{triageLine(i, p.items, p.today)}</span>}</th>
                    {view.props.map((k) => <td key={k} data-prop={k}>{cell(src, k)}</td>)}
                  </tr>
                );
              })}
            </Fragment>
          ))}
        </tbody>
      </table>
    </div>
  );
}
