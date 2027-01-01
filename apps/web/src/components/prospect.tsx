// apps/web/src/components/prospect.tsx - What a new (prospect) account sees on Home: a calm note, its
// expiry, the guide to the sample project, walkthrough, demo, and FAQs, and Next step (outline, then ask
// for a first read). Also the account-level check for things that never open for it (Neo, texts).


import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Fragment, useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigationType } from "react-router";
import { OutLink } from "@neon1llc/portal/out-link";
import { api, BASE_PATH, HttpError } from "../lib/api.ts";
import { useSession } from "../lib/context.ts";
import { problem } from "../lib/hooks.ts";
import { read } from "../lib/reads.ts";
import { dateLabel, Dialog, useToast } from "./ui.tsx";
import { assessmentNoteProblem } from "@1neon/domain/src/forms.ts";
import { listWords, outlineTip, type Outline } from "@1neon/domain/src/outline.ts";
import { requestAgainAt, requestOpen } from "@1neon/domain/src/requests.ts";
import { tab } from "@neon1llc/ui/browser-store";
import { askBlocker, BOOK_A_CALL, outlineClosing } from "../lib/prospect.ts";
import type { Me } from "../lib/types.ts";


/** The note on a new account's workspace: what this account is for */
export function ProspectNote() {
  return (
    <p className="notice prospect-note" role="note">
      <span>You're set up as a free account. <button data-content="" type="button" className="linkish" onClick={() => dispatchEvent(new Event("1neon:chat"))}>Message neon1</button> any time, or find other ways to reach neon1 on <Link to="/contact">Contact</Link>.</span>
    </p>
  );
}


/** Home's "Get to know 1NEON": the sample project, the walkthrough, the demo, and the FAQs, for anyone
 * who hasn't put it away. Home's View menu sets the profile's `guide`; the profile's Tutorial also brings it back */
export function GuideCard({ me, prospect }: { me: Me; prospect: boolean }) {
  if (me.user.guide === "hidden") return null;
  return (
    <section className="card guide-card" aria-labelledby="guide-h" data-tour="get-to-know">
      <h2 className="section-h" id="guide-h">Get to know 1NEON</h2>
      <ul className="guide-links">
        <li><button data-content="" type="button" className="linkish guide-chat" onClick={() => dispatchEvent(new Event("1neon:chat"))}>Message neon1</button><span className="muted small">Ask anything, right here in the chat</span></li>
        <li><OutLink href={`${BASE_PATH}/example`}>A sample project</OutLink><span className="muted small">Three made-up clients, start to finish</span></li>
        {prospect
          ? <li><OutLink href="/1NEON/live?play=free">From sign-up to client</OutLink><span className="muted small">A six-minute walkthrough</span></li>
          : <li><OutLink href="/1NEON/live">The guided walkthrough</OutLink><span className="muted small">Watch the portal work on its own</span></li>}
        <li><OutLink href="/1NEON/demo/">Try the demo</OutLink><span className="muted small">The same portal with made-up data</span></li>
        <li><OutLink href={`${BASE_PATH}/faqs`}>FAQs</OutLink><span className="muted small">Short answers to common questions</span></li>
        {prospect && <li><OutLink href="/knowledge/guides/free-accounts/">How accounts work</OutLink><span className="muted small">Limits, keeping, and deleting</span></li>}
      </ul>
    </section>
  );
}


// Next step's answer from routes/requests.ts: the first read request as saved, when a call was last asked,
// and the open projects
type RequestProject = { key: string; name: string; outline: Outline; sentAt?: string; decided?: boolean };
type Saved = { state: "waiting" | "sent"; note: string; projects: string[]; editedAt?: string; dueAt?: string; sentAt?: string };
type Asked = { assessment?: Saved; call?: { at: string; again: string }; projects: RequestProject[]; limit: number; minNote?: number; sendAfterMinutes?: number };
const keys = (list: { key: string }[]) => listWords(list.map((p) => p.key));
const NOTE_MAX = 2000;
// "Nov 19, 9:45 PM" in the person's own time
const whenLabel = (iso: string | undefined) => (iso ? `${dateLabel(iso)}, ${new Date(iso).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}` : "");


/** Next step, on Home: outline projects, then ask neon1 to assess any or all of them. The note is required,
 * the projects are chosen by checkbox, and the request opens a last look that lists what could still be
 * added. The request is a saved draft: submitting locks it, and it goes to neon1 30 minutes after the last
 * change and never within an hour of the last email (routes/requests.ts), so Edit can change it as often as
 * needed and what was written last is what arrives. A call is the other way in. A free account sees how far
 * each project is outlined; a client keeps the note, the projects, and the button */
export function NextStep({ orgId, slug, prospect }: { orgId: string; slug: string; prospect: boolean }) {
  const qc = useQueryClient();
  const toast = useToast();
  const asked = useQuery({ queryKey: ["requests", orgId], queryFn: () => read<Asked>(`/t/${orgId}/requests`, { projects: "array" }), refetchInterval: 60_000 });
  const saved = asked.data?.assessment;
  const [editing, setEditing] = useState(false);
  // The unsent note outlives leaving Home (the review dialog links to projects to add more)
  const draftKey = `1neon.assessment.${orgId}.${useSession().user.id}`;
  const [note, keep] = useState(() => tab.text(draftKey) ?? "");
  const setNote = (text: string) => { keep(text); if (text) tab.setText(draftKey, text); else tab.drop(draftKey); };
  // A project's "Review first read request" link arrives with that project chosen
  const [picked, setPicked] = useState<string[] | undefined>(() => { const ask = new URLSearchParams(location.search).get("ask"); return ask ? [ask] : undefined; });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [review, setReview] = useState(false);
  // The note's problem shows only after the field has been left, so the helper under it never changes while typing
  const [touched, setTouched] = useState(false);
  const [callOpen, setCallOpen] = useState(false);
  const [callNote, setCallNote] = useState("");
  // One key per attempt at a call request: pressing again after a lost reply is the same request, not a second
  const callKey = useRef("");
  const base = `/o/${slug}`;
  // A "Request a first read" link from a project lands on the form itself, which sits under Next step
  const { hash } = useLocation();
  const arrived = useNavigationType() !== "POP";
  const loaded = Boolean(asked.data);
  useEffect(() => { if (arrived && hash === "#first-read") document.getElementById("first-read")?.scrollIntoView({ block: "start" }); }, [hash, loaded]); // eslint-disable-line react-hooks/exhaustive-deps
  // Projects already agreed are past assessing; a client with none left to assess sees no card at all
  const list = (asked.data?.projects ?? []).filter((p) => !p.decided);
  const limit = asked.data?.limit ?? 3;
  const minNote = asked.data?.minNote ?? 20;
  const wait = asked.data?.sendAfterMinutes ?? 30;
  // Locked while a saved request waits or after it's sent, until Edit; open when there's none
  const locked = Boolean(saved) && !editing;
  // The chosen projects: as saved, or as picked while editing; with nothing saved and one project, that one
  const unsent = list.filter((p) => !p.sentAt);
  const start = saved?.projects ?? (unsent.length === 1 ? [unsent[0]!.key] : list.length === 1 ? [list[0]!.key] : []);
  const chosen = ((locked ? undefined : picked) ?? start).filter((k) => list.some((p) => p.key === k));
  const short = prospect ? list.filter((p) => chosen.includes(p.key) && p.outline.missing.length > 0) : [];
  const shownNote = locked ? saved?.note ?? "" : note;
  const noteProblem = note.trim() ? assessmentNoteProblem(note) : undefined;
  const ready = chosen.length > 0 && Boolean(note.trim()) && !noteProblem;
  // Why the button is off, shown beside it and tied to it for a screen reader
  const blocker = askBlocker({ chosen: chosen.length, several: list.length > 1, note, noteProblem });
  const toggle = (key: string) => setPicked(chosen.includes(key) ? chosen.filter((k) => k !== key) : [...chosen, key].slice(-limit));
  const callAsked = requestOpen(asked.data?.call?.at, "call") ? asked.data!.call! : undefined;
  const intro = prospect
    ? "A first read is neon1's written take on what's here, plausible approaches, and the first questions to settle."
    : "A first read is neon1's written take on what's here, plausible approaches, and the first questions to settle, before any options or prices.";
  // The chat with Pradeep opens in Neo's panel, wherever the person is (components/Neo.tsx listens)
  const chat = <button data-content="" type="button" className="linkish" onClick={() => dispatchEvent(new Event("1neon:chat"))}>message neon1</button>;
  const call = !prospect
    ? <span className="helper next-call">Rather talk it through? <button data-content="" type="button" className="linkish" onClick={() => dispatchEvent(new Event("1neon:chat"))}>Message neon1</button> or <Link to="/contact">contact neon1</Link></span>
    : callAsked
      ? <span className="helper next-call" role="status">Call requested {dateLabel(callAsked.at)}. You can ask again from {dateLabel(callAsked.again)}. Or {chat}.</span>
      : <span className="helper next-call">To talk first, <button data-content="" type="button" className="linkish" onClick={() => dispatchEvent(new Event("1neon:chat"))}>message neon1</button>, <OutLink href={BOOK_A_CALL}>book a 30-minute call</OutLink>, or <button data-content="" type="button" className="linkish" onClick={() => { setError(""); setCallOpen(true); }}>ask for an email</button>.</span>;
  const refresh = () => qc.invalidateQueries({ queryKey: ["requests", orgId] });

  const startEdit = () => {
    setNote(saved?.note ?? "");
    setPicked(saved?.projects);
    setError("");
    setEditing(true);
  };
  const save = async () => {
    setReview(false);
    setBusy(true);
    setError("");
    try {
      const r = await api<{ state: string; dueAt: string }>(`/t/${orgId}/requests/assessment`, { method: "PUT", body: { note, projects: chosen } });
      // Saved on the server, so this tab keeps no copy
      tab.drop(draftKey);
      setEditing(false);
      setPicked(undefined);
      toast(r?.state === "sent" ? "Sent. The reply comes by email." : `Saved. It goes to neon1 at ${new Date(r?.dueAt ?? Date.now()).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })} unless you change it.`);
    } catch (e) {
      setError(problem(e));
    }
    await refresh();
    setBusy(false);
  };
  const withdraw = async () => {
    setBusy(true);
    setError("");
    try {
      await api(`/t/${orgId}/requests/assessment`, { method: "DELETE" });
      toast(saved?.sentAt ? "Withdrawn. What was sent before still stands." : "Withdrawn. Nothing was sent.");
    } catch (e) {
      setError(problem(e));
    }
    await refresh();
    setBusy(false);
  };
  const askCall = async () => {
    setCallOpen(false);
    setBusy(true);
    setError("");
    try {
      await api(`/t/${orgId}/requests`, { method: "POST", body: { kind: "call", note: callNote, key: (callKey.current ||= crypto.randomUUID().replace(/-/g, "")) } });
      callKey.current = "";
      setCallNote("");
      toast("Call requested. The reply comes by email.");
    } catch (e) {
      // An answer that says it's already asked is an answer, not something to retry under the same key
      if (e instanceof HttpError && e.status === 409) callKey.current = "";
      setError(problem(e));
    }
    await refresh();
    setBusy(false);
  };

  function callDialog() {
    return (
      <Dialog open={callOpen} onClose={() => setCallOpen(false)} label="Ask for a call" title="Ask me to email you" settingsHeader protectDraft>
        <p className="muted small">The reply comes by email, to set a time. Once it's sent, you can ask again from {dateLabel(requestAgainAt(new Date().toISOString(), "call"))}.</p>
        <fieldset><legend>Call details</legend>
          <label className="field-label" htmlFor="call-note">Good times, or what you'd like to cover (optional)</label>
          <textarea id="call-note" rows={3} maxLength={NOTE_MAX} value={callNote} onChange={(e) => setCallNote(e.target.value)} />
        </fieldset>
        <div className="actions">
          <button className="btn btn-primary" type="button" disabled={busy} onClick={() => void askCall()}>Submit request</button>
          <button className="btn btn-ghost" type="button" onClick={() => setCallOpen(false)}>Cancel</button>
        </div>
      </Dialog>
    );
  }

  // A failed read says so: without it an empty form would read as nothing saved or sent
  if (asked.isError && !asked.data) {
    return (
      <section id="next-step" className="card next-step-ask" aria-labelledby="next-step-h">
        <h2 className="section-h" id="next-step-h">Next step</h2>
        <p className="muted" role="alert">{problem(asked.error)}</p>
        <div className="actions next-actions"><button type="button" className="btn btn-ghost btn-sm" onClick={() => void asked.refetch()}>Try again</button></div>
      </section>
    );
  }
  // A client with nothing waiting for a first read: no card. Free accounts always see it
  if (!prospect && (!asked.data || (list.length === 0 && !saved))) return null;
  // Nothing outlined yet: the card says what comes first, dimmed until there's something to assess
  if (asked.data && list.length === 0) {
    // A client's projects are past outlining: the free account's outline prompt isn't theirs
    if (!prospect) return null;
    // Every project already has its options: nothing is left to ask for
    const answered = asked.data.projects;
    if (answered.length) return (
      <section id="next-step" className="card next-step-ask" aria-labelledby="next-step-h" data-tour="next-step-ask">
        <h2 className="section-h" id="next-step-h">Next step</h2>
        <p className="ns-note">neon1 has written options for {answered.map((p, i) => <Fragment key={p.key}>{i > 0 && ", "}<Link to={`${base}/projects/${p.key}`}>{p.key}</Link></Fragment>)}. Compare them on the project.</p>
        {call}
        {error && <p className="small warn-text" role="alert">{error}</p>}
        {callDialog()}
      </section>
    );
    return (
      <section id="next-step" className="card next-step-ask is-waiting" aria-labelledby="next-step-h" data-tour="next-step-ask">
        <h2 className="section-h" id="next-step-h">Next step</h2>
        <p className="ns-note">Outline up to {limit} <Link to={`${base}/projects`}>projects</Link>, then request a first read for any of them here. The more you write first, the more our call can cover.</p>
        <p className="muted ns-intro">{intro}</p>
        <div className="actions next-actions">
          <Link className="btn btn-primary btn-sm" to={`${base}/projects/new`}>Start a project</Link>
        </div>
        {call}
        {error && <p className="small warn-text" role="alert">{error}</p>}
        {callDialog()}
      </section>
    );
  }

  // Where the request stands, in a sentence
  const status = !saved || editing ? ""
    : saved.state === "waiting"
      ? `Saved ${whenLabel(saved.editedAt)}. It goes to neon1 ${whenLabel(saved.dueAt)}${wait > 0 ? `, ${wait} minutes after your last change` : ""}. Edit it as often as you like until then.`
      // Once every project in it has options, the reply has come
      : `Sent ${whenLabel(saved.sentAt)}.${saved.projects.some((k) => list.some((p) => p.key === k)) ? " The reply comes by email." : ""} Edit it to send an update.`;
  const sentKeys = list.filter((p) => p.sentAt && !(saved?.state === "waiting" && saved.projects.includes(p.key)));

  return (
    <>
    {/* Next step: how far each project is outlined, and a way to outline another. Clients have no outline, so for them Request a first read stands alone */}
    {prospect && (
      <section id="next-step" className="card next-step-ask" aria-labelledby="next-step-h" aria-busy={asked.isPending} data-tour="next-step-ask">
        <h2 className="section-h" id="next-step-h">Next step</h2>
        <p className="ns-note">Outline up to {limit} <Link to={`${base}/projects`}>projects</Link>, then request a first read for any of them here. The more you write first, the more our call can cover.</p>
        {/* One line per project, how far along it is, and what would help most */}
        {list.length > 0 && (
          <ul className="outline-list" aria-label="How your projects are coming along">
            {list.map((p) => {
              const total = p.outline.have.length + p.outline.missing.length;
              return (
                <li key={p.key} className={p.sentAt ? "sent" : ""}>
                  <span className="outline-pick"><span className="mono">{p.key}</span> {p.name}</span>
                  <span className="outline-meter" role="img" aria-label={`${p.outline.have.length} of ${total} outlined`}>
                    {Array.from({ length: total }, (_, i) => <i key={i} className={i < p.outline.have.length ? "on" : ""} />)}
                  </span>
                  <span className="outline-tip">
                    {p.outline.missing.length
                      ? <><Link to={`${base}/projects/${p.key}`}>Continue</Link><span className="muted"> · Tip: {outlineTip(p.outline.missing)}.</span></>
                      : <><Link to={`${base}/projects/${p.key}`}>Review</Link><span className="muted"> · Fully outlined.</span></>}
                    {p.sentAt && <span className="muted"> Sent for a first read {dateLabel(p.sentAt)}.</span>}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
        {/* The way to the request stays up here, so it's in sight however short the card is */}
        <div className="actions">
          {unsent.length > 0 && !saved && <button type="button" className="btn btn-ghost btn-sm" onClick={() => { const el = document.getElementById("ask-note"); el?.focus(); el?.scrollIntoView({ block: "center" }); }}>Review first read request</button>}
          {list.length < limit && <Link className="btn btn-ghost btn-sm" to={`${base}/projects/new`}>Outline another project</Link>}
        </div>
      </section>
    )}
    <section id={prospect ? "first-read" : "next-step"} className={`card request-ask${locked ? " is-locked" : ""}`} aria-labelledby="request-h" aria-busy={asked.isPending} {...(prospect ? {} : { "data-tour": "next-step-ask" })}>
      <h2 className="section-h" id="request-h">Request a first read</h2>
      <p className="muted ns-intro">{intro}</p>
      {/* A client keeps it simple: only what was sent, and when */}
      {!prospect && sentKeys.length > 0 && <p className="muted" role="status">{keys(sentKeys)} sent for a first read {dateLabel(sentKeys[0]!.sentAt)}.</p>}
      {error && <p className="notice" role="alert">{error}</p>}
      <form className="next-form" onSubmit={(e) => { e.preventDefault(); if (ready && !locked) setReview(true); }}>
        {prospect && !saved && <p className="ns-closing">{outlineClosing(unsent.length ? unsent : list)}</p>}
        <label className="field-label" htmlFor="ask-note">What should neon1 keep in mind?<sup className="req" aria-hidden="true">*</sup></label>
        <textarea id="ask-note" rows={3} maxLength={NOTE_MAX} required readOnly={locked} aria-readonly={locked} value={shownNote} onChange={(e) => setNote(e.target.value)} onBlur={() => setTouched(true)} aria-invalid={touched && Boolean(noteProblem)} aria-describedby={touched && noteProblem ? "ask-note-h ask-note-e" : "ask-note-h"} placeholder="e.g. the intake form matters most. We're on Google Workspace. Nothing can change during tax season" />
        {/* The helper is fixed text; a problem is a separate line under it, after the field has been left */}
        {!locked && <small id="ask-note-h" className="helper">At least {minNote} characters.{wait > 0 && ` neon1 gets it ${wait} minutes after you request it, so you can still change it.`}</small>}
        {touched && noteProblem && <small id="ask-note-e" className="helper warn" role="alert">{noteProblem}</small>}
        <fieldset className="ns-projects" disabled={locked || busy}>
          <legend>{list.length === 1 ? "Project to include" : `Projects to include (up to ${limit})`}</legend>
          {/* One project is the only choice, so it is named, not ticked: a ticked box reads as done */}
          {list.length === 1 ? (
            <p className="ns-one"><span className="mono">{list[0]!.key}</span> {list[0]!.name}</p>
          ) : list.map((p) => (
            <label key={p.key} className="field-label ns-pick">
              <input type="checkbox" checked={chosen.includes(p.key)} onChange={() => toggle(p.key)} />
              <span><span className="mono">{p.key}</span> {p.name}</span>
            </label>
          ))}
          {!locked && list.length > 1 && chosen.length === 0 && <small className="helper">Choose at least one.</small>}
        </fieldset>
        {status && <p className="helper next-status" role="status">{status}</p>}
        <div className="actions next-actions">
          {locked
            ? <>
                <button key="edit" type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={startEdit}>Edit</button>
                {saved?.state === "waiting" && <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => void withdraw()}>Withdraw</button>}
              </>
            : <>
                <button key="send" type="submit" className="btn btn-primary btn-sm" disabled={!ready || busy} aria-describedby={blocker && !busy ? "ask-why" : undefined}>{busy ? "Saving…" : saved ? "Save changes" : "Request a first read"}</button>
                {blocker && !busy && <span id="ask-why" className="ns-why">{blocker}</span>}
                {editing && <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => { setEditing(false); setPicked(undefined); setError(""); setTouched(false); }}>Cancel</button>}
              </>}
        </div>
        {/* Its own line: a call's wait is about the call, not about this button */}
        {call}
      </form>
      {/* The last look: what's being sent, what could still be added, and when it goes. Everything is optional */}
      <Dialog open={review} onClose={() => setReview(false)} label="Request a first read" title={saved ? "Save these changes?" : "Request a first read?"} settingsHeader>
        <p>neon1 reads what's written in <b>{listWords(chosen)}</b> and replies by email. Your note:</p>
        <blockquote className="ns-quote">{note}</blockquote>
        {short.length > 0 && (
          <>
            <p className="muted small">Everything else is optional.</p>
            <ul className="small review-list">
              {short.map((p) => <li key={p.key}>You can still {outlineTip(p.outline.missing, 6)} to <Link to={`${base}/projects/${p.key}`} onClick={() => setReview(false)}>{p.key}</Link>.</li>)}
            </ul>
          </>
        )}
        <p className="muted small">{wait > 0 ? `neon1 gets it ${wait} minutes after your last change, so you can edit or withdraw it until then. After that, an edit sends an update.` : "An edit sends neon1 an update."}</p>
        <div className="actions">
          <button className="btn btn-primary" type="button" disabled={busy} onClick={() => void save()}>{short.length ? "Submit request anyway" : "Submit request"}</button>
          <button className="btn btn-ghost" type="button" onClick={() => setReview(false)} autoFocus>Keep editing</button>
        </div>
      </Dialog>
      {callDialog()}
    </section>
    </>
  );
}


// A free account's expiry, as routes/prospects.ts keepRoutes tells it
type Keep = { free: boolean; held?: boolean; deleteOn?: string; kept?: string; canKeep?: boolean };


/** On a free account's Home: the day it's deleted if nothing changes, one "Keep it 30 more days", and a
 * way to download everything first. Held accounts (neon1 is talking with them) show nothing */
export function KeepCard({ orgId, slug, canKeep: mayKeep }: { orgId: string; slug: string; canKeep: boolean }) {
  const qc = useQueryClient();
  const toast = useToast();
  const keep = useQuery({ queryKey: ["keep", orgId], queryFn: () => read<Keep>(`/t/${orgId}/keep`, {}) });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const k = keep.data;
  // A failed read says so: without it the card, and the date in it, would just be missing
  if (keep.isError && !k) {
    return (
      <section className="card keep-card" aria-labelledby="keep-h">
        <h2 className="section-h" id="keep-h">Your account</h2>
        <p className="small" role="alert">{problem(keep.error)} <button data-content="" type="button" className="linkish" onClick={() => void keep.refetch()}>Try again</button></p>
      </section>
    );
  }
  if (!k?.free || k.held || !k.deleteOn) return null;
  const extend = async () => {
    setBusy(true);
    setError("");
    try {
      // 30 days past the date shown, so pressing it early never loses days (routes/prospects.ts)
      const r = await api<{ deleteOn: string }>(`/t/${orgId}/keep`, { method: "POST", body: {} });
      await qc.invalidateQueries({ queryKey: ["keep", orgId] });
      toast(r?.deleteOn ? `Kept until ${dateLabel(r.deleteOn)}.` : "Kept for 30 more days.");
    } catch (e) {
      setError(problem(e));
    }
    setBusy(false);
  };
  return (
    <section className="card keep-card" aria-labelledby="keep-h">
      <h2 className="section-h" id="keep-h">Your account</h2>
      <p className="small">Kept until <strong>{dateLabel(k.deleteOn)}</strong>. Any change you make here keeps it longer, and you get an email before anything is deleted.</p>
      {error && <p className="notice" role="alert">{error}</p>}
      <div className="actions">
        {k.canKeep && mayKeep && <button type="button" className="btn btn-ghost btn-sm" disabled={busy} title={`Adds 30 days to ${dateLabel(k.deleteOn)}`} onClick={() => void extend()}>{busy ? "Keeping…" : "Keep it 30 more days"}</button>}
        <Link className="btn btn-ghost btn-sm" to={`/o/${slug}/settings#your-data`}>Download a copy</Link>
      </div>
    </section>
  );
}
