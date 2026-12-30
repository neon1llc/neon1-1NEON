// apps/web/src/components/Confirm.tsx - "Confirm it's you": a passkey, an authenticator code, or a
// texted code turns this session into one that can use admin actions; before an approval or signature,
// an emailed code also works, for ten minutes. Opens by itself when the API asks for it, and
// holds the authenticator app setup used on the profile.


import { useQueryClient } from "@tanstack/react-query";
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { api, type ConfirmAsk } from "../lib/api.ts";
import { problem } from "../lib/hooks.ts";
import { confirmWithPasskey, StepUpError, stepUpMessage } from "../lib/stepup.ts";
import { cleanCode } from "../lib/signin.ts";
import type { Me } from "../lib/types.ts";
import { Dialog, useToast } from "./ui.tsx";


/** Open the confirm dialog from anywhere */
export const askToConfirm = () => dispatchEvent(new CustomEvent("1neon:confirm"));


/** The dialog itself; the frame mounts it on the first ask and passes that ask in as `first`, with the page it came from */
export function ConfirmDialog({ me, first, from }: { me: Me; first?: ConfirmAsk; from: string }) {
  const qc = useQueryClient();
  const toast = useToast();
  const [open, setOpen] = useState(Boolean(first));
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  // A texted code: asked for, then typed (its own field, so it never mixes with the app's code)
  const [texted, setTexted] = useState<string | undefined>(undefined);
  // What went wrong, kept in the dialog beside the buttons until the next try, and whether a passkey is missing here
  const [error, setError] = useState("");
  const [noPasskey, setNoPasskey] = useState(false);
  // Opened for an approval: an emailed code counts too
  const [approving, setApproving] = useState(Boolean(first?.approve));
  const [emailed, setEmailed] = useState<string | undefined>(undefined);
  // The one refused request waiting on the answer: sent again once confirmed, given up when this closes. A second one isn't
  // taken, so one confirmation never sends two things
  const waiting = useRef<ConfirmAsk | undefined>(first?.settle ? first : undefined);
  const here = useRef(true);
  const answer = useCallback((yes: boolean) => { const w = waiting.current; waiting.current = undefined; w?.settle?.(yes); }, []);
  const close = useCallback(() => { setOpen(false); answer(false); }, [answer]);
  // The API's "needs a confirmed session" answer opens it
  useEffect(() => {
    const show = (e: Event) => {
      const detail = (e as CustomEvent<ConfirmAsk | null>).detail;
      if (waiting.current) return;
      if (detail?.settle) { detail.taken = true; waiting.current = detail; }
      setApproving(Boolean(detail?.approve));
      setOpen(true);
    };
    addEventListener("1neon:confirm", show);
    here.current = true;
    // Gone for good (signed out, say), not just React running this twice in development: nothing waits on it
    return () => { removeEventListener("1neon:confirm", show); here.current = false; setTimeout(() => { if (!here.current) answer(false); }); };
  }, [answer]);
  // Leaving the page (Back, say) gives up what was asked for on it, also while this dialog was still loading
  const { pathname } = useLocation();
  const asked = useRef(from);
  useEffect(() => {
    if (asked.current !== location.pathname) close();
    asked.current = location.pathname;
  }, [pathname, close]);
  const f = me.factors;
  // Either way, the session is confirmed and what the person asked for goes on by itself
  const finish = async () => {
    // Another tab may have signed in someone else since: what this person asked for is never sent as them
    const same = await api<Me>("/me").then((now) => now.user.id === me.user.id, () => false);
    setOpen(false);
    setCode("");
    setTexted(undefined);
    setEmailed(undefined);
    setError("");
    setNoPasskey(false);
    qc.invalidateQueries({ queryKey: ["me"] });
    if (!same || !waiting.current) toast(same ? "Confirmed. Try that again." : "Nothing was sent, because we couldn't tell it's still you. Try that again.");
    answer(same);
  };
  // A later failure is shown in its own words, not as the earlier missing passkey
  const failed = (e: unknown) => {
    setNoPasskey(false);
    setError(stepUpMessage(e));
  };
  const byPasskey = async () => {
    setBusy(true);
    setError("");
    setNoPasskey(false);
    try {
      await confirmWithPasskey(me.user.email);
      await finish();
    } catch (e) {
      setNoPasskey(e instanceof StepUpError && e.kind === "no_passkey");
      setError(stepUpMessage(e));
    }
    setBusy(false);
  };
  const byCode = async () => {
    setBusy(true);
    setError("");
    try {
      await api("/me/confirm", { method: "POST", body: { code } });
      await finish();
    } catch (e) {
      failed(e);
    }
    setBusy(false);
  };
  // Text a code to the verified number
  const sendText = async () => {
    setBusy(true);
    try {
      await api("/me/confirm/text", { method: "POST", body: {} });
      setTexted("");
      setError("");
    } catch (e) {
      failed(e);
    }
    setBusy(false);
  };
  const byText = async () => {
    setBusy(true);
    try {
      await api("/me/confirm", { method: "POST", body: { code: texted, via: "text" } });
      await finish();
    } catch (e) {
      failed(e);
    }
    setBusy(false);
  };
  // Email a code, for an approval
  const sendEmail = async () => {
    setBusy(true);
    try {
      await api("/me/confirm/email", { method: "POST", body: {} });
      setEmailed("");
      setError("");
    } catch (e) {
      failed(e);
    }
    setBusy(false);
  };
  const byEmail = async () => {
    setBusy(true);
    try {
      await api("/me/confirm", { method: "POST", body: { code: emailed, via: "email" } });
      await finish();
    } catch (e) {
      failed(e);
    }
    setBusy(false);
  };
  return (
    <Dialog open={open} onClose={close} label="Confirm it's you">
      <p className="eyebrow">One more step</p>
      <h2>Confirm it's you</h2>
      <p className="muted">{approving ? (me.passkeyOnly ? "This step asks for your passkey." : "This step needs a code from the last 10 minutes.") : "Inviting people, changing access or settings, and downloading everything need a second check."}</p>
      {!approving && !f?.passkey && !f?.totp && !f?.sms && (
        <p>Add a passkey, an authenticator app, or text codes on <Link to="/me" onClick={close}>your profile</Link> first. It takes a minute.</p>
      )}
      {error && (
        <p className="helper warn" role="alert">
          {noPasskey ? <>No passkey works on this site yet. Add one on <Link to="/me" onClick={close}>your profile</Link>, or use a code.</> : error}
        </p>
      )}
      <div className="form" style={{ gap: "var(--sp-3)" }}>
        {(f?.passkey || (approving && me.passkeyOnly)) && <button className="btn btn-primary" disabled={busy} onClick={() => void byPasskey()}>Use my passkey</button>}
        {f?.totp && !(approving && me.passkeyOnly) && (
          <form className="code-line" onSubmit={(e) => { e.preventDefault(); void byCode(); }}>
            <p className="helper">The code your authenticator app shows.</p>
            <input name="totp" aria-label="Code from your authenticator app" inputMode="numeric" autoComplete="one-time-code" placeholder="6-digit code" value={code} onChange={(e) => setCode(cleanCode(e.target.value))} />
            <button className="btn btn-primary" disabled={busy || code.length < 6}>Confirm code</button>
          </form>
        )}
        {f?.sms && !(approving && me.passkeyOnly) && (texted === undefined
          ? <button className="btn btn-ghost" disabled={busy} onClick={() => void sendText()}>Text me a code</button>
          : (
            <form className="code-line" onSubmit={(e) => { e.preventDefault(); void byText(); }}>
              <p className="helper" role="status">Code sent to your phone. It's good for 10 minutes.</p>
              <input name="sms-code" aria-label="Code from the text" inputMode="numeric" autoComplete="one-time-code" placeholder="6-digit code" value={texted} onChange={(e) => setTexted(cleanCode(e.target.value))} autoFocus />
              <button className="btn btn-primary" disabled={busy || texted.length < 6}>Confirm code</button>
              <p><button data-content="" className="linkish small" type="button" disabled={busy} onClick={() => void sendText()}>Send another</button></p>
            </form>
          ))}
        {approving && me.passkeyOnly && <p className="helper">Lost it, or it can't ask for your face, fingerprint, or PIN? Email <a href="mailto:security@neon1.tech">security@neon1.tech</a>.</p>}
        {approving && !me.passkeyOnly && (emailed === undefined
          ? <button className={`btn ${f?.passkey ? "btn-ghost" : "btn-primary"}`} disabled={busy} onClick={() => void sendEmail()}>Email me a code</button>
          : (
            <form className="code-line" onSubmit={(e) => { e.preventDefault(); void byEmail(); }}>
              <p className="helper" role="status">Code sent to {me.user.email}.</p>
              <input name="email-code" aria-label="Code from the email" inputMode="numeric" autoComplete="one-time-code" placeholder="6-digit code" value={emailed} onChange={(e) => setEmailed(cleanCode(e.target.value))} autoFocus />
              <button className="btn btn-primary" disabled={busy || emailed.length < 6}>Confirm code</button>
              <p><button data-content="" className="linkish small" type="button" disabled={busy} onClick={() => void sendEmail()}>Send another</button></p>
            </form>
          ))}
        <button className="btn btn-ghost" type="button" onClick={close}>Close</button>
      </div>
    </Dialog>
  );
}


/** Authenticator app setup: scan the QR code (or type the key), then enter the first code */
export function TotpSetup({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: () => void }) {
  const toast = useToast();
  const [setup, setSetup] = useState<{ qr: string; secret: string; uri: string }>();
  const [code, setCode] = useState("");
  // What went wrong, kept in the dialog beside the code until the next try (AP-09), not a passing toast
  const [error, setError] = useState("");
  // Its own pending state, apart from the profile's Save, so a slow check can't be sent twice
  const [busy, setBusy] = useState(false);
  // Each opening is a generation: a start or confirm reply that belongs to an earlier opening (Cancel,
  // then open again) is ignored, success and failure alike, so the dialog only ever shows its own
  // setup (AI-01). The server keeps one pending secret per person, so the newest start is the one in force
  const generation = useRef(0);
  useEffect(() => {
    const mine = ++generation.current;
    setSetup(undefined);
    setCode("");
    setError("");
    // A confirm still out belongs to the earlier opening, which never clears this
    setBusy(false);
    if (!open) return;
    api<{ qr: string; secret: string; uri: string }>("/me/totp/start", { method: "POST", body: {} })
      .then((s) => { if (generation.current === mine) setSetup(s); })
      .catch((e) => { if (generation.current === mine) setError(`${problem(e)} Close this and choose Set up again.`); });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);
  const confirm = async () => {
    if (busy) return;
    const mine = generation.current;
    setBusy(true);
    setError("");
    try {
      await api("/me/totp/confirm", { method: "POST", body: { code } });
      if (generation.current !== mine) return;
      toast("Authenticator app added.");
      onDone();
    } catch (e) {
      if (generation.current === mine) setError(problem(e));
    } finally {
      if (generation.current === mine) setBusy(false);
    }
  };
  return (
    <Dialog open={open} onClose={onClose} label="Add an authenticator app" settingsHeader protectDraft>
      <ol className="howto">
        <li>Open an authenticator app, such as Google Authenticator, Microsoft Authenticator, 1Password, or Authy.</li>
        <li>Scan this code. On a phone, tap <b>Open in app</b> instead.</li>
        <li>Type the 6-digit code it shows.</li>
      </ol>
      {setup ? (
        <div className="totp">
          <img src={setup.qr} alt="QR code for your authenticator app" width={180} height={180} />
          <div>
            <a className="btn btn-ghost btn-sm" href={setup.uri}>Open in app</a>
            <p className="small muted">Or type this key: <code className="key">{setup.secret.replace(/(.{4})/g, "$1 ").trim()}</code></p>
          </div>
        </div>
      ) : <p className="muted" aria-busy="true">Making your code…</p>}
      {/* A submit here stops at this form: React bubbles events through portals, so without the stop
          an enclosing form (the profile) would submit too */}
      <form className="actions" onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); void confirm(); }}>
        <fieldset><legend>Verification</legend><label className="sr" htmlFor="totp-code">6-digit code</label>
          <input id="totp-code" name="totp" inputMode="numeric" autoComplete="one-time-code" placeholder="6-digit code" value={code} onChange={(e) => setCode(cleanCode(e.target.value))} style={{ maxWidth: "10rem" }} aria-invalid={error ? true : undefined} aria-describedby={error ? "totp-error" : undefined} />
        </fieldset>
        <button className="btn btn-primary" disabled={!setup || code.length < 6 || busy}>{busy ? "Checking…" : "Turn on"}</button>
        <button className="btn btn-ghost" type="button" onClick={onClose}>Cancel</button>
      </form>
      {error && <p id="totp-error" className="notice" role="alert">{error}</p>}
    </Dialog>
  );
}
