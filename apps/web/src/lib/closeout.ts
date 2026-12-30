// apps/web/src/lib/closeout.ts - The record a client keeps when a project ends, built from what the
// project already holds: what was agreed, delivered, accepted, measured, and left open.


import { CareFields, ChangeFields, dollars, invoicedToEnd, isFinished, type DocumentRecord, type Item, type Project, type Stage } from "@1neon/domain";
import type { MemberRow } from "./types.ts";
import { handoffSteps } from "./handover.ts";
import { unpricedLine } from "./report-text.ts";
import { isWork, statusReport, stillOwed, type ReportBudget, type ReportMeasure } from "./status-report.ts";


/** A line with an optional date and person, used for decisions, acceptances, and changes */
export interface CloseoutLine { title: string; at?: string; by?: string; note?: string }

/** The reader-ready facts in a closeout record */
export interface Closeout {
  project: { key: string; name: string; stage: string; closed: boolean; summary?: string; outcome?: string };
  handover?: { at: string; note: string };
  ended?: { at: string; note: string };
  decisions: CloseoutLine[];
  changes: CloseoutLine[];
  accepted: CloseoutLine[];
  /** What the client wrote when one signature accepted several steps: said once, not under each */
  acceptedNote?: string;
  notAccepted: string[];
  measures: ReportMeasure[];
  files: { name: string; phase: string }[];
  care: CloseoutLine[];
  /** There was a care plan, even if nothing of it is left to list */
  carePlanned: boolean;
  open: CloseoutLine[];
  lessons: CloseoutLine[];
  budget?: ReportBudget;
  /** "Final price" once the work is over or invoiced to its end, "Price so far" before */
  priceLabel: string;
  /** What stands under the price: hours logged, and changes it leaves out */
  priceNotes: string[];
}

// Each layer's NEON phase name
const PHASE: Record<string, string> = { needs: "Needs", execution: "Execute", observation: "Observe", next: "Normalize" };

/** A closeout record from the caller's readable project records; it never reads more than the page does */
export function closeout(project: Project, items: Item[], docs: DocumentRecord[], members: MemberRow[], stages: Stage[], today: string): Closeout {
  const report = statusReport(project, items, docs, members, stages, today);
  const names = new Map(members.map((m) => [m.userId, m.name || m.email]));
  const of = (kind: string) => items.filter((i) => i.kind === kind);
  const handoffs = handoffSteps(items);
  const replaced = new Set(of("decision").flatMap((d) => (Array.isArray(d.fields.supersedes) ? (d.fields.supersedes as string[]) : [])));
  const delivered = Boolean(project.handover || project.ended || report.project.closed);
  const accepted = (i: Item) => i.fields.accepted as { name: string; at: string; note?: string } | undefined;
  const taken = handoffs.filter((i) => accepted(i));
  const said = new Set(taken.map((i) => accepted(i)!.note ?? ""));
  const once = taken.length > 1 && said.size === 1 ? [...said][0] || undefined : undefined;
  return {
    project: { key: project.key, name: project.name, stage: report.project.stage, closed: report.project.closed, summary: project.summary || undefined, outcome: project.outcome || undefined },
    handover: project.handover ? { at: project.handover.at, note: project.handover.note ?? "" } : undefined,
    ended: project.ended ? { at: project.ended.at, note: project.ended.note ?? "" } : undefined,
    decisions: of("decision").map((i) => ({ title: i.title, at: String(i.fields.approvedAt ?? i.createdAt), by: String(i.fields.approverName ?? names.get(String(i.fields.approvedBy)) ?? "") || undefined, note: replaced.has(i.id) ? "replaced by a later decision" : i.fields.adds ? "added to the earlier approval" : undefined })),
    changes: of("change").flatMap((i) => {
      const f = ChangeFields.parse(i.fields);
      if (!f.agreed) return [];
      return [{ title: i.title, at: f.agreed.at, by: f.agreed.name, note: [f.time && `Time: ${f.time}`, f.cost ? `Cost: ${f.cost}` : f.amount && `Cost: ${dollars(f.amount * 100)}`].filter(Boolean).join(". ") || undefined }];
    }),
    accepted: taken.map((i) => ({ title: i.title, at: accepted(i)!.at, by: accepted(i)!.name, note: once ? undefined : accepted(i)!.note || undefined })),
    acceptedNote: once,
    notAccepted: handoffs.filter((i) => !accepted(i)).map((i) => i.title),
    measures: report.measures,
    files: docs.filter((d) => d.uploaded || d.state === "ready").map((d) => ({ name: d.name, phase: d.layer ? PHASE[d.layer] ?? "" : "Project" })).sort((a, b) => a.phase.localeCompare(b.phase) || a.name.localeCompare(b.name)),
    care: of("care").filter((i) => !isFinished(i.status)).map((i) => {
      const f = CareFields.safeParse(i.fields);
      const hours = f.success && f.data.hours ? `${f.data.hours} hours a month` : undefined;
      return { title: i.title, at: i.dueDate, note: [hours, i.body].filter(Boolean).join(". ") || undefined };
    }),
    carePlanned: of("care").some((i) => i.status !== "cancelled"),
    open: [
      ...items.filter((i) => isWork(i) && i.kind !== "care" && !isFinished(i.status) && stillOwed(i, delivered)).map((i) => ({ title: i.title, at: i.dueDate, by: i.assigneeId ? names.get(i.assigneeId) : undefined })),
      ...report.risks.map((r) => ({ title: `Risk: ${r.title}`, at: r.dueDate, by: r.owner })),
    ],
    // A retro's title is a prompt ("What went well, what to change"); the record wants what was written under it
    lessons: of("retro").map((i) => ({ title: i.body.trim() || i.title })),
    budget: report.budget,
    priceNotes: [report.budget?.loggedHours ? `${report.budget.loggedHours} ${report.budget.loggedHours === 1 ? "hour" : "hours"} logged` : "", report.budget?.kind === "fixed" && report.budget.unpriced ? unpricedLine(report.budget.unpriced) : ""].filter(Boolean),
    priceLabel: project.ended || report.project.closed || invoicedToEnd(items) ? "Final price" : "Price so far",
  };
}
