// apps/web/src/lib/kickoff.ts - What a project needs settled before the work starts, read from its own records.


import type { Item, Project } from "@1neon/domain";


/** One kickoff line: what should be true, whether it is, and where to settle it (a lens or layer slug) */
export interface KickoffStep { id: string; label: string; done: boolean; to: string }

/**
 * The kickoff checklist. Nothing here is ticked by hand: each line reads a record the project already
 * keeps, so the list can't drift from the project. It is offered once an option is approved and goes
 * away when every line is true.
 */
export function kickoff(project: Project, items: Item[]): KickoffStep[] {
  const dated = (kind: string) => items.some((i) => i.kind === kind && i.dueDate);
  return [
    { id: "outcome", label: "What will be true when it's done is written", done: Boolean(project.outcome.trim()), to: "overview" },
    { id: "decider", label: "A decision maker is named", done: project.people.some((x) => x.role === "decision_maker"), to: "overview#people" },
    { id: "target", label: "A target date is set", done: Boolean(project.targetDate), to: "overview" },
    { id: "milestone", label: "The first milestone has a date", done: dated("milestone"), to: "execute" },
    { id: "risk", label: "The first risk is written down", done: items.some((i) => i.kind === "risk"), to: "execute" },
    { id: "update", label: "The first update is posted", done: items.some((i) => i.kind === "update"), to: "updates#status" },
  ];
}

/** Whether to offer the checklist: an approved option, the build not yet behind it (`past`: the project has
 * moved on to results, care, or closed, where a kickoff line would only nag), and a line still open */
export function kickoffOpen(steps: KickoffStep[], items: Item[], past: boolean) {
  return !past && items.some((i) => i.kind === "decision") && steps.some((s) => !s.done);
}
