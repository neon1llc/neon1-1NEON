// apps/web/src/work/Filters.tsx - The filter bar: a search box, one removable pill for each filter that is on,
// and an Add filter menu. After Linear's filter pills and Plane's filters by state, priority, label,
// assignee, module, and cycle; each pill reopens its own values. The filters live in the address.


import { NONE, PRIORITY_ORDER, type ViewFilter } from "@1neon/domain";
import { ListFilter, X } from "lucide-react";
import { useState } from "react";
import { Pop } from "./Pop.tsx";


/** The values each filter can take, as [stored value, words] */
export interface FilterOptions {
  statuses: [string, string][];
  priorities: Record<string, string>;
  labels: [string, string][];
  people: [string, string][];
  deliverables: [string, string][];
  parts: [string, string][];
  kinds: [string, string][];
}

// A filter: its words, whether it takes several values, and how it reads and writes the view's filter
interface Field {
  id: string;
  label: string;
  multi: boolean;
  // Only neon1 sees these: put-away work and request triage
  operator?: boolean;
  values: (o: FilterOptions) => [string, string][];
  get: (f: ViewFilter) => string[];
  set: (vals: string[]) => Partial<ViewFilter>;
}

const TRIAGE: [string, string][] = [["pending", "Pending"], ["accepted", "Accepted"], ["declined", "Declined"], ["snoozed", "Snoozed"], ["duplicate", "Duplicate"]];

const FIELDS: Field[] = [
  { id: "status", label: "State", multi: true, values: (o) => o.statuses, get: (f) => f.statuses ?? [], set: (v) => ({ statuses: v.length ? v : undefined }) },
  { id: "priority", label: "Priority", multi: true, values: (o) => PRIORITY_ORDER.map((p) => [p, o.priorities[p] ?? p]), get: (f) => f.priorities ?? [], set: (v) => ({ priorities: v.length ? (v as ViewFilter["priorities"]) : undefined }) },
  { id: "label", label: "Label", multi: true, values: (o) => o.labels, get: (f) => f.labelIds ?? [], set: (v) => ({ labelIds: v.length ? v : undefined }) },
  {
    id: "assignee", label: "Assignee", multi: false, values: (o) => [["none", "Unassigned"], ...o.people],
    get: (f) => (f.assigneeId === undefined ? [] : [f.assigneeId === null ? "none" : f.assigneeId]),
    set: (v) => ({ assigneeId: v[0] === undefined ? undefined : v[0] === "none" ? null : v[0] }),
  },
  { id: "deliverable", label: "Deliverable", multi: false, values: (o) => [[NONE, "No deliverable"], ...o.deliverables], get: (f) => (f.deliverableId ? [f.deliverableId] : []), set: (v) => ({ deliverableId: v[0] }) },
  { id: "part", label: "Part", multi: false, values: (o) => [[NONE, "No part"], ...o.parts], get: (f) => (f.partId ? [f.partId] : []), set: (v) => ({ partId: v[0] }) },
  { id: "kind", label: "Kind", multi: true, values: (o) => o.kinds, get: (f) => f.kinds ?? [], set: (v) => ({ kinds: v.length ? (v as ViewFilter["kinds"]) : undefined }) },
  { id: "triage", label: "Triage", multi: true, operator: true, values: () => TRIAGE, get: (f) => f.triage ?? [], set: (v) => ({ triage: v.length ? (v as ViewFilter["triage"]) : undefined }) },
  {
    id: "archived", label: "Archived", multi: false, operator: true, values: () => [["include", "Included"], ["only", "Only archived"]],
    get: (f) => (f.archived === "hide" ? [] : [f.archived]), set: (v) => ({ archived: (v[0] as ViewFilter["archived"] | undefined) ?? "hide" }),
  },
];


/** What a pill says: the filter, then its values (a count past two) */
function pillText(field: Field, f: ViewFilter, o: FilterOptions): string {
  const names = field.values(o);
  const picked = field.get(f).map((v) => names.find(([id]) => id === v)?.[1] ?? v);
  return `${field.label}: ${picked.length > 2 ? `${picked.length} chosen` : picked.join(", ")}`;
}


/** The search box, the pills, and Add filter */
export function Filters({ filter, onChange, options, operator, onManageLabels }: { filter: ViewFilter; onChange: (patch: Partial<ViewFilter>) => void; options: FilterOptions; operator: boolean; onManageLabels?: () => void }) {
  // Which panel is open: the Add menu, or one filter's values
  const [open, setOpen] = useState<string>();
  const close = () => setOpen(undefined);
  const fields = FIELDS.filter((x) => operator || !x.operator);
  const on = fields.filter((x) => x.get(filter).length);
  const off = fields.filter((x) => !x.get(filter).length);

  // A filter's values, as checkboxes or one choice
  const values = (x: Field) => (
    <fieldset className="wk-values">
      <legend className="sr">{x.label}</legend>
      {x.values(options).length === 0 && <span className="helper">None yet.</span>}
      {x.values(options).map(([id, words]) => {
        const now = x.get(filter);
        const checked = now.includes(id);
        return (
          <label key={id} className="wk-opt">
            <input type={x.multi ? "checkbox" : "radio"} name={`wk-${x.id}`} checked={checked} onChange={() => {
              onChange(x.set(x.multi ? (checked ? now.filter((v) => v !== id) : [...now, id]) : checked ? [] : [id]));
              if (!x.multi) close();
            }} onClick={() => { if (!x.multi && checked) { onChange(x.set([])); close(); } }} />
            <span>{words}</span>
          </label>
        );
      })}
      {x.id === "label" && onManageLabels && <button type="button" className="linkish pl-manage" onClick={() => { close(); onManageLabels(); }}>Manage labels</button>}
    </fieldset>
  );

  return (
    <div className="wk-filters" role="search" aria-label="Filter work">
      <input type="search" className="wk-q" aria-label="Search work" placeholder="Search" value={filter.text ?? ""} maxLength={80} onChange={(e) => onChange({ text: e.target.value || undefined })} />
      {on.map((x) => (
        <span key={x.id} className="wk-pill">
          <Pop open={open === x.id} onClose={close} label={x.label} trigger={
            <button type="button" className="wk-pill-b" aria-haspopup="true" aria-expanded={open === x.id} onClick={() => setOpen(open === x.id ? undefined : x.id)}>{pillText(x, filter, options)}</button>
          }>{values(x)}</Pop>
          <button type="button" className="wk-pill-x" aria-label={`Remove ${x.label} filter`} onClick={() => onChange(x.set([]))}><X size={14} aria-hidden="true" /></button>
        </span>
      ))}
      {off.length > 0 && (
        <Pop open={open === "add" || off.some((x) => x.id === open)} onClose={close} label="Add filter" trigger={
          <button type="button" className="wk-add" aria-haspopup="true" aria-expanded={open !== undefined && !on.some((x) => x.id === open)} onClick={() => setOpen(open === undefined || on.some((x) => x.id === open) ? "add" : undefined)}>
            <ListFilter size={16} aria-hidden="true" /><span>Add filter</span>
          </button>
        }>
          {open === "add" ? (
            <ul className="wk-menu" role="menu">
              {off.map((x) => <li key={x.id} role="none"><button type="button" role="menuitem" onClick={() => setOpen(x.id)}>{x.label}</button></li>)}
            </ul>
          ) : (() => { const x = off.find((y) => y.id === open); return x ? values(x) : null; })()}
        </Pop>
      )}
      {(on.length > 0 || filter.text) && <button type="button" className="wk-clear" onClick={() => onChange({ statuses: undefined, priorities: undefined, labelIds: undefined, assigneeId: undefined, deliverableId: undefined, partId: undefined, kinds: undefined, triage: undefined, archived: "hide", text: undefined })}>Clear</button>}
    </div>
  );
}
