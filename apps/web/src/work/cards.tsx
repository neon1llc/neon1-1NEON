// apps/web/src/work/cards.tsx - The card and the one-line add that the Board and Timeline layouts share.
// A card opens its item through the view's onOpen, as every layout does.


import { isFinished, type Item } from "@1neon/domain";
import { Plus } from "lucide-react";
import { useState, type DragEvent } from "react";
import { waitsOn } from "../components/ItemPanel.tsx";
import { Avatar, dateLabel, daysLate } from "../components/ui.tsx";
import type { WorkLayoutProps } from "./types.ts";


/** One card: title, what it is when it isn't a to-do, date, owner */
export function Card({ item, p, onDrag }: { item: Item; p: WorkLayoutProps; onDrag?: (e: DragEvent) => void }) {
  const owner = item.assigneeId ? p.membersById.get(item.assigneeId) : undefined;
  // Late as lists say it (Target in ui.tsx): the date and the days past it, in red
  const late = daysLate(item.dueDate, isFinished(item.status));
  const why = waitsOn(item);
  return (
    <div className={`lens-card${item.status === "done" ? " is-done" : ""}`} draggable={Boolean(onDrag)} onDragStart={onDrag}>
      <button type="button" className="item-open" onClick={() => p.onOpen(item)}>{item.title}</button>
      {why && <span className="small muted">Waiting on {why}</span>}
      <span className="lens-meta">
        {item.kind !== "task" && <span className="tag">{p.kindLabel(item.kind)}</span>}
        {item.dueDate && <span className={`small ${late ? "due-late" : "muted"}`}>{dateLabel(item.dueDate)}{late > 0 && ` · ${late}d late`}</span>}
        {owner && <Avatar id={owner.userId} name={owner.name || owner.email} size={20} />}
      </span>
    </div>
  );
}


/** A one-line add: a title, and a date on the timeline */
export function QuickAdd({ onAdd, dated, label }: { onAdd: (title: string, due?: string) => Promise<boolean>; dated?: boolean; label: string }) {
  const [title, setTitle] = useState("");
  const [due, setDue] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form className="lens-add" onSubmit={async (e) => {
      e.preventDefault();
      if (!title.trim()) return;
      setBusy(true);
      if (await onAdd(title.trim(), due || undefined)) { setTitle(""); setDue(""); }
      setBusy(false);
    }}>
      <input aria-label={label} placeholder={label} value={title} maxLength={160} onChange={(e) => setTitle(e.target.value)} />
      {dated && <input type="date" aria-label="Date" value={due} onChange={(e) => setDue(e.target.value)} />}
      <button className="icon-act" disabled={!title.trim() || busy} aria-label="Add"><Plus size={18} aria-hidden="true" /></button>
    </form>
  );
}
