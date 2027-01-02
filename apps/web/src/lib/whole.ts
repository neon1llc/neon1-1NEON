// apps/web/src/lib/whole.ts - A page appears whole. Its reads are counted while on the way, and a page just opened stays unseen
// until none is and nothing in it says it is loading, then fades in once (components/arrive.tsx). A read that hangs doesn't hold
// the page: after six seconds it shows as it is, with its own waiting shapes.


import { createLoadLine } from "@neon1llc/portal/load-line";
import { wirePageChanges } from "@neon1llc/ui/load-line";


// The top bar's loading line (components/shell.tsx draws it): the same reads move it
export const line = createLoadLine();
// A link out of the app, and the way back in, run the line too (@neon1llc/ui/load-line)
if (typeof window !== "undefined") wirePageChanges(line);


const DEADLINE_MS = 6_000;
// How long nothing may be on the way: one answer's parts start their own reads within this
const QUIET_MS = 60;

let waiting = 0;
// The one page being waited for
let watch: (() => void) | undefined;

/** Counts a read until it ends */
export function hold<T>(read: Promise<T>): Promise<T> {
  const add = (n: number) => { waiting += n; watch?.(); };
  const end = () => add(-1);
  add(1);
  void read.then(end, end);
  return line.track(read);
}

/** Calls `done` once what is in the box is complete; returns the way to stop watching */
export function whenWhole(box: HTMLElement, done: () => void): () => void {
  let quiet: number | undefined;
  const look = () => {
    clearTimeout(quiet);
    if (!waiting && !box.querySelector("[aria-busy=true]")) quiet = window.setTimeout(finish, QUIET_MS);
  };
  const changes = new MutationObserver(look);
  const stop = () => { changes.disconnect(); if (watch === look) watch = undefined; clearTimeout(quiet); clearTimeout(deadline); };
  const finish = () => { stop(); line.done(); done(); };
  const deadline = window.setTimeout(finish, DEADLINE_MS);
  changes.observe(box, { subtree: true, childList: true, attributes: true, attributeFilter: ["aria-busy"] });
  watch = look;
  line.begin();
  look();
  // Left before it was whole: the next page's own start takes the line over; with none, it rests
  return () => { stop(); setTimeout(() => { if (!watch) line.done(); }); };
}


/** Runs once the page on screen is whole and the browser is idle, for downloads nothing on it waits for: on a slow line
 * they would otherwise arrive beside the page's own reads. Returns the way to call it off */
export function whenRested(run: () => void): () => void {
  let timer: number | undefined;
  let idle: number | undefined;
  const look = () => {
    if (waiting || document.querySelector(".main [data-held], .main [aria-busy=true]")) timer = window.setTimeout(look, 300);
    else if (typeof window.requestIdleCallback === "function") idle = window.requestIdleCallback(run, { timeout: 2000 });
    else timer = window.setTimeout(run, 1);
  };
  timer = window.setTimeout(look, 300);
  return () => {
    clearTimeout(timer);
    if (idle !== undefined) window.cancelIdleCallback(idle);
  };
}
