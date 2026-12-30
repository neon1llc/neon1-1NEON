// apps/web/src/work/display.tsx - The Display menu: Group by, Order by with its direction, whether
// sub-items show among the rest, and which properties a row shows. After Plane's display options and
// Linear's display menu.


import type { ViewGroup, ViewSort } from "@1neon/domain";
import { SlidersHorizontal } from "lucide-react";
import { useId, useState } from "react";
import { BoardZoom } from "../components/board-zoom.tsx";
import { workZoom } from "../lib/zoom.ts";
import { edgePanOn, hasMouse, setEdgePan } from "../lib/edge-pan.ts";
import { boardField } from "./layout-math.ts";
import { Pop } from "./pop.tsx";
import { PROPS, PROP_WORDS, type Prop, type WorkViewState } from "./types.ts";


// Grouping and sort choices, with their labels
const GROUPS: [ViewGroup, string][] = [["none", "None"], ["status", "State"], ["priority", "Priority"], ["assignee", "Assignee"], ["label", "Label"], ["deliverable", "Deliverable"], ["part", "Part"], ["kind", "Kind"], ["parent", "Parent"]];
const ORDERS: [ViewSort["field"], string][] = [["priority", "Priority"], ["dueDate", "Due date"], ["startDate", "Start date"], ["status", "State"], ["title", "Title"], ["updated", "Last updated"], ["created", "Created"], ["rank", "Manual"]];


/** The Display button and its panel */
export function Display({ view, onChange }: { view: WorkViewState; onChange: (patch: Partial<WorkViewState>) => void }) {
  const [open, setOpen] = useState(false);
  const [edge, setEdge] = useState(edgePanOn);
  const group = useId();
  const order = useId();
  const board = view.layout === "board";
  const first = view.sort[0] ?? { field: "rank" as const, dir: "asc" as const };
  const toggle = (p: Prop) => onChange({ props: PROPS.filter((x) => (x === p ? !view.props.includes(p) : view.props.includes(x))) });
  return (
    <Pop open={open} onClose={() => setOpen(false)} label="Display" className="wk-display" trigger={
      <button type="button" className="wk-add" aria-label="Display" aria-haspopup="true" aria-expanded={open} onClick={() => setOpen(!open)}>
        <SlidersHorizontal size={16} aria-hidden="true" /><span>Display</span>
      </button>
    }>
      <div className="wk-disp">
        <label htmlFor={group}>Group by</label>
        {/* A board always has columns, so there it offers only what can make them, and says which one does */}
        <select id={group} value={board ? boardField(view.group) : view.group} onChange={(e) => onChange({ group: e.target.value as ViewGroup })}>
          {GROUPS.filter(([id]) => !board || boardField(id) === id).map(([id, words]) => <option key={id} value={id}>{words}</option>)}
        </select>
        <label htmlFor={order}>Order by</label>
        <div className="wk-order">
          <select id={order} value={first.field} onChange={(e) => onChange({ sort: [{ field: e.target.value as ViewSort["field"], dir: first.dir }] })}>
            {ORDERS.map(([id, words]) => <option key={id} value={id}>{words}</option>)}
          </select>
          <div className="switch" role="group" aria-label="Direction">
            <button type="button" aria-pressed={first.dir !== "desc"} onClick={() => onChange({ sort: [{ field: first.field, dir: "asc" }] })}>Ascending</button>
            <button type="button" aria-pressed={first.dir === "desc"} onClick={() => onChange({ sort: [{ field: first.field, dir: "desc" }] })}>Descending</button>
          </div>
        </div>
        {/* A phone's bar has no room for the zoom, so it is here; a wide one shows it beside this button */}
        {board && <><span className="wk-zoom-l">Zoom</span><BoardZoom zoom={workZoom} /></>}
        {/* A board has this in its zoom list; a timeline has no such list */}
        {view.layout === "timeline" && hasMouse() && <label className="wk-opt"><input type="checkbox" checked={edge} onChange={() => { setEdgePan(!edge); setEdge(!edge); }} /><span>Pan at the edges</span></label>}
        <label className="wk-opt"><input type="checkbox" checked={view.subItems} onChange={(e) => onChange({ subItems: e.target.checked })} /><span>Show sub-items</span></label>
        <fieldset className="wk-values">
          <legend>Properties</legend>
          {PROPS.map((p) => <label key={p} className="wk-opt"><input type="checkbox" checked={view.props.includes(p)} onChange={() => toggle(p)} /><span>{PROP_WORDS[p]}</span></label>)}
        </fieldset>
      </div>
    </Pop>
  );
}
