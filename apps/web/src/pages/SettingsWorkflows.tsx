// apps/web/src/pages/SettingsWorkflows.tsx - Settings' Workflows section: the organization's workflows (Core,
// Established, and Full as issued, and its own), each one's lanes under the four NEON phases, and which
// projects use which. The shape follows Jira's workflow schemes (one default, then one per type) and
// Linear's and Plane's statuses (your own names inside fixed groups; here the groups are the phases).


import { BUILT_IN_WORKFLOWS, ESTABLISHED, Step, TEMPLATES, isBuiltIn, newId, schemeOf, stepOf, workflowsOf, type Layer, type Scheme, type Stage, type Tenant, type Workflow } from "@1neon/domain";
import { useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { useOrg } from "../components/Shell.tsx";
import { LAYERS, layerName, useToast } from "../components/ui.tsx";
import { api } from "../lib/api.ts";
import { problem } from "../lib/hooks.ts";


// What a lane can stand for, in the words of the lanes people know
const STEP_NAMES: Record<Step, string> = { intake: "Intake", listen: "Listen", propose: "Propose", decide: "Decide", build: "Build", verify: "Verify", handover: "Hand over", care: "Care", closed: "Closed" };
// The steps that make sense in each phase
const PHASE_STEPS: Record<Layer, Step[]> = { needs: ["intake", "listen", "propose", "decide"], execution: ["build"], observation: ["verify"], next: ["handover", "care", "closed"] };
const TYPES = TEMPLATES.map((t) => ({ id: t.id, name: t.name }));

/** Lanes in phase order, each phase's own order kept: how they are shown and saved */
const byPhase = (stages: Stage[]) => LAYERS.flatMap((l) => stages.filter((s) => s.layer === l));
const tidy = (ws: Workflow[]) => ws.map((w) => ({ ...w, stages: byPhase(w.stages) }));


export function SettingsWorkflows({ canAdmin, prospect }: { canAdmin: boolean; prospect: boolean }) {
  const { org, summary, access } = useOrg();
  const qc = useQueryClient();
  const toast = useToast();
  const saved = { workflows: tidy(workflowsOf(org)), scheme: schemeOf(org) };
  // A working copy of every workflow and the scheme, saved at once
  const [flows, setFlows] = useState<Workflow[]>(saved.workflows);
  const [scheme, setScheme] = useState<Scheme>(saved.scheme);
  const [at, setAt] = useState(() => saved.scheme.default ?? ESTABLISHED);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const sent = useRef<unknown>(undefined);
  const dirty = JSON.stringify({ workflows: flows, scheme }) !== JSON.stringify(saved);
  const flow = flows.find((w) => w.id === at) ?? flows[0]!;
  const issued = BUILT_IN_WORKFLOWS.find((w) => w.id === flow.id);
  const changed = Boolean(issued) && flow.id !== ESTABLISHED && JSON.stringify(flow.stages) !== JSON.stringify(byPhase(issued!.stages));

  const setFlow = (patch: Partial<Workflow>) => setFlows(flows.map((w) => (w.id === flow.id ? { ...w, ...patch } : w)));
  const setLane = (id: string, patch: Partial<Stage>) => setFlow({ stages: flow.stages.map((s) => (s.id === id ? { ...s, ...patch } : s)) });
  // A step belongs to one lane of a workflow: giving it to this lane takes it from the other
  const setStep = (id: string, step: Step | undefined) => setFlow({ stages: flow.stages.map((s) => {
    if (s.id === id) { const { step: _was, ...rest } = s; return step ? { ...rest, step } : (Step.options as readonly string[]).includes(s.id) ? { ...rest, id: newId("l") } : rest; }
    return step && stepOf(s) === step ? (({ step: _x, ...rest }) => ((Step.options as readonly string[]).includes(rest.id) ? { ...rest, id: newId("l") } : rest))(s) : s;
  }) });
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
  const addFlow = () => {
    const names = new Set(flows.map((w) => w.name.toLowerCase()));
    let name = `${flow.name} copy`;
    for (let n = 2; names.has(name.toLowerCase()); n++) name = `${flow.name} copy ${n}`;
    const w: Workflow = { id: newId("w"), name, stages: flow.stages.map((s) => ({ ...s })) };
    setFlows([...flows, w]);
    setAt(w.id);
  };
  const removeFlow = () => {
    setFlows(flows.filter((w) => w.id !== flow.id));
    setScheme({ default: scheme.default === flow.id ? ESTABLISHED : scheme.default, types: Object.fromEntries(Object.entries(scheme.types).filter(([, id]) => id !== flow.id)) });
    setAt(ESTABLISHED);
  };
  const setType = (type: string, id: string) => setScheme({ ...scheme, types: Object.fromEntries([...Object.entries(scheme.types).filter(([t]) => t !== type), ...(id ? [[type, id]] : [])]) });

  const save = async () => {
    setBusy(true);
    setError("");
    const body = { workflows: flows, scheme };
    sent.current = body;
    try {
      const next = await api<Tenant>(`/t/${org.id}/workflows`, { method: "PUT", body: { version: org.version, ...body } });
      qc.setQueryData(["org", summary.id], { org: next, access });
      void qc.invalidateQueries({ queryKey: ["projects", org.id] });
      toast("Workflows saved");
    } catch (e) {
      setError(problem(e));
    }
    setBusy(false);
  };
  const undo = () => { setFlows(saved.workflows); setScheme(saved.scheme); if (!saved.workflows.some((w) => w.id === at)) setAt(ESTABLISHED); };
  const uses = (id: string) => [scheme.default === id && "all projects", ...TYPES.filter((t) => scheme.types[t.id] === id).map((t) => t.name)].filter(Boolean).join(", ");

  return (
    <>
      <h2 className="section-h" id="stages">Workflows</h2>
      <p className="helper">A workflow is a set of lanes under the four NEON phases. Projects use the default unless their type, or the project itself, names another.</p>
      {!canAdmin && <p className="helper">{prospect ? "Workflows open up once we're working together." : "Only admins can change workflows."}</p>}

      {/* Which projects use which: one default, then a different one for any type */}
      <div className="flow-scheme">
        <label>Default<select value={scheme.default ?? ESTABLISHED} disabled={!canAdmin} onChange={(e) => setScheme({ ...scheme, default: e.target.value })}>{flows.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></label>
        <details open={Object.keys(scheme.types).length > 0}>
          <summary>By project type</summary>
          <div className="flow-types">
            {TYPES.map((t) => (
              <label key={t.id}>{t.name}<select value={scheme.types[t.id] ?? ""} disabled={!canAdmin} onChange={(e) => setType(t.id, e.target.value)}><option value="">Default</option>{flows.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}</select></label>
            ))}
          </div>
        </details>
      </div>

      {/* One tab per workflow; the lanes of the open one below */}
      <div className="flow-tabs" role="tablist" aria-label="Workflows">
        {flows.map((w) => <button key={w.id} type="button" role="tab" aria-selected={w.id === flow.id} className="chip" onClick={() => setAt(w.id)}>{w.name}</button>)}
        {canAdmin && flows.length < 12 && <button type="button" className="chip add" onClick={addFlow}>Copy {flow.name}</button>}
      </div>
      <div className="flow-head">
        {isBuiltIn(flow.id)
          ? <b>{flow.name}</b>
          : <input aria-label="Workflow name" value={flow.name} disabled={!canAdmin} maxLength={40} onChange={(e) => setFlow({ name: e.target.value })} />}
        <span className="muted small">{uses(flow.id) ? `Used for ${uses(flow.id)}` : "Not assigned; a project can still choose it"}</span>
        {canAdmin && changed && <button type="button" className="chip" onClick={() => setFlow({ stages: byPhase(issued!.stages) })}>Reset to issued</button>}
        {canAdmin && !isBuiltIn(flow.id) && <button type="button" className="chip" onClick={removeFlow}>Delete workflow</button>}
      </div>

      <div className="stages flow-lanes" data-tour="stages">
        {LAYERS.map((layer) => {
          const lanes = flow.stages.filter((s) => s.layer === layer);
          return (
            <section key={layer} aria-label={layerName(layer)}>
              <h3 className="flow-phase">{layerName(layer)}{canAdmin && flow.stages.length < 20 && <button type="button" className="chip add" onClick={() => addLane(layer)}>Add lane</button>}</h3>
              {lanes.length === 0 && <p className="helper">No lanes. Projects pass straight through this phase.</p>}
              {lanes.map((s, i) => {
                const step = stepOf(s);
                return (
                  <div key={s.id} className={`stage${s.hidden ? " off" : ""}`}>
                    <input aria-label={`Name of ${layerName(layer)} lane ${i + 1}`} value={s.name} disabled={!canAdmin} onChange={(e) => setLane(s.id, { name: e.target.value })} maxLength={40} />
                    <select aria-label={`Step ${s.name} stands for`} value={step ?? ""} disabled={!canAdmin || step === "closed"} onChange={(e) => setStep(s.id, (e.target.value || undefined) as Step | undefined)}>
                      <option value="">No step</option>
                      {PHASE_STEPS[layer].map((x) => <option key={x} value={x}>{STEP_NAMES[x]}</option>)}
                    </select>
                    <textarea rows={1} aria-label={`Done when, for ${s.name}`} placeholder="Done when…" value={s.exit} disabled={!canAdmin} onChange={(e) => setLane(s.id, { exit: e.target.value.replace(/\n/g, " ") })} maxLength={200} />
                    <input aria-label={`Limit for ${s.name}`} placeholder="Limit" inputMode="numeric" value={s.wipLimit ?? ""} disabled={!canAdmin} onChange={(e) => setLane(s.id, { wipLimit: e.target.value ? Math.max(1, Math.min(99, Number(e.target.value) || 1)) : undefined })} />
                    <span className="ctl">
                      {canAdmin && (
                        <>
                          <button className="chip" disabled={i === 0} onClick={() => moveLane(s.id, -1)} aria-label={`Move ${s.name} up`}>↑</button>
                          <button className="chip" disabled={i === lanes.length - 1} onClick={() => moveLane(s.id, 1)} aria-label={`Move ${s.name} down`}>↓</button>
                          <button className="chip" onClick={() => setLane(s.id, { hidden: !s.hidden })}>{s.hidden ? "Show" : "Hide"}</button>
                          {step !== "closed" && <button className="chip" onClick={() => setFlow({ stages: flow.stages.filter((x) => x.id !== s.id) })} aria-label={`Remove ${s.name}`}>Remove</button>}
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
      <p className="helper">A lane's step is where a signed approval or an accepted handover moves a project. Projects in a removed lane move to the nearest lane in the same phase.</p>
      {canAdmin && (
        <div className="actions" style={{ marginTop: "var(--sp-3)" }}>
          <button className="btn btn-primary" disabled={!dirty || busy} onClick={() => void save()}>{busy ? "Saving…" : "Save workflows"}</button>
          {dirty && <button className="btn btn-ghost" onClick={undo}>Undo changes</button>}
        </div>
      )}
      {error && <p className="notice" role="alert">{error}</p>}
    </>
  );
}
