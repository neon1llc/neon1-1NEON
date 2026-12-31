// apps/web/src/components/row-menu.tsx - A row's quiet "more" menu: a small dots button at the end of a
// list row that opens a short list of actions. It stays faint until the row is hovered or focused,
// so the actions are there when wanted without drawing the eye to them. The list is drawn over the page (a popover),
// so the board or table it belongs to can't cut it off, and it opens upward, or over the dots, where there's no room under them.


import { Ellipsis } from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";


// Space between the dots and the list, and between the list and the window's edges
const GAP = 4;
const EDGE = 8;

/** Where a menu goes beside its button, even with its right edge: under it, above it, or over it where neither side holds the
 * whole list, always inside the window between `top` and `bottom` */
export function placeMenu(at: { top: number; bottom: number; right: number }, menu: { width: number; height: number }, page: { width: number; top: number; bottom: number }) {
  const under = page.bottom - EDGE - (at.bottom + GAP), over = at.top - GAP - (page.top + EDGE);
  const left = Math.max(EDGE, Math.min(at.right - menu.width, page.width - menu.width - EDGE));
  if (menu.height <= under) return { left, top: at.bottom + GAP, height: menu.height };
  if (menu.height <= over) return { left, top: at.top - GAP - menu.height, height: menu.height };
  const height = Math.min(menu.height, page.bottom - page.top - 2 * EDGE);
  return { left, top: page.bottom - EDGE - height, height };
}

/** One action in the menu */
export interface RowAction {
  label: string;
  run: () => void;
  // Why it can't be taken now: the action stays listed, with the reason under it, and does nothing
  reason?: string;
  // Red, for what can't be undone
  danger?: boolean;
}

/** The dots button and its menu; `label` names the row for screen readers ("More for FLOW-1") */
export function RowMenu({ label, actions }: { label: string; actions: RowAction[] }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);

  // Keep the list by its dots as anything scrolls or the window changes; once the dots are out of sight it closes
  useLayoutEffect(() => {
    const el = list.current, dots = button.current;
    if (!open || !el || !dots) return;
    el.showPopover?.();
    let frame = 0;
    const place = () => {
      frame = 0;
      const at = dots.getBoundingClientRect(), scroller = dots.closest(".board, .wk-bd")?.getBoundingClientRect();
      if (at.bottom < 0 || at.top > innerHeight || (scroller && (at.right < scroller.left || at.left > scroller.right || at.bottom < scroller.top || at.top > scroller.bottom))) { setOpen(false); return; }
      const bar = document.querySelector(".tabbar")?.getBoundingClientRect();
      const to = placeMenu(at, { width: el.offsetWidth, height: el.scrollHeight + el.offsetHeight - el.clientHeight }, { width: document.documentElement.clientWidth, top: document.querySelector(".top")?.getBoundingClientRect().bottom ?? 0, bottom: bar?.height ? bar.top : innerHeight });
      el.style.left = `${to.left}px`; el.style.top = `${to.top}px`; el.style.maxHeight = `${to.height}px`;
    };
    const soon = (e: Event) => { if (e.target !== el) frame ||= requestAnimationFrame(place); };
    place();
    addEventListener("resize", soon);
    document.addEventListener("scroll", soon, { capture: true, passive: true });
    return () => { cancelAnimationFrame(frame); removeEventListener("resize", soon); document.removeEventListener("scroll", soon, { capture: true }); };
  }, [open]);

  // Any click outside, or Escape, closes it; Escape hands focus back to the button
  useEffect(() => {
    if (!open) return;
    const out = (e: PointerEvent) => { if (!wrap.current?.contains(e.target as Node)) setOpen(false); };
    // The menu is the top thing open, so Escape is its alone: a panel it was opened in stays
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); setOpen(false); button.current?.focus(); } };
    addEventListener("pointerdown", out);
    addEventListener("keydown", key, true);
    // The first action takes focus, so the keyboard can go straight on
    wrap.current?.querySelector<HTMLButtonElement>("[role=menuitem]")?.focus({ preventScroll: true });
    return () => { removeEventListener("pointerdown", out); removeEventListener("keydown", key, true); };
  }, [open]);

  return (
    <div className={`row-menu${open ? " open" : ""}`} ref={wrap}>
      <button ref={button} type="button" className="row-menu-btn" aria-label={label} aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        <Ellipsis size={16} aria-hidden="true" />
      </button>
      {open && (
        <div ref={list} className="row-menu-list" role="menu" popover="manual">
          {actions.map((a) => (
            <button key={a.label} type="button" role="menuitem" className={a.danger ? "danger" : undefined} aria-disabled={a.reason ? true : undefined} onClick={() => { if (a.reason) return; setOpen(false); a.run(); }}>{a.label}{a.reason && <small>{a.reason}</small>}</button>
          ))}
        </div>
      )}
    </div>
  );
}
