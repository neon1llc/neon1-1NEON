// apps/web/src/components/filter-bar.tsx - The filter line of a list of projects (Projects, Timeline, All clients). On a
// wide screen it is a row of fields; on a phone it is one line that scrolls sideways inside itself, with an edge fade
// where more is hidden, and search is an icon that opens its field over the line (Linear's and GitHub's mobile filters).
// A filter that is on is tinted and reads its value (see `.filters .on` in styles/entry/projects.css), and one button beside the line, never
// scrolled out of sight, clears them all.


import { Search, X } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { flushSync } from "react-dom";


// Phone width, watched: there the bar scrolls sideways and marks the edge with more beyond
const PHONE = "(max-width: 640px)";
export const phone = (on: () => void) => { const m = matchMedia(PHONE); m.addEventListener("change", on); return () => m.removeEventListener("change", on); };
export const isPhone = () => matchMedia(PHONE).matches;


/** The line of filters, with search first when the page has one; `clear` is given only while one is on */
export function FilterBar({ search, clear, children }: { search?: { label: string; value: string; set: (v: string) => void }; clear?: () => void; children: ReactNode }) {
  const small = useSyncExternalStore(phone, isPhone, () => false);
  const [asked, setAsked] = useState(false);
  // A field holding text stays open: closing it would hide why the list is short
  const open = asked || Boolean(search?.value);
  const line = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  const [edge, setEdge] = useState({ l: false, r: false });

  // Which sides have more to scroll to; measured when the line scrolls or its size changes
  useEffect(() => {
    const el = line.current;
    if (!el || !small) { setEdge({ l: false, r: false }); return; }
    const look = () => setEdge((was) => { const l = el.scrollLeft > 1, r = el.scrollLeft + el.clientWidth < el.scrollWidth - 1; return was.l === l && was.r === r ? was : { l, r }; });
    look();
    el.addEventListener("scroll", look, { passive: true });
    const watch = new ResizeObserver(look);
    watch.observe(el);
    for (const c of el.children) watch.observe(c);
    return () => { el.removeEventListener("scroll", look); watch.disconnect(); };
  }, [small, children]);

  // The field lies over the filters, so they are out of reach until it is gone; only then can the button take the focus back
  const over = Boolean(search && small && open), close = () => { flushSync(() => { search?.set(""); setAsked(false); }); opener.current?.focus(); };
  useEffect(() => { if (small && asked) field.current?.focus(); }, [small, asked]);

  return (
    <div className="filter-bar">
      <div ref={line} inert={over} className={`filters${edge.l ? " more-l" : ""}${edge.r ? " more-r" : ""}`}>
        {search && !small && <input type="search" aria-label={search.label} placeholder="Search" value={search.value} onChange={(e) => search.set(e.target.value)} />}
        {search && small && <button ref={opener} type="button" className="chip filter-search" aria-label={search.label} aria-expanded={open} onClick={() => setAsked(true)}><Search size={16} aria-hidden="true" /></button>}
        {children}
      </div>
      {/* The button goes with the filters it clears, so the first of them takes the focus */}
      {clear && !over && <button type="button" className="icon-act filter-clear" aria-label="Clear filters" title="Clear filters" onClick={() => { clear(); line.current?.querySelector("select")?.focus({ preventScroll: true }); }}><X size={18} aria-hidden="true" /></button>}
      {search && over && (
        <div className="filter-field" onKeyDown={(e) => { if (e.key === "Escape") close(); }}>
          <input ref={field} type="search" aria-label={search.label} placeholder="Search" value={search.value} onChange={(e) => search.set(e.target.value)} onBlur={() => { if (!search.value) setAsked(false); }} />
          <button type="button" className="icon-act" aria-label="Clear search" onMouseDown={(e) => e.preventDefault()} onClick={close}><X size={18} aria-hidden="true" /></button>
        </div>
      )}
    </div>
  );
}
