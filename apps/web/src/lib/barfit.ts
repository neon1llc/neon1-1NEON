// apps/web/src/lib/barfit.ts - The top bar's room for the page's name. Where "?" would leave the name too little,
// it moves into the menu (components/shell.tsx). Room is always measured, never guessed from a window or Controls size.


import { useLayoutEffect, useState, type RefObject } from "react";


// In the page's own text size: the least room the name keeps beside "?", and the least worth showing it in at all
export const NAME_EMS = 6;
export const SHOWN_EMS = 4;

/** Whether `room` is too little for a name `natural` wide: less than `ems` of text, and less than the whole name */
export const tooNarrow = (room: number, natural: number, em: number, ems: number) => room < Math.min(natural, ems * em) - 0.5;

/** Measure the bar as it would be with the button in it, so moving it out never frees room that moves it back */
function measure(crumb: HTMLElement, help: HTMLElement) {
  const spacer = crumb.nextElementSibling;
  const room = () => crumb.getBoundingClientRect().width + (spacer?.getBoundingClientRect().width ?? 0);
  crumb.style.flex = "0 0 0px";
  const natural = crumb.scrollWidth; // the whole name, however little of it shows
  crumb.style.flex = "";
  const em = parseFloat(getComputedStyle(document.body).fontSize);
  help.hidden = false;
  const inMenu = tooNarrow(room(), natural, em, NAME_EMS);
  help.hidden = inMenu;
  // Still no room for half a word: the name goes, unless it's the way back (styles/entry/frame.css)
  crumb.toggleAttribute("data-tight", !crumb.querySelector(".trail-up") && tooNarrow(room(), natural, em, SHOWN_EMS));
  return inMenu;
}

// The top bar's loading line and the words it says aloud (@neon1llc/portal/load-line): out of the bar's flow
const LINE = ".load-line, .load-line-say";

/** Whether the help button belongs in the menu, kept up with the window, Controls, text size, fonts, and the name */
export function useHelpInMenu(help: RefObject<HTMLButtonElement | null>): boolean {
  const [inMenu, setInMenu] = useState(false);
  // After every render, before paint; then whenever the bar, its buttons, or its words change
  useLayoutEffect(() => {
    const btn = help.current, top = btn?.parentElement, crumb = top?.querySelector<HTMLElement>(".crumb");
    if (!btn || !top || !crumb) return;
    const place = () => {
      const had = document.activeElement === btn;
      const next = measure(crumb, btn);
      // Focus never goes down with the button
      if (had && next) [...document.querySelectorAll<HTMLElement>(".menu-btn")].find((e) => e.checkVisibility())?.focus({ preventScroll: true });
      setInMenu(next);
    };
    // Not the name's own box or the button's: placing changes those, and would be heard as a change
    const sizes = new ResizeObserver(place);
    const watch = () => { for (const e of [top, ...top.children]) if (e !== crumb && e !== btn && !e.matches(`.spacer, ${LINE}`)) sizes.observe(e); };
    // The loading line is redrawn as each section arrives, and takes no room in the bar: measuring for it only held the section up
    const lineOnly = (m: MutationRecord) => {
      const of = (n: Node) => (n instanceof Element ? n : n.parentElement)?.closest(LINE);
      return m.target !== top ? Boolean(of(m.target)) : [...m.addedNodes, ...m.removedNodes].every((n) => of(n));
    };
    const words = new MutationObserver((changes) => { if (changes.every((m) => m.target !== document.documentElement && lineOnly(m))) return; watch(); place(); });
    words.observe(top, { childList: true, subtree: true, characterData: true });
    words.observe(document.documentElement, { attributes: true });
    document.fonts.addEventListener("loadingdone", place);
    watch();
    place();
    return () => { sizes.disconnect(); words.disconnect(); document.fonts.removeEventListener("loadingdone", place); };
  });
  return inMenu;
}
