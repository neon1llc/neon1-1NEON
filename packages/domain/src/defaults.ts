// packages/domain/src/defaults.ts - Defaults every new organization and project starts from:
// stages, names, and templates.


import type { ItemKind, Stage } from "./model.ts";


/** Default workflow: the neon1 lifecycle, each stage tied to one layer */
export const DEFAULT_STAGES: Stage[] = [
  { id: "intake", name: "Intake", layer: "needs", exit: "Fit call held", hidden: false },
  { id: "listen", name: "Listen", layer: "needs", exit: "Discovery complete, baseline metrics recorded", hidden: false },
  { id: "propose", name: "Propose", layer: "needs", exit: "Options published to the client", hidden: false },
  { id: "decide", name: "Decide", layer: "needs", exit: "An option approved", hidden: false },
  { id: "build", name: "Build", layer: "execution", exit: "All planned work done", wipLimit: 3, hidden: false },
  { id: "verify", name: "Verify", layer: "observation", exit: "Checks pass, after metrics recorded", hidden: false },
  { id: "handover", name: "Hand over", layer: "next", exit: "Handover accepted", hidden: false },
  { id: "care", name: "Care", layer: "next", exit: "Ongoing care, or closed", hidden: false },
  { id: "closed", name: "Closed", layer: "next", exit: "", hidden: false },
];


// Display names. The two N layers share a letter, so badges also use color. Normalize keeps the
// key "next" from when the layer had that name, so stored records need no migration
export const LAYER_NAMES = {
  needs: "Needs",
  execution: "Execute",
  observation: "Observe",
  next: "Normalize",
} as const;


// One letter per layer for badges
export const LAYER_LETTER = { needs: "N", execution: "E", observation: "O", next: "N" } as const;



/** An item a template adds to a new project */
export interface TemplateItem {
  kind: ItemKind;
  title: string;
  body?: string;
  fields?: Record<string, unknown>;
  // The status it starts in, when the kind's usual one won't do (an option starts as a draft)
  status?: string;
}


/** A project template: key prefix for project keys and the items it starts with */
export interface Template {
  id: string;
  name: string;
  keyPrefix: string;
  summary: string;
  // How much the path asks of everyone, 1 (a quick job) to 4 (many moving parts). The gallery sorts by it
  level: 1 | 2 | 3 | 4;
  items: TemplateItem[];
  // An earlier type: its projects keep working, and new projects aren't offered it
  legacy?: true;
}


// Discovery questions and the handoff checklist every real project needs. The wizard already asks
// for one real example, so it isn't repeated here
const common: TemplateItem[] = [
  { kind: "discovery", title: "Who does this work, and how often?" },
  { kind: "discovery", title: "What would 'better' look like in three months?" },
  { kind: "handoff", title: "Accounts are in the client's name" },
  { kind: "handoff", title: "Admin access transferred to the client" },
  { kind: "handoff", title: "Docs delivered and walked through" },
  { kind: "handoff", title: "The people who use it are trained on it" },
  { kind: "handoff", title: "Older tools it replaces retired or merged, and leftovers cleaned up" },
  { kind: "handoff", title: "neon1 access reduced or removed" },
];


// --- Quick fix ------------------------------------------------------------------------
// A small job of a few hours on the same model as any project: one option shaped as a quote, nothing
// up front, and one handover step. The client still signs the quote (a decision with its terms copied
// in) and accepts the step, so the invoice, audit, and hashes work exactly as they do for a full project.
// Only the words and the screens are lighter. No new kinds or fields: it's a template and a label


/** The template ID that marks a project as a quick fix */
export const QUICK_FIX = "quick_fix";

/** Is this project a quick fix? (its template, set when it was made, never changes) */
export const isQuickFix = (p: { template?: string } | undefined) => p?.template === QUICK_FIX;

/** Does this project run as a Workbench (one shared page, open until done) rather than NEON's stages? */
export const isBench = (p: { workflow?: string } | undefined) => p?.workflow === "bench";

/** Where a Workbench sits on the board: the first shown stage of agreed work (Build by default) */
export const benchStage = <S extends { hidden: boolean; layer: string }>(stages: S[]) =>
  stages.find((s) => !s.hidden && s.layer === "execution") ?? stages.find((s) => !s.hidden) ?? stages[0]!;

/** The usual range of hours a quick fix is quoted at, before neon1 changes it */
export const QUICK_FIX_HOURS = { low: 2, high: 5 } as const;

/** The most hours a quick fix may be quoted at; more than that is a project with its own proposal */
export const QUICK_FIX_MAX_HOURS = 24;

// The quick fix template, listed after the full-project ones in the gallery
const quickFix: Template = {
  id: QUICK_FIX,
  name: "Quick fix",
  keyPrefix: "FIX",
  level: 1,
  summary: "A small job of a few hours: one quote, one signature, and one invoice once it's accepted and reviewed.",
  items: [
    // The quote: an hourly estimate capped at its high end until neon1 sets the rate (or a fixed price)
    // in Quote and issue. Nothing up front, so approving drafts no deposit
    {
      kind: "option",
      title: "The fix",
      status: "draft",
      fields: { pricing: "estimate", hoursLow: QUICK_FIX_HOURS.low, hoursHigh: QUICK_FIX_HOURS.high, hours: `${QUICK_FIX_HOURS.low} to ${QUICK_FIX_HOURS.high} hours`, depositPercent: 0, recommended: true },
    },
    // Accepting this one step closes the work and drafts the final invoice
    { kind: "handoff", title: "Fixed and shown working" },
  ],
};


/** The template gallery shown in the New project wizard */
export const TEMPLATES: Template[] = [
  {
    id: "blank",
    name: "Blank",
    keyPrefix: "PRJ",
    level: 2,
    summary: "Start empty and add what you need.",
    items: [],
  },
  {
    id: "cloud_migration",
    legacy: true,
    name: "Cloud migration",
    keyPrefix: "MIG",
    level: 4,
    summary: "Move servers, apps, and files to the cloud without a rewrite.",
    items: [
      ...common,
      { kind: "asset", title: "Servers and what runs on them" },
      { kind: "asset", title: "Where the files and backups live" },
      { kind: "requirement", title: "Daily work keeps running during the move", fields: { priority: "must" } },
      { kind: "metric", title: "Monthly infrastructure cost", fields: { category: "cost", unit: "$", direction: "down" } },
      { kind: "metric", title: "Unplanned downtime per month", fields: { category: "reliability", unit: "hours", direction: "down" } },
      { kind: "check", title: "Backups restored once as a test" },
    ],
  },
  {
    id: "workflow_automation",
    name: "Workflow automation",
    keyPrefix: "FLOW",
    level: 3,
    summary: "Take a manual process out of the inbox and into a system.",
    items: [
      ...common,
      { kind: "asset", title: "Tools and inboxes the process touches" },
      { kind: "requirement", title: "Nothing is retyped twice", fields: { priority: "must" } },
      { kind: "metric", title: "Turnaround time", fields: { category: "performance", unit: "hours", direction: "down" } },
      { kind: "metric", title: "Minutes of staff time per item", fields: { category: "performance", unit: "min", direction: "down" } },
    ],
  },
  {
    id: "custom_software",
    name: "Custom software",
    keyPrefix: "APP",
    level: 4,
    summary: "An app, portal, internal tool, or API that no product covers, tested and monitored.",
    items: [
      ...common,
      { kind: "asset", title: "Systems and data it reads from or writes to" },
      { kind: "requirement", title: "The people who use it can do the job without a workaround", fields: { priority: "must" } },
      { kind: "metric", title: "Minutes per task", fields: { category: "performance", unit: "min", direction: "down" } },
      { kind: "check", title: "Tested with real work by the people who'll use it" },
    ],
  },
  {
    id: "cloud_devops_ai",
    name: "Cloud, DevOps, and AI",
    keyPrefix: "CLD",
    level: 4,
    summary: "Cloud moves and builds, pipelines and infrastructure in code, and AI that answers from your own documents.",
    items: [
      ...common,
      { kind: "asset", title: "Servers, services, and what runs on them" },
      { kind: "asset", title: "Where the data and backups live, and who may see them" },
      { kind: "requirement", title: "Daily work keeps running during the change", fields: { priority: "must" } },
      { kind: "metric", title: "Monthly infrastructure cost", fields: { category: "cost", unit: "$", direction: "down" } },
      { kind: "metric", title: "Unplanned downtime per month", fields: { category: "reliability", unit: "hours", direction: "down" } },
      { kind: "check", title: "Backups restored once as a test" },
      { kind: "check", title: "Rollback rehearsed" },
    ],
  },
  {
    id: "modernization",
    name: "Modernization",
    keyPrefix: "MOD",
    level: 4,
    summary: "Rebuild, migrate, upgrade, or repair an existing system, from a redesign to a targeted fix.",
    items: [
      ...common,
      { kind: "asset", title: "Older systems, what depends on them, and who knows them" },
      { kind: "requirement", title: "Nothing in daily use stops during the switch", fields: { priority: "must" } },
      { kind: "metric", title: "Hours a month spent keeping the old system running", fields: { category: "cost", unit: "hours", direction: "down" } },
      { kind: "check", title: "Old and new results compared on the same work" },
    ],
  },
  {
    id: "network_systems",
    name: "Networks, connected devices, and IoT",
    keyPrefix: "NET",
    level: 3,
    summary: "Design a network or connected devices that stay reliable, separated, and documented.",
    items: [
      ...common,
      { kind: "asset", title: "Sites, devices, and what connects to what" },
      { kind: "requirement", title: "Guest and device traffic can't reach business systems", fields: { priority: "must" } },
      { kind: "metric", title: "Unplanned outages per quarter", fields: { category: "reliability", unit: "outages", direction: "down" } },
      { kind: "check", title: "Failover or restore tested once" },
    ],
  },
  {
    id: "ai_assistant",
    legacy: true,
    name: "AI assistant",
    keyPrefix: "AI",
    level: 3,
    summary: "Answers from your own approved documents, with sources.",
    items: [
      ...common,
      { kind: "asset", title: "Document sources and who may see them" },
      { kind: "requirement", title: "Answers cite their source and say when they don't know", fields: { priority: "must" } },
      { kind: "metric", title: "Median time to find an answer", fields: { category: "performance", unit: "s", direction: "down" } },
      { kind: "metric", title: "Answers judged correct", fields: { category: "performance", unit: "%", direction: "up" } },
    ],
  },
  {
    id: "security_readiness",
    name: "Security readiness and awareness",
    keyPrefix: "SEC",
    level: 4,
    summary: "Get ready for SOC 2 or a security review, and help people spot phishing.",
    items: [
      ...common,
      { kind: "asset", title: "Systems in scope" },
      { kind: "requirement", title: "MFA on every admin account", fields: { priority: "must" } },
      { kind: "metric", title: "Open findings (high and critical)", fields: { category: "security", unit: "findings", direction: "down" } },
      { kind: "check", title: "Access review" },
    ],
  },
  {
    id: "personal_tech",
    legacy: true,
    name: "Personal or home tech",
    keyPrefix: "HOME",
    level: 2,
    summary: "Devices, accounts, network, and staying safe online.",
    items: [
      { kind: "discovery", title: "What's not working, in your own words" },
      { kind: "asset", title: "Devices and accounts involved" },
      { kind: "handoff", title: "Written steps left behind" },
    ],
  },
  {
    id: "tech_support",
    name: "General tech support",
    keyPrefix: "SUP",
    level: 2,
    summary: "Devices, accounts, networks, and staying safe online, at work or at home.",
    items: [
      { kind: "discovery", title: "What's not working, in your own words" },
      { kind: "asset", title: "Devices and accounts involved" },
      { kind: "check", title: "You confirm it works" },
      { kind: "handoff", title: "Written steps left behind" },
    ],
  },
  quickFix,
];


// Titles templates give their systems
const SEEDED_SYSTEMS = new Set(TEMPLATES.flatMap((t) => t.items.filter((i) => i.kind === "asset").map((i) => i.title)));

/** A template system nobody filled in: still under its seeded title, unassigned, and never finished */
export const isPlaceholderSystem = (i: { title: string; assigneeId?: string; status: string }) => SEEDED_SYSTEMS.has(i.title) && !i.assigneeId && i.status !== "done";

/** The template with this ID, or Blank for unknown IDs */
export function templateById(id: string): Template {
  return TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0]!;
}
