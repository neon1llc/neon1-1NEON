// apps/web/src/components/Act.tsx - The action button: a small round icon that opens sideways to its name on the
// first press, and acts on the second (Home's View menu started it with Tidy up and Reset). A record's standalone
// actions (suspend, deactivate, resend, archive) use it instead of text that looks like a link. For a major one,
// `run` opens that action's own dialog, which says what will happen and takes its choices; one with no dialog
// of its own that changes or sends something passes `confirm`, and the second press asks first.


import type { LucideIcon } from "lucide-react";
import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { type Ask, useAsk } from "./ui.tsx";


// One open at a time across the page: opening one closes the rest
const ARM = "1neon:act-arm";


/** A two-press action: the first press shows its name, the second runs it */
export function Act({ icon: Icon, label, run, tone, disabled, title, className, confirm }: {
  icon: LucideIcon; label: string; run: () => void; tone?: "danger"; disabled?: boolean; title?: string; className?: string;
  // Asked before running: what happens, in the action's own words
  confirm?: Omit<Ask, "yes"> & { yes?: string };
}) {
  const id = useId();
  const ask = useAsk();
  const [armed, setArmed] = useState(false);
  const ref = useRef<HTMLButtonElement>(null);
  // Closes when another opens, on Escape, or on a press anywhere else
  useEffect(() => {
    if (!armed) return;
    const other = (e: Event) => { if ((e as CustomEvent<string>).detail !== id) setArmed(false); };
    const away = (e: PointerEvent) => { if (!ref.current?.contains(e.target as Node)) setArmed(false); };
    const esc = (e: KeyboardEvent) => { if (e.key === "Escape") setArmed(false); };
    addEventListener(ARM, other);
    document.addEventListener("pointerdown", away, true);
    document.addEventListener("keydown", esc);
    return () => { removeEventListener(ARM, other); document.removeEventListener("pointerdown", away, true); document.removeEventListener("keydown", esc); };
  }, [armed, id]);
  return (
    // The slot keeps the circle's footprint: the open label grows leftward over its neighbors (lifted by a shadow), so nothing beside it moves
    <span className="act-slot">
    <button ref={ref} type="button" className={`act${armed ? " open" : ""}${tone ? ` ${tone}` : ""}${className ? ` ${className}` : ""}`} disabled={disabled}
      // A longer title (the record it acts on) is also what a screen reader hears
      aria-label={armed ? `${title ?? label}: press again` : title ?? label} title={title ?? label}
      // A control inside something clickable (an upload zone, a row) acts on its own
      onClick={(e) => {
        e.stopPropagation();
        if (armed) {
          setArmed(false);
          if (!confirm) return run();
          void ask({ yes: label, danger: tone === "danger", ...confirm }).then((yes) => { if (yes) run(); });
          return;
        }
        setArmed(true);
        dispatchEvent(new CustomEvent(ARM, { detail: id }));
      }}>
      <span className="act-l"><span>{label}</span></span><Icon size={15} aria-hidden="true" />
    </button>
    </span>
  );
}


/** A row of actions, kept on one line and ending at the row's end */
export function Acts({ children }: { children: ReactNode }) {
  return <span className="act-row">{children}</span>;
}
