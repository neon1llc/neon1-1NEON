// packages/domain/src/pairings.ts - What each project type asks of each lane. neon1 writes a "Done when" for
// every type in every lane of Core, Established, and Full (8 types by 3 workflows), and one line per phase
// that an organization's own lanes fall back to. The issued ones are read and copied, never changed; a copy
// of a blueprint is the organization's to change, and to link to one of its own workflows and a type.


import { KIND_LAYER, StarterKind, type Blueprint, type ItemKind, type Layer, type Stage, type Step, type Tenant, type Workflow } from "./model.ts";
import { isClosed, stepOf, type Project } from "./model.ts";
import { TEMPLATES, isQuickFix, type TemplateItem } from "./defaults.ts";
import { BUILT_IN_WORKFLOWS, CORE, ESTABLISHED, FULL, QUICK_LIST, flowOf, isBuiltIn } from "./workflows.ts";


/** The project types offered: Blank and one for each neon1 service */
export const SERVICE_TYPES = ["blank", "custom_software", "workflow_automation", "cloud_devops_ai", "modernization", "network_systems", "security_readiness", "tech_support"] as const;
export type ServiceType = (typeof SERVICE_TYPES)[number];

// Earlier type IDs, and the quick-fix job size, read the guidance of the service they belong to
const SERVICE_OF: Record<string, ServiceType> = { cloud_migration: "cloud_devops_ai", ai_assistant: "cloud_devops_ai", personal_tech: "tech_support", quick_fix: "tech_support" };
export const serviceOf = (template: string): ServiceType => SERVICE_OF[template] ?? ((SERVICE_TYPES as readonly string[]).includes(template) ? (template as ServiceType) : "blank");

/** One type's guidance: a line per phase (Core, and any lane of an organization's own), and a line per lane of Full */
interface Guide { phases: Record<Layer, string>; lanes: Record<string, string> }

// Established's lanes read Full's line for the same step
const ESTABLISHED_READS: Record<string, string> = { intake: "intake", listen: "discover", propose: "proposal", decide: "decision", build: "build", verify: "test", handover: "handover", care: "care" };
const STEP_READS: Partial<Record<Step, string>> = { intake: "intake", listen: "discover", propose: "proposal", decide: "decision", build: "build", verify: "test", handover: "handover", care: "care" };

// What each service type looks like at each phase and lane
const GUIDES: Record<Exclude<ServiceType, "blank">, Guide> = {
  custom_software: {
    phases: {
      needs: "Who uses it, what it reads and writes, and one option approved",
      execution: "Built in slices, each shown working to the people who'll use it",
      observation: "Tested with real work, minutes per task recorded",
      next: "Code, accounts, and docs in the client's name, users trained",
    },
    lanes: {
      intake: "The job no product covers is named",
      discover: "Users, their tasks, and the systems it touches listed",
      baseline: "Minutes per task today recorded",
      options: "Build, buy, and extend compared, with cost to run each",
      proposal: "Scope, first slice, and price published",
      decision: "An option approved and signed",
      kickoff: "Repository, environments, and the first slice's date agreed",
      build: "Each slice shown working, tests and monitoring in place",
      review: "Code reviewed, changes from the demo recorded",
      test: "The people who'll use it finish real work without a workaround",
      measure: "Minutes per task recorded against the start",
      accept: "The client accepts what was built",
      handover: "Code, accounts, and admin access in the client's name",
      train: "Users trained, a runbook for whoever maintains it",
      care: "Updates and fixes on a schedule, or closed",
      closeout: "Closeout record issued, backlog handed over",
    },
  },
  workflow_automation: {
    phases: {
      needs: "The manual process mapped, its time measured, and one option approved",
      execution: "The process runs in the system beside the old way",
      observation: "Turnaround and staff minutes recorded, exceptions caught",
      next: "The old way retired, owners trained, exceptions have an owner",
    },
    lanes: {
      intake: "The process and who feels it are named",
      discover: "Every step, inbox, and tool the process touches mapped",
      baseline: "Turnaround and staff minutes per item recorded",
      options: "Automate, simplify, and leave alone compared",
      proposal: "The new flow, its exceptions, and price published",
      decision: "An option approved and signed",
      kickoff: "Access to each tool granted, a pilot group named",
      build: "The flow runs end to end on test items",
      review: "Exceptions and edge cases walked with the people who do the work",
      test: "A week of real items through, nothing retyped",
      measure: "Turnaround and minutes per item recorded against the start",
      accept: "The client accepts the new flow",
      handover: "Automations and accounts in the client's name",
      train: "Staff trained, and they know where exceptions go",
      care: "Runs watched and adjusted, or closed",
      closeout: "The old way retired, closeout record issued",
    },
  },
  cloud_devops_ai: {
    phases: {
      needs: "What runs where, what it costs, and one option approved",
      execution: "Moved or built in stages, each with a way back",
      observation: "Cost, uptime, and a restore checked against the start",
      next: "Accounts, pipeline, and runbook owned by the client",
    },
    lanes: {
      intake: "The system, the pain, and any deadline are named",
      discover: "Servers, services, data, and who may see it listed",
      baseline: "Monthly cost, downtime, and deploy time recorded",
      options: "Rehost, rebuild, and managed service compared, with monthly cost",
      proposal: "Target design, stages, and rollback published",
      decision: "An option approved and signed",
      kickoff: "Accounts, access, and a change window agreed",
      build: "Each stage live through the pipeline, infrastructure in code",
      review: "Security and cost reviewed, changes recorded",
      test: "Backups restored once, rollback rehearsed, answers cite sources",
      measure: "Cost, downtime, and accuracy recorded against the start",
      accept: "The client accepts the running system",
      handover: "Accounts, billing, and admin access in the client's name",
      train: "The team can deploy, roll back, and read the alerts",
      care: "Patching, cost review, and alerts on a schedule, or closed",
      closeout: "Old hosts retired, closeout record issued",
    },
  },
  modernization: {
    phases: {
      needs: "The old system, what depends on it, and one option approved",
      execution: "Replaced part by part while daily work keeps running",
      observation: "Old and new results compared on the same work",
      next: "The old system retired, knowledge written down",
    },
    lanes: {
      intake: "The system and what is failing are named",
      discover: "What depends on it and who knows it listed",
      baseline: "Hours a month spent keeping it running recorded",
      options: "Repair, upgrade, migrate, and rebuild compared",
      proposal: "The order of the switch and its rollback published",
      decision: "An option approved and signed",
      kickoff: "A copy to work on, a freeze window, and dates agreed",
      build: "Each part switched with the old one still available",
      review: "Data carried over checked, changes recorded",
      test: "Old and new give the same results on the same work",
      measure: "Upkeep hours recorded against the start",
      accept: "The client accepts the new system",
      handover: "Access and licenses in the client's name",
      train: "Users trained on what changed",
      care: "Updates on a schedule, or closed",
      closeout: "The old system retired and archived, closeout record issued",
    },
  },
  network_systems: {
    phases: {
      needs: "Sites, devices, and what must stay separate, and one option approved",
      execution: "Installed site by site with a diagram that matches",
      observation: "Failover tested, outages counted",
      next: "Diagram, passwords, and vendor contacts with the client",
    },
    lanes: {
      intake: "The sites and the trouble are named",
      discover: "Sites, devices, and what connects to what listed",
      baseline: "Outages per quarter and coverage gaps recorded",
      options: "Layouts and equipment compared, with cost",
      proposal: "Design, parts list, and install dates published",
      decision: "An option approved and signed",
      kickoff: "Equipment ordered, site access and downtime windows agreed",
      build: "Each site installed, guest and device traffic separated",
      review: "The diagram matches what is installed",
      test: "Failover or restore tested once, separation checked",
      measure: "Outages and coverage recorded against the start",
      accept: "The client accepts the network",
      handover: "Diagram, admin passwords, and vendor contacts handed over",
      train: "Someone on site can restart and check it",
      care: "Firmware and monitoring on a schedule, or closed",
      closeout: "Old equipment removed, closeout record issued",
    },
  },
  security_readiness: {
    phases: {
      needs: "Systems in scope, the standard to meet, and one option approved",
      execution: "Controls put in place, each with evidence",
      observation: "Findings closed or accepted in writing",
      next: "Policies owned, reviews on the calendar, people trained",
    },
    lanes: {
      intake: "The review or standard and its date are named",
      discover: "Systems in scope and who administers them listed",
      baseline: "Open high and critical findings counted",
      options: "What to fix first, compared by risk and effort",
      proposal: "The control plan and its evidence list published",
      decision: "An option approved and signed",
      kickoff: "Owners named for each control, evidence folder set up",
      build: "MFA, access, logging, and backups in place with evidence",
      review: "Access reviewed, exceptions recorded",
      test: "Controls tested, a phishing exercise run",
      measure: "Open findings recorded against the start",
      accept: "Remaining risks accepted in writing",
      handover: "Policies and evidence owned by the client",
      train: "Everyone has taken awareness training",
      care: "Access reviews and exercises on the calendar, or closed",
      closeout: "Ready for the auditor, closeout record issued",
    },
  },
  tech_support: {
    phases: {
      needs: "What's wrong in your own words, and a quote approved",
      execution: "Fixed, with what was changed written down",
      observation: "You confirm it works",
      next: "Written steps left behind",
    },
    lanes: {
      intake: "What's not working is described",
      discover: "Devices and accounts involved listed",
      baseline: "How often it happens noted",
      options: "Fix, replace, and work around compared",
      proposal: "A quote with hours and price sent",
      decision: "The quote approved",
      kickoff: "A time and access agreed",
      build: "Fixed, changes written down",
      review: "Nothing else was disturbed",
      test: "You confirm it works",
      measure: "It stays fixed for a week",
      accept: "You accept the work",
      handover: "Written steps and passwords left with you",
      train: "You can do the everyday part yourself",
      care: "Checked in on, or closed",
      closeout: "Invoice settled, record issued",
    },
  },
};


/** neon1's line for a type in a lane, if it wrote one: by lane in the issued workflows, by step or phase in any other */
export function issuedGuide(flow: Pick<Workflow, "id">, lane: Stage, template: string): string | undefined {
  const type = serviceOf(template);
  if (type === "blank" || stepOf(lane) === "closed") return undefined;
  // A quick list has one line of its own, whatever the type
  if (flow.id === QUICK_LIST) return undefined;
  const g = GUIDES[type];
  if (flow.id === FULL && g.lanes[lane.id]) return g.lanes[lane.id];
  if (flow.id === ESTABLISHED && ESTABLISHED_READS[lane.id]) return g.lanes[ESTABLISHED_READS[lane.id]!];
  if (flow.id === CORE) return g.phases[lane.layer];
  const step = stepOf(lane);
  return (step && STEP_READS[step] ? g.lanes[STEP_READS[step]!] : undefined) ?? g.phases[lane.layer];
}

/**
 * A lane's "Done when" for a project of this type. In a workflow issued with 1NEON it is neon1's line for
 * the pairing. In an organization's own it is the line of the blueprint it linked there, else what it wrote
 * on the lane itself, else neon1's line for the step or phase
 */
export function guideFor(t: Pick<Tenant, "blueprints">, flow: Workflow, lane: Stage, template: string): string {
  if (isBuiltIn(flow.id)) return issuedGuide(flow, lane, template) ?? lane.exit;
  const own = blueprintFor(t, flow.id, template)?.lines[lane.id];
  if (own !== undefined) return own;
  // A line copied unchanged from an issued lane says nothing of the organization's own
  const written = lane.exit !== "" && !BUILT_IN_WORKFLOWS.some((w) => w.stages.some((s) => s.id === lane.id && s.exit === lane.exit));
  return written ? lane.exit : (issuedGuide(flow, lane, template) ?? lane.exit);
}

/** The organization's blueprint for a type in one of its own workflows, if it linked one */
export const blueprintFor = (t: Pick<Tenant, "blueprints">, flowId: string, template: string): Blueprint | undefined => t.blueprints?.find((m) => m.flow === flowId && m.type === serviceOf(template));

/** Every open lane's line for a type in a workflow, by lane ID: what a copy of the blueprint starts with */
export const linesOf = (t: Pick<Tenant, "blueprints">, flow: Workflow, template: string): Record<string, string> => Object.fromEntries(flow.stages.filter((s) => stepOf(s) !== "closed").map((s) => [s.id, guideFor(t, flow, s, template)]));


// The step each kind of starter is due in; Full has a lane of its own for starting numbers
const KIND_DUE: Partial<Record<ItemKind, Step>> = { discovery: "listen", asset: "listen", requirement: "listen", metric: "listen", check: "verify", handoff: "handover" };

/** The lane a type's starter is due in: the lane for its step, else the first lane of its phase */
export function dueLane(flow: Workflow, item: Pick<TemplateItem, "kind">): Stage | undefined {
  if (flow.id === FULL && item.kind === "metric") return flow.stages.find((s) => s.id === "baseline");
  const step = KIND_DUE[item.kind];
  return (step ? flow.stages.find((s) => stepOf(s) === step) : undefined) ?? flow.stages.find((s) => s.layer === KIND_LAYER[item.kind] && stepOf(s) !== "closed");
}

/** A type's starters due in each lane of a workflow, by lane ID */
export function startersBy(flow: Workflow, template: string): Map<string, string[]> {
  const out = new Map<string, string[]>();
  for (const item of TEMPLATES.find((t) => t.id === template)?.items ?? []) {
    const lane = dueLane(flow, item);
    if (lane) out.set(lane.id, [...(out.get(lane.id) ?? []), item.title]);
  }
  return out;
}


/** A project's lanes, each with the "Done when" its type asks of it */
export function stagesFor(t: Pick<Tenant, "stages" | "workflows" | "scheme" | "blueprints">, p?: { flow?: string; template: string }): Stage[] {
  const flow = flowOf(t, p);
  if (!p || serviceOf(p.template) === "blank") return flow.stages;
  return flow.stages.map((s) => { const exit = guideFor(t, flow, s, p.template); return exit === s.exit ? s : { ...s, exit }; });
}


// Item kinds a starter may be
const STARTER_KINDS: readonly string[] = StarterKind.options;

/** A type's starters in a workflow, each under the lane where it is due: what a copy of the blueprint starts with */
export function startersOf(t: Pick<Tenant, "blueprints">, flow: Workflow, template: string): NonNullable<Blueprint["starters"]> {
  const own = blueprintFor(t, flow.id, template)?.starters;
  if (own && !isBuiltIn(flow.id)) return own;
  const items = TEMPLATES.find((x) => x.id === serviceOf(template))?.items ?? [];
  return items.filter((i) => STARTER_KINDS.includes(i.kind)).flatMap((i) => { const lane = dueLane(flow, i); return lane ? [{ lane: lane.id, kind: i.kind as StarterKind, title: i.title, ...(i.fields ? { fields: i.fields } : {}) }] : []; });
}

/**
 * What a new project starts with: its type's items, with the questions, systems, requirements, measures,
 * checks, and handover steps replaced by the linked blueprint's when it has its own
 */
export function starterItems(t: Pick<Tenant, "stages" | "workflows" | "scheme" | "blueprints">, p: { flow?: string; template: string }): TemplateItem[] {
  const items = TEMPLATES.find((x) => x.id === p.template)?.items ?? [];
  const flow = flowOf(t, p);
  const own = isBuiltIn(flow.id) ? undefined : blueprintFor(t, flow.id, p.template)?.starters;
  if (!own || p.template === "blank") return items;
  // In the lanes' order, so a project reads from its first lane to its last
  const at = new Map(flow.stages.map((s, i) => [s.id, i]));
  const mine = [...own].sort((a, b) => (at.get(a.lane) ?? 99) - (at.get(b.lane) ?? 99)).map((s): TemplateItem => ({ kind: s.kind, title: s.title, ...(s.fields ? { fields: s.fields } : {}) }));
  return [...mine, ...items.filter((i) => !STARTER_KINDS.includes(i.kind))];
}


/**
 * Why a quick fix can't grow into a full project now, in words, or undefined when it can. It grows in
 * place: same key, items, quote, signature, hours, and history. A finished, closed, ended, or archived
 * one doesn't: more work after the fix is accepted is a new project
 */
export function growRefusal(p: Pick<Project, "template" | "stageId" | "archived" | "ended">, items: readonly { kind: string; fields: Record<string, unknown> }[], stages: readonly Stage[]): string | undefined {
  if (!isQuickFix(p)) return "Only a quick fix grows into a project.";
  if (p.archived) return "This quick fix is archived. Unarchive it first.";
  if (p.ended) return "This quick fix has ended. Start a new project for more work.";
  if (isClosed(stages, p.stageId)) return "This quick fix is closed. Start a new project for more work.";
  if (items.some((i) => i.kind === "handoff" && i.fields.accepted)) return "The client accepted the fix. Start a new project for more work.";
  return undefined;
}
