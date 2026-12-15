// apps/web/src/plan/PlanForms.tsx - The three small dialogs neon1 uses on the Plan lens: a deliverable, a part, and the picker that
// adds open work to a part. Each is the portal's own Dialog with one form; a save the API refuses (overlapping
// days, an end before its start) shows the API's own message in the dialog and keeps what was typed.


import { partProblem, type Item } from "@1neon/domain";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { Dialog } from "../components/ui.tsx";
import type { DeliverableRow, PartRow } from "../lib/work.ts";
import { pickable } from "./planLogic.ts";


/** Save returns the problem to show, or nothing once it's saved (the caller closes the dialog) */
type Save<V> = (v: V) => Promise<string | undefined>;


/** The shared frame: a form that disables Save while a save runs and shows what the last one said */
function Frame({ open, onClose, title, save, busy, error, ready, yes = "Save", children }: { open: boolean; onClose: () => void; title: string; save: () => void; busy: boolean; error?: string; ready: boolean; yes?: string; children: ReactNode }) {
  return (
    <Dialog open={open} onClose={onClose} label={title}>
      <h2>{title}</h2>
      <form className="stack-form" onSubmit={(e: FormEvent) => { e.preventDefault(); if (ready && !busy) save(); }}>
        {children}
        {error && <p className="notice" role="alert">{error}</p>}
        <div className="actions">
          <button className="btn btn-primary" type="submit" disabled={!ready || busy}>{yes}</button>
          <button className="btn btn-ghost" type="button" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </Dialog>
  );
}


/** Runs a save, showing its problem and closing on success */
function useSaving(onClose: () => void) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  return {
    busy, error, clear: () => setError(undefined),
    run: async (go: () => Promise<string | undefined>) => {
      setBusy(true);
      setError(undefined);
      const bad = await go();
      setBusy(false);
      if (bad) setError(bad);
      else onClose();
    },
  };
}


/** A deliverable's name, summary, and due date */
export function DeliverableDialog({ open, onClose, initial, onSave }: { open: boolean; onClose: () => void; initial?: DeliverableRow; onSave: Save<{ name: string; summary: string; dueDate: string }> }) {
  const [v, setV] = useState({ name: "", summary: "", dueDate: "" });
  const s = useSaving(onClose);
  // Each opening starts from the deliverable as it is now
  useEffect(() => { if (open) { setV({ name: initial?.name ?? "", summary: initial?.summary ?? "", dueDate: initial?.dueDate ?? "" }); s.clear(); } }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <Frame open={open} onClose={onClose} title={initial ? "Edit deliverable" : "Add deliverable"} busy={s.busy} error={s.error} ready={Boolean(v.name.trim())} save={() => void s.run(() => onSave({ ...v, name: v.name.trim() }))}>
      <label htmlFor="pl-dn">Name</label>
      <input id="pl-dn" autoComplete="off" value={v.name} maxLength={120} required onChange={(e) => setV({ ...v, name: e.target.value })} />
      <label htmlFor="pl-ds">Summary</label>
      <textarea id="pl-ds" rows={2} value={v.summary} maxLength={500} onChange={(e) => setV({ ...v, summary: e.target.value })} />
      <label htmlFor="pl-dd">Due</label>
      <input id="pl-dd" type="date" value={v.dueDate} onChange={(e) => setV({ ...v, dueDate: e.target.value })} />
    </Frame>
  );
}


/** A part's name, summary, and first and last day. `start` and `end` fill a new one */
export function PartDialog({ open, onClose, initial, start, end, others = [], onSave }: { open: boolean; onClose: () => void; initial?: PartRow; start: string; end: string; others?: readonly PartRow[]; onSave: Save<{ name: string; summary: string; startDate: string; endDate: string }> }) {
  const [v, setV] = useState({ name: "", summary: "", startDate: "", endDate: "" });
  const s = useSaving(onClose);
  useEffect(() => { if (open) { setV({ name: initial?.name ?? "", summary: initial?.summary ?? "", startDate: initial?.startDate ?? start, endDate: initial?.endDate ?? end }); s.clear(); } }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  // Dates that share a day with another part are refused as they are typed, naming that part and its dates (the API says the same)
  const clash = v.startDate && v.endDate ? partProblem({ id: initial?.id, startDate: v.startDate, endDate: v.endDate }, others) : undefined;
  return (
    <Frame open={open} onClose={onClose} title={initial ? "Edit part" : "Add part"} busy={s.busy} error={clash ?? s.error} ready={Boolean(v.name.trim() && v.startDate && v.endDate) && !clash} save={() => void s.run(() => onSave({ ...v, name: v.name.trim() }))}>
      <label htmlFor="pl-pn">Name</label>
      <input id="pl-pn" autoComplete="off" value={v.name} maxLength={60} required onChange={(e) => setV({ ...v, name: e.target.value })} />
      <label htmlFor="pl-ps">Summary</label>
      <textarea id="pl-ps" rows={2} value={v.summary} maxLength={500} onChange={(e) => setV({ ...v, summary: e.target.value })} />
      <div className="plan-dates">
        <div><label htmlFor="pl-p1">First day</label><input id="pl-p1" type="date" required value={v.startDate} onChange={(e) => setV({ ...v, startDate: e.target.value })} /></div>
        <div><label htmlFor="pl-p2">Last day</label><input id="pl-p2" type="date" required value={v.endDate} onChange={(e) => setV({ ...v, endDate: e.target.value })} /></div>
      </div>
    </Frame>
  );
}


/** Open work that isn't in a part, to tick and add to this one */
export function PickDialog({ open, onClose, part, items, statusOf, onAdd }: { open: boolean; onClose: () => void; part: PartRow | undefined; items: Item[]; statusOf: (i: Item) => string; onAdd: Save<string[]> }) {
  const [on, setOn] = useState<Set<string>>(new Set());
  const s = useSaving(onClose);
  useEffect(() => { if (open) { setOn(new Set()); s.clear(); } }, [open]); // eslint-disable-line react-hooks/exhaustive-deps
  const list = pickable(items);
  const flip = (id: string) => setOn((was) => { const next = new Set(was); if (!next.delete(id)) next.add(id); return next; });
  return (
    <Frame open={open} onClose={onClose} title={part ? `Add work to ${part.name}` : "Add work"} busy={s.busy} error={s.error} ready={on.size > 0} yes={on.size ? `Add ${on.size}` : "Add"} save={() => void s.run(() => onAdd([...on]))}>
      {list.length === 0 ? <p className="small muted">All open work is in a part.</p> : (
        <ul className="plan-pick">
          {list.map((i) => (
            <li key={i.id}>
              <label className="plan-opt"><input type="checkbox" checked={on.has(i.id)} onChange={() => flip(i.id)} /><span>{i.title}</span><small>{statusOf(i)}</small></label>
            </li>
          ))}
        </ul>
      )}
    </Frame>
  );
}
