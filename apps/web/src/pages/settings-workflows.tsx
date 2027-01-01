// apps/web/src/pages/settings-workflows.tsx - Settings' Workflows section: the organization's workflows (Core,
// Established, and Full, which are read and copied but never changed, and its own), each one's lanes under
// the four NEON phases, and which projects use which; then Blueprints: what a project of each type starts with in each workflow. The shape follows Jira's workflow schemes (one default, then one per type) and
// Linear's and Plane's statuses (your own names inside fixed groups; here the groups are the phases).


import { CORE, ESTABLISHED, FULL, QUICK_LIST, Step, TEMPLATES, guideFor, isBuiltIn, linesOf, blueprintFor, newId, schemeOf, startersOf, stepOf, workflowsOf, type Blueprint, type StarterKind, type Layer, type Scheme, type Stage, type Tenant, type Workflow } from "@1neon/domain";
import { useQueryClient } from "@tanstack/react-query";
import { Link2, Unlink2 } from "lucide-react";
import { useState, useEffect } from "react";
import { Arr, LAYERS, layerName, useToast } from "../components/ui.tsx";
import { api } from "../lib/api.ts";
import { problem, useMembers } from "../lib/hooks.ts";
import { useOrg } from "../lib/context.ts";


// What a lane can stand for, in the words of the lanes people know
const STEP_NAMES: Record<Step, string> = { intake: "Intake", listen: "Listen", propose: "Propose", decide: "Decide", build: "Build", verify: "Verify", handover: "Hand over", care: "Care", closed: "Closed" };
// The steps that make sense in each phase
const PHASE_STEPS: Record<Layer, Step[]> = { needs: ["intake", "listen", "propose", "decide"], execution: ["build"], observation: ["verify"], next: ["handover", "care", "closed"] };
// The kinds of starter, in the words a project shows them under
const STARTERS: [StarterKind, string][] = [["discovery", "Question"], ["asset", "System"], ["requirement", "Requirement"], ["metric", "Measure"], ["check", "Check"], ["handoff", "Handover step"]];
const STARTER_NAME = Object.fromEntries(STARTERS) as Record<StarterKind, string>;
// The roles a blueprint can give; a decision maker is named on the project itself
const ROLES: [NonNullable<Blueprint["people"]>[number]["role"], string][] = [["lead_engineer", "Engineer"], ["sponsor", "Sponsor"], ["tech_contact", "Tech contact"], ["stakeholder", "Stakeholder"], ["observer", "Observer"]];
// When to pick each workflow that comes with 1NEON
const WHEN: Record<string, string> = {
  [CORE]: "One lane for each phase. Pick it for small work.",
  [ESTABLISHED]: "The default. A lane for each step neon1 runs: fit call, discovery, options, decision, build, checks, handover, and care.",
  [QUICK_LIST]: "One list and Done. Pick it for a small job or a checklist.",
  [FULL]: "Adds baseline, kickoff, review, measuring, acceptance, training, and closeout. Pick it when more people follow each step.",
};
const TYPES = TEMPLATES.filter((t) => !t.legacy).map((t) => ({ id: t.id, name: t.name }));

// The same value whatever order its keys arrived in, to tell a changed working copy from a saved one
const stable = (v: unknown) => JSON.stringify(v, (_k, x: unknown) => (x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.entries(x).sort(([a], [b]) => a.localeCompare(b))) : x));

/** Lanes in phase order, each phase's own order kept: how they are shown and saved */
const byPhase = (stages: Stage[]) => LAYERS.flatMap((l) => stages.filter((s) => s.layer === l));
const tidy = (ws: Workflow[]) => ws.map((w) => ({ ...w, stages: byPhase(w.stages) }));


// The organization's workflows in Settings
export function SettingsWorkflows({ canAdmin, prospect }: { canAdmin: boolean; prospect: boolean }) {
  const { org, summary, access } = useOrg();
  const qc = useQueryClient();
  const toast = useToast();
  const saved = { workflows: tidy(workflowsOf(org)), scheme: schemeOf(org), blueprints: org.blueprints ?? [] };
  // A working copy of every workflow and the scheme, saved at once
  const [flows, setFlows] = useState<Workflow[]>(saved.workflows);
  const [scheme, setScheme] = useState<Scheme>(saved.scheme);
  const [blueprints, setBlueprints] = useState<Blueprint[]>(saved.blueprints);
  // The blueprint open in the Blueprints part: a type in a workflow, or one kept unlinked
  const [shown, setShown] = useState<{ flow: string; type: string } | { map: string }>();
  const [at, setAt] = useState(() => saved.scheme.default ?? ESTABLISHED);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // What the working copy was taken from: a save names this version, so it never writes over another admin's change
  const [base, setBase] = useState(() => ({ version: org.version, saved }));
  const dirty = stable({ workflows: flows, scheme, blueprints }) !== stable(base.saved);
  const take = () => { setBase({ version: org.version, saved }); setFlows(saved.workflows); setScheme(saved.scheme); setBlueprints(saved.blueprints); };
  // An unedited copy follows the organization as it changes
  useEffect(() => { if (!dirty && org.version !== base.version) take(); }, [org.version]); // eslint-disable-line react-hooks/exhaustive-deps
  const flow = flows.find((w) => w.id === at) ?? flows[0]!;
  // The workflows that come with 1NEON are read here and copied, never changed
  const issued = isBuiltIn(flow.id);
  const canEdit = canAdmin && !issued;
  // The copy being named, and the project types whose lines go with it
  const [copy, setCopy] = useState<{ name: string; types: string[] }>();

  const setFlow = (patch: Partial<Workflow>) => setFlows(flows.map((w) => (w.id === flow.id ? { ...w, ...patch } : w)));
  const setLane = (id: string, patch: Partial<Stage>) => setFlow({ stages: flow.stages.map((s) => (s.id === id ? { ...s, ...patch } : s)) });
  // A step belongs to one lane of a workflow: giving it to this lane takes it from the other
  const setStep = (id: string, step: Step | undefined) => {
    // A lane named for a step takes a new ID when it stops standing for it; its lines and starters move with it
    const renamed = new Map<string, string>();
    const fresh = <T extends Stage>(s: T): T => {
      if (!(Step.options as readonly string[]).includes(s.id)) return s;
      const to = newId("l");
      renamed.set(s.id, to);
      return { ...s, id: to };
    };
    const stages = flow.stages.map((s) => {
      if (s.id === id) { const { step: _was, ...rest } = s; return step ? { ...rest, step } : fresh(rest as Stage); }
      return step && stepOf(s) === step ? (({ step: _x, ...rest }) => fresh(rest as Stage))(s) : s;
    });
    setFlow({ stages });
    if (renamed.size) setBlueprints(blueprints.map((m) => (m.flow !== flow.id ? m : {
      ...m,
      lines: Object.fromEntries(Object.entries(m.lines).map(([k, v]) => [renamed.get(k) ?? k, v])),
      ...(m.starters ? { starters: m.starters.map((x) => ({ ...x, lane: renamed.get(x.lane) ?? x.lane })) } : {}),
    })));
  };
  const moveLane = (id: string, d: -1 | 1) => {
    const lanes = flow.stages.slice(), i = lanes.findIndex((s) => s.id === id), j = i + d;
    if (j < 0 || j >= lanes.length || lanes[j]!.layer !== lanes[i]!.layer) return;
    [lanes[i], lanes[j]] = [lanes[j]!, lanes[i]!];
    setFlow({ stages: lanes });
  };
  const addLane = (layer: Layer) => {
    const lanes = flow.stages.slice();
    // Before Closed in the last phase, else at the phase's end
    const closing = lanes.findIndex((s) => s.layer === layer && stepOf(s) === "closed");
    const end = closing >= 0 ? closing : lanes.findLastIndex((s) => s.layer === layer) + 1 || lanes.length;
    lanes.splice(end, 0, { id: newId("l"), name: "New lane", layer, exit: "", hidden: false });
    setFlow({ stages: byPhase(lanes) });
  };
  const MAPPED = TYPES.filter((t) => t.id !== "blank" && t.id !== "quick_fix");
  const startCopy = () => {
    const names = new Set(flows.map((w) => w.name.toLowerCase()));
    let name = `${flow.name} copy`;
    for (let n = 2; names.has(name.toLowerCase()); n++) name = `${flow.name} copy ${n}`;
    setCopy({ name, types: MAPPED.map((t) => t.id) });
  };
  // A copy of the open workflow, with what each lane asks of the chosen types written into it as its own lines
  const addFlow = () => {
    if (!copy?.name.trim()) return;
    const w: Workflow = { id: newId("w"), name: copy.name.trim(), stages: flow.stages.map((x) => ({ ...x })) };
    const brought: Blueprint[] = copy.types.map((t) => ({ id: newId("m"), name: `${typeName(t)} in ${w.name}`, flow: w.id, type: t, from: w.id, lines: linesOf({ blueprints }, flow, t), starters: startersOf({ blueprints }, flow, t) }));
    setFlows([...flows, w]);
    setBlueprints([...blueprints, ...brought]);
    setAt(w.id);
    setCopy(undefined);
  };
  const removeFlow = () => {
    setFlows(flows.filter((w) => w.id !== flow.id));
    // Its blueprints stay, unlinked
    setBlueprints(blueprints.map((m) => (m.flow === flow.id ? (({ flow: _f, type: _t, ...rest }) => rest)(m) : m)));
    setScheme({ default: scheme.default === flow.id ? ESTABLISHED : scheme.default, types: Object.fromEntries(Object.entries(scheme.types).filter(([, id]) => id !== flow.id)) });
    setAt(ESTABLISHED);
  };
  const setType = (type: string, id: string) => setScheme({ ...scheme, types: Object.fromEntries([...Object.entries(scheme.types).filter(([t]) => t !== type), ...(id ? [[type, id]] : [])]) });

  const save = async () => {
    setBusy(true);
    setError("");
    const body = { workflows: flows, scheme, blueprints };
    try {
      const next = await api<Tenant>(`/t/${org.id}/workflows`, { method: "PUT", body: { version: base.version, ...body } });
      qc.setQueryData(["org", summary.id], { org: next, access });
      // The working copy becomes what was saved, as the server holds it
      // Anything changed while it was saving stays in the copy
      const now = { workflows: tidy(workflowsOf(next)), scheme: schemeOf(next), blueprints: next.blueprints ?? [] };
      setBase({ version: next.version, saved: now });
      setFlows((c) => (c === body.workflows ? now.workflows : c)); setScheme((c) => (c === body.scheme ? now.scheme : c)); setBlueprints((c) => (c === body.blueprints ? now.blueprints : c));
      void qc.invalidateQueries({ queryKey: ["projects", org.id] });
      toast("Workflows saved");
    } catch (e) {
      setError(problem(e));
    }
    setBusy(false);
  };
  const undo = () => { take(); setError(""); setShown(undefined); if (!saved.workflows.some((w) => w.id === at)) setAt(ESTABLISHED); };
  const typeName = (id: string) => TYPES.find((t) => t.id === id)?.name ?? id;
  const flowName = (id: string | undefined) => flows.find((w) => w.id === id)?.name;
  // --- Blueprints ---
  const openMap = shown && "map" in shown ? blueprints.find((m) => m.id === shown.map) : shown ? blueprintFor({ blueprints }, shown.flow, shown.type) : undefined;
  const openFlow = shown && "flow" in shown ? flows.find((w) => w.id === shown.flow) : flows.find((w) => w.id === (openMap?.flow ?? openMap?.from));
  const openType = shown && "flow" in shown ? shown.type : openMap?.type;
  const setMap = (id: string, patch: Partial<Blueprint>) => setBlueprints(blueprints.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  const unmap = (id: string) => { setBlueprints(blueprints.map((m) => (m.id === id ? (({ flow: _f, type: _t, ...rest }) => ({ ...rest, from: m.flow ?? m.from }))(m) : m))); setShown({ map: id }); };
  // A copy of the open blueprint, kept unlinked until it is linked to a workflow and type
  const duplicateMap = () => {
    if (!shown) return;
    const lines = openMap && !("flow" in shown) ? openMap.lines : openFlow && openType ? linesOf({ blueprints }, openFlow, openType) : {};
    const base = openMap?.name ?? `${typeName(openType ?? "")} in ${openFlow?.name}`;
    const starters = openMap && !("flow" in shown) ? openMap.starters : openFlow && openType ? startersOf({ blueprints }, openFlow, openType) : undefined;
    const m: Blueprint = { id: newId("m"), name: `${base} copy`.slice(0, 60), lines, ...(starters ? { starters } : {}), ...(openMap?.people ? { people: openMap.people } : {}), ...(openMap?.targetDays ? { targetDays: openMap.targetDays } : {}), from: openFlow?.id };
    setBlueprints([...blueprints, m]);
    setShown({ map: m.id });
  };
  // Link one to a workflow of the organization's own and a type; the one that was there becomes unlinked
  const mapTo = (id: string, flowId: string, type: string) => {
    setBlueprints(blueprints.map((m) => (m.id === id ? { ...m, flow: flowId, type } : m.flow === flowId && m.type === type ? (({ flow: _f, type: _t, ...rest }) => ({ ...rest, from: flowId }))(m) : m)));
    setShown({ flow: flowId, type });
  };
  // The open blueprint's starters: its own, or its type's in that workflow
  const shownStarters = openMap?.starters ?? (openFlow && openType ? startersOf({ blueprints }, openFlow, openType) : []);
  const setStarters = (next: NonNullable<Blueprint["starters"]>) => openMap && setMap(openMap.id, { starters: next });
  // Who joins every project that starts from the open blueprint, and as what
  const members = useMembers(org.id);
  const people = openMap?.people ?? [];
  const setPeople = (next: NonNullable<Blueprint["people"]>) => openMap && setMap(openMap.id, { people: next });
  const free = (members.data ?? []).filter((m) => m.status !== "deactivated" && !people.some((x) => x.userId === m.userId));
  const ownFlows = flows.filter((w) => !isBuiltIn(w.id));
  const unmapped = blueprints.filter((m) => !m.flow);
  const [to, setTo] = useState<{ flow: string; type: string }>({ flow: "", type: "" });
  const uses = (id: string) => [scheme.default === id && "all projects", ...TYPES.filter((t) => scheme.types[t.id] === id).map((t) => t.name)].filter(Boolean).join(", ");

  // The open blueprint: each lane and what it asks, with the type's starters where they are due. It is drawn
  // under the row or chip that opened it
  const panel = shown && (
    <section className="map-open" aria-label="Blueprint">
      <div className="flow-head">
        {openMap && canAdmin
          ? <input aria-label="Blueprint name" value={openMap.name} maxLength={60} onChange={(e) => setMap(openMap.id, { name: e.target.value })} />
          : <b>{openType ? typeName(openType) : ""} in {openFlow?.name}</b>}
        {"flow" in shown && isBuiltIn(shown.flow) && <span className="tag">1NEON standard</span>}
        {openMap?.flow && <span className="muted small"><Link2 size={14} aria-hidden /> Linked to {typeName(openMap.type!)} in {flowName(openMap.flow)}</span>}
        {openMap && !openMap.flow && <span className="muted small"><Unlink2 size={14} aria-hidden /> Unlinked{openFlow ? `, written for ${openFlow.name}` : ""}</span>}
        {"flow" in shown && !isBuiltIn(shown.flow) && !openMap && <span className="muted small">{shown.type === "blank" ? "Blank projects use the lanes' own lines" : "Unlinked: uses 1NEON's line for each lane's step or phase"}</span>}
        {canAdmin && !(("flow" in shown) && shown.type === "blank") && <button type="button" className="btn btn-ghost btn-sm" onClick={duplicateMap}>Duplicate blueprint</button>}
        {canAdmin && openMap?.flow && <button type="button" className="btn btn-ghost btn-sm" onClick={() => unmap(openMap.id)}><Unlink2 size={14} aria-hidden /> Unlink</button>}
        {canAdmin && openMap && <button type="button" className="btn btn-ghost btn-sm" onClick={() => { setBlueprints(blueprints.filter((m) => m.id !== openMap.id)); setShown(undefined); }}>Delete blueprint</button>}
      </div>
      {/* An unlinked blueprint, or an own workflow's empty cell, is linked here */}
      {canAdmin && openMap && !openMap.flow && (
        ownFlows.length === 0 ? <p className="helper">Duplicate a workflow first; blueprints link to workflows of your own.</p> : (
          <form className="map-to" onSubmit={(e) => { e.preventDefault(); if (to.flow && to.type) mapTo(openMap.id, to.flow, to.type); }}>
            <label>Link to<select value={to.flow} required onChange={(e) => setTo({ ...to, flow: e.target.value })}><option value="" hidden>Workflow</option>{ownFlows.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></label>
            <select aria-label="Project type" value={to.type} required onChange={(e) => setTo({ ...to, type: e.target.value })}><option value="" hidden>Project type</option>{MAPPED.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}</select>
            <button className="btn btn-primary btn-sm" type="submit"><Link2 size={14} aria-hidden /> Link</button>
          </form>
        )
      )}
      {canAdmin && "flow" in shown && !isBuiltIn(shown.flow) && shown.type !== "blank" && !openMap && unmapped.length > 0 && (
        <label className="map-to">Link here<select value="" onChange={(e) => e.target.value && mapTo(e.target.value, shown.flow, shown.type)}><option value="" hidden>Choose an unlinked blueprint</option>{unmapped.map((m) => <option key={m.id} value={m.id}>{m.name}</option>)}</select></label>
      )}
      {openMap && canAdmin && <label className="map-to">Target date, days after start<input inputMode="numeric" style={{ width: "5.625rem" }} placeholder="None" value={openMap.targetDays ?? ""} onChange={(e) => setMap(openMap.id, { targetDays: e.target.value ? Math.max(1, Math.min(1095, Number(e.target.value) || 1)) : undefined })} /></label>}
      {openMap && (canAdmin || people.length > 0) && (
        <div className="bp-people">
          <span className="small muted">On every project</span>
          {people.map((who, n) => {
            const m = members.data?.find((x) => x.userId === who.userId);
            return (
              <div key={who.userId} className="bp-person">
                <span>{m ? m.name || m.email : members.data ? "No longer here" : members.isError ? "Name didn't load" : "Loading…"}</span>
                <select aria-label={`Role of ${m?.name || m?.email || "this person"}`} value={who.role} disabled={!canAdmin} onChange={(e) => setPeople(people.map((y, i) => (i === n ? { ...y, role: e.target.value as typeof y.role } : y)))}>{ROLES.map(([k, label]) => <option key={k} value={k}>{label}</option>)}</select>
                {canAdmin && <button type="button" className="btn btn-ghost btn-sm" aria-label={`Remove ${m?.name || m?.email || "this person"}`} onClick={() => setPeople(people.filter((_y, i) => i !== n))}>Remove</button>}
              </div>
            );
          })}
          {canAdmin && free.length > 0 && people.length < 20 && <select aria-label="Add a person" value="" onChange={(e) => e.target.value && setPeople([...people, { userId: e.target.value, role: "stakeholder" }])}><option value="" hidden>Add a person…</option>{free.map((m) => <option key={m.userId} value={m.userId}>{m.name || m.email}</option>)}</select>}
        </div>
      )}
      {openFlow ? (
        <div className="map-lanes">
          {LAYERS.map((layer) => {
            const lanes = openFlow.stages.filter((x) => x.layer === layer && stepOf(x) !== "closed");
            return lanes.length === 0 ? null : (
              <section key={layer} aria-label={layerName(layer)}>
                <h3 className="flow-phase">{layerName(layer)}</h3>
                {lanes.map((x) => (
                  <div key={x.id} className="map-lane">
                    <span className="map-lane-name">{x.name}</span>
                    {openMap && canAdmin
                      ? <textarea rows={1} aria-label={`Done when, for ${x.name}`} placeholder="Done when…" maxLength={200} value={openMap.lines[x.id] ?? ""} onChange={(e) => setMap(openMap.id, { lines: { ...openMap.lines, [x.id]: e.target.value.replace(/\n/g, " ") } })} />
                      : <span>{openMap ? (openMap.lines[x.id] ?? "") : guideFor({ blueprints }, openFlow, x, openType ?? "blank")}</span>}
                    {/* What a new project starts with under this lane: read in a standard blueprint, changed in your own */}
                    {(shownStarters.some((st) => st.lane === x.id) || (openMap && canAdmin)) && (
                      <div className="bp-starters">
                        {shownStarters.map((st, n) => st.lane !== x.id ? null : openMap && canAdmin ? (
                          <div key={n} className="bp-starter">
                            <select aria-label="Kind" value={st.kind} onChange={(e) => setStarters(shownStarters.map((y, m) => (m === n ? { lane: y.lane, title: y.title, kind: e.target.value as StarterKind } : y)))}>{STARTERS.map(([k, label]) => <option key={k} value={k}>{label}</option>)}</select>
                            <input aria-label="Starter" value={st.title} maxLength={200} onChange={(e) => setStarters(shownStarters.map((y, m) => (m === n ? { ...y, title: e.target.value } : y)))} />
                            <button type="button" className="btn btn-ghost btn-sm" aria-label={`Remove ${st.title}`} onClick={() => setStarters(shownStarters.filter((_y, m) => m !== n))}>Remove</button>
                          </div>
                        ) : <p key={n} className="small muted bp-read"><span className="tag">{STARTER_NAME[st.kind]}</span> {st.title}</p>)}
                        {openMap && canAdmin && shownStarters.length < 80 && <button type="button" className="btn btn-ghost btn-sm" onClick={() => setStarters([...shownStarters, { lane: x.id, kind: layer === "next" ? "handoff" : layer === "observation" ? "check" : "discovery", title: "New starter" }])}>Add starter</button>}
                      </div>
                    )}
                  </div>
                ))}
              </section>
            );
          })}
        </div>
      ) : openMap && <dl className="facts">{Object.entries(openMap.lines).filter(([, line]) => line).map(([lane, line]) => <div key={lane}><dt>Done when</dt><dd>{line}</dd></div>)}</dl>}
    </section>
  );

  return (
    // Folded until asked for: most visits to Settings are for something else. A link to #stages or
    // #blueprints opens it (lib/land.ts)
    <details className="n1-fold flow-fold" id="stages">
      <summary><h2 className="section-h">Workflows and blueprints</h2><span className="small muted">{dirty ? "Unsaved changes" : `Default: ${flowName(scheme.default ?? ESTABLISHED) ?? "Established"}${ownFlows.length ? ` · ${ownFlows.length} of your own` : ""}`}</span></summary>
      <p className="helper">A workflow is a set of lanes under the four NEON phases. Projects use the default unless their type, or the project itself, names another.</p>
      {!canAdmin && <p className="helper">{prospect ? "Workflows open up once we're working together." : "Only admins can change workflows."}</p>}

      {/* Which projects use which: one default, then a different one for any type */}
      <div className="flow-scheme">
        <label>Default<select value={scheme.default ?? ESTABLISHED} disabled={!canAdmin} onChange={(e) => setScheme({ ...scheme, default: e.target.value })}>{flows.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></label>
        <details className="n1-fold n1-more" open={Object.keys(scheme.types).length > 0}>
          <summary>By project type</summary>
          <div className="flow-types">
            {TYPES.map((t) => (
              <label key={t.id}>{t.name}<select value={scheme.types[t.id] ?? ""} disabled={!canAdmin} onChange={(e) => setType(t.id, e.target.value)}><option value="">Default</option>{flows.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></label>
            ))}
          </div>
        </details>
      </div>

      {/* One tab per workflow; the lanes of the open one below */}
      <div className="flow-tabs">
        {/* The copy button sits beside the tabs, outside the tab list: a tab list holds only tabs */}
        <div className="flow-tablist" role="tablist" aria-label="Workflows">
          {flows.map((w) => <button key={w.id} type="button" role="tab" aria-selected={w.id === flow.id} className="chip" onClick={() => setAt(w.id)}>{w.name}</button>)}
        </div>
        {canAdmin && flows.length < 15 && !copy && <button type="button" className="btn btn-ghost btn-sm" onClick={startCopy}>Duplicate {flow.name}</button>}
      </div>
      {/* Naming a copy, and choosing which project types' lines come with it */}
      {copy && (
        <form className="flow-copy" onSubmit={(e) => { e.preventDefault(); addFlow(); }}>
          <label>Name<input value={copy.name} maxLength={40} required autoFocus onChange={(e) => setCopy({ ...copy, name: e.target.value })} /></label>
          <fieldset>
            <legend>Bring its blueprints for</legend>
            {MAPPED.map((t) => <label key={t.id} className="check"><input type="checkbox" checked={copy.types.includes(t.id)} onChange={(e) => setCopy({ ...copy, types: e.target.checked ? [...copy.types, t.id] : copy.types.filter((x) => x !== t.id) })} />{t.name}</label>)}
          </fieldset>
          <div className="actions"><button className="btn btn-primary btn-sm" type="submit">Duplicate</button><button className="btn btn-ghost btn-sm" type="button" onClick={() => setCopy(undefined)}>Cancel</button></div>
        </form>
      )}
      <div className="flow-head">
        {issued
          ? <b>{flow.name} <span className="tag">1NEON standard</span></b>
          : <input aria-label="Workflow name" value={flow.name} disabled={!canAdmin} maxLength={40} onChange={(e) => setFlow({ name: e.target.value })} />}
        <span className="muted small">{uses(flow.id) ? `Used for ${uses(flow.id)}` : "Not assigned; a project can still choose it"}</span>
        {canEdit && <button type="button" className="btn btn-ghost" onClick={removeFlow}>Delete workflow</button>}
      </div>
      {WHEN[flow.id] && <p className="flow-when">{WHEN[flow.id]}</p>}

      <div className="stages flow-lanes" data-tour="stages">
        {/* The fields carry their own names for screen readers; this row is for the eye, on wide screens */}
        <div className="stage head" aria-hidden="true"><span>Lane</span><span>Stands for</span><span>Done when</span><span>Limit</span><span /></div>
        {LAYERS.map((layer) => {
          const lanes = flow.stages.filter((s) => s.layer === layer);
          return (
            <section key={layer} aria-label={layerName(layer)}>
              <h3 className="flow-phase">{layerName(layer)}{canEdit && flow.stages.length < 20 && <button type="button" className="btn btn-ghost btn-sm" onClick={() => addLane(layer)}>Add lane</button>}</h3>
              {lanes.length === 0 && <p className="helper">No lanes. Projects pass straight through this phase.</p>}
              {lanes.map((s, i) => {
                const step = stepOf(s);
                // Read only (a workflow that comes with 1NEON, or a member who can't change them): plain text, not disabled fields
                if (!canEdit) return (
                  <div key={s.id} className={`stage read${s.hidden ? " off" : ""}`}>
                    <b>{s.name}</b>
                    <span className="muted">{step && step !== "closed" && STEP_NAMES[step] !== s.name ? STEP_NAMES[step] : ""}</span>
                    <span>{s.exit}</span>
                    <span className="muted">{s.wipLimit ?? ""}</span>
                    <span className="ctl" />
                  </div>
                );
                return (
                  <div key={s.id} className={`stage${s.hidden ? " off" : ""}`}>
                    <input aria-label={`Name of ${layerName(layer)} lane ${i + 1}`} value={s.name} disabled={!canEdit} onChange={(e) => setLane(s.id, { name: e.target.value })} maxLength={40} />
                    <select aria-label={`What ${s.name} stands for`} value={step ?? ""} disabled={!canEdit || step === "closed"} onChange={(e) => setStep(s.id, (e.target.value || undefined) as Step | undefined)}>
                      <option value="">Nothing</option>
                      {PHASE_STEPS[layer].map((x) => <option key={x} value={x}>{STEP_NAMES[x]}</option>)}
                    </select>
                    <textarea rows={1} aria-label={`Move on when, for ${s.name}`} placeholder="Move on when…" value={s.exit} disabled={!canEdit} onChange={(e) => setLane(s.id, { exit: e.target.value.replace(/\n/g, " ") })} maxLength={200} />
                    <input aria-label={`Limit for ${s.name}`} placeholder="Limit" inputMode="numeric" value={s.wipLimit ?? ""} disabled={!canEdit} onChange={(e) => setLane(s.id, { wipLimit: e.target.value ? Math.max(1, Math.min(99, Number(e.target.value) || 1)) : undefined })} />
                    <span className="ctl">
                      {canEdit && (
                        <>
                          <button className="btn btn-ghost btn-sm" disabled={i === 0} onClick={() => moveLane(s.id, -1)} aria-label={`Move ${s.name} up`}>↑</button>
                          <button className="btn btn-ghost btn-sm" disabled={i === lanes.length - 1} onClick={() => moveLane(s.id, 1)} aria-label={`Move ${s.name} down`}>↓</button>
                          <button className="btn btn-ghost btn-sm" onClick={() => setLane(s.id, { hidden: !s.hidden })}>{s.hidden ? "Show" : "Hide"}</button>
                          {step !== "closed" && <button className="btn btn-ghost btn-sm" onClick={() => setFlow({ stages: flow.stages.filter((x) => x.id !== s.id) })} aria-label={`Remove ${s.name}`}>Remove</button>}
                        </>
                      )}
                    </span>
                  </div>
                );
              })}
            </section>
          );
        })}
      </div>
      <p className="helper">{issued ? `${flow.name} comes with 1NEON. Duplicate it to make your own.` : "What a lane stands for tells 1NEON where a signed approval or an accepted handover moves a project. Projects in a removed lane move to the nearest lane in the same phase."}</p>

      <h3 className="section-h" id="blueprints">Blueprints</h3>
      <p className="helper">A blueprint is what a project of one type starts with: what each lane asks, its first questions, measures, checks, and handover steps, who is on it, and its target date.{issued ? " These come with 1NEON. Duplicate one to change it." : ""}</p>
      {/* The workflow chosen above, and one row per project type in it; a row opens its blueprint in place */}
      <label className="bp-flow">Workflow<select value={flow.id} onChange={(e) => setAt(e.target.value)}>{flows.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></label>
      <div className="bp-list">
        {TYPES.filter((t) => t.id !== "quick_fix").map((t) => {
          const own = blueprintFor({ blueprints }, flow.id, t.id);
          const on = Boolean(shown && "flow" in shown && shown.flow === flow.id && shown.type === t.id);
          return (
            <div key={t.id} className={`bp-row${on ? " open" : ""}`}>
              <button type="button" className="bp-head" aria-expanded={on} onClick={() => setShown(on ? undefined : { flow: flow.id, type: t.id })}>
                <b>{t.name}</b>
                {!issued && <span className={`small ${own ? "bp-own" : "muted"}`}>{t.id === "blank" ? "Uses the lanes' own lines" : own ? <><Link2 size={14} aria-hidden /> {own.name}</> : <><Unlink2 size={14} aria-hidden /> Unlinked</>}</span>}
                <Arr mixed />
              </button>
              {on && panel}
            </div>
          );
        })}
      </div>
      {unmapped.length > 0 && (
        <div className="map-spare">
          <span className="small muted"><Unlink2 size={14} aria-hidden /> Unlinked</span>
          {unmapped.map((m) => <button key={m.id} type="button" className="chip" aria-pressed={Boolean(shown && "map" in shown && shown.map === m.id)} onClick={() => setShown(shown && "map" in shown && shown.map === m.id ? undefined : { map: m.id })}>{m.name}</button>)}
        </div>
      )}
      {shown && "map" in shown && panel}
      {/* With changes waiting, Save and Undo stay in view at the window's foot, as GitHub's and Linear's settings do */}
      {canAdmin && (
        <div className={`actions flow-save${dirty ? " dirty" : ""}`}>
          {dirty && <span className="small muted" role="status">Unsaved changes</span>}
          <button className="btn btn-primary" disabled={!dirty || busy} onClick={() => void save()}>{busy ? "Saving…" : "Save workflows"}</button>
          {dirty && <button className="btn btn-ghost" onClick={undo}>Undo changes</button>}
        </div>
      )}
      {error && <p className="notice" role="alert">{error}</p>}
    </details>
  );
}
