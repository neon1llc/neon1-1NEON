// packages/domain/src/decisions.ts - What waits on a client's decision, and when to remind them.
// Reminders and any board state that means "waiting on you" read the same facts.

import { approversOf, deciderIds, type OnProject } from "./access.ts";
import { agreementCovers, AGREEMENT_EDITION } from "./agreement.ts";
import { revisions, priceCheckDue } from "./proposal.ts";
import { approvalAmount, ChangeFields, changesTheDeal, PurchaseFields, currentDecision, type Item, type Project, type Tenant } from "./model.ts";
import { isQuickFix } from "./defaults.ts";
import { addsCost, changeLeft, lineCents, priceOf, type InvoiceLine, type PriceTerms } from "./billing.ts";
import { phases } from "./phases.ts";
import { isBusinessDay } from "./workdays.ts";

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
 * until neon1 issues a revised option and it's approved. Billing says so. One is billed once issued invoices name it
 * for all of its amount (changeLeft), before or after the final. One priced in words alone is settled by a final issued
 * since: its hours are in an estimate's, and on a fixed price a line past the work can be its price
 */
export function changesOutsidePrice(items: Item[]): Item[] {
  const all = phases(items);
  if (all.length > 1) return all.flatMap((p) => changesOutsidePrice(p.items));
  const decision = currentDecision(items).decision;
  const agreed = String(decision?.fields.approvedAt ?? ""), hourly = priceOf((decision?.fields.terms ?? {}) as PriceTerms)?.kind === "estimate";
  const finals = items.filter((i) => i.kind === "invoice" && (i.status === "issued" || i.status === "paid") && i.fields.type === "final");
  const settles = (i: Item, at: string) => String(i.fields.issuedAt ?? "~") > at && (hourly || ((i.fields.lines ?? []) as InvoiceLine[]).some((l) => !l.ref && lineCents(l) > 0));
  return items.filter((i) => {
    if (i.kind !== "change" || ["declined", "cancelled"].includes(i.status)) return false;
    const f = ChangeFields.safeParse(i.fields), at = f.data?.agreed?.at;
    if (!f.success || !at || !changesTheDeal(f.data) || at <= agreed) return false;
    const left = changeLeft(i, items);
    return left === undefined ? !finals.some((x) => settles(x, at)) : left > 0;
  });
}

/**
 * The approved changes a fixed price or an estimate leaves to be billed on lines of their own, in every phase. Words alone
 * on an estimate are hours, billed as worked
 */
export function unbilledChanges(items: Item[]): Item[] {
  return phases(items).flatMap((x) => {
    const hourly = priceOf((x.decision.fields.terms ?? {}) as PriceTerms)?.kind === "estimate";
    return changesOutsidePrice(x.items).filter((c) => addsCost(c) && (approvalAmount(c) !== undefined || !hourly));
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
