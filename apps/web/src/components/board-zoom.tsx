// apps/web/src/components/board-zoom.tsx - A board's zoom: the percent as a menu with Fit, as in Google Docs, and on a
// computer a button on each side for the next step. A phone pinches the board itself, so it gets the menu alone.


import { Minus, Plus } from "lucide-react";
import { useState, useSyncExternalStore } from "react";
import { edgePanOn, hasMouse, setEdgePan } from "../lib/edge-pan.ts";
import { ZOOM_STEPS, type Zoom } from "../lib/zoom.ts";


// A board's zoom: out, a list of steps and Fit, and in
export function BoardZoom({ zoom }: { zoom: Zoom }) {
  const now = Math.round(useSyncExternalStore(zoom.on, zoom.get, () => 1) * 100);
  const step = ZOOM_STEPS.some((s) => s === now);
  const [edge, setEdge] = useState(edgePanOn);
  return (
    <div className="zoom" role="group" aria-label="Zoom">
      <button type="button" className="icon-act" aria-label="Zoom out" disabled={now <= ZOOM_STEPS[0]} onClick={() => zoom.step(-1)}><Minus size={18} aria-hidden="true" /></button>
      <select aria-label="Zoom" value={step ? now : "now"} onFocus={() => setEdge(edgePanOn())} onChange={(e) => {
        const v = e.target.value;
        if (v === "edge") { setEdgePan(!edge); setEdge(!edge); } else if (v === "fit") zoom.fit(); else zoom.to(Number(v) / 100);
      }}>
        {/* A pinch can stop between the steps: the button says where, and the list has no row for it */}
        {!step && <option value="now" hidden>{now}%</option>}
        <option value="fit">Fit</option>
        {ZOOM_STEPS.map((s) => <option key={s} value={s}>{s}%</option>)}
        {/* The board's other view choice: whether a resting mouse at its edges pans it */}
        {hasMouse() && <option value="edge">{edge ? "Edge panning: on" : "Edge panning: off"}</option>}
      </select>
      <button type="button" className="icon-act" aria-label="Zoom in" disabled={now >= ZOOM_STEPS[ZOOM_STEPS.length - 1]!} onClick={() => zoom.step(1)}><Plus size={18} aria-hidden="true" /></button>
    </div>
  );
}
