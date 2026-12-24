// packages/domain/src/workflows.ts - An organization's workflows: the four issued with 1NEON, its own,
// which one a project uses, and where a project lands when its lanes change.


import { DEFAULT_STAGES } from "./defaults.ts";
import { stepOf, type Layer, type Project, type Scheme, type Stage, type Step, type Tenant, type Workflow } from "./model.ts";


/** The IDs of the workflows issued with 1NEON */
export const CORE = "core";
export const ESTABLISHED = "established";
export const FULL = "full";
export const QUICK_LIST = "quick_list";

// A visible lane in a built-in workflow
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
    lane("build", "Build", "execution", "All planned work done", "build"),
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

/** Quick list: one open lane and Done, for small jobs and checklists that need no phases. Like Todoist's or
 * Basecamp's to-do list, the work is a list of tasks in Work and the project is done when they are */
const quick: Workflow = {
  id: QUICK_LIST,
  name: "Quick list",
  stages: [lane("todo", "To do", "execution", "Everything on the list is done", "build"), lane("done", "Done", "next", "", "closed")],
};

/** The workflows issued with 1NEON. They can be read and copied, never changed */
export const BUILT_IN_WORKFLOWS: readonly Workflow[] = [core, { id: ESTABLISHED, name: "Established", stages: DEFAULT_STAGES }, full, quick];

// Built-in workflows can't be changed
export const isBuiltIn = (id: string) => BUILT_IN_WORKFLOWS.some((w) => w.id === id);

/** The scheme every organization starts with: Established for everything */
export const DEFAULT_SCHEME: Scheme = { default: ESTABLISHED, types: {} };

/** The workflow that holds lanes an organization changed before there were several: its `stages` */
export const OWN = "w_own";

/** The name that workflow takes until the organization renames it */
export const OWN_NAME = "Custom";

// An organization's workflow settings; its own lanes are any stages that differ from the default
type Org = Pick<Tenant, "stages" | "workflows" | "scheme">;
const hasOwn = (t: Org) => JSON.stringify(t.stages) !== JSON.stringify(DEFAULT_STAGES);

/** Every workflow an organization has: the issued ones, then its own */
export function workflowsOf(t: Org): Workflow[] {
  const mine = (t.workflows ?? []).filter((w) => !isBuiltIn(w.id) && w.id !== OWN);
  // "Custom" until renamed; the earlier default "Your lanes" read as a label, so a stored one reads as "Custom" too
  const named = t.workflows?.find((w) => w.id === OWN)?.name;
  const own = hasOwn(t) ? [{ id: OWN, name: named && named !== "Your lanes" ? named : OWN_NAME, stages: t.stages }] : [];
  return [...BUILT_IN_WORKFLOWS, ...own, ...mine];
}

/** The scheme in force: the organization's, else its changed lanes for everything, else Established */
export const schemeOf = (t: Org): Scheme => t.scheme ?? (hasOwn(t) ? { default: OWN, types: {} } : DEFAULT_SCHEME);

/** The workflow a project uses: its own, else its type's, else the organization's default, else Established */
export function flowOf(t: Org, p?: Pick<Project, "flow" | "template">): Workflow {
  const all = workflowsOf(t), scheme = schemeOf(t);
  const by = (wid: string | undefined) => (wid ? all.find((w) => w.id === wid) : undefined);
  return by(p?.flow) ?? by(p ? scheme.types[p.template] : undefined) ?? by(scheme.default) ?? by(ESTABLISHED)!;
}

/** The first lane that stands for a step */
export const laneAt = <S extends { id: string; step?: Step }>(stages: readonly S[], step: Step) => stages.find((s) => stepOf(s) === step);


/**
 * Where a project in lane `from` belongs among `to`'s lanes: the lane for the same step, else the last
 * shown lane of the same phase at or before a later step's lane, else that phase's first, else the first shown.
 * Open work never lands in the closing lane.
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
  if (phase[0]) return phase[0];
  const sameLayer = pool.find((s) => s.layer === from.layer);
  // Only closed work lands in the closing lane: open work takes the last lane before it
  if (sameLayer && step !== "closed") return pool.filter((s) => stepOf(s) !== "closed").at(-1) ?? sameLayer;
  return sameLayer ?? pool[0]!;
}
