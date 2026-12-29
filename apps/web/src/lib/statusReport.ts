// apps/web/src/lib/statusReport.ts - A printable view of the project's current state, summarized
// from the same records its readers already see.

import {
  netCents,
  changeNeedsApproval,
  BURN_RANK,
  currentDecision,
  phases,
  replacedBy,
  dollars,
  hoursBurn,
  burnLine,
  hoursLogged,
  hoursStanding,
  InvoiceFields,
  invoiceState,
  invoiceTotal,
  isClosed,
  MetricFields,
  isFinished,
  lateItems,
  metricReached,
  undisputedOn,
  priceOf,
  workPrice,
  RECORD_KINDS,
  type DocumentRecord,
  type Item,
  type Project,
  type Stage,
} from "@1neon/domain";
import { handoffSteps } from "./handover.ts";
import type { MemberRow } from "./types.ts";


/** A work item shown in a report section */
export interface ReportWork {
  title: string;
  dueDate?: string;
  /** When finished work was finished, when that was recorded */
  doneAt?: string;
  owner?: string;
}

/** An outcome measure with values kept in its own unit */
export interface ReportMeasure {
  title: string;
  unit: string;
  baseline?: number;
  latest?: number;
  target?: number;
  reached?: boolean;
}

/** Approved price with the changes agreed since, what the work came to in the end, and recorded work, without copying the underlying billing records */
export type ReportBudget =
  | { kind: "estimate"; loggedHours: number; lowHours: number; highHours: number; earnedCents: number; finalCents: number; lowCents: number; highCents: number; burn?: { state: "ok" | "near" | "at"; line?: string } }
  | { kind: "fixed"; loggedHours: number; totalCents: number; finalCents: number; invoicedCents: number; paidCents: number; unpriced?: number };

/** One invoice payment the client can act on */
export interface ReportInvoice {
  title: string;
  dueDate: string;
  amount: string;
  state: string;
}

/** The reader-ready facts in a project's status report */
export interface StatusReport {
  project: { key: string; name: string; phase: string; stage: string; daysInStage: number; closed: boolean; summary?: string; outcome?: string; targetDate?: string };
  health: { value: string; assessedBy: string; assessedAt?: string };
  /** Set once the project is closed or ended: its last health is no longer a live reading */
  over?: { word: "Closed" | "Ended"; at: string };
  latestUpdate?: { title: string; body?: string; health?: string; at: string; by?: string };
  done: ReportWork[];
  /** Open work whose date has passed, kept apart from what's still ahead */
  pastDue: ReportWork[];
  next: ReportWork[];
  needs: {
    options: string[];
    files: string[];
    signoffs: string[];
    changes: string[];
    purchases: string[];
    invoices: ReportInvoice[];
    waitingOnYou?: string;
  };
  blocked: ReportWork[];
  changes: ReportWork[];
  risks: ReportRisk[];
  measures: ReportMeasure[];
  budget?: ReportBudget;
}


/** How near the hours are to the high end, and the one line that says so when it needs saying */
function burnOf(terms: Parameters<typeof hoursBurn>[0], items: Parameters<typeof hoursBurn>[1]) {
  const b = hoursBurn(terms, items);
  return b ? { state: b.state, line: burnLine(b) } : undefined;
}


/** An open risk: its rating in one word, and what's being done about it */
export interface ReportRisk { title: string; rating: string; mitigation: string; dueDate?: string; owner?: string }


// Kinds that aren't work, and the names a status report uses
const WORK_EXCLUSIONS = new Set(["option", "metric", "purchase", "risk"]);
const LAYER_NAMES: Record<string, string> = { needs: "Needs", execution: "Execute", observation: "Observe", next: "Normalize" };
const HEALTH_NAMES: Record<string, string> = { on_track: "On track", at_risk: "At risk", off_track: "Off track", not_started: "Not assessed" };


/** A date-only distance that does not change across daylight-saving boundaries */
function daysBetween(from: string, to: string) {
  const a = Date.parse(`${from.slice(0, 10)}T00:00:00Z`);
  const b = Date.parse(`${to.slice(0, 10)}T00:00:00Z`);
  return Number.isFinite(a) && Number.isFinite(b) ? Math.max(0, Math.floor((b - a) / 86_400_000)) : 0;
}


/** One word for likelihood and impact together: High when both are, Low when neither reaches medium */
export function riskRating(fields: Record<string, unknown>) {
  const n = (v: unknown) => (v === "high" ? 3 : v === "low" ? 1 : 2);
  const score = n(fields.likelihood) * n(fields.impact);
  return score >= 9 ? "High" : score >= 2 ? "Medium" : "Low";
}


/** Work records shown on the Board and Timeline, without proposal, metric, or purchase rows */
export function isWork(item: Item) {
  return !RECORD_KINDS.has(item.kind) && !WORK_EXCLUSIONS.has(item.kind);
}


// Records nobody ticks done, so an open one isn't unfinished work (a retro prints under what we learned)
const NEVER_TICKED = new Set(["discovery", "asset", "requirement", "runbook", "retro"]);


/** A request neon1 declined, or one that repeats another */
const turnedDown = (item: Item) => item.kind === "request" && (item.triage?.state === "declined" || item.triage?.state === "duplicate");


/** Whether an open item is real unfinished work, for "Next up" and "Still open". delivered: handed over, closed, or ended */
export function stillOwed(item: Item, delivered: boolean) {
  if (NEVER_TICKED.has(item.kind) || turnedDown(item)) return false;
  // An accepted request, or an incident or agreed change after delivery, stays open on paper: it counts only while someone is on it
  if ((item.kind === "request" && item.triage?.state === "accepted") || (delivered && (item.kind === "incident" || (item.kind === "change" && item.fields.agreed)))) return item.status === "doing" || item.status === "blocked";
  return true;
}


/** Names are the same member names already used beside project updates and assignments */
function namesOf(members: MemberRow[]) {
  return new Map(members.map((member) => [member.userId, member.name || member.email]));
}


/** Status and client actions assembled from the caller's readable project records */
export function statusReport(
  project: Project,
  items: Item[],
  docs: DocumentRecord[],
  members: MemberRow[],
  stages: Stage[],
  today: string,
  timeZone?: string,
): StatusReport {
  const names = namesOf(members);
  const stage = stages.find((row) => row.id === project.stageId);
  const latestUpdate = items.filter((item) => item.kind === "update").sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
  const since = latestUpdate?.createdAt ?? new Date(Date.parse(`${today}T00:00:00Z`) - 6 * 86_400_000).toISOString();
  const work = items.filter((item) => isWork(item) && !turnedDown(item));
  const closed = isClosed(stages, project.stageId);
  // The project page's own rule: closed, or ended before the work finished, nothing more is asked of it
  const over: StatusReport["over"] = closed ? { word: "Closed", at: project.stageEnteredAt } : project.ended ? { word: "Ended", at: project.ended.at } : undefined;
  const delivered = Boolean(over || project.handover);
  // Past due by the rule every count uses: a paused project's clock has stopped, and a closed or ended one has nothing late
  const late = new Set(lateItems(project, work, today, closed, timeZone));
  const ownerName = (item: Item) => item.assigneeId ? names.get(item.assigneeId) : undefined;
  const asWork = (item: Item): ReportWork => ({ title: item.title, dueDate: item.dueDate, owner: ownerName(item) });
  const decision = currentDecision(items);
  const agreedTerms = (decision.decision?.fields.terms ?? decision.option?.fields ?? {}) as Parameters<typeof priceOf>[0];
  const price = priceOf(agreedTerms);
  const invoices = items.filter((item) => item.kind === "invoice" && item.status !== "draft" && item.status !== "void");
  const payments = items.filter((item) => item.kind === "payment" && item.status === "done");
  const dueInvoices = items.flatMap((item) => {
    if (item.kind !== "invoice" || item.status === "draft" || item.status === "void") return [];
    const due = String(item.fields.dueDate ?? "");
    const amount = undisputedOn(item, items);
    if (!due || due > today || amount <= 0) return [];
    const state = invoiceState(item, items, today);
    return [{ title: String(item.fields.number ?? item.title), dueDate: due, amount: dollars(amount), state: state.replaceAll("_", " ") }];
  }).sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  const metrics = items.filter((item) => item.kind === "metric").flatMap((item) => {
    const parsed = MetricFields.safeParse(item.fields);
    if (!parsed.success) return [];
    const m = parsed.data;
    const latest = m.readings.at(-1)?.value;
    // Nobody filled it in: a template's target alone says nothing
    if (m.baseline === undefined && latest === undefined) return [];
    return [{ title: item.title, unit: m.unit, baseline: m.baseline, latest, target: m.target, reached: metricReached(item.fields) }];
  });
  let budget: ReportBudget | undefined;
  // A purchase passed on or a care plan's month isn't part of the price, so its bills, credits, and payments aren't set against it
  const beside = new Set(invoices.filter((invoice) => invoice.fields.type === "reimbursement" || invoice.fields.type === "retainer").map((invoice) => invoice.id));
  const priced = invoices.filter((invoice) => !beside.has(invoice.id) && !beside.has(String(invoice.fields.appliesTo)));
  const cost = workPrice(items, Boolean(project.ended));
  const all = phases(items);
  // Estimates approved one after another are added up; with a fixed price among them, the total reads as a price
  const hourly = all.map((x) => ({ terms: (x.decision.fields.terms ?? {}) as Parameters<typeof priceOf>[0], items: x.items })).map((x) => ({ ...x, at: hoursStanding(x.terms, x.items) }));
  if (all.length > 1 && hourly.every((x) => x.at)) {
    const sum = (of: (at: NonNullable<ReturnType<typeof hoursStanding>>) => number) => hourly.reduce((n, x) => n + of(x.at!), 0);
    const earned = sum((at) => at.earnedCents);
    const burn = hourly.map((x) => burnOf(x.terms, x.items)).sort((a, b) => BURN_RANK[b?.state ?? "ok"] - BURN_RANK[a?.state ?? "ok"])[0];
    budget = { kind: "estimate", loggedHours: sum((at) => at.logged), lowHours: sum((at) => at.price.hoursLow), highHours: sum((at) => at.price.hoursHigh), earnedCents: earned, finalCents: cost?.final ?? earned, lowCents: sum((at) => at.price.lowCents), highCents: sum((at) => at.price.highCents), burn };
  } else if (all.length < 2 && price?.kind === "estimate") {
    const standing = hoursStanding(agreedTerms, items);
    if (standing) budget = { kind: "estimate", loggedHours: standing.logged, lowHours: price.hoursLow, highHours: price.hoursHigh, earnedCents: standing.earnedCents, finalCents: cost?.final ?? standing.earnedCents, lowCents: price.lowCents, highCents: price.highCents, burn: burnOf(agreedTerms, items) };
  } else if (price?.kind === "fixed" || (all.length > 1 && cost)) {
    budget = {
      kind: "fixed",
      loggedHours: hoursLogged(items),
      totalCents: cost?.agreed ?? (price as { totalCents: number }).totalCents,
      finalCents: cost?.final ?? (price as { totalCents: number }).totalCents,
      unpriced: cost?.unpriced,
      invoicedCents: priced.reduce((sum, invoice) => sum + invoiceTotal(InvoiceFields.parse(invoice.fields)), 0),
      paidCents: payments.filter((payment) => !beside.has(String(payment.fields.invoiceId))).reduce((sum, payment) => sum + netCents(payment), 0),
    };
  }
  const files = items.filter((item) => item.kind === "file_request" && !isFinished(item.status) && !docs.some((doc) => doc.itemId === item.id && (doc.uploaded || doc.state === "ready"))).map((item) => item.title);
  const handoffs = handoffSteps(items).filter((item) => !item.fields.accepted);
  const readyToAccept = handoffs.length > 0 && handoffs.every((item) => item.status === "done");

  return {
    project: {
      key: project.key,
      name: project.name,
      phase: LAYER_NAMES[stage?.layer ?? ""] ?? "Project",
      stage: stage?.name ?? "Unknown lane",
      daysInStage: daysBetween(project.stageEnteredAt, today),
      closed,
      summary: project.summary || undefined,
      outcome: project.outcome || undefined,
      targetDate: project.targetDate,
    },
    health: {
      value: HEALTH_NAMES[project.health] ?? project.health,
      // Someone who is no member of the organization is neon1, as on the project page
      assessedBy: project.assessedBy ? names.get(project.assessedBy) ?? "neon1" : "Nobody has assessed health yet",
      assessedAt: project.assessedAt,
    },
    over,
    latestUpdate: latestUpdate ? {
      title: latestUpdate.title,
      body: latestUpdate.body || undefined,
      health: typeof latestUpdate.fields.health === "string" ? HEALTH_NAMES[latestUpdate.fields.health] ?? String(latestUpdate.fields.health) : undefined,
      at: latestUpdate.createdAt,
    } : undefined,
    done: work.filter((item) => item.status === "done" && String(item.completedAt ?? item.updatedAt ?? item.createdAt) >= since).sort((a, b) => String(b.completedAt ?? b.updatedAt ?? b.createdAt).localeCompare(String(a.completedAt ?? a.updatedAt ?? a.createdAt))).map((item) => ({ title: item.title, doneAt: item.completedAt, owner: ownerName(item) })),
    pastDue: work.filter((item) => (item.status === "open" || item.status === "doing") && late.has(item)).sort((a, b) => String(a.dueDate).localeCompare(String(b.dueDate))).map(asWork),
    next: work.filter((item) => !over && (item.status === "open" || item.status === "doing") && !late.has(item) && stillOwed(item, delivered)).sort((a, b) => String(a.dueDate ?? "9999-12-31").localeCompare(String(b.dueDate ?? "9999-12-31"))).slice(0, 7).map(asWork),
    // A closed or ended project asks for nothing but money still owed
    needs: {
      options: over ? [] : items.filter((item) => item.kind === "option" && item.status === "proposed" && (!decision.option || (Boolean(item.fields.adds) && !replacedBy(item, items).length))).map((item) => item.title),
      files: over ? [] : files,
      // A sign-off item is an outside party's approval, so only the handover is the client's to sign
      signoffs: !over && readyToAccept ? ["Accept the handover"] : [],
      changes: over ? [] : items.filter((item) => item.kind === "change" && !isFinished(item.status) && changeNeedsApproval(item.fields)).map((item) => item.title),
      purchases: over ? [] : items.filter((item) => item.kind === "purchase" && item.fields.buyer === "neon1" && !item.fields.agreed).map((item) => item.title),
      invoices: dueInvoices,
      waitingOnYou: over ? undefined : project.waiting?.need,
    },
    blocked: work.filter((item) => item.status === "blocked").map(asWork),
    changes: items.filter((item) => item.kind === "change" && !isFinished(item.status) && !item.fields.agreed).map(asWork),
    risks: items.filter((item) => item.kind === "risk" && !isFinished(item.status)).map((item) => ({ ...asWork(item), rating: riskRating(item.fields), mitigation: String(item.fields.mitigation ?? "") })),
    measures: metrics,
    budget,
  };
}
