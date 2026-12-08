// apps/web/src/portal/dialog.tsx - The modal dialog, the one "are you sure" step, and the drawn arrow, shared by
// 1NEON and admin.


import { createContext, useCallback, useContext, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { firstControl, needsInitialFocus } from "./dialogfocus.ts";


/** Health as a colored dot plus its label */
/** The shared drawn arrow (shared/neon1.css .arr): left by default, turned to point right, down, up, or to a
 * corner. Decorative; the control around it carries the name */
export function Arr({ dir = "left", mixed, className }: { dir?: "left" | "right" | "down" | "up" | "ne" | "sw"; mixed?: boolean; className?: string }) {
  return <span className={`arr${dir === "left" ? "" : ` arr-${dir}`}${mixed ? " arr-mixed" : ""}${className ? ` ${className}` : ""}`} aria-hidden="true" />;
}

const DIALOG_FOCUSABLE = "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])";

/** A native modal dialog with an explicit Tab boundary for browser support; content mounts while open so `autoFocus` works */
export function Dialog({ open, onClose, children, label, className }: { open: boolean; onClose: () => void; children: ReactNode; label: string; className?: string }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [shown, setShown] = useState(false);
  // Whether the parent still wants it open: a close the parent asked for must not report back as the person closing it
  const wanted = useRef(open);
  // Before paint, so the empty dialog is never seen
  useLayoutEffect(() => {
    wanted.current = open;
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
    setShown(open);
  }, [open]);
  // The content is in: if focus isn't inside it, it goes to the first control
  useLayoutEffect(() => {
    const d = ref.current;
    if (!d || !open || !shown) return;
    if (needsInitialFocus(d, document.activeElement)) firstControl<HTMLElement>(d)?.focus();
  }, [open, shown]);
  return (
    // A tap on the backdrop (the dialog element itself, outside its content) closes it. React passes a
    // nested dialog's close and cancel up to this one, so only this dialog's own events count
    <dialog
      ref={ref}
      aria-label={label}
      className={className}
      onKeyDown={(e) => {
        // A nested dialog keeps its own Tab
        if (e.key !== "Tab" || (e.target as Element).closest("dialog") !== e.currentTarget) return;
        const dialog = ref.current;
        if (!dialog) return;
        const controls = [...dialog.querySelectorAll<HTMLElement>(DIALOG_FOCUSABLE)].filter((el) => {
          const style = getComputedStyle(el);
          return el.getClientRects().length > 0 && style.visibility !== "hidden" && style.display !== "none" && !el.closest("[inert]");
        });
        const first = controls[0];
        const last = controls.at(-1);
        if (!first || !last) {
          e.preventDefault();
          dialog.focus();
        } else if (!dialog.contains(document.activeElement)) {
          e.preventDefault();
          (e.shiftKey ? last : first).focus();
        } else if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }}
      // A close event that arrives after the dialog opened again belongs to the earlier close: it is ignored
      onClose={(e) => e.target === e.currentTarget && wanted.current && !ref.current?.open && onClose()}
      onCancel={(e) => e.target === e.currentTarget && wanted.current && onClose()}
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      {open && shown && <div className="dlg">{children}</div>}
    </dialog>
  );
}

/** What an "are you sure" step says: the question, what happens, and the two buttons' words */
export interface Ask {
  title: string;
  body?: string;
  yes: string;
  no?: string;
  // A destructive yes (delete, remove, turn off) shows in red
  danger?: boolean;
}
const AskCtx = createContext<(a: Ask) => Promise<boolean>>(async () => false);
/** Ask before something that can't be undone; resolves true only on the yes button */
export const useAsk = () => useContext(AskCtx);

/** Provides `useAsk()`: one in-page dialog for every confirmation, in place of the browser's own */
export function AskProvider({ children, bodyClass = "muted small" }: { children: ReactNode; bodyClass?: string }) {
  const [asking, setAsking] = useState<Ask & { answer: (yes: boolean) => void }>();
  const ask = useCallback((a: Ask) => new Promise<boolean>((answer) => setAsking({ ...a, answer })), []);
  // Any way out but the yes button (No, Escape, the backdrop) is a no
  const close = (yes: boolean) => {
    asking?.answer(yes);
    setAsking(undefined);
  };
  return (
    <AskCtx.Provider value={ask}>
      {children}
      <Dialog open={Boolean(asking)} onClose={() => close(false)} label={asking?.title ?? "Are you sure?"} className="ask">
        <h2>{asking?.title}</h2>
        {asking?.body && <p className={bodyClass}>{asking.body}</p>}
        {/* The safe answer takes focus, so Enter never deletes by accident */}
        <div className="actions">
          <button type="button" className={`btn ${asking?.danger ? "btn-danger" : "btn-primary"}`} onClick={() => close(true)}>{asking?.yes}</button>
          <button type="button" className="btn btn-ghost" onClick={() => close(false)} autoFocus>{asking?.no ?? "Cancel"}</button>
        </div>
      </Dialog>
    </AskCtx.Provider>
  );
}
