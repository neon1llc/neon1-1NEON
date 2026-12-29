// apps/web/src/lib/handover.ts - The short version of a closed project's handover: what changed, the
// measured result, and who owns what now, worked out from the project's own items so it can't drift.

import { currentDecision, decisionsInForce, isPlaceholderSystem, isVendor, metricReached, MetricFields } from "@1neon/domain";
import { withUnit } from "./withunit.ts";

export { withUnit };

/** Who holds a system when it isn't one person in the organization: a role, an outside party, a shared address */
const heldBy = (i: HandoverItem) => (typeof i.fields.heldBy === "string" && i.fields.heldBy.trim() ? i.fields.heldBy.trim() : undefined);

/** The systems a handover names: real ones, leaving out template placeholders nobody touched, and vendors */
const systemsOf = (items: HandoverItem[]) => items.filter((i) => i.kind === "asset" && i.status !== "cancelled" && !isPlaceholderSystem(i) && !isVendor(i));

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
  /** The agreed option, as approved, and the agreed or finished changes, ending "and N more" when cut short */
  agreed?: string;
  changes: string[];
  results: HandoverResult[];
  /** Results not shown */
  moreResults: number;
  /** Systems and accounts with the person named as their owner, or no one yet, and the same in words */
  owners: { title: string; owner?: string }[];
  ownersLine: string;
  /** The handoff checklist, done of total */
  handoff: [number, number];
  /** Whether there is anything to show beyond the bare fact the project is closed */
  empty: boolean;
}

// At most this many of each, so the box stays a summary; the tabs hold the full lists
const MAX = 3;

/** The first few, then how many are left out */
const andMore = (all: string[]) => (all.length > MAX ? [...all.slice(0, MAX), `and ${all.length - MAX} more`] : all);

/** Cancelled steps remain in the record but do not require acceptance. */
export function handoffSteps<T extends { kind: string; status: string }>(items: T[]): T[] {
  return items.filter((item) => item.kind === "handoff" && item.status !== "cancelled");
}


/** The summary for a closed project. names maps user IDs to display names */
export function handoverSummary(items: HandoverItem[], names: Map<string, string>): Handover {
  // The current agreement: the decision nothing later replaced, by its terms as approved when it has them
  const { decision, option } = currentDecision(items);
  const terms = decision?.fields.terms as { title?: string } | undefined;
  const phased = decisionsInForce(items);
  const agreed = phased.length > 1 ? phased.map((d) => (d.fields.terms as { title?: string } | undefined)?.title ?? "").filter(Boolean).join(". ") : terms?.title ?? option?.title;
  const changes = andMore(items.filter((i) => i.kind === "change" && i.status !== "cancelled" && (i.status === "done" || i.fields.agreed)).map((i) => i.title));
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
  });
  const systems = systemsOf(items).map((i) => ({ title: i.title, owner: i.assigneeId ? names.get(i.assigneeId) : heldBy(i) }));
  // Owned and unowned are cut apart, so "and N more" says which kind is left out
  const owned = systems.filter((o) => o.owner);
  const unowned = systems.filter((o) => !o.owner);
  const owners = [...owned.slice(0, MAX), ...unowned.slice(0, MAX)];
  const named = owned.slice(0, MAX).map((o) => `${o.title}: ${o.owner}`).join(". ") + (owned.length > MAX ? `, and ${owned.length - MAX} more` : "");
  const ownersLine = [named, unowned.length ? `No owner named yet: ${andMore(unowned.map((o) => o.title)).join("; ")}` : ""].filter(Boolean).join(". ");
  const steps = handoffSteps(items);
  const handoff: [number, number] = [steps.filter((i) => i.status === "done").length, steps.length];
  const empty = !agreed && !changes.length && !results.length && !owners.length && !steps.length;
  return { agreed, changes, results: results.slice(0, MAX), moreResults: Math.max(0, results.length - MAX), owners, ownersLine: ownersLine && `${ownersLine}.`, handoff, empty };
}
