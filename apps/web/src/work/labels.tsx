// apps/web/src/work/labels.tsx - An item's labels: the chips it carries and a picker that lists the project's
// labels with check marks. After GitHub's label picker (type to narrow, check to add, make a new one from what
// was typed) and Plane's labels, with a nested label shown under its parent. Anyone who can change work
// picks and makes labels; a reader sees the chips. Manage labels, in the picker and the filter bar, opens
// LabelsManager.


import { LabelColor, type Label } from "@1neon/domain";
import { Check, Plus, Tag } from "lucide-react";
import { useMemo, useState, useRef } from "react";
import { enterChoice, listedLabels } from "../lib/labelpick.ts";
import { labelName, useLabelWrites } from "../lib/work.ts";
import { Pop } from "./pop.tsx";
import { useReport } from "./report.ts";


/** The portal's own color token behind each label color */
export const LABEL_COLOR: Record<LabelColor, string> = { red: "var(--red)", amber: "var(--amber)", ok: "var(--ok)", info: "var(--info)", l1: "var(--l1)", l2: "var(--l2)", l3: "var(--l3)", l4: "var(--l4)" };

/** Words for each color, as the manager names them */
export const COLOR_WORDS: Record<LabelColor, string> = { red: "Red", amber: "Amber", ok: "Green", info: "Blue", l1: "Pine", l2: "Forest", l3: "Leaf", l4: "Mint" };

/** The colors in the order a new label takes them, so neighbors differ */
export const COLORS = LabelColor.options;


/** One label as a chip: its color, then its name with its parent's ahead of it */
export function LabelChip({ label, byId }: { label: Label; byId: ReadonlyMap<string, Label> }) {
  return <span className="pl-chip"><i style={{ background: LABEL_COLOR[label.color] }} aria-hidden="true" />{labelName(label, byId)}</span>;
}


/** The item's labels as chips, then (for those who may) the picker. Nothing at all for a reader of an item with none */
export function Labels({ tid, pid, labels, selected, onChange, editable, onManage }: {
  tid: string;
  pid: string;
  labels: readonly Label[];
  selected: readonly string[];
  onChange: (ids: string[]) => void;
  editable: boolean;
  onManage?: () => void;
}) {
  const byId = useMemo(() => new Map(labels.map((l) => [l.id, l])), [labels]);
  const mine = labels.filter((l) => selected.includes(l.id));
  const [open, setOpen] = useState(false);
  if (!editable && mine.length === 0) return null;
  return (
    <div className="pl-row-labels">
      <span className="pl-k" id={`pl-labels-${pid}`}>Labels</span>
      <div className="pl-chips" aria-labelledby={`pl-labels-${pid}`}>
        {mine.map((l) => <LabelChip key={l.id} label={l} byId={byId} />)}
        {editable && (
          <Pop open={open} onClose={() => setOpen(false)} label="Labels" className="pl-pop" trigger={
            <button type="button" className="pl-add" aria-haspopup="true" aria-expanded={open} onClick={() => setOpen(!open)}>
              {mine.length ? <Tag size={14} aria-hidden="true" /> : <Plus size={14} aria-hidden="true" />}<span>{mine.length ? "Edit" : "Add label"}</span>
            </button>
          }>
            <Picker tid={tid} pid={pid} labels={labels} selected={mine.map((l) => l.id)} onChange={onChange} onManage={onManage && (() => { setOpen(false); onManage(); })} />
          </Pop>
        )}
      </div>
    </div>
  );
}


/** The picker's panel: a search that is also where a new label is named, then the project's labels with check marks */
function Picker({ tid, pid, labels, selected, onChange, onManage }: {
  tid: string; pid: string; labels: readonly Label[]; selected: readonly string[]; onChange: (ids: string[]) => void; onManage?: () => void;
}) {
  const [q, setQ] = useState("");
  const report = useReport(tid);
  const writes = useLabelWrites(tid, pid);
  const text = q.trim().toLowerCase();
  const rows = listedLabels(labels, q);
  const same = labels.some((l) => l.name.toLowerCase() === text);
  // The ticks as they stand when a new label comes back, not as they were when it was asked for
  const ticked = useRef(selected);
  ticked.current = selected;
  const toggle = (id: string) => onChange(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);
  // A typed name that isn't a label yet becomes one, in the next color, and goes on the item
  const create = async () => {
    const name = q.trim();
    if (!name || writes.create.isPending) return;
    try {
      const made = await writes.create.mutateAsync({ name, color: COLORS[labels.length % COLORS.length]! });
      setQ((now) => (now.trim() === name ? "" : now));
      onChange([...ticked.current, made.id]);
    } catch (e) {
      report(e, "the labels");
    }
  };
  return (
    <div className="pl-pick">
      <input type="search" aria-label="Find or add a label" placeholder="Find or add" value={q} maxLength={40} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => {
        if (e.key !== "Enter") return;
        e.preventDefault();
        const choice = enterChoice(labels, q);
        if (!choice) return;
        if ("toggle" in choice) toggle(choice.toggle);
        else void create();
      }} />
      <fieldset className="wk-values">
        <legend className="sr">Labels</legend>
        {rows.map(({ label, depth }) => {
          const on = selected.includes(label.id);
          return (
            <label key={label.id} className={`wk-opt pl-opt${depth ? " pl-nest" : ""}`}>
              <input type="checkbox" checked={on} onChange={() => toggle(label.id)} />
              <span className="pl-chip"><i style={{ background: LABEL_COLOR[label.color] }} aria-hidden="true" />{label.name}</span>
              {on && <Check size={14} aria-hidden="true" />}
            </label>
          );
        })}
        {rows.length === 0 && !text && <span className="helper">None yet.</span>}
      </fieldset>
      {text && !same && <button type="button" className="pl-new" disabled={writes.create.isPending} onClick={() => void create()}><Plus size={14} aria-hidden="true" /><span>Create “{q.trim()}”</span></button>}
      {onManage && <button data-content="" type="button" className="linkish pl-manage" onClick={onManage}>Manage labels</button>}
    </div>
  );
}
