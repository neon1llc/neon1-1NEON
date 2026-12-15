// apps/web/src/work/Pop.tsx - A small panel that opens under its button: the Work view's filter values,
// Display options, and a view tab's menu. It closes on a press outside or Escape, and Escape hands focus
// back to the button, as RowMenu does.


import { useEffect, useRef, type ReactNode } from "react";
import "./work.css";


/** The trigger, and its panel while `open`. The trigger is the caller's own button, the first in `trigger` */
export function Pop({ open, onClose, trigger, children, className, label }: { open: boolean; onClose: () => void; trigger: ReactNode; children: ReactNode; className?: string; label: string }) {
  const wrap = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!open) return;
    const out = (e: PointerEvent) => { if (!wrap.current?.contains(e.target as Node)) onClose(); };
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      // Inside a dialog (the item panel) Escape shuts only this panel, not the dialog under it
      e.stopPropagation();
      e.preventDefault();
      onClose();
      wrap.current?.querySelector<HTMLElement>("button")?.focus();
    };
    addEventListener("pointerdown", out);
    addEventListener("keydown", key, true);
    // The first control takes focus, so the keyboard can go straight on
    wrap.current?.querySelector<HTMLElement>(".wk-pop :is(input, button):not(:disabled)")?.focus();
    return () => { removeEventListener("pointerdown", out); removeEventListener("keydown", key, true); };
  }, [open, onClose]);
  return (
    <span className={`wk-pop-wrap${className ? ` ${className}` : ""}`} ref={wrap}>
      {trigger}
      {open && <div className="wk-pop" role="group" aria-label={label}>{children}</div>}
    </span>
  );
}
