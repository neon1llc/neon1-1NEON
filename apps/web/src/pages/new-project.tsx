// apps/web/src/pages/new-project.tsx - New project, the way Linear and Plane start one: a name and a line about
// it, then one row of properties (type, workflow, target date), each a small menu with sensible defaults. The type
// sets the key and the starter items; the workflow menu shows each workflow's lanes under the four NEON phases,
// so the choice explains itself. What done looks like, the real example, and measures are added inside the
// project (Overview, Needs, Observe), as Linear and Plane keep a create dialog to what starting needs.


import { atEnd, flowOf, LAYER_NAMES, QUICK_FIX, TEMPLATES, workflowsOf, type Layer, type Workflow } from "@1neon/domain";
import { CalendarDays, Check, Columns3, LayoutGrid } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { Link, useNavigate } from "react-router";
import { Trail, useTopBar } from "../components/shell.tsx";
import { dateLabel, useToast } from "../components/ui.tsx";
import { api, Unconfirmed } from "../lib/api.ts";
import { problem, useRefresh } from "../lib/hooks.ts";
import type { Project } from "@1neon/domain";
import { Pop } from "../work/pop.tsx";
import { useOrg } from "../lib/context.ts";
import "../styles/split/work.css";
import "../styles/split/public-work.css";
import "../styles/split/home-public-work.css";


// The kinds of work, Blank first, then lightest to most involved, Quick fix among them
const KINDS = TEMPLATES.filter((t) => !t.legacy).sort((a, b) => (a.id === "blank" ? -1 : b.id === "blank" ? 1 : a.level - b.level));
const PHASES = Object.keys(LAYER_NAMES) as Layer[];

// One property: its button shows the value, its menu changes it
function Prop({ id, open, setOpen, icon, label, value, children, wide }: { id: string; open: string; setOpen: (v: string) => void; icon: ReactNode; label: string; value: ReactNode; children: ReactNode; wide?: boolean }) {
  return (
    <Pop open={open === id} onClose={() => setOpen("")} label={label} className={`cp-pop${wide ? " wide" : ""}`} trigger={
      <button type="button" className="cp-prop" aria-haspopup="true" aria-expanded={open === id} onClick={() => setOpen(open === id ? "" : id)}>
        {icon}<span className="sr">{label}: </span><span className="cp-prop-v">{value}</span>
      </button>
    }>{children}</Pop>
  );
}

// A workflow's lanes under the phase each belongs to: the shape of the board the project will move along
function Lanes({ w }: { w: Workflow }) {
  const shown = w.stages.filter((s) => !s.hidden && s.id !== "closed");
  // One lane per phase, named for it: the four phases in a line say it all
  if (shown.every((s) => s.name === LAYER_NAMES[s.layer])) return <span className="cp-lanes"><span className="cp-phase"><b>{shown.map((s) => s.name).join(" → ")}</b></span></span>;
  return (
    <span className="cp-lanes">
      {PHASES.map((l) => {
        const lanes = shown.filter((s) => s.layer === l);
        return lanes.length ? <span key={l} className="cp-phase"><b>{LAYER_NAMES[l]}</b> {lanes.map((s) => s.name).join(", ")}</span> : null;
      })}
    </span>
  );
}

// One form, one create call; only editors and admins get it
export function NewProject() {
  const { org, summary, canWrite } = useOrg();
  const nav = useNavigate();
  const toast = useToast();
  const refresh = useRefresh(org.id);
  const [kind, setKind] = useState("blank");
  const [name, setName] = useState("");
  const [projectSummary, setSummary] = useState("");
  const [targetDate, setTargetDate] = useState("");
  // The workflow: empty leaves it to the type or the organization's default
  const [flow, setFlow] = useState("");
  const [open, setOpen] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // Create was pressed with no name: said under the box, which takes the cursor
  const [nameless, setNameless] = useState(false);
  const nameBox = useRef<HTMLInputElement>(null);
  // Create got no answer: the project may exist. Pressing again sends the same key, which finds it
  const [unsure, setUnsure] = useState(false);
  const [requestKey] = useState(() => crypto.randomUUID().replace(/-/g, ""));
  const projects = `/o/${summary.slug}/projects`;
  useTopBar(<Trail full={<><Link to={projects}>Projects</Link> / New</>} up={{ label: "Projects", to: projects }} />, [summary.slug]);

  // Viewers can open the page by URL but can't create
  if (!canWrite) return <p className="lead">Viewers can't start projects. Ask an editor or admin in {atEnd(org.name)}</p>;
  const quick = kind === QUICK_FIX;
  const type = KINDS.find((x) => x.id === kind) ?? KINDS[0]!;
  const fallback = flowOf(org, { template: kind });
  const chosen = workflowsOf(org).find((w) => w.id === flow) ?? fallback;
  const pick = (fn: () => void) => { fn(); setOpen(""); };

  // Create the project with its type's starter items, then open it on Overview
  const create = async () => {
    // A blank name, or one of only spaces, is said under the box (the form skips the browser's bubble)
    if (!name.trim()) { setNameless(true); nameBox.current?.focus(); return; }
    setBusy(true);
    setError("");
    try {
      const p = await api<Project>(`/t/${org.id}/projects`, {
        method: "POST",
        body: { idempotencyKey: requestKey, name: name.trim(), template: kind, workflow: "neon", flow: flow || undefined, summary: projectSummary, outcome: "", example: "", targetDate: targetDate || undefined, metrics: [] },
      });
      refresh();
      toast(`${p.key} created`);
      nav(`${projects}/${p.key}`);
    } catch (e) {
      const lost = e instanceof Unconfirmed;
      setUnsure(lost);
      setError(lost ? "Couldn't confirm the project was made. Choose Check again to look without making a second one." : problem(e));
      setBusy(false);
    }
  };

  return (
    <>
      <h1 className="page-title">New project</h1>
      <form className="form cp" data-tour="wizard" noValidate onSubmit={(e) => { e.preventDefault(); void create(); }}>
        <label className="cp-field">Project name<input ref={nameBox} className="cp-name" autoComplete="off" autoFocus value={name} onChange={(e) => { setName(e.target.value); setNameless(false); }} maxLength={120} required aria-invalid={nameless || undefined} aria-describedby={nameless ? "cp-name-error" : undefined} /></label>
        {nameless && <p className="small field-error" id="cp-name-error" role="alert">Enter a project name.</p>}
        <label className="cp-field">{quick ? "What's wrong?" : "Summary (optional)"}<textarea className="cp-sum" value={projectSummary} onChange={(e) => setSummary(e.target.value)} maxLength={500} rows={2} /></label>
        <div className="cp-props" role="group" aria-label="Project properties">
          <Prop id="type" open={open} setOpen={setOpen} label="Type" icon={<LayoutGrid size={16} aria-hidden="true" />} value={<>{type.name}<span className="tag">{type.keyPrefix}</span></>} wide>
            <ul className="wk-menu cp-menu" role="menu">
              {KINDS.map((x) => (
                <li key={x.id} role="none"><button type="button" role="menuitemradio" aria-checked={x.id === kind} onClick={() => pick(() => setKind(x.id))}>
                  <span className="cp-opt-name">{x.name}<span className="tag">{x.keyPrefix}</span></span>
                  <span className="cp-opt-line">{x.summary}</span>
                  {x.id === kind && <Check className="cp-opt-on" size={16} strokeWidth={3} aria-hidden="true" />}
                </button></li>
              ))}
            </ul>
          </Prop>
          <Prop id="flow" open={open} setOpen={setOpen} label="Workflow" icon={<Columns3 size={16} aria-hidden="true" />} value={`${chosen.name} workflow`} wide>
            <ul className="wk-menu cp-menu" role="menu">
              {[fallback, ...workflowsOf(org).filter((w) => w.id !== fallback.id)].map((w) => {
                const on = w.id === chosen.id;
                return (
                  <li key={w.id} role="none"><button type="button" role="menuitemradio" aria-checked={on} onClick={() => pick(() => setFlow(w.id === fallback.id ? "" : w.id))}>
                    <span className="cp-opt-name">{w.name}{w.id === fallback.id && <span className="tag">Default</span>}</span>
                    <Lanes w={w} />
                    {on && <Check className="cp-opt-on" size={16} strokeWidth={3} aria-hidden="true" />}
                  </button></li>
                );
              })}
            </ul>
          </Prop>
          <Prop id="date" open={open} setOpen={setOpen} label="Target date" icon={<CalendarDays size={16} aria-hidden="true" />} value={targetDate ? dateLabel(targetDate) : "Target date"}>
            <div className="cp-date">
              <input type="date" aria-label="Target date" value={targetDate} onChange={(e) => setTargetDate(e.target.value)} />
              {targetDate && <button type="button" className="btn btn-ghost" onClick={() => pick(() => setTargetDate(""))}>Clear</button>}
            </div>
          </Prop>
        </div>
        {error && <p className="notice" role="alert">{error}</p>}
        <div className="actions cp-acts">
          <Link className="btn btn-ghost" to={projects}>Cancel</Link>
          <button className="btn btn-primary" type="submit" disabled={busy}>{busy ? "Creating…" : unsure ? "Check again" : "Create project"}</button>
        </div>
      </form>
    </>
  );
}
