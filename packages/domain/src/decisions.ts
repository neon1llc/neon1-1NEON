// packages/domain/src/decisions.ts - What waits on a client's decision, and when to remind them.
// Reminders and any board state that means "waiting on you" read the same facts.

import { agreementCovers, AGREEMENT_EDITION } from "./agreement.ts";
import { revisions, priceCheckDue } from "./proposal.ts";
import { ChangeFields, PurchaseFields, type Item, type Project, type Tenant } from "./model.ts";
import { isQuickFix } from "./defaults.ts";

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

interface Person { userId: string; access?: string; status: string; joinedAt?: string; invitedAt: string }

/**
 * Who is asked to decide: every named decision maker who has joined. With none named, the client's first
 * admin, who can decide or name someone. `members` are the client's own people, never neon1
 */
export function askedToDecide(members: Person[], people: readonly { userId: string; role: string }[]) {
  const named = new Set(people.filter((p) => p.role === "decision_maker").map((p) => p.userId));
  const joined = members.filter((m) => m.status === "joined");
  if (named.size) return { named: true, ids: joined.filter((m) => named.has(m.userId)).map((m) => m.userId) };
  const first = joined.filter((m) => m.access === "admin").sort((a, b) => (a.joinedAt ?? a.invitedAt).localeCompare(b.joinedAt ?? b.invitedAt))[0];
  return { named: false, ids: first ? [first.userId] : [] };
}

/** Weekdays after `from` up to and including `to` (calendar dates). Holidays count as weekdays */
export function businessDaysBetween(from: string, to: string): number {
  let n = 0;
  for (let t = Date.parse(`${from}T00:00:00Z`) + 86_400_000; t <= Date.parse(`${to}T00:00:00Z`); t += 86_400_000) {
    const day = new Date(t).getUTCDay();
    if (day !== 0 && day !== 6) n++;
  }
  return n;
}


/**
 * What waits on the decision maker's initials: a change to the agreed time or cost, and a purchase neon1
 * makes for the client. Open ones only, oldest first. Home's Needs you and a project's Next step read it
 */
export function initialsWaiting(items: Item[]): Item[] {
  return items.filter((i) => {
    if (i.kind === "change") {
      const f = ChangeFields.safeParse(i.fields);
      return f.success && Boolean(f.data.time || f.data.cost) && !f.data.agreed && !["done", "declined", "cancelled"].includes(i.status);
    }
    if (i.kind === "purchase" && i.status === "open") {
      const f = PurchaseFields.safeParse(i.fields);
      return f.success && f.data.buyer === "neon1" && !f.data.agreed;
    }
    return false;
  }).sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}
