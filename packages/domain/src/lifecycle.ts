// packages/domain/src/lifecycle.ts - The service agreement's contract states on a project, kept apart:
// proposal approval, handover (delivery), the review it asks for, client acceptance, invoices and
// disputes, the defect period, waiting on the client, a pause, and an ending. None implies another:
// an unresponsive client is never recorded as having accepted, and never holds up an invoice.


import { disputeOpen, lateOn } from "./billing.ts";
import { businessDaysBetween } from "./decisions.ts";
import { isClosed, stepOf, type Item, type Project, type ProjectRole, type Step } from "./model.ts";
import { dateIn, longDay, plusDays } from "./timing.ts";


/** Business days a client has to review handed-over work */
export const REVIEW_BUSINESS_DAYS = 10;
/** Calendar days after handover in which a reported defect is fixed at no charge */
export const DEFECT_DAYS = 30;
/** Business days after a delay notice before the affected work may pause */
export const DELAY_PAUSE_BUSINESS_DAYS = 10;
/** Calendar days after a delay notice before the affected project may end */
export const DELAY_END_DAYS = 30;
/** Days an undisputed amount must be overdue before work may pause, after written notice */
export const OVERDUE_PAUSE_DAYS = 7;
/** Business days of written notice to pay before that pause */
export const PAY_NOTICE_BUSINESS_DAYS = 2;
/** Calendar days of written notice before a project ends for a delay */
export const END_NOTICE_DAYS = 14;


/** The date `n` business days after `from` (weekdays that aren't US federal holidays) */
export function plusBusinessDays(from: string, n: number): string {
  let d = from;
  while (businessDaysBetween(from, d) < n) d = plusDays(d, 1);
  return d;
}


/** Where the client's acceptance stands: no handover steps, none accepted, some, or all */
export function acceptanceOf(items: Pick<Item, "kind" | "status" | "fields">[]): "none" | "pending" | "partial" | "accepted" {
  // A cancelled step is never put to the client, so it is not waited for
  const steps = items.filter((i) => i.kind === "handoff" && i.status !== "cancelled");
  if (!steps.length) return "none";
  const accepted = steps.filter((i) => Boolean((i.fields as { accepted?: unknown }).accepted)).length;
  return accepted === 0 ? "pending" : accepted < steps.length ? "partial" : "accepted";
}


/** The issued invoices that let work pause: an undisputed amount more than OVERDUE_PAUSE_DAYS overdue. What neon1 answered
 * a dispute on counts from its own day (duePartsOn), never from the invoice's */
export function overdueForPause(items: Item[], today: string): Item[] {
  return items.filter((i) => i.kind === "invoice" && i.status !== "draft" && i.status !== "void" && i.fields.type !== "credit" && lateOn(i, items, today, OVERDUE_PAUSE_DAYS).length > 0);
}


/** Every contract state on a project at once, each on its own, for the page and the API's checks */
export function contractStates(p: Pick<Project, "handover" | "waiting" | "paused" | "ended" | "payNotice" | "endNotice">, items: Item[], today: string, timeZone?: string) {
  const handed = p.handover ? dateIn(p.handover.at, timeZone) : undefined;
  const waitingSince = p.waiting ? dateIn(p.waiting.at, timeZone) : undefined;
  const acceptance = acceptanceOf(items);
  const agreedFixes = handed ? plusDays(handed, DEFECT_DAYS) : undefined;
  const given = p.handover?.fixesThrough;
  const late = overdueForPause(items, today), overdue = late.map((i) => i.id);
  // A notice counts only for what it named that is still overdue, and an ending notice only for the delay it followed.
  // What fell due after the notice (a disputed part neon1 answered since) needs a notice of its own
  const told = p.payNotice, noticed = told && dateIn(told.at, timeZone);
  const payNotice = told && noticed && late.some((i) => told.invoices.includes(i.id) && lateOn(i, items, noticed, OVERDUE_PAUSE_DAYS).length) ? told : undefined;
  const endNotice = p.waiting && p.endNotice && p.endNotice.at >= p.waiting.at ? p.endNotice : undefined;
  const afterDelay = waitingSince ? plusDays(waitingSince, DELAY_END_DAYS) : undefined;
  const afterNotice = endNotice ? plusDays(dateIn(endNotice.at, timeZone), END_NOTICE_DAYS) : undefined;
  return {
    handover: p.handover,
    // The review request runs from handover; it ends at acceptance, never by silence
    reviewDue: handed ? plusBusinessDays(handed, REVIEW_BUSINESS_DAYS) : undefined,
    reviewLate: Boolean(handed) && acceptance !== "accepted" && today > plusBusinessDays(handed!, REVIEW_BUSINESS_DAYS),
    acceptance,
    // A later day given at handover stands; the agreement's days are never cut short
    defectsUntil: agreedFixes && given && given > agreedFixes ? given : agreedFixes,
    waiting: p.waiting,
    mayPauseForDelayFrom: waitingSince ? plusBusinessDays(waitingSince, DELAY_PAUSE_BUSINESS_DAYS) : undefined,
    mayEndForDelayFrom: afterDelay && afterNotice && afterNotice > afterDelay ? afterNotice : afterDelay,
    endNotice,
    overdue,
    payNotice,
    mayPauseForPaymentFrom: payNotice ? plusBusinessDays(dateIn(payNotice.at, timeZone), PAY_NOTICE_BUSINESS_DAYS) : undefined,
    disputes: items.filter((i) => i.kind === "invoice" && disputeOpen(i)).map((i) => i.id),
    paused: p.paused,
    ended: p.ended,
  };
}
export type ContractStates = ReturnType<typeof contractStates>;


/** Why a pause can't be recorded yet, or undefined when the agreement allows it */
export function pauseProblem(reason: "waiting" | "overdue" | "other", s: ContractStates, today: string): string | undefined {
  if (s.ended) return "This project has ended.";
  if (s.paused) return "This project is already paused.";
  if (reason === "waiting") {
    if (!s.waiting) return "Record what you're waiting on first, with Waiting on you.";
    if (s.mayPauseForDelayFrom && today < s.mayPauseForDelayFrom) return `The agreement allows a pause for this delay from ${longDay(s.mayPauseForDelayFrom)}, 10 business days after the notice.`;
  }
  if (reason === "overdue") {
    if (!s.overdue.length) return `No undisputed amount is more than ${OVERDUE_PAUSE_DAYS} days overdue.`;
    if (!s.payNotice) return "Send notice to pay first.";
    if (s.mayPauseForPaymentFrom && today < s.mayPauseForPaymentFrom) return `The agreement allows this pause from ${longDay(s.mayPauseForPaymentFrom)}, ${PAY_NOTICE_BUSINESS_DAYS} business days after the notice to pay.`;
  }
  return undefined;
}


/** Why an ending for a delay can't be recorded yet, or undefined */
export function endProblem(reason: "notice" | "waiting" | "other", s: ContractStates, today: string, noticeSent?: string): string | undefined {
  if (s.ended) return "This project has already ended.";
  // Ending on written notice: the notice went out by message or email, so the date it was sent is the record,
  // and the agreement's days must have run
  if (reason === "notice") {
    if (!noticeSent) return "Say the date the written notice was sent.";
    if (noticeSent > today) return "The notice can't be dated in the future.";
    const from = plusDays(noticeSent, END_NOTICE_DAYS);
    if (today < from) return `The agreement allows ending on written notice from ${longDay(from)}: ${END_NOTICE_DAYS} days after the notice was sent.`;
  }
  if (reason === "waiting") {
    if (!s.waiting) return "Record what you're waiting on first, with Waiting on you.";
    if (!s.endNotice) return "Send notice of the intended ending first.";
    if (s.mayEndForDelayFrom && today < s.mayEndForDelayFrom) return `The agreement allows ending for this delay from ${longDay(s.mayEndForDelayFrom)}: ${DELAY_END_DAYS} days after the delay notice, with ${END_NOTICE_DAYS} days' notice of the ending.`;
  }
  return undefined;
}


/** A project that closed or ended: nothing on it is asked of anyone or falls late */
export const isOver = (p: Pick<Project, "ended" | "stageId">, lanes: Parameters<typeof isClosed>[0]) => Boolean(p.ended) || isClosed(lanes, p.stageId);


/** Whose move an open project is, for a list: paused, the client's (neon1 recorded that it is waiting on
 *  them, an issued option waits for their choice, or the lane stands for their decision), or neon1's. A
 *  reading of the records, never a contract state. `choosing` is worked out by the projects list, never stored */
export function waitingOn(p: Pick<Project, "waiting" | "paused" | "ended"> & { choosing?: boolean }, lane: { id: string; step?: Step } | undefined, closed: boolean): "paused" | "client" | "neon1" | undefined {
  if (closed || p.ended) return undefined;
  if (p.paused) return "paused";
  return p.waiting || p.choosing || stepOf(lane) === "decide" ? "client" : "neon1";
}

/** What an open project's next move is, for the same list: what neon1 asked for, the choice an issued option waits
 *  for, or what finishes its lane, in the words Settings gives that lane */
export function nextMove(p: Pick<Project, "waiting" | "paused" | "ended"> & { choosing?: boolean }, lane: { id: string; step?: Step; exit?: string } | undefined, closed: boolean): string | undefined {
  if (closed || p.ended || p.paused) return undefined;
  if (p.waiting?.need) return p.waiting.need;
  if (p.choosing || stepOf(lane) === "decide") return "Choose an option";
  const exit = lane?.exit?.trim().replace(/\.$/, "");
  return exit ? `To finish: ${exit.charAt(0).toLowerCase()}${exit.slice(1)}` : undefined;
}


// The client's accountable person first, then neon1's engineer
const OWNER_ROLES: ProjectRole[] = ["sponsor", "decision_maker", "lead_engineer"];
/** The one person a list names as a project's owner: its sponsor, else its decision maker, else its engineer */
export function ownerOf(p: Pick<Project, "people">): Project["people"][number] | undefined {
  for (const role of OWNER_ROLES) { const who = p.people.find((x) => x.role === role); if (who) return who; }
  return undefined;
}
