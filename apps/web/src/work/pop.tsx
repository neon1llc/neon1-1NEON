// apps/web/src/work/pop.tsx - A small panel that opens under its button: the Work view's filter values,
// Display options, and a view tab's menu. It closes on a tap outside or Escape, and Escape hands focus
// back to the button, as RowMenu does.


import { useEffect, useRef, type ReactNode } from "react";
import { useMenuFit, useTapOutside } from "@neon1llc/ui/menufit";
import "./work.css";


/** The trigger, and its panel while `open`. The trigger is the caller's own button, the first in `trigger` */
export function Pop({ open, onClose, trigger, children, className, label }: { open: boolean; onClose: () => void; trigger: ReactNode; children: ReactNode; className?: string; label: string }) {
  const wrap = useRef<HTMLSpanElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  // It ends above the phone's tab bar and scrolls within itself, and a swipe outside scrolls the page without closing it
  useMenuFit(panel, open);
  useTapOutside(wrap, open, onClose);
  // Read when Escape is pressed, so a caller's new function on each draw doesn't send focus back to the start
  const shut = useRef(onClose);
  shut.current = onClose;
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      // Inside a dialog (the item panel) Escape shuts only this panel, not the dialog under it
      e.stopPropagation();
      e.preventDefault();
      shut.current();
      wrap.current?.querySelector<HTMLElement>("button")?.focus();
    };
    addEventListener("keydown", key, true);
    // The first control takes focus, so the keyboard can go straight on
    wrap.current?.querySelector<HTMLElement>(".wk-pop :is(input, textarea, button):not(:disabled)")?.focus();
    return () => { removeEventListener("keydown", key, true); };
  }, [open]);
  return (
    <span className={`wk-pop-wrap${className ? ` ${className}` : ""}`} ref={wrap}>
      {trigger}
      {open && <div ref={panel} className="wk-pop" role="group" aria-label={label}>{children}</div>}
    </span>
  );
}
