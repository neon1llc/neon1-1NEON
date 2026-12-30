// packages/domain/src/notify.ts - Notifications: every audit event belongs to one group, and each
// group has an importance and default email and text choices that people can change in their profile.


// A person's choices per group are the schema in notify-prefs.ts, kept apart so the web app's first download needs no Zod
import type { Member } from "./model.ts";
import type { NotifyPrefs } from "./notify-prefs.ts";


/** How much a notification matters: critical ones email by default, info ones never light the bell */
export type Level = "critical" | "normal" | "info";


/** The service agreement's written notices on a project (contract.ts): always sent, as the agreement promises */
export const CONTRACT_NOTICES: ReadonlySet<string> = new Set(["project.handed_over", "project.waiting", "project.waiting_cleared", "project.paused", "project.pay_notice", "project.end_notice", "project.resumed", "project.ended", "invoice.reminded"]);


/** One kind of notification, the audit actions it covers, and its defaults */
export interface NotifyGroup {
  id: string;
  label: string;
  hint: string;
  level: Level;
  email: boolean;
  match: (action: string) => boolean;
  // Emails on by default only in a free account, and never by text (the outline tips)
  free?: boolean;
  emailOnly?: boolean;
}


// In order of importance; the first group whose match accepts an action owns it
export const NOTIFY_GROUPS: NotifyGroup[] = [
  { id: "files", label: "Files", hint: "A file is uploaded or removed", level: "critical", email: true, match: (a) => a.startsWith("doc.") },
  { id: "access", label: "People and access", hint: "Someone is invited, joins, signs up, gets a different access level, or is suspended or recommissioned; the organization is deleted, reset, or restored", level: "critical", email: true, match: (a) => a === "member.invited" || a === "member.joined" || a === "member.updated" || a.startsWith("prospect.") || a.startsWith("access.") || a.startsWith("account.") || a.startsWith("recommission.") || a === "org.kept" || a === "org.unkept" || a === "org.archived" || a === "org.reset" || a === "org.restored" },
  { id: "decisions", label: "Decisions and options", hint: "A proposal is issued, an option is approved or changed to another, a refresh is asked for, or a decision is waiting on you", level: "critical", email: true, match: (a) => a === "decision.approved" || a === "decision.changed" || a.startsWith("option.") || a === "proposal.issued" || a === "proposal.refresh_asked" || a === "purchase.agreed" || a === "purchase.asked" || a === "change.agreed" || a === "change.asked" || a.endsWith(".approval_ended") || a === "handoff.accepted" },
  { id: "billing", label: "Agreements, invoices, and payments", hint: "The service agreement is signed or its choices change, work is handed over, paused, or ended, notice to pay or of an ending is sent, neon1 is waiting on you, a card or bank account is saved or removed, an invoice is issued, voided, disputed, or overdue, hours near the estimate's high end, a payment starts, arrives, or fails, or money is sent back", level: "critical", email: true, match: (a) => a.startsWith("billing.") || a === "invoice.autopay_off" || a === "invoice.autopay_set" || a === "invoice.autopay_held" || a === "agreement.signed" || a === "agreement.choices" || a === "invoice.issued" || a === "invoice.voided" || a === "invoice.disputed" || a === "invoice.dispute_resolved" || a === "invoice.money_sent" || a === "invoice.reminded" || a === "hours.warned" || a.startsWith("payment.") || CONTRACT_NOTICES.has(a) },
  { id: "workflow", label: "Workflow and lanes", hint: "A project moves lane, or the lanes change", level: "critical", email: true, match: (a) => a === "project.moved" || a === "project.grown" || a === "org.stages" || a === "project.created" || a === "project.trashed" },
  // A message in a project's Updates is written to everyone on the project, so it emails by default; reply to the email to answer
  { id: "messages", label: "Project messages", hint: "Someone writes in a project's Updates", level: "normal", email: true, match: (a) => a === "message.created" },
  // Work assigned to someone tells that person alone (the event carries who, in `to`)
  { id: "assigned", label: "Assigned to you", hint: "Someone assigns you a task or other work", level: "normal", email: true, match: (a) => /^[a-z_]+\.assigned$/.test(a) },
  // Not an audit event: the daily pass (apps/api/src/routes/workdue.ts) asks for it by its id
  { id: "workdue", label: "Work due", hint: "Work assigned to you is overdue or due tomorrow, in one email a day on business days", level: "info", email: true, emailOnly: true, match: (a) => a === "work.due" },
  // Comments come before the item catch-all below, whose pattern would otherwise claim comment.created
  { id: "comments", label: "Comments", hint: "Someone comments on an item", level: "normal", email: false, match: (a) => a === "comment.created" || a === "comment.drafted" },
  // Hours reaching their lines is an activity line for everyone on the project; the decision maker's own notice (hours.warned) is billing
  { id: "updates", label: "Updates and items", hint: "Status updates, requests, tasks, measures, calendar events, and other items", level: "normal", email: false, match: (a) => /^[a-z_]+\.(created|updated|deleted)$/.test(a) || a === "project.updated" || a === "hours.near" || a === "hours.at" },
  { id: "signins", label: "Sign-ins and file opens", hint: "Someone in the organization signs in or opens a file", level: "info", email: false, match: (a) => a === "member.signedin" || a === "file.opened" },
  // Not an audit event: the outline pass (apps/api/src/routes/nudges.ts) asks for it by its id
  { id: "outline", label: "Outline tips", hint: "A project's outline is unfinished and nothing has gone to neon1: tips about 3 and 7 days after the last change", level: "info", email: false, free: true, emailOnly: true, match: (a) => a === "outline.tips" },
];

/** A group's email default for this person: the outline tips are on in a free account and off in a client's */
export const emailDefault = (g: NotifyGroup, free: boolean) => (g.free ? free : g.email);

/** Does this person want the outline tips by email? */
export function wantsOutlineTips(prefs: NotifyPrefs | undefined, free: boolean): boolean {
  const mine = prefs?.outline;
  return mine ? mine.email : free;
}


/**
 * Records a person signs: they get a copy too, though they did it themselves, so what they agreed to
 * reaches their inbox and their bell (a notice about anything else skips the person who acted)
 */
export const RECEIPTS = new Set(["decision.approved", "decision.changed", "agreement.signed", "handoff.accepted", "purchase.agreed", "change.agreed"]);

/** Does the person who acted hear about it too? Signed records always; in neon1's own organization,
 * where neon1 is its own client, the billing that a client would hear about as well */
export const actorHears = (action: string, ownOrg: boolean) => RECEIPTS.has(action) || (ownOrg && groupOf(action).id === "billing");

/** Actions only neon1 hears about: its own working drafts (written, discussed, or dropped; only an unissued
 * invoice can be deleted), which a client sees once issued, and its
 * handling of prospects (sign-up, keeping, suspending), apart from a promotion to client */
export const neon1Only = (action: string) => action === "invoice.drafted" || action === "invoice.updated" || action === "invoice.deleted" || action === "invoice.autopay_held" || action === "comment.drafted" || (action.startsWith("prospect.") && action !== "prospect.promoted") || action.startsWith("recommission.") || action === "org.tagged" || action === "org.held" || action === "org.unheld" || action === "org.kept" || action === "org.unkept";

/** The organization as its own people get it: without neon1's tags and the reason for a legal hold,
 * and the saved payment method only for those who can pay. Others are told just that one is saved */
export const clientOrg = <T extends { tags?: unknown; hold?: unknown; payMethod?: unknown }>(t: T, operator: boolean, admin: boolean): T =>
  operator ? t : { ...t, tags: undefined, hold: undefined, ...(admin ? {} : { payMethod: undefined, paySaved: Boolean(t.payMethod) || undefined }) };

// What comes right before a method's name in a summary: the amount or date that ends a sentence, a colon, or one of these
// words. A bank's name can hold commas, periods, and small words ("U.S. Bank", "Bank of America, N.A."), so the name is
// all that follows the last of them
const BEFORE_METHOD = String.raw`(?<=\d)\. |: |\b(?:to|saved|replacing|removed|so|on) `;
const METHOD = new RegExp(`(^|${BEFORE_METHOD})(?:(?!${BEFORE_METHOD})[^•])+•••• \\w{4}`, "g");

/** A notice as someone who can't pay reads it: which card or bank account is left out */
export const hideMethod = (summary: string) => summary.replace(METHOD, (_, before: string) => `${before}${before === "" || before === ". " ? "A" : "a"} saved card or bank account`);

/** A member as another person may read them. A suspension or a turned-off account is for that person,
 * those who manage people, and super */
export function memberView<T extends Pick<Member, "userId" | "suspended" | "off">>(m: T, viewer: { operator: boolean; admin: boolean; userId: string | undefined }): T {
  if (viewer.operator || viewer.admin || m.userId === viewer.userId) return m;
  return { ...m, suspended: undefined, off: undefined };
}

/** Whether an organization sees this person's own profile: only once they've joined, and until they're removed.
 * An admin can set "joined" on an invitation, so the date they first came in counts too */
export const sharesProfile = (m: Pick<Member, "status" | "joinedAt">) => m.status === "joined" && Boolean(m.joinedAt);

/** Whether someone still has to accept: invited, or marked as joined by an admin (once possible) and never here since */
export const awaitsYes = (m: Pick<Member, "status" | "joinedAt" | "lastSeenAt">) => m.status === "invited" || (m.status === "joined" && !m.joinedAt && !m.lastSeenAt);


/** What someone still hears while they, or their organization, are turned off: agreements, invoices, and payments,
 * the organization's access, its deletion, reset, or return, and `own` account, never activity they can't open */
export const reachesOff = (action: string, own: boolean) =>
  groupOf(action).id === "billing" || action.startsWith("access.") || /^org\.(archived|reset|restored)$/.test(action) || (accountNotice(action) && own);

/** neon1's working copy, not yet the client's to see: a draft invoice before it's issued, a draft option before it's shared */
export const unshared = (item: { kind: string; status: string; neverShared?: boolean | undefined }) =>
  Boolean(item.neverShared) || (item.status === "draft" && (item.kind === "invoice" || item.kind === "option"));


/** Whether a comment made at `at` was said while its invoice was neon1's draft. It stays with neon1 after the invoice is issued */
type Withheld = { from: string; to?: string | undefined }[];

/** Was this option neon1's alone at `at`: before it was first shared, or while taken back to draft? */
export const withheldAt = (item: { sharedAt?: string | undefined; withheld?: Withheld | undefined }, at: string) =>
  Boolean((item.sharedAt && at < item.sharedAt) || item.withheld?.some((w) => at >= w.from && (!w.to || at < w.to)));

/** The stretches after an option goes back to draft, or out of it again, at `at` */
export function withholding(was: Withheld | undefined, hidden: boolean, at: string): Withheld | undefined {
  const list = was ?? [];
  const open = list.length > 0 && !list.at(-1)!.to;
  if (!hidden) return open ? [...list.slice(0, -1), { ...list.at(-1)!, to: at }] : was;
  if (open) return was;
  // Full: the last stretch reopens, which hides more, never less
  return list.length >= 50 ? [...list.slice(0, -1), { from: list.at(-1)!.from }] : [...list, { from: at }];
}

export const saidOnDraft = (item: { kind: string; status: string; fields: Record<string, unknown> } | undefined, at: string) =>
  Boolean(item && (unshared(item) || (item.kind === "invoice" && at < String(item.fields.issuedAt ?? ""))));

/** One account's suspension reaches that person and the organization's admins, not every colleague */
export const accountNotice = (action: string) => action.startsWith("account.");

/** Who may read that an account was suspended or turned off: that person, the organization's admins, and neon1 */
export const seesAccount = (e: { action: string; target: string }, viewer: { operator: boolean; admin: boolean; userId: string | undefined }) =>
  !accountNotice(e.action) || e.target === viewer.userId || viewer.admin || viewer.operator;


/**
 * The wording of a notice to a person (bell and email). The stored audit summary keeps "Proposal 0041-r1"
 * so numbering and hashes never change; on a quick fix, whose client reads a quote, the notice says
 * "Quote 0041-r1" instead. Only the proposal's reference is reworded, and only when `quick` is true
 */
export const noticeSummary = (summary: string, quick: boolean) =>
  (quick ? summary.replace(/\bProposal (?=\d{4,}-r\d+)/g, "Quote ") : summary).replace(INTERNAL_IDS, "");

// neon1's own numbering of an account ("(NP-0235 → N1-0902)") stays in the record and out of a notice
const INTERNAL_IDS = / \((?:NP|N1)-\d+ → (?:NP|N1)-\d+\)$/;

/** A project moved again within this long of an earlier move makes the earlier one old news */
export const MOVE_SETTLE_MS = 30 * 60_000;

/**
 * Notices worth showing, from events newest first: a project that moves lane several times in a row
 * (neon1 setting it up, or a workflow change) is one notice, the latest, not one per lane
 */
export function settledMoves<E extends { action: string; target: string; at: string }>(events: E[]): E[] {
  const next = new Map<string, number>();
  return events.filter((e) => {
    if (e.action !== "project.moved") return true;
    const at = Date.parse(e.at), newer = next.get(e.target);
    next.set(e.target, at);
    return newer === undefined || newer - at > MOVE_SETTLE_MS;
  });
}

/** How close to becoming a client a signed agreement counts as part of the welcome */
const WELCOME_MS = 10 * 60_000;

/**
 * A client's bell, from events newest first, kept to what they'd act on or want on record: becoming a client and the
 * agreement signed with it are one welcome; options wait for the proposal that issues them; neon1's logged time stays
 * on the project; and an invoice since paid in full is said once, by its payment
 */
export function clientEssentials<E extends { action: string; summary: string; at: string }>(events: E[]): E[] {
  const paid = new Set(events.filter((e) => e.action === "payment.received" && /paid in full/.test(e.summary)).map((e) => /\bINV-[A-Z0-9-]+/.exec(e.summary)?.[0]));
  const joined = events.filter((e) => e.action === "prospect.promoted").map((e) => Date.parse(e.at));
  const withWelcome = (e: E) => e.action === "agreement.signed" && joined.some((at) => Math.abs(Date.parse(e.at) - at) <= WELCOME_MS);
  const signed = events.some(withWelcome);
  return events.filter((e) => !/^option\.(created|updated|deleted|quoted)$/.test(e.action) && !e.action.startsWith("time.")
    && !(e.action === "invoice.issued" && paid.has(/\bINV-[A-Z0-9-]+/.exec(e.summary)?.[0])) && !withWelcome(e))
    .map((e) => e.action === "prospect.promoted" ? { ...e, summary: `Welcome. ${e.summary.replace(INTERNAL_IDS, "").replace(/ became a client$/, "")} is now a client${signed ? ", with the service agreement signed" : ""}` } : e);
}

/** The group an audit action belongs to; unknown actions count as updates */
export function groupOf(action: string): NotifyGroup {
  return NOTIFY_GROUPS.find((g) => g.match(action)) ?? NOTIFY_GROUPS.find((g) => g.id === "updates")!;
}




/** Should this person get an email (or a text) for this action? */
export function wants(prefs: NotifyPrefs | undefined, action: string, channel: "email" | "sms"): boolean {
  // The agreement's written notices always go by email, whatever the person chose
  if (channel === "email" && CONTRACT_NOTICES.has(action)) return true;
  const g = groupOf(action);
  const mine = prefs?.[g.id];
  return mine ? mine[channel] : channel === "email" ? g.email : false;
}
