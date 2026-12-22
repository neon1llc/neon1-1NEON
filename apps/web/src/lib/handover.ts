// apps/web/src/lib/handover.ts - The short version of a closed project's handover: what changed, the
// measured result, and who owns what now, worked out from the project's own items so it can't drift.

import { currentDecision, metricReached, MetricFields, TEMPLATES } from "@1neon/domain";

// Titles a template seeds; a system still carrying one, unassigned and never started, is a placeholder nobody filled in
const SEEDED = new Set(TEMPLATES.flatMap((t) => t.items.filter((i) => i.kind === "asset").map((i) => i.title)));

/** Who holds a system when it isn't one person in the organization: a role, an outside party, a shared address */
const heldBy = (i: HandoverItem) => (typeof i.fields.heldBy === "string" && i.fields.heldBy.trim() ? i.fields.heldBy.trim() : undefined);

/** The systems a handover names: real ones, leaving out template placeholders nobody touched */
const systemsOf = (items: HandoverItem[]) => items.filter((i) => i.kind === "asset" && i.status !== "cancelled" && !(SEEDED.has(i.title) && !i.assigneeId && i.status !== "done"));

/** Systems with no owner named, by title: what to settle before a project closes */
export const unownedSystems = (items: HandoverItem[]) => systemsOf(items).filter((i) => !i.assigneeId && !heldBy(i)).map((i) => i.title);


/** The fields of an item the summary reads; the portal's Item satisfies it */
export interface HandoverItem {
  id: string;
  kind: string;
  title: string;
  status: string;
  assigneeId?: string;
  fields: Record<string, unknown>;
  updatedAt?: string;
}

/** One measure as before and after, in the measure's own unit */
export interface HandoverResult {
  title: string;
  before?: string;
  now?: string;
  target?: string;
  reached?: boolean;
}

// Everything the handover page shows, read from the project's records
export interface Handover {
  /** The agreed option, as approved, and the finished changes */
  agreed?: string;
  changes: string[];
  results: HandoverResult[];
  /** Systems and accounts with the person named as their owner, or no one yet */
  owners: { title: string; owner?: string }[];
  /** The handoff checklist, done of total */
  handoff: [number, number];
  /** Whether there is anything to show beyond the bare fact the project is closed */
  empty: boolean;
}

// At most this many of each, so the box stays a summary; the tabs hold the full lists
const MAX = 3;

// A number in the measure's unit, as people write it ("$1,450", "45 min", "12%", "3")
export function withUnit(value: number | undefined, unit: string) {
  if (value === undefined) return undefined;
  const n = Math.abs(value).toLocaleString("en-US", { maximumFractionDigits: 2 });
  const sign = value < 0 ? "-" : "";
  // One of a unit reads in the singular: "1 day", not "1 days"
  const u = Math.abs(value) === 1 ? unit.trim().replace(/^([A-Za-z]{2,}[^suis\s])s\b/, "$1") : unit.trim();
  if (u === "$" || u.toUpperCase() === "USD") return `${sign}$${n}`;
  return u === "%" ? `${sign}${n}%` : u ? `${sign}${n} ${u}` : `${sign}${n}`;
}


/** Cancelled steps remain in the record but do not require acceptance. */
export function handoffSteps<T extends { kind: string; status: string }>(items: T[]): T[] {
  return items.filter((item) => item.kind === "handoff" && item.status !== "cancelled");
}


/** The summary for a closed project. names maps user IDs to display names */
export function handoverSummary(items: HandoverItem[], names: Map<string, string>): Handover {
  // The current agreement: the decision nothing later replaced, by its terms as approved when it has them
  const { decision, option } = currentDecision(items);
  const terms = decision?.fields.terms as { title?: string } | undefined;
  const agreed = terms?.title ?? option?.title;
  const changes = items.filter((i) => i.kind === "change" && i.status === "done").map((i) => i.title).slice(0, MAX);
  // Measures with something to compare: a baseline or at least one reading
  const results = items.filter((i) => i.kind === "metric").flatMap((i) => {
    const m = MetricFields.safeParse(i.fields);
    if (!m.success) return [];
    const latest = m.data.readings.at(-1)?.value;
    if (m.data.baseline === undefined && latest === undefined) return [];
    return [{
      title: i.title,
      before: withUnit(m.data.baseline, m.data.unit),
      now: withUnit(latest, m.data.unit),
      target: withUnit(m.data.target, m.data.unit),
      reached: metricReached(i.fields),
    }];
  }).slice(0, MAX);
  const owners = systemsOf(items).map((i) => ({ title: i.title, owner: i.assigneeId ? names.get(i.assigneeId) : heldBy(i) })).slice(0, MAX);
  const steps = handoffSteps(items);
  const handoff: [number, number] = [steps.filter((i) => i.status === "done").length, steps.length];
  const empty = !agreed && !changes.length && !results.length && !owners.length && !steps.length;
  return { agreed, changes, results, owners, handoff, empty };
}
