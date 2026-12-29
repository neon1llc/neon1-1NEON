// apps/web/src/lib/kinds.ts - The words for each kind of item, apart from the project page so search can use them

import type { ItemKind } from "@1neon/domain";

// Singular and plural labels for each kind of item
export const KIND_LABEL: Record<ItemKind, [string, string]> = {
  request: ["Request", "Requests"],
  discovery: ["Question", "Discovery"],
  asset: ["System or account", "Systems and accounts"],
  requirement: ["Requirement", "Requirements"],
  option: ["Option", "Options"],
  decision: ["Decision", "Decisions"],
  file_request: ["File needed", "Files needed"],
  constraint: ["Constraint or assumption", "Constraints and assumptions"],
  proposal: ["Proposal revision", "Proposal"],
  task: ["Task", "Tasks"],
  milestone: ["Milestone", "Milestones"],
  change: ["Change", "Changes"],
  risk: ["Risk", "Risks"],
  update: ["Update", "Status updates"],
  purchase: ["Purchase", "Purchases"],
  invoice: ["Invoice", "Invoices"],
  payment: ["Payment", "Payments"],
  time: ["Hours entry", "Hours"],
  signoff: ["Outside approval", "Outside approvals"],
  metric: ["Measure", "Measures"],
  check: ["Check", "Checks"],
  incident: ["Incident", "Incidents"],
  handoff: ["Handover step", "Handover checklist"],
  runbook: ["Runbook", "Runbooks"],
  training: ["Training", "Training"],
  care: ["Care item", "Care plan"],
  retro: ["Retro note", "Retrospective"],
};
