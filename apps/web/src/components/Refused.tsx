// apps/web/src/components/Refused.tsx - What someone reads when their address can't sign up, and the short form to ask
// neon1 for another look.

import { useState } from "react";
import { api, HttpError } from "../lib/api.ts";
import { OutLink } from "./OutLink.tsx";

/** `check` is the sign-up form's current bot-check token; `spent` asks the form for a new one after a send */
export function Refused({ message, email, name, check, spent }: { message: string; email: string; name: string; check: string; spent: () => void }) {
  const [open, setOpen] = useState(false);
  const [who, setWho] = useState(name);
  const [address, setAddress] = useState(email);
  const [note, setNote] = useState("");
  const [state, setState] = useState<"ready" | "busy" | "sent">("ready");
  const [error, setError] = useState("");
  const send = async () => {
    if (!who.trim() || !address.trim()) return setError("Enter your name and email.");
    setState("busy");
    setError("");
    try {
      await api("/auth/appeal", { method: "POST", body: { name: who, email: address, note, check } });
      setState("sent");
    } catch (e) {
      setState("ready");
      setError(e instanceof HttpError ? e.body.message : "Couldn't send it. Email security@neon1.tech instead.");
    }
    spent();
  };
  return (
    <div className="notice full su-error refused" role="alert">
      <p>{message}</p>
      {state === "sent" ? <p role="status">Sent. neon1 will reply by email.</p> : (
        <>
          <p>If this is wrong, email <OutLink href="mailto:security@neon1.tech">security@neon1.tech</OutLink> or <button data-content="" type="button" className="linkish" aria-expanded={open} onClick={() => setOpen(!open)}>ask for a review</button>.</p>
          {open && (
            // Not a form of its own: it sits inside the sign-up form, so Enter is handled here
            <div className="stack" onKeyDown={(e) => { if (e.key === "Enter" && (e.target as HTMLElement).tagName === "INPUT") { e.preventDefault(); void send(); } }}>
              <label className="f"><span className="field-label">Name</span><input value={who} maxLength={80} autoComplete="name" onChange={(e) => setWho(e.target.value)} /></label>
              <label className="f"><span className="field-label">Email</span><input type="email" value={address} maxLength={254} autoComplete="email" onChange={(e) => setAddress(e.target.value)} /></label>
              <label className="f"><span className="field-label">Anything that shows it's yours (optional)</span><input value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} /></label>
              {error && <p className="fine field-error">{error}</p>}
              <button type="button" className="btn" disabled={state === "busy"} onClick={() => void send()}>{state === "busy" ? "One moment…" : "Send"}</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
