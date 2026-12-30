// apps/web/src/lib/edge-pan.ts - 1NEON's side of the shared edge pan (@neon1llc/ui/edge-pan): the person's switch, reduced
// motion, the top bar, and what on a card still lets the board pan. Off, or with reduced motion, it works only while
// dragging.


import { device } from "@neon1llc/ui/browser-store";
import { edgePan as shared, type EdgePan } from "@neon1llc/ui/edge-pan";
import { lessMotion } from "./motion.ts";


const KEY = "n1.edge-pan";
export const edgePanOn = () => device.text(KEY) !== "off";
export const setEdgePan = (on: boolean) => { device.setText(KEY, on ? "on" : "off"); };

/** A screen with a mouse or trackpad, so the switch means something */
export const hasMouse = () => typeof matchMedia === "function" && matchMedia("(hover: hover) and (pointer: fine)").matches;

/** Pans a board or timeline from its edges. Returns how to stop */
export const edgePan = (el: HTMLElement, o: EdgePan = {}) => shared(el, {
  off: () => !edgePanOn() || lessMotion(),
  // A card's name covers the whole card, so it is no reason to stop
  controls: "a:not(.name), button, input, select, textarea, label, summary, .row-menu",
  top: () => document.querySelector(".top")?.getBoundingClientRect().bottom ?? 0,
  ...o,
});
