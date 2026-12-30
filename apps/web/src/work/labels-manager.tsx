// apps/web/src/work/labels-manager.tsx - The project's labels in one dialog: rename, color, nest under a
// parent, delete (with how many items carry it), and add. After Plane's project labels settings and GitHub's
// label list. Anyone who can change work opens it, from the label picker or the filter bar.


import { type Label, type LabelColor, type Item } from "@1neon/domain";
import { Act } from "../components/act.tsx";
import { Trash2 } from "lucide-react";
import { useMemo, useState, useEffect, useRef } from "react";
import { Dialog, useAsk, useToast } from "../components/ui.tsx";
import { plural } from "../lib/plural.ts";
import { labelTree, labelUse, useLabelWrites } from "../lib/work.ts";
import { COLORS, COLOR_WORDS, LABEL_COLOR } from "./labels.tsx";
import { Pop } from "./pop.tsx";
import { useReport } from "./report.ts";


/** One label's row: color, name, parent, how many items, delete. Each change saves as it is made */
function Row({ label, depth, labels, count, tid, pid }: { label: Label; depth: 0 | 1; labels: readonly Label[]; count: number; tid: string; pid: string }) {
  const writes = useLabelWrites(tid, pid);
  const report = useReport(tid);
  const ask = useAsk();
  const toast = useToast();
  const [name, setName] = useState(label.name);
  const [picking, setPicking] = useState(false);
  // A rename made elsewhere shows here, so leaving the box never puts the old name back
  useEffect(() => setName(label.name), [label.name]);
  // A label that groups others can't sit under one; the parent can only be a top-level label
  const groups = labels.some((l) => l.parentId === label.id);
  const parents = labels.filter((l) => l.id !== label.id && !l.parentId);
  const change = async (body: { name?: string; color?: LabelColor; parentId?: string | null }) => {
    try {
      await writes.update.mutateAsync({ id: label.id, version: label.version, ...body });
    } catch (e) {
      report(e, `“${label.name}”`);
    }
  };
  // Enter and then leaving the field are one rename, sent once
  const renaming = useRef<string | undefined>(undefined);
  const commit = () => {
    const next = name.trim();
    if (!next) { setName(label.name); return; }
    if (next === label.name || renaming.current === next) return;
    renaming.current = next;
    void change({ name: next }).finally(() => { renaming.current = undefined; });
  };
  const remove = async () => {
    const yes = await ask({ title: `Delete ${label.name}?`, body: count ? `It comes off ${plural(count, "item")}. They keep their other labels.` : "No item carries it.", yes: "Delete", danger: true });
    if (!yes) return;
    try {
      await writes.remove.mutateAsync({ id: label.id, version: label.version });
      toast(`Deleted: ${label.name}`);
    } catch (e) {
      report(e, `“${label.name}”`);
    }
  };
  return (
    <li className={`pl-mrow${depth ? " pl-nest" : ""}`}>
      <Pop open={picking} onClose={() => setPicking(false)} label="Color" className="pl-pop" trigger={
        <button type="button" className="pl-swatch" style={{ background: LABEL_COLOR[label.color] }} aria-label={`Color of ${label.name}: ${COLOR_WORDS[label.color]}`} aria-haspopup="true" aria-expanded={picking} onClick={() => setPicking(!picking)} />
      }>
        <fieldset className="pl-colors">
          <legend className="sr">Color</legend>
          {COLORS.map((c) => (
            <label key={c} className="pl-color" title={COLOR_WORDS[c]}>
              <input type="radio" name={`color-${label.id}`} checked={label.color === c} onChange={() => { setPicking(false); void change({ color: c }); }} />
              <i style={{ background: LABEL_COLOR[c] }} aria-hidden="true" /><span className="sr">{COLOR_WORDS[c]}</span>
            </label>
          ))}
        </fieldset>
      </Pop>
      <input aria-label={`Name of ${label.name}`} value={name} maxLength={40} onChange={(e) => setName(e.target.value)} onBlur={commit} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); commit(); } }} />
      <select className="sel-sm" aria-label={`Group ${label.name} under`} value={label.parentId ?? ""} disabled={groups} onChange={(e) => void change({ parentId: e.target.value || null })}>
        <option value="">Top level</option>
        {parents.map((l) => <option key={l.id} value={l.id}>{l.name}</option>)}
      </select>
      <span className="small muted pl-count" title="Items with it">{count}</span>
      <Act icon={Trash2} label="Delete" tone="danger" title={`Delete ${label.name}`} run={() => void remove()} />
    </li>
  );
}


/** The dialog. `items` are the project's, only to count what each label is on */
export function LabelsManager({ open, onClose, tid, pid, labels, items }: { open: boolean; onClose: () => void; tid: string; pid: string; labels: readonly Label[]; items: readonly Pick<Item, "labelIds">[] }) {
  const writes = useLabelWrites(tid, pid);
  const report = useReport(tid);
  const [name, setName] = useState("");
  const rows = useMemo(() => labelTree(labels), [labels]);
  const add = async () => {
    const next = name.trim();
    if (!next || writes.create.isPending) return;
    try {
      await writes.create.mutateAsync({ name: next, color: COLORS[labels.length % COLORS.length]! });
      setName((now) => (now.trim() === next ? "" : now));
    } catch (e) {
      report(e, "the labels");
    }
  };
  return (
    <Dialog open={open} onClose={onClose} label="Manage labels" className="pl-mgr">
      <header className="card-top"><h2>Labels</h2></header>
      {rows.length === 0 && <p className="helper">None yet.</p>}
      <ul className="pl-mlist">
        {rows.map(({ label, depth }) => (
          <Row key={label.id} label={label} depth={depth} labels={labels} count={labelUse(label.id, items)} tid={tid} pid={pid} />
        ))}
      </ul>
      <form className="pl-madd" onSubmit={(e) => { e.preventDefault(); void add(); }}>
        <input aria-label="New label" placeholder="New label" value={name} maxLength={40} onChange={(e) => setName(e.target.value)} />
        <button type="submit" className="btn btn-ghost btn-sm" disabled={!name.trim() || writes.create.isPending}>Add</button>
      </form>
      <div className="actions"><button type="button" className="btn btn-ghost" onClick={onClose}>Done</button></div>
    </Dialog>
  );
}
