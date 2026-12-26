// apps/web/src/lib/newday.tsx - Draws the page again when the date changes under it. A screen shows "for 13 days" and "due
// tomorrow" from the date it was drawn on, so a tab left open past midnight would keep yesterday's words until a reload.


import { Fragment, useEffect, useRef, useState, type ReactNode } from "react";


// Today as the browser sees it, to notice the date changing
const today = () => new Date().toDateString();

// Fields a person has changed and not emptied: one with text in it is kept even after the cursor leaves it
const edited = new Set<HTMLInputElement | HTMLSelectElement>();
const note = (e: Event) => {
  if (e.target instanceof HTMLSelectElement || (e.target instanceof HTMLInputElement && !["search", "checkbox", "radio", "file"].includes(e.target.type))) edited.add(e.target);
};
if (typeof document !== "undefined") for (const type of ["input", "change"]) document.addEventListener(type, note, true);


/** Starting over would drop what someone has typed, so the new day waits for an open window or a field in use */
const writing = () =>
  !!document.querySelector("dialog[open]")
  || !!document.activeElement?.matches("input, textarea, select, [contenteditable]")
  || [...document.querySelectorAll("textarea")].some((t) => t.value)
  || [...edited].some((f) => f.isConnected && f.value);

/** A tab that comes back (or a minute that passes) on another date starts its screens over on the new one */
export function NewDay({ children, onNewDay }: { children: ReactNode; onNewDay?: () => void }) {
  const [day, setDay] = useState(today);
  const drawn = useRef(day);
  useEffect(() => {
    const look = () => {
      const now = today();
      if (now === drawn.current || writing()) return;
      drawn.current = now;
      setDay(now);
      // What the server worked out from the old date ("3d late") is read again with the new one
      onNewDay?.();
    };
    const back = () => { if (document.visibilityState === "visible") look(); };
    document.addEventListener("visibilitychange", back);
    addEventListener("focus", look);
    addEventListener("pageshow", look);
    // A page left in front all night never comes back, so it looks once a minute
    const tick = window.setInterval(look, 60_000);
    return () => { document.removeEventListener("visibilitychange", back); removeEventListener("focus", look); removeEventListener("pageshow", look); clearInterval(tick); };
  }, [onNewDay]);
  return <Fragment key={day}>{children}</Fragment>;
}
