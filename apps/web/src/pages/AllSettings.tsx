// apps/web/src/pages/AllSettings.tsx - All clients' Settings, super only (docs/clients.md): free sign-up open or
// paused (moved here from Potentials), the 1NEON-wide pause with its message and end, and every timer the portal
// runs with where it is stated. References: GitLab's Admin Area (Sign-up restrictions, Maintenance Mode with its
// banner text) and Plane's instance admin, which keep instance-wide switches apart from any one workspace.


import { TIMERS, type Pause, type Timer } from "@1neon/domain";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Link } from "react-router";
import { useTopBar } from "../components/Shell.tsx";
import { gate } from "../components/Reads.tsx";
import { endsAt } from "../components/PauseBar.tsx";
import { ago, useAsk, useToast } from "../components/ui.tsx";
import { api } from "../lib/api.ts";
import { problem, useSubmit } from "../lib/hooks.ts";
import { read } from "../lib/reads.ts";
import "../styles/split/settings.css";


// Platform settings: any pause, sign-up state, and the timers
interface Platform { pause: Pause | null; signup: { open: boolean; configured: boolean; paused: boolean }; timers: Timer[] }

/** A datetime-local value, read in the reader's own zone, as a UTC ISO time */
const localToIso = (v: string) => (v ? new Date(v).toISOString() : undefined);
const inAnHour = () => { const d = new Date(Date.now() + 3_600_000); d.setSeconds(0, 0); return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 16); };


// neon1's settings for the whole platform
// Where each stated timer is published in the portal; the service agreement is in the knowledge center
const STATED: Record<string, string | undefined> = { "Privacy policy": "/privacy", "1NEON FAQs": "/faqs" };

export function AllSettings() {
  const qc = useQueryClient();
  const toast = useToast();
  const ask = useAsk();
  const q = useQuery({ queryKey: ["platform"], queryFn: () => read<Platform>("/platform", { signup: "object", timers: "array" }) });
  const [note, setNote] = useState("");
  const [end, setEnd] = useState("");
  const [busy, run] = useSubmit();
  useTopBar(<span>Settings</span>, []);

  const act = (done: string, call: () => Promise<unknown>) => run(async () => {
    try {
      await call();
      toast(done);
    } catch (e) {
      toast(problem(e));
    }
    await Promise.all([["platform"], ["status"], ["prospects"]].map((k) => qc.invalidateQueries({ queryKey: k })));
  });
  const setSignup = async (paused: boolean) => {
    if (paused && !(await ask({ title: "Pause sign-up?", body: "The form says sign-up is paused, and nobody new can start until you reopen it.", yes: "Pause", danger: true }))) return;
    void act(paused ? "Sign-up is paused" : "Sign-up is open", () => api("/signup", { method: "PUT", body: { paused } }));
  };
  const pause = async () => {
    if (!(await ask({ title: "Pause 1NEON?", body: "Every organization reads only for everyone but you, sign-up closes, and the message shows on every page, the sign-in page, and neon1.tech.", yes: "Pause", danger: true }))) return;
    void act("1NEON is paused", () => api("/platform/pause", { method: "PUT", body: { on: true, ...(note.trim() ? { note: note.trim() } : {}), ...(end ? { until: localToIso(end) } : {}) } }).then(() => { setNote(""); setEnd(""); }));
  };
  const resume = async () => {
    if (await ask({ title: "Resume 1NEON?", body: "Everyone can make changes again.", yes: "Resume" })) void act("1NEON is open", () => api("/platform/pause", { method: "PUT", body: { on: false } }));
  };

  const wait = gate([q]);
  const p = q.data;
  const groups = [...new Set(TIMERS.map((t) => t.group))];
  return (
    <>
      <h1 className="page-title">Settings</h1>
      {wait}
      {p && (
        <div className="cols2 all-settings">
          <div className="stack">
            <section className="card stack-tight" aria-labelledby="pause-h">
              <h2 className="card-h" id="pause-h">Pause 1NEON</h2>
              {p.pause ? (
                <>
                  <p><b>Paused {ago(p.pause.at)}.</b> {p.pause.note || "1NEON is read only for now."}{p.pause.until ? ` Ends ${endsAt(p.pause.until)}.` : ""}</p>
                  <div className="actions"><button type="button" className="btn btn-primary" disabled={busy} onClick={() => void resume()}>Resume</button></div>
                </>
              ) : (
                <form className="stack-tight" onSubmit={(e) => { e.preventDefault(); void pause(); }}>
                  <p className="small">Every organization reads only for everyone but you.</p>
                  <label className="field">
                    <span>Message <small className="muted">optional</small></span>
                    <textarea rows={2} maxLength={400} value={note} placeholder="1NEON is read only for now. Nothing is lost, and everything opens again shortly." onChange={(e) => setNote(e.target.value)} />
                  </label>
                  <label className="field">
                    <span>Ends <small className="muted">optional</small></span>
                    <input type="datetime-local" min={inAnHour()} value={end} onChange={(e) => setEnd(e.target.value)} />
                  </label>
                  <div className="actions"><button className="btn btn-danger" disabled={busy}>Pause</button></div>
                </form>
              )}
            </section>
            <section className="card stack-tight" aria-labelledby="signup-h">
              <h2 className="card-h" id="signup-h">Free sign-up</h2>
              {!p.signup.configured ? <p className="small">Off in this environment.</p> : (
                <div className="setting-row">
                  <span>{p.signup.paused ? "Paused" : p.pause ? "Closed while 1NEON is paused" : "Open"}</span>
                  <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => void setSignup(!p.signup.paused)}>{p.signup.paused ? "Open" : "Pause"}</button>
                </div>
              )}
            </section>
          </div>
          <section className="card stack-tight timers" aria-labelledby="timers-h">
            <h2 className="card-h" id="timers-h">Timers</h2>
            {groups.map((g) => (
              <div key={g}>
                <h3 className="eyebrow">{g}</h3>
                <dl className="timer-list">
                  {p.timers.filter((t) => t.group === g).map((t) => (
                    <div key={t.id}><dt>{t.label}</dt><dd><span>{t.value}</span>{t.stated && <span className="muted small">{STATED[t.stated] ? <Link to={STATED[t.stated]!}>{t.stated}</Link> : <a className="ext" href="/knowledge/engagement/service-agreement/" target="_blank" rel="noopener">{t.stated}</a>}</span>}</dd></div>
                  ))}
                </dl>
              </div>
            ))}
          </section>
        </div>
      )}
    </>
  );
}
