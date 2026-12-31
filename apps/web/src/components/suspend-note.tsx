// apps/web/src/components/suspend-note.tsx - The note dialog super suspends an organization with. Apart from suspend.tsx,
// whose banner is on every page, so it downloads with Settings alone


import type { SuspendWhy } from "@1neon/domain";
import { suspendText } from "@1neon/domain/src/suspend-text.ts";
import { useState } from "react";
import { Dialog } from "./ui.tsx";


/** super's note for a suspension: optional, with the default shown as the hint */
export function NoteDialog({ open, onClose, title, why = "super", scope = "account", go }: { open: boolean; onClose: () => void; title: string; why?: SuspendWhy; scope?: "org" | "account"; go: (note: string) => Promise<void> }) {
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const run = async () => {
    setBusy(true);
    try {
      await go(note.trim());
      setNote("");
      onClose();
    } catch {
      // The toast already said what went wrong; the dialog stays open with the note
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog open={open} onClose={onClose} label={title} className="ask">
      <h2>{title}</h2>
      <label className="field">
        <span>Message on their banner <small className="muted">(optional)</small></span>
        <textarea rows={3} maxLength={400} value={note} placeholder={suspendText({ why, scope })} onChange={(e) => setNote(e.target.value)} autoFocus />
      </label>
      <div className="actions">
        <button className="btn btn-danger" disabled={busy} onClick={() => void run()}>Suspend</button>
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
      </div>
    </Dialog>
  );
}
