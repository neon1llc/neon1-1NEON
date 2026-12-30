// packages/domain/src/decisions.ts - What waits on a client's decision, and when to remind them.
// Reminders and any board state that means "waiting on you" read the same facts.

import { approversOf, deciderIds, type OnProject } from "./access.ts";
import { agreementCovers, AGREEMENT_EDITION } from "./agreement.ts";
import { revisions, priceCheckDue } from "./proposal.ts";
import { ChangeFields, changesTheDeal, PurchaseFields, currentDecision, type Item, type Project, type Tenant } from "./model.ts";
import { isQuickFix } from "./defaults.ts";
import { phases } from "./phases.ts";

/** One decision only the client can make. `since` is when it became ready to decide */
export interface ClientDecision {
  key: string;
  kind: "choose" | "accept" | "agree" | "sign";
  title: string;
  since: string;
  projectId?: string;
  projectKey?: string;
}

/** Business days after a decision starts waiting that each reminder goes; neon1 hears with the last */
export const REMIND_BUSINESS_DAYS = [3, 7] as const;

// The newest update time in a list
const latest = (list: { updatedAt: string }[]) => list.map((i) => i.updatedAt).sort().at(-1)!;

/** The decisions waiting in one project; `today` is a date in the organization's time zone */
export function projectDecisions(p: Pick<Project, "id" | "key" | "template">, items: Item[], today: string): ClientDecision[] {
  const base = { projectId: p.id, projectKey: p.key };
  const out: ClientDecision[] = [];
  // An issued proposal with an option that can be approved as issued, before the first approval or a revision issued
  // after the last decision (a change of terms waits as much as the first choice). A lapsed price check is neon1's turn
  const rev = revisions(items).at(-1);
  const decided = items.filter((i) => i.kind === "decision").map((i) => i.createdAt).sort().at(-1);
  if (rev && !priceCheckDue(rev.p, today) && (!items.some((i) => i.kind === "option" && i.status === "approved") || (decided !== undefined && rev.createdAt > decided))) {
    const issued = new Map(rev.p.snapshot.options.map((o) => [o.id, o.version]));
    if (items.some((i) => i.kind === "option" && i.status === "proposed" && issued.get(i.id) === i.version)) {
      out.push({ ...base, key: `choose:${rev.id}`, kind: "choose", title: isQuickFix(p) ? `Approve ${rev.title.replace("Proposal", "Quote")}` : `Choose an option in ${rev.title}`, since: rev.createdAt });
    }
  }
  // A finished handover waits for a recorded acceptance; silence never accepts it
  const steps = items.filter((i) => i.kind === "handoff" && i.status !== "cancelled");
  if (steps.length && steps.every((i) => i.status === "done") && steps.some((i) => !i.fields.accepted)) {
    out.push({ ...base, key: `accept:${p.id}`, kind: "accept", title: "Accept the handover", since: latest(steps) });
  }
  // A purchase neon1 makes, or a change to the agreed time or cost, waits on the decision maker's initials
  for (const i of initialsWaiting(items)) {
    out.push({ ...base, key: `agree:${i.id}`, kind: "agree", title: i.kind === "change" ? `Approve the change "${i.title}"` : `Agree to the purchase "${i.title}"`, since: i.updatedAt });
  }
  return out;
}

/** The agreement signature an approval can't happen without */
export function signatureDecision(t: Pick<Tenant, "agreements">, waiting: ClientDecision[]): ClientDecision | undefined {
  const choice = waiting.find((d) => d.kind === "choose");
  if (!choice || agreementCovers(t.agreements)) return undefined;
  return { key: `sign:${AGREEMENT_EDITION}`, kind: "sign", title: `Sign the service agreement, edition ${AGREEMENT_EDITION}`, since: choice.since };
}

// A membership as the decider rules read it
interface Person { userId: string; access?: string; status: string; joinedAt?: string; invitedAt: string }

// The organization's first admin to join
const firstAdmin = <T extends Person>(joined: T[]) => joined.filter((m) => m.access === "admin").sort((a, b) => (a.joinedAt ?? a.invitedAt).localeCompare(b.joinedAt ?? b.invitedAt) || a.userId.localeCompare(b.userId))[0];

/**
 * Who is asked to decide: everyone named to approve who has joined. With none named, the client's first
 * admin, who can decide or name someone. `members` are the client's own people, never neon1
 */
export function askedToDecide(members: Person[], people: readonly OnProject[]) {
  const named = new Set(deciderIds(people));
  const joined = members.filter((m) => m.status === "joined");
  if (named.size) return { named: true, ids: joined.filter((m) => named.has(m.userId)).map((m) => m.userId) };
  const first = firstAdmin(joined);
  return { named: false, ids: first ? [first.userId] : [] };
}

/**
 * The one person an invoice is addressed to and who is asked to pay it: the billing contact the client named, else the member
 * whose address its invoices go to, else the project's approver (the decision maker first), else the client's first admin.
 * Someone who left or never joined is passed over. `members` are the client's own people, never neon1. Everyone else sees that
 * it's due and may still pay it (a billing contact, as in Xero, QuickBooks, and Stripe)
 */
export function askedToPay<T extends Person & { email: string }>(members: T[], people: readonly OnProject[], bill: { contactId?: string; payablesEmail?: string }): T | undefined {
  const joined = members.filter((m) => m.status === "joined");
  const byId = (id: string | undefined) => (id ? joined.find((m) => m.userId === id) : undefined);
  const payables = bill.payablesEmail?.trim().toLowerCase();
  return byId(bill.contactId)
    ?? (payables ? joined.find((m) => m.email.toLowerCase() === payables) : undefined)
    ?? approversOf(people).map((p) => byId(p.userId)).find(Boolean)
    ?? firstAdmin(joined);
}

/** US federal holidays in a year, on the weekday they're observed (a Saturday's on Friday, a Sunday's on Monday) */
export function federalHolidays(year: number): Set<string> {
  const iso = (m: number, d: number) => new Date(Date.UTC(year, m, d)).toISOString().slice(0, 10);
  // The nth given weekday of a month (n = -1: the last one)
  const nth = (m: number, weekday: number, n: number) => {
    if (n < 0) { const last = new Date(Date.UTC(year, m + 1, 0)); return iso(m, last.getUTCDate() - ((last.getUTCDay() - weekday + 7) % 7)); }
    const first = new Date(Date.UTC(year, m, 1)).getUTCDay();
    return iso(m, 1 + ((weekday - first + 7) % 7) + (n - 1) * 7);
  };
  const observed = (m: number, d: number) => {
    const day = new Date(Date.UTC(year, m, d)).getUTCDay();
    return iso(m, d + (day === 6 ? -1 : day === 0 ? 1 : 0));
  };
  return new Set([
    observed(0, 1), nth(0, 1, 3), nth(1, 1, 3), nth(4, 1, -1), observed(5, 19), observed(6, 4),
    nth(8, 1, 1), nth(9, 1, 2), observed(10, 11), nth(10, 4, 4), observed(11, 25),
  ]);
}

// US federal holidays by year, worked out once per year asked
const holidays = new Map<number, Set<string>>();
const isHoliday = (date: string) => {
  const y = Number(date.slice(0, 4));
  if (!holidays.has(y)) holidays.set(y, new Set([...federalHolidays(y), ...federalHolidays(y + 1)]));
  return holidays.get(y)!.has(date);
};

/** Is this calendar date a business day: a weekday that isn't a US federal holiday? */
export function isBusinessDay(date: string): boolean {
  const day = new Date(`${date}T00:00:00Z`).getUTCDay();
  return day !== 0 && day !== 6 && !isHoliday(date);
}

/** Business days after `from` up to and including `to` (calendar dates) */
export function businessDaysBetween(from: string, to: string): number {
  let n = 0;
  for (let t = Date.parse(`${from}T00:00:00Z`) + 86_400_000; t <= Date.parse(`${to}T00:00:00Z`); t += 86_400_000) {
    if (isBusinessDay(new Date(t).toISOString().slice(0, 10))) n++;
  }
  return n;
}


/**
 * Changes approved since the price in force was agreed: their time and cost aren't in that price or its cap
 * until neon1 issues a revised option and it's approved. Billing says so. One an issued invoice names is billed
 * already, and the final invoice settles them all
 */
export function changesOutsidePrice(items: Item[]): Item[] {
  const all = phases(items);
  if (all.length > 1) return all.flatMap((p) => changesOutsidePrice(p.items));
  const agreed = String(currentDecision(items).decision?.fields.approvedAt ?? "");
  const bills = items.filter((i) => i.kind === "invoice" && (i.status === "issued" || i.status === "paid") && i.fields.type !== "credit");
  if (bills.some((i) => i.fields.type === "final")) return [];
  const billed = new Set(bills.flatMap((i) => ((i.fields.lines ?? []) as { ref?: string }[]).map((l) => l.ref)));
  return items.filter((i) => {
    if (i.kind !== "change" || billed.has(i.id) || ["declined", "cancelled"].includes(i.status)) return false;
    const f = ChangeFields.safeParse(i.fields);
    return f.success && Boolean(f.data.agreed) && changesTheDeal(f.data) && f.data.agreed!.at > agreed;
  });
}

/**
 * Changes nobody has priced yet: asked for, with no effect on time or cost written. They wait on neon1,
 * who adds the effect so the decision maker can approve it. Oldest first
 */
export function changesToPrice(items: Item[]): Item[] {
  return items.filter((i) => {
    if (i.kind !== "change" || ["done", "declined", "cancelled"].includes(i.status)) return false;
    const f = ChangeFields.safeParse(i.fields);
    return f.success && !changesTheDeal(f.data) && !f.data.agreed;
  }).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

/**
 * What waits on the decision maker's initials: a change to the agreed time or cost, and a purchase neon1
 * makes for the client. Open ones only, oldest first. Home's Needs you and a project's Next step read it
 */
export function initialsWaiting(items: Item[]): Item[] {
  return items.filter((i) => {
    if (i.kind === "change") {
      const f = ChangeFields.safeParse(i.fields);
      return f.success && changesTheDeal(f.data) && !f.data.agreed && !["done", "declined", "cancelled"].includes(i.status);
    }
    if (i.kind === "purchase" && i.status === "open") {
      const f = PurchaseFields.safeParse(i.fields);
      return f.success && f.data.buyer === "neon1" && !f.data.agreed;
    }
    return false;
  }).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}


/** How long work in Execute may run without a posted update before neon1 is asked for one */
export const UPDATE_EVERY_DAYS = 14;

/**
 * Whole days since the client last heard how the work stands: the newest posted update, or the day the
 * project entered its stage when none is posted yet. Silence is neon1's to break, so only neon1 is asked
 */
export function daysSinceUpdate(items: readonly { kind: string; createdAt: string }[], since: string, today: string): number {
  const last = items.filter((i) => i.kind === "update").map((i) => i.createdAt).sort().at(-1) ?? since;
  return Math.max(0, Math.floor((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${last.slice(0, 10)}T00:00:00Z`)) / 86_400_000));
}
