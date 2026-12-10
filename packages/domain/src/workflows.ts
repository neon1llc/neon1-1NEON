// packages/domain/src/workflows.ts - An organization's workflows: the three issued with 1NEON, its own,
// which one a project uses, and where a project lands when its lanes change.


import { DEFAULT_STAGES } from "./defaults.ts";
import { stepOf, type Layer, type Project, type Scheme, type Stage, type Step, type Tenant, type Workflow } from "./model.ts";


/** The IDs of the workflows issued with 1NEON */
export const CORE = "core";
export const ESTABLISHED = "established";
export const FULL = "full";

const lane = (id: string, name: string, layer: Layer, exit: string, step?: Step): Stage => ({ id, name, layer, exit, hidden: false, ...(step ? { step } : {}) });

/** Core: one lane for each NEON phase, then Closed so finished work leaves the board */
const core: Workflow = {
  id: CORE,
  name: "Core",
  stages: [
    lane("needs", "Needs", "needs", "An option approved", "decide"),
    lane("execute", "Execute", "execution", "The agreed work done", "build"),
    lane("observe", "Observe", "observation", "Checks pass, results recorded", "verify"),
    lane("normalize", "Normalize", "next", "Handover accepted", "handover"),
    lane("closed", "Closed", "next", "", "closed"),
  ],
};

/** Full: every step a managed project names, for the most to act on and the most to see */
const full: Workflow = {
  id: FULL,
  name: "Full",
  stages: [
    lane("intake", "Intake", "needs", "Fit call held", "intake"),
    lane("discover", "Discover", "needs", "Questions answered, people and systems named", "listen"),
    lane("baseline", "Baseline", "needs", "Starting numbers recorded"),
    lane("options", "Options", "needs", "Options compared, risks named"),
    lane("proposal", "Proposal", "needs", "Proposal published to the client", "propose"),
    lane("decision", "Decision", "needs", "An option approved and signed", "decide"),
    lane("kickoff", "Kickoff", "execution", "Plan, roles, and dates confirmed"),
    lane("build", "Build", "execution", "All milestone tasks done", "build"),
    lane("review", "Review", "execution", "Work reviewed, changes recorded"),
    lane("test", "Test", "observation", "Checks pass", "verify"),
    lane("measure", "Measure", "observation", "Results recorded against the starting numbers"),
    lane("accept", "Accept", "observation", "The client accepts the results"),
    lane("handover", "Hand over", "next", "Handover accepted", "handover"),
    lane("train", "Train", "next", "The people who use it are trained"),
    lane("care", "Care", "next", "Ongoing care, or closed", "care"),
    lane("closeout", "Closeout", "next", "Closeout record issued, lessons noted"),
    lane("closed", "Closed", "next", "", "closed"),
  ],
};

/** The workflows as issued. Established is the default lanes; an organization's own copy is its `stages` */
export const BUILT_IN_WORKFLOWS: readonly Workflow[] = [core, { id: ESTABLISHED, name: "Established", stages: DEFAULT_STAGES }, full];

export const isBuiltIn = (id: string) => BUILT_IN_WORKFLOWS.some((w) => w.id === id);

/** The scheme every organization starts with: Established for everything, as before there were several */
export const DEFAULT_SCHEME: Scheme = { default: ESTABLISHED, types: {} };


type Org = Pick<Tenant, "stages" | "workflows" | "scheme">;

/** Every workflow an organization has: the issued ones (its own copy where it changed one), then its own */
export function workflowsOf(t: Org): Workflow[] {
  const own = new Map((t.workflows ?? []).map((w) => [w.id, w]));
  const issued = BUILT_IN_WORKFLOWS.map((w) => (w.id === ESTABLISHED ? { ...w, stages: t.stages } : (own.get(w.id) ?? w)));
  return [...issued, ...(t.workflows ?? []).filter((w) => !isBuiltIn(w.id))];
}

/** The scheme in force: the organization's, or the one every organization starts with */
export const schemeOf = (t: Org): Scheme => t.scheme ?? DEFAULT_SCHEME;

/** The workflow a project uses: its own, else its type's, else the organization's default, else Established */
export function flowOf(t: Org, p?: Pick<Project, "flow" | "template">): Workflow {
  const all = workflowsOf(t), scheme = schemeOf(t);
  const by = (wid: string | undefined) => (wid ? all.find((w) => w.id === wid) : undefined);
  return by(p?.flow) ?? by(p ? scheme.types[p.template] : undefined) ?? by(scheme.default) ?? by(ESTABLISHED)!;
}

/** A project's lanes */
export const stagesFor = (t: Org, p?: Pick<Project, "flow" | "template">): Stage[] => flowOf(t, p).stages;

/** The first lane that stands for a step */
export const laneAt = <S extends { id: string; step?: Step }>(stages: readonly S[], step: Step) => stages.find((s) => stepOf(s) === step);


/**
 * Where a project in lane `from` belongs among `to`'s lanes: the lane for the same step, else the last
 * shown lane of the same phase at or before a later step's lane, else that phase's first, else the first shown.
 * Used when a project changes workflow, when its lane is removed, and to place every client's work on
 * neon1's own lanes (All clients)
 */
export function placeIn(to: readonly Stage[], from: Stage | undefined): Stage {
  const shown = to.filter((s) => !s.hidden);
  const pool = shown.length ? shown : to;
  if (!from) return pool[0]!;
  const same = pool.find((s) => s.id === from.id && s.layer === from.layer);
  if (same) return same;
  const step = stepOf(from);
  const byStep = step ? pool.find((s) => stepOf(s) === step) : undefined;
  if (byStep) return byStep;
  const phase = pool.filter((s) => s.layer === from.layer && stepOf(s) !== "closed");
  return phase[0] ?? pool.find((s) => s.layer === from.layer) ?? pool[0]!;
}
