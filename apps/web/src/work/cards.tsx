// apps/web/src/work/cards.tsx - What the Board, Calendar, Timeline, and Spreadsheet layouts share: the card,
// the one-line add, the date menu, label colors, and a change shown at once while it is written. A card
// opens its item through the view's onOpen, as every layout does.


import { DateInput } from "../components/ui.tsx";
import { CalendarDays, Plus } from "lucide-react";
import { useEffect, useMemo, useRef, useState, type DragEvent, type KeyboardEvent, type ReactNode } from "react";
import { isOverdue, priorityOf, type Item } from "@1neon/domain";
import { waitsOn } from "../components/item-panel.tsx";
import { Avatar, daysLate, Due } from "../components/ui.tsx";
import { PRIORITY_WORDS } from "../lib/work.ts";
import { LABEL_COLOR } from "./labels.tsx";
import { setDue, setStart, shapeOf } from "./layout-math.ts";
import { triageLine } from "./triage.tsx";
import type { Prop, WorkLayoutProps } from "./types.ts";


/** Changes shown on the item at once, while the write goes through. `of` reads an item as it now shows; `change` writes and keeps the new values until the fresh items arrive */
export function useOptimistic(items: readonly Item[]) {
  const [over, setOver] = useState<Record<string, Partial<Item>>>({});
  const settled = useRef(new Set<string>());
  // Edits to one item go one after another, each on the version the last one made
  const queue = useRef(new Map<string, Promise<number | undefined>>());
  const drop = (ids: ReadonlySet<string>) => setOver((o) => Object.fromEntries(Object.entries(o).filter(([id]) => !ids.has(id))));
  // Fresh items carry the written values (or the unchanged ones, if a write failed), so what was shown ahead of them goes
  useEffect(() => {
    if (!settled.current.size) return;
    const ids = new Set(settled.current);
    settled.current.clear();
    drop(ids);
  }, [items]);
  return useMemo(() => ({
    of: (i: Item): Item => (over[i.id] ? { ...i, ...over[i.id] } : i),
    change: async (p: Pick<WorkLayoutProps, "patch">, item: Item, body: Record<string, unknown>) => {
      setOver((o) => ({ ...o, [item.id]: { ...o[item.id], ...shapeOf(body) } }));
      const sent = (queue.current.get(item.id) ?? Promise.resolve(undefined)).then(async (last) => (await p.patch({ ...item, version: Math.max(item.version, last ?? 0) }, body)) ?? last);
      queue.current.set(item.id, sent);
      await sent;
      settled.current.add(item.id);
      // A failed write may bring no new items; the old values then come back after a moment
      setTimeout(() => { if (settled.current.delete(item.id)) drop(new Set([item.id])); }, 2000);
    },
  }), [over]); // eslint-disable-line react-hooks/exhaustive-deps
}


/** A card's labels, each its color and name */
export function LabelChips({ item, p }: { item: Item; p: WorkLayoutProps }) {
  const labels = (item.labelIds ?? []).map((id) => p.labelsById.get(id)).filter((l) => l !== undefined);
  if (!labels.length) return null;
  return <span className="wk-labels">{labels.map((l) => <span key={l.id} className="wk-label"><i style={{ background: LABEL_COLOR[l.color] }} aria-hidden="true" /><span className="wk-label-t">{l.name}</span></span>)}</span>;
}


/** One card: the title on top, then what the view shows (priority, labels, sub-items, date, and on a line of its own the deliverable and part), wrapping rather than cutting anything off, with the owner at the end of the first row. `skip` leaves out the property the column already says; `menu` is the card's own "..." menu; `data-card` and `onKeyDown` let a layout move it by keyboard */
export function Card({ item, p, skip, statusSaid, onDrag, onKeyDown, menu }: { item: Item; p: WorkLayoutProps; skip?: Prop; statusSaid?: boolean; onDrag?: (e: DragEvent) => void; onKeyDown?: (e: KeyboardEvent) => void; menu?: ReactNode }) {
  const shows = (k: Prop) => k !== skip && p.view.props.includes(k);
  const owner = item.assigneeId ? p.membersById.get(item.assigneeId) : undefined;
  // Late as lists say it (Target in ui.tsx): the date and the days past it, in red
  const late = isOverdue(item, p.today) ? daysLate(item.dueDate, false, p.today) : 0;
  const why = waitsOn(item);
  // Snoozed, declined, or a duplicate: said here as the list says it, so nobody starts work that was put off
  const decision = triageLine(item, p.items, p.today);
  const roll = p.rollups.get(item.id);
  const prio = priorityOf(item);
  const deliverable = item.deliverableId ? p.deliverablesById.get(item.deliverableId) : undefined;
  const part = item.partId ? p.partsById.get(item.partId) : undefined;
  // Where the work sits, as one quiet line: its deliverable, then its part
  const quiet = [shows("deliverable") ? deliverable?.name : undefined, shows("part") ? part?.name : undefined].filter(Boolean).join(" · ");
  return (
    <div className={`lens-card wk-card${item.status === "done" ? " is-done" : ""}`} data-card={item.id} draggable={Boolean(onDrag)} onDragStart={onDrag} onKeyDown={onKeyDown}>
      <div className="wk-card-head">
        <button data-content="" type="button" className="item-open" onClick={() => p.onOpen(item)}>{item.title}</button>
        {menu}
      </div>
      {why && <span className="small muted wk-card-wait">Waiting on {why}</span>}
      <span className="wk-card-meta">
        <span className="wk-card-props">
          {item.status === "done" && !statusSaid && <span className="tag">Done</span>}
          {decision && <span className="tag pl-decision" title={decision}>{decision}</span>}
          {shows("kind") && item.kind !== "task" && <span className="tag">{p.kindLabel(item.kind)}</span>}
          {shows("priority") && prio !== "none" && <span className={`small wk-prio wk-prio-${prio}`}>{PRIORITY_WORDS[prio]}</span>}
          {shows("labels") && <LabelChips item={item} p={p} />}
          {shows("progress") && roll?.percent !== undefined && <span className="small muted" title="Sub-items done">{roll.done}/{roll.total}</span>}
          {shows("due") && <Due date={item.dueDate} late={late} className="wk-card-due" />}
          {quiet && <span className="small muted wk-card-q">{quiet}</span>}
        </span>
        {shows("assignee") && owner && <span className="wk-card-who"><Avatar id={owner.userId} name={owner.name || owner.email} size={24} /></span>}
      </span>
    </div>
  );
}


/** A one-line add: a title, and a date when `dated` */
export function QuickAdd({ onAdd, dated, label }: { onAdd: (title: string, due?: string) => Promise<boolean>; dated?: boolean; label: string }) {
  const [title, setTitle] = useState("");
  const [due, setDue] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form className="lens-add" onSubmit={async (e) => {
      e.preventDefault();
      if (!title.trim()) return;
      setBusy(true);
      // What was typed while this one saved stays
      const sent = { title, due };
      if (await onAdd(title.trim(), due || undefined)) { setTitle((t) => (t === sent.title ? "" : t)); setDue((d) => (d === sent.due ? "" : d)); }
      setBusy(false);
    }}>
      <input aria-label={label} placeholder={label} value={title} maxLength={160} onChange={(e) => setTitle(e.target.value)} />
      {dated && <input type="date" aria-label="Date" value={due} onChange={(e) => setDue(e.target.value)} />}
      <button className="icon-act" disabled={!title.trim() || busy} aria-label="Add"><Plus size={18} aria-hidden="true" /></button>
    </form>
  );
}


/** The keyboard and touch way to date an item: a button that opens its due date (and start date when `start`) in place, with a way to clear them. Escape closes it and hands focus back */
export function DateMenu({ item, start, onSet }: { item: Item; start?: boolean; onSet: (body: Record<string, string | null>) => void }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const form = useRef<HTMLSpanElement>(null);
  // The first date takes focus when it opens, so the keyboard can go straight on
  useEffect(() => { if (open) form.current?.querySelector("input")?.focus(); }, [open]);
  const key = (e: KeyboardEvent) => {
    if (e.key !== "Escape") return;
    e.stopPropagation();
    setOpen(false);
    button.current?.focus();
  };
  const set = (body: Record<string, string | null> | undefined) => { if (body) onSet(body); };
  return (
    <span className="wk-dm" onKeyDown={key}>
      <button ref={button} type="button" className="wk-dm-btn" aria-label={`Dates for ${item.title}`} aria-expanded={open} onClick={() => setOpen(!open)}>
        <CalendarDays size={16} aria-hidden="true" />
      </button>
      {open && (
        <span className="wk-dm-form" role="group" aria-label={`Dates for ${item.title}`} ref={form}>
          {start && <label>Start <DateInput value={item.startDate ?? ""} onCommit={(v) => set(setStart(item, v || null))} /></label>}
          <label>Due <DateInput value={item.dueDate ?? ""} onCommit={(v) => set(setDue(item, v || null))} /></label>
          {(item.dueDate || (start && item.startDate)) && (
            <button type="button" className="wk-clear" onClick={() => { set({ dueDate: null, ...(start ? { startDate: null } : {}) }); setOpen(false); button.current?.focus(); }}>Clear</button>
          )}
        </span>
      )}
    </span>
  );
}
