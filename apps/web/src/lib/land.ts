// apps/web/src/lib/land.ts - Landing on a spot: an address ending in #something (a notification, an
// email link, a link inside 1NEON) scrolls there once the page has drawn it, and marks it for a moment.


import { useEffect } from "react";
import { useLocation, useNavigationType } from "react-router";
import { decodeHash } from "./hash.ts";
import { lessMotion } from "./motion.ts";
import { hasSpot, landed } from "./scrollmemory.ts";
import { pageScroller } from "@neon1llc/ui/scroll";


/** Takes the mark off the spot just landed on. Taken off early, by a press or a closing panel, it fades from where its animation stood */
function unmark(el: Element | undefined) {
  if (!el?.classList.contains("flash")) return;
  const { backgroundColor, boxShadow, outlineColor } = getComputedStyle(el);
  el.classList.remove("flash");
  if (!lessMotion()) el.animate([{ backgroundColor, boxShadow, outlineColor }, {}], { duration: 300, easing: "ease" });
}


// Pages that place themselves (the board layers' stages, the profile, the public FAQs) are left alone
const OWN = /^stage-/;
// How long to wait for the page's data to draw the spot
const WAIT_MS = 8_000;
// Frames without a move before the spot counts as at rest, and how long the page then stays quiet before the landing is over
const STILL_FRAMES = 8;
const QUIET_MS = 2_000;
// Anything the reader does ends the landing
const TAKEN = ["wheel", "touchstart", "pointerdown", "keydown"] as const;


/** Used once by the frame: the location's key changes on every click, so a link to where the page
 * already is still scrolls */
export function useLandOnHash() {
  const { hash, key, pathname } = useLocation();
  const how = useNavigationType();
  useEffect(() => {
    const id = decodeHash(hash);
    // Back, Forward, and reload return to where the entry was left, so they don't land again
    if (!id || OWN.test(id) || pathname === "/me" || (how === "POP" && hasSpot(key))) return;
    let done: Element | undefined;
    let off: number | undefined;
    let quiet: number | undefined;
    let frame = 0;
    let stood = "";
    let still = 0;
    // The first move glides; after it the spot still shifts as the rest of the data arrives, and the browser may move the
    // scroll to keep its own place. Each time it comes to rest it is put back, which moves nothing if it is already there,
    // until the reader takes over or the whole page has stood still for a while
    const settle = () => {
      const el = document.getElementById(id);
      if (el) {
        const block = (el as HTMLElement).offsetHeight > innerHeight * 0.6 ? "start" : "center";
        if (el !== done) {
          unmark(done);
          done = el;
          landed();
          // The rest of the page gets the same wait again, from when the spot appeared
          window.clearTimeout(stop);
          stop = window.setTimeout(leave, WAIT_MS);
          // A folded section opens so the spot can be seen
          for (let d = el.closest("details"); d; d = d.parentElement?.closest("details") ?? null) d.open = true;
          el.scrollIntoView({ behavior: lessMotion() ? "auto" : "smooth", block });
          el.classList.add("flash");
          window.clearTimeout(off);
          off = window.setTimeout(() => unmark(el), 2200);
        }
        const box = el.getBoundingClientRect();
        const now = `${Math.round(box.top)} ${Math.round(box.height)} ${pageScroller.height()} ${innerHeight}`;
        const moved = now !== stood;
        stood = now;
        still = moved ? 0 : still + 1;
        if (still === STILL_FRAMES) el.scrollIntoView({ behavior: "instant", block });
        // The quiet wait starts only once nothing on the page is held back or still loading
        const loading = document.querySelector("[data-held], [aria-busy=true]");
        if (moved || loading) { window.clearTimeout(quiet); quiet = undefined; }
        else quiet ??= window.setTimeout(leave, QUIET_MS);
        // Watch for the next shift
        if (still > STILL_FRAMES) still = 0;
      }
      frame = window.requestAnimationFrame(settle);
    };
    const leave = () => {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(stop);
      window.clearTimeout(quiet);
      for (const by of TAKEN) window.removeEventListener(by, leave, true);
    };
    let stop = window.setTimeout(leave, WAIT_MS);
    for (const by of TAKEN) window.addEventListener(by, leave, { capture: true, passive: true });
    settle();
    return () => {
      leave();
      window.clearTimeout(off);
      unmark(done);
    };
    // `how` belongs to the entry that `key` names
  }, [hash, key, pathname]);
}
