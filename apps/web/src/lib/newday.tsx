// apps/web/src/lib/newday.tsx - Draws the page again when the date changes under it. A screen shows "for 13 days" and "due
// tomorrow" from the date it was drawn on, so a tab left open past midnight would keep yesterday's words until a reload.


import { Fragment, useEffect, useState, type ReactNode } from "react";


const today = () => new Date().toDateString();

/** A tab that comes back (or a minute that passes) on another date starts its screens over on the new one */
export function NewDay({ children }: { children: ReactNode }) {
  const [day, setDay] = useState(today);
  useEffect(() => {
    const look = () => setDay(today());
    const back = () => { if (document.visibilityState === "visible") look(); };
    document.addEventListener("visibilitychange", back);
    addEventListener("focus", look);
    addEventListener("pageshow", look);
    // A page left in front all night never comes back, so it looks once a minute
    const tick = window.setInterval(look, 60_000);
    return () => { document.removeEventListener("visibilitychange", back); removeEventListener("focus", look); removeEventListener("pageshow", look); clearInterval(tick); };
  }, []);
  return <Fragment key={day}>{children}</Fragment>;
}
