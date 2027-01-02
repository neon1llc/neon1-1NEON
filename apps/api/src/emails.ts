// apps/api/src/emails.ts - The emails 1NEON sends to its people, as plain text plus HTML in one layout (@neon1llc/tokens/email/fact-mail).
// Every email says what happened in a short subject, shows the facts in a table, offers one action, and says why it
// arrived and how to change that. The sender name (mail.ts) says what kind of mail it is; dev marks only that name.


import { atEnd, describesLabel, foundLabel } from "@1neon/domain";
import { factMail, gist, subjectOf, type Block, type ChangeRow, type Fact, type Figure } from "@neon1llc/tokens/email/fact-mail";
import type { AlertSender } from "./lib/alert.ts";
import { sentAt, type SenderKind } from "./mail.ts";

// Replies to mail sent from a no-reply address go to neon1's inbox
const HELLO = "hello@neon1.tech";
export const when = (at: Date, zone?: string) => sentAt(at, zone).replace(/^Sent /, "");


/** The invite email: plain text plus the HTML version */
export function inviteEmail(opts: { orgName: string; inviter: string; url: string }) {
  const mail = factMail({
    kicker: "invitation",
    title: `Join ${opts.orgName} on 1NEON`,
    preheader: `${opts.inviter} invited you to ${atEnd(opts.orgName)}`,
    intro: [`${opts.inviter} invited you. Your projects, decisions, files, and invoices with neon1 are all there.`],
    facts: [{ k: "Sign in", v: "With a code sent to this address" }],
    action: { label: "Open the invitation", url: opts.url },
    why: "Not expecting this? Ignore it. You join only if you accept.",
    more: ["Reply to this email to ask a question."],
  });
  return { subject: subjectOf("Invitation", `${opts.orgName}, from ${opts.inviter}`, 90), ...mail, as: "portal" as SenderKind, replyTo: HELLO };
}


/** The sign-in code email Cognito sends through the custom message trigger. `code` may be Cognito's
 * {####} placeholder; the browser demo passes a real one */
export function signInCodeEmail(opts: { code: string; portal: string; at?: Date; zone?: string; gate?: boolean; app?: string }) {
  // Mail apps that offer to copy a code (Gmail's "Code requested") look for a plain sentence naming the
  // code; the preheader and the plain text both say it that way. Cognito fills in the code in the body
  // only, so the subject carries the time it was sent: mail apps then don't stack every code into one
  // conversation, where an old one is easy to grab
  const sent = when(opts.at ?? new Date(), opts.zone).match(/\d{1,2}:\d{2}\s[AP]M\s[^\s(]+/)?.[0];
  // The private dev site's gate signs in through the same pool; its email says so, and `portal` is where its link lands
  // Bright signs in with the same neon1 account and names itself
  const to = opts.app ?? (opts.gate ? "neon1 dev" : "1NEON");
  return codeEmail({ kind: "sign-in code", title: "Your sign-in code", says: `Your ${to} sign-in code is`, subject: `Your ${to} sign-in code, sent ${sent}`, code: opts.code, portal: opts.portal, action: "Sign in with this code" });
}


/** The code a visitor on neon1.tech types back to prove an address is theirs; the time in the subject keeps codes apart */
export function siteCodeEmail(opts: { code: string; at?: Date; zone?: string }) {
  const sent = when(opts.at ?? new Date(), opts.zone).match(/\d{1,2}:\d{2}\s[AP]M\s[^\s(]+/)?.[0];
  const mail = factMail({ kicker: "email code", title: "Your code", preheader: `Your neon1 code is ${opts.code}. Works for a few minutes.`, textIntro: [`Your neon1 code is ${opts.code}.`], code: opts.code, codeNote: "Works for a few minutes.", facts: [], why: "Wasn't you? Ignore this email." });
  return { subject: `Your neon1 code, sent ${sent}`, ...mail, as: "security" as SenderKind };
}


/** The code that confirms it's you just before an approval or signature; the time in the subject keeps codes apart */
export function approveCodeEmail(opts: { code: string; portal: string; at?: Date; zone?: string }) {
  const sent = when(opts.at ?? new Date(), opts.zone).match(/\d{1,2}:\d{2}\s[AP]M\s[^\s(]+/)?.[0];
  return codeEmail({ kind: "confirmation code", title: "Confirm it's you", says: "Your 1NEON code to confirm it's you is", subject: `Your 1NEON confirmation code, sent ${sent}`, code: opts.code, portal: opts.portal });
}


/** One code email, for each kind of code Cognito sends. `portal` is the sign-in page. The HTML is only the code, how
 * long it lasts, and the button: the sentence code readers look for rides in the preheader and the plain text. Cognito
 * refuses a message over 20,000 characters, so this one stays lean (a test holds it under 18,000) */
export function codeEmail(o: { kind: string; title: string; says: string; lead?: string; subject: string; code: string; portal: string; action?: string; to?: string }) {
  const signIn = o.action !== undefined;
  const mail = factMail({
    kicker: o.kind,
    title: o.title,
    preheader: `${o.says} ${o.code}. Works for a few minutes.`,
    textIntro: [`${o.says} ${o.code}.`, ...(o.lead ? [o.lead] : [])],
    code: o.code,
    codeNote: "Works for a few minutes.",
    facts: [],
    // The code also comes as a link that finishes sign-in; it rides in the fragment, which browsers
    // never send to a server, and only works where sign-in started
    action: signIn ? { label: o.action!, url: `${o.portal}#code=${o.code}` } : { label: "Open 1NEON", url: o.portal },
    why: signIn ? "The button works in the browser where you asked for the code. The code works anywhere." : "Wasn't you? Ignore this email.",
    ...(signIn ? { more: ["Wasn't you? Ignore this email."] } : {}),
  });
  return { subject: o.subject, ...mail, as: "security" as SenderKind };
}


/** Notice that a sign-in method was added or removed or replaced, with where to check; it goes out even when the
 * person did it. The time stays: for a security notice it is the record */
function securityEmail(opts: { url: string; what: string; how: "added" | "removed" | "replaced" | "used"; email?: string; at?: Date; zone?: string; effect: string; notMe?: string }) {
  const at = opts.at ?? new Date();
  const mail = factMail({
    kicker: "security notice",
    title: `${opts.what} was ${opts.how}`,
    sub: `${{ added: "to", removed: "from", replaced: "on", used: "on" }[opts.how]} your neon1 account`,
    preheader: `${opts.what} was just ${opts.how} on your account.`,
    intro: [opts.effect],
    facts: [
      ...(opts.email ? [{ k: "Account", v: opts.email }] : []),
      { k: "When", v: when(at, opts.zone) },
    ],
    ask: { lead: "Wasn't you?", text: opts.notMe ? "Sign every device out, then reply to this email." : "Reply to this email now." },
    action: opts.notMe ? { label: "This wasn't me", url: opts.notMe } : { label: "Open your profile", url: opts.url },
    why: "Every sign-in change is emailed to you, even your own.",
  });
  return { subject: subjectOf(`${opts.what} was ${opts.how}`, "your neon1 account", 90), ...mail, as: "security" as SenderKind, replyTo: HELLO };
}


/** Notice that a passkey (or other sign-in method) was added, with where to check */
export function passkeyEmail(opts: { url: string; what?: string; email?: string; at?: Date; zone?: string; notMe?: string }) {
  const what = opts.what ?? "A passkey";
  return securityEmail({ ...opts, what, how: "added", effect: "You can now use it to confirm admin actions." });
}


/** Notice that a number was confirmed for texts, in case someone else put theirs in */
export function phoneEmail(opts: { url: string; last4: string; email?: string; at?: Date; zone?: string; notMe?: string }) {
  return securityEmail({ ...opts, what: `A phone number ending in ${opts.last4}`, how: "added", effect: "Your 1NEON texts now go to it. It can't confirm admin actions unless you turn that on." });
}


/** A passkey signed in that 1NEON never saw being added */
export function unknownPasskeyEmail(opts: { url: string; email?: string; at?: Date; zone?: string; notMe?: string }) {
  return securityEmail({ ...opts, what: "A passkey 1NEON didn't add", how: "used", effect: "It can't confirm admin actions." });
}


/** Notice that a sign-in method was removed or replaced */
export function factorRemovedEmail(opts: { url: string; what: string; how: "removed" | "replaced"; email?: string; at?: Date; zone?: string; notMe?: string }) {
  const after = opts.how === "replaced" ? "Codes from the old one no longer work" : "It can no longer confirm admin actions";
  return securityEmail({ ...opts, effect: `${after}, and other sessions must confirm again before their next one.` });
}


/** Notice that neon1 reset someone's sign-in after a lost passkey (scripts/reset-sign-in.mjs), in case it wasn't them who asked */
export function signInResetEmail(opts: { url: string; email?: string; at?: Date; zone?: string }) {
  const mail = factMail({
    kicker: "security notice",
    title: "neon1 reset your sign-in",
    sub: "on your neon1 account",
    preheader: "Your old passkeys no longer work, and every device was signed out.",
    intro: ["neon1 reset your sign-in after checking by phone that it was you. Your old passkeys no longer work, and every device was signed out. Sign in with a code sent to this address, then add a new passkey."],
    facts: [
      ...(opts.email ? [{ k: "Account", v: opts.email }] : []),
      { k: "When", v: when(opts.at ?? new Date(), opts.zone) },
    ],
    ask: { lead: "Didn't ask for this?", text: "Reply to this email now." },
    action: { label: "Sign in", url: opts.url },
    why: "Every sign-in change is emailed to you, even one neon1 makes for you.",
  });
  return { subject: subjectOf("neon1 reset your sign-in", "your neon1 account", 90), ...mail, as: "security" as SenderKind, replyTo: HELLO };
}


/** The person's own record that they asked neon1 to delete their account, and how to take it back */
export function deletionAskedEmail(opts: { email: string; at?: Date; zone?: string }) {
  const mail = factMail({
    kicker: "account",
    title: "You asked to delete your account",
    preheader: "neon1 will answer by email within 30 days. Nothing is deleted yet.",
    intro: ["neon1 will answer by email within 30 days, saying what goes, what has to stay, and for how long. Nothing is deleted until then."],
    facts: [{ k: "Account", v: opts.email }, { k: "Asked", v: when(opts.at ?? new Date(), opts.zone) }],
    ask: { lead: "Changed your mind, or wasn't you?", text: "Reply to this email." },
    why: "Sent because this was asked from your 1NEON profile.",
  });
  return { subject: subjectOf("You asked to delete your account", "1NEON", 90), ...mail, as: "security" as SenderKind, replyTo: HELLO };
}


/** A sign-in from a browser this account hasn't used, with one way to shut everything */
export function newDeviceEmail(opts: { email: string; device: string; place: string; notMe: string; at?: Date; zone?: string; others?: number }) {
  const at = opts.at ?? new Date();
  const mail = factMail({
    kicker: "security notice",
    title: "New sign-in",
    sub: "to 1NEON",
    preheader: `${opts.device}${opts.place ? `, ${opts.place}` : ""}. Wasn't you? Sign every device out.`,
    facts: [
      { k: "Account", v: opts.email },
      { k: "Device", v: opts.device },
      ...(opts.place ? [{ k: "Near", v: opts.place }] : []),
      { k: "When", v: when(at, opts.zone) },
      ...(opts.others ? [{ k: "Also", v: `${opts.others} other new ${opts.others === 1 ? "sign-in" : "sign-ins"} since the last email` }] : []),
    ],
    ask: { lead: "Was this you?", text: "Then there's nothing to do." },
    action: { label: "This wasn't me", url: opts.notMe },
    why: "Sent when a new browser signs in to your account.",
  });
  return { subject: subjectOf("New sign-in", opts.device, 90), ...mail, as: "security" as SenderKind, replyTo: HELLO };
}


/** To a client's admins and neon1: someone reported a sign-in as not theirs */
export function heldEmail(opts: { name: string; email: string; url: string; finished?: boolean }) {
  const held = "Their agreement, payment, and people changes are held for 24 hours, or until they use their passkey.";
  const mail = factMail({
    kicker: "security notice",
    title: "Reported sign-in",
    sub: "on a 1NEON account",
    preheader: `${opts.name} reported a sign-in as not theirs.`,
    facts: [{ k: "Account", v: opts.email }],
    ask: opts.finished === false
      ? { lead: "Signing out every device didn't finish.", text: `Some sign-ins may still work until they open the link in their email again. You get another email when it has finished. ${held}` }
      : { lead: "Every device was signed out.", text: `Passkeys, other sign-in methods, and phone numbers for texts added in the last 7 days were removed. ${held}` },
    action: { label: "Open 1NEON", url: opts.url },
    why: "Sent to admins and neon1 when someone reports a sign-in.",
  });
  return { subject: subjectOf("Reported sign-in", opts.name, 90), ...mail, as: "security" as SenderKind, replyTo: HELLO };
}


// --- Notices -----------------------------------------------------------------

/** A short name for each kind of event, for the subject and the title */
const LABELS: Record<string, string> = {
  "prospect.signedup": "Free account created", "prospect.kept": "Free account kept", "prospect.promoted": "Became a client",
  "prospect.suspended": "Free account suspended", "prospect.resumed": "Free account resumed", "prospect.held": "Free account held", "prospect.released": "Free account released", "prospect.downgraded": "Became a potential",
  "access.suspended": "Organization suspended", "access.recommissioned": "Organization recommissioned", "account.suspended": "Account suspended", "account.recommissioned": "Account recommissioned",
  "recommission.requested": "Recommission requested", "org.archived": "Organization deleted", "org.reset": "Organization reset", "org.restored": "Organization restored", "org.kept": "Kept active", "org.unkept": "Back on the activity clock",
  "member.invited": "Person invited", "member.joined": "Person joined", "member.updated": "Access changed", "member.signedin": "Signed in", "file.opened": "File opened",
  "doc.uploaded": "File uploaded", "doc.moved": "File moved", "doc.deleted": "File removed",
  "decision.approved": "Decision approved", "decision.changed": "Decision changed", "option.quoted": "Quote issued",
  "proposal.issued": "Proposal issued", "proposal.refresh_asked": "Refresh asked", "purchase.agreed": "Purchase agreed", "purchase.asked": "Purchase to agree", "change.approval_ended": "Approval ended", "purchase.approval_ended": "Agreement ended", "change.agreed": "Change approved", "change.asked": "Change to approve", "handoff.accepted": "Handover accepted",
  "agreement.signed": "Agreement signed", "agreement.choices": "Agreement choices changed", "billing.details": "Billing details updated", "invoice.issued": "Invoice issued", "invoice.voided": "Invoice voided", "invoice.drafted": "Invoice drafted", "invoice.disputed": "Invoice disputed", "invoice.dispute_resolved": "Dispute answered", "invoice.reminded": "Invoice overdue", "invoice.money_sent": "Money sent back", "invoice.autopay_off": "Paying another way", "invoice.autopay_set": "Charge scheduled", "invoice.autopay_held": "Charge held", "hours.warned": "Hours near the high end", "billing.method_saved": "Card or bank account saved", "billing.method_removed": "Card or bank account removed",
  "project.handed_over": "Work handed over", "project.waiting": "Waiting on you", "project.waiting_cleared": "No longer waiting on you", "project.paused": "Work paused", "project.resumed": "Work resumed", "project.ended": "Project ended", "project.pay_notice": "Notice to pay", "project.end_notice": "Notice of ending",
  "payment.started": "Payment started", "payment.received": "Payment received", "payment.failed": "Payment failed", "payment.reversed": "Payment reversed", "payment.restored": "Payment restored", "payment.refunded": "Payment refunded", "payment.refund_failed": "Refund not sent", "payment.held": "Amount held",
  "project.moved": "Project moved", "project.created": "Project created", "project.trashed": "Project moved to Trash", "project.updated": "Project updated",
  "project.decider_changed": "Decision maker changed", "project.grown": "Quick fix grew into a project", "org.stages": "Stages changed", "org.profile": "Profile changed", "org.created": "Organization created",
  "comment.created": "New comment", "request.assessment": "First read requested", "request.call": "Call requested",
  "calendar.created": "Calendar event added", "calendar.updated": "Calendar event changed", "calendar.deleted": "Calendar event removed",
};

/** The short name for an action; an item's own kind names the rest ("task.created" is "Task added") */
export function noticeLabel(action: string): string {
  if (LABELS[action]) return LABELS[action]!;
  if (/^[a-z_]+\.assigned$/.test(action)) return "Assigned to you";
  const m = /^([a-z_]+)\.(created|updated|deleted)$/.exec(action);
  if (!m) return "Update";
  const kind = m[1]!.replace(/_/g, " ");
  return `${kind[0]!.toUpperCase()}${kind.slice(1)} ${{ created: "added", updated: "changed", deleted: "removed" }[m[2] as "created"]}`;
}

// First words of a summary that need the actor in front of them ("Added task" becomes "Tomas added task")
const ACTOR_VERBS = new Set(["added", "removed", "created", "uploaded", "moved", "asked", "changed", "approved", "quoted", "issued", "drafted", "voided", "invited", "updated", "deleted", "renamed", "assigned"]);

/** One plain sentence: who did what. The stored summary has the project's key in front, which the Project row carries */
function noticeSentence(by: string, summary: string): string {
  // The record's count of edits means nothing to a reader: the revision's code names what was approved
  const s = summary.replace(/^[A-Z][A-Z0-9]*-\d+: /, "").replace(/" \(version \d+\)/g, '"');
  if (!s) return summary;
  const first = /^([A-Za-z]+)/.exec(s)?.[1]?.toLowerCase();
  return first && ACTOR_VERBS.has(first) ? `${by} ${s[0]!.toLowerCase()}${s.slice(1)}` : `${s[0]!.toUpperCase()}${s.slice(1)}`;
}


/** What the outbox knows about one event and one reader */
interface NoticeOpts {
  orgName: string;
  trial: boolean; // a free account's space, not a client's
  ref?: string; // the organization's id, such as NP-0002
  by: string; // "You", a person's name, or the payment page
  askedOf?: string; // on an invoice, who is asked to pay it, when that's someone else
  byEmail?: string;
  action: string; // the audit action, which names the kind of event
  summary: string; // the stored summary, worded for this reader
  projectKey?: string;
  projectUrl?: string;
  url: string; // what the button opens
  button?: string;
  important?: boolean; // in a group that emails by default
  operator?: boolean; // the reader is neon1 itself
  quick?: boolean; // a quick fix, whose client reads "quote" where a project says "proposal"
  changes?: string[]; // each change an edit made, in words ("health At risk → On track")
  until?: string; // the day a kept free account now closes, written out ("January 18, 2027")
  quote?: string; // what someone wrote, for a comment
  itemTitle?: string; // what a comment is on
  details?: Fact[]; // what neon1 knows of a free account (kind, place, link, how they found neon1), for neon1's alerts
  settingsUrl?: string; // the profile page where notifications are chosen
  at?: Date;
  zone?: string; // the reader's IANA time zone
}


/** Which sender an event goes out from: see SENDERS in mail.ts */
function noticeSender(o: Pick<NoticeOpts, "trial" | "operator" | "important" | "action">): SenderKind {
  if (o.trial) return o.operator && o.important ? "reach" : "trial";
  if (o.operator) return "alerts";
  return /^(invoice|payment)\./.test(o.action) ? "billing" : "portal";
}


// Events whose time is the record, so their mail keeps a When row: decisions, agreements, and signatures
const RECORDED = new Set(["decision.approved", "decision.changed", "agreement.signed", "agreement.choices", "change.agreed", "purchase.agreed", "handoff.accepted"]);

// Dates as the billing summaries write them, short or long month
const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DATE = /\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sep(?:t(?:ember)?)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\.? (\d{1,2}), (\d{4})\b/;
// "Dec 4, 2026" and "December 4, 2026" both read as the long form
const longDate = (m: RegExpExecArray) => `${MONTH_NAMES.find((n) => n.startsWith(m[1]!.slice(0, 3)))} ${m[2]}, ${m[3]}`;

/** What an invoice or payment notice says, read from the stored summary the billing routes write
 * ("FLOW-1: issued INV-0007 for $1,200.00, due December 4, 2026"); undefined when any part is missing, so the
 * notice falls back to its general form */
export function invoiceFacts(action: string, summary: string): { number: string; amount: string; due?: string; bank?: boolean; charge?: string } | undefined {
  const number = /\bINV-[A-Z0-9]+(?:-[A-Z0-9]+)*\b/.exec(summary)?.[0];
  const moneys = [...summary.matchAll(/\$\d[\d,]*\.\d{2}\b/g)].map((m) => m[0]);
  const d = DATE.exec(summary);
  const due = d ? longDate(d) : undefined;
  if (!number || !moneys.length) return undefined;
  // "Visa •••• 4242 is charged that day" or "Charged to Visa •••• 4242 now": the saved method it's charged to. Someone
  // who can't pay gets "A saved card or bank account" in its place (hideMethod), and still hears that it's charged
  const charge = /(?:Charged to |\d\. (?!Charged))([^•]*?(?:•••• \w{4}|a saved card or bank account))(?: is charged| now)/i.exec(summary)?.[1]?.replace(/^A saved/, "a saved");
  if (action === "invoice.issued" || action === "invoice.reminded") return due ? { number, amount: moneys[0]!, due, charge } : undefined;
  if (action === "payment.failed") return { number, amount: moneys.at(-1)!, bank: /bank payment/i.test(summary) };
  if (action === "payment.received") return { number, amount: moneys[0]! };
  return undefined;
}

/** What a refund in Stripe says (refunds.ts): how much, on which invoice, and where it went, or that it didn't go */
export function refundFacts(action: string, summary: string): { number: string; amount: string; on?: string; to?: string; pending?: boolean; deposit?: boolean; here?: boolean; again?: string; due?: string; all?: string; charge?: string; chargedOn?: string; canceled?: boolean } | undefined {
  const made = action === "payment.refunded" && /(\$[\d,]+\.\d{2}) paid on (\S+) (was refunded on|is being refunded since) (\w+ \d+, \d{4}) to (the [a-z ]+) it came from/.exec(summary);
  if (made) {
    // The words are owedAgain's (reversals.ts)
    const owed = /, (\$[\d,]+\.\d{2}) is owed again(?:, due (\w+ \d+, \d{4})|,? and (?:is|(\$[\d,]+\.\d{2}) in all is) (charged to .+? on (\w+ \d+, \d{4})), unless you choose to pay another way)?$/.exec(summary);
    return { amount: made[1] ?? "", number: made[2] ?? "", on: made[4] ?? "", to: made[5] ?? "", ...(made[3]?.startsWith("is") ? { pending: true } : {}), ...(summary.endsWith("the final invoice doesn't take it off") ? { deposit: true } : {}), ...(summary.endsWith("It isn't owed on this invoice") ? { here: true } : {}), ...(owed ? { again: owed[1], due: owed[2], all: owed[3], charge: owed[4], chargedOn: owed[5] } : {}) };
  }
  const not = action === "payment.refund_failed" && /the refund of (\$[\d,]+\.\d{2}) on (\S+) (was canceled|didn't go through)/.exec(summary);
  return not ? { amount: not[1] ?? "", number: not[2] ?? "", canceled: not[3] === "was canceled" } : undefined;
}

/**
 * What a payment taken back says: neon1's reversal of one it recorded by hand (reversals.ts), or what a bank took back
 * (`bank`, disputes.ts). How much, what is owed again, and when it's due or charged. Undefined while a bank only holds it
 */
export function reversalFacts(summary: string): { number: string; amount: string; received?: string; bank?: boolean; again?: string; due?: string; charge?: string; on?: string; all?: string; reason?: string } | undefined {
  const m = /^(?:[A-Z][A-Z0-9]*-\d+: )?(?:the bank took back )?(\$[\d,]+\.\d{2}) (?:recorded on (\S+) as received (\w+ \d+, \d{4}) was reversed|paid on ([^\s,.]+))(?:\. Nothing more is owed for it|, so (\$[\d,]+\.\d{2}) is owed again(?:, due (\w+ \d+, \d{4})|,? and (?:is|(\$[\d,]+\.\d{2}) in all is) (charged to .+? on (\w+ \d+, \d{4})), unless you choose to pay another way)?)(?:: ([\s\S]+))?$/.exec(summary);
  const bank = summary.includes(": the bank took back ") || summary.startsWith("the bank took back ");
  if (!m || (bank ? !m[4] : !m[2] || !m[10])) return undefined;
  return { amount: m[1] ?? "", number: m[2] ?? m[4] ?? "", received: m[3], ...(bank ? { bank } : {}), again: m[5], due: m[6], all: m[7], charge: m[8], on: m[9], reason: m[10] };
}

/** The first `n` characters of what someone wrote, cut at a word with an ellipsis, for the quote in a mail */
export function quoteOf(text: string, n = 600): string {
  const t = text.trim();
  return t.length <= n ? t : `${t.slice(0, n).replace(/\s+\S*$/, "")}…`;
}

/** "health At risk → On track" as a row: the words before the first value are the key. A change that has no before
 * and after ("archived", "added Sam as editor") shows whole as one row */
export function parseChange(change: string): ChangeRow {
  const whole = { text: `${change[0]?.toUpperCase() ?? ""}${change.slice(1)}` };
  const arrow = change.indexOf(" → ");
  if (arrow < 0) return whole;
  const words = change.slice(0, arrow).split(" ");
  const bare = (v: string) => v.replace(/^"(.*)"$/s, "$1");
  // The key is the lowercase words at the start; the first capitalized, quoted, or numeric word, or a word such as
  // "none", starts the old value
  let i = 0;
  while (i < words.length && /^[a-z]+$/.test(words[i]!) && !/^(none|yes|no|blank|set)$/.test(words[i]!)) i++;
  const from = bare(words.slice(i).join(" ")), to = bare(change.slice(arrow + 3));
  if (i === 0 || !from || !to) return whole;
  return { k: `${words[0]![0]!.toUpperCase()}${words.slice(0, i).join(" ").slice(1)}`, from, to };
}


/** To an organization's people when neon1 deletes, resets, or restores it: what that means for them, and until when it can
 *  be undone. A deleted organization has no page to open, so that mail asks for a reply instead. `contact` is where someone
 *  goes who can't open the organization afterward: one a reset shut out (`cleared`), or whose access is turned off. `suspended` is what of theirs still
 *  is: they can look around there, and change nothing */
export function orgFateEmail(o: { action: string; orgName: string; until?: string; undone?: boolean; url: string; settingsUrl?: string; contact?: string; cleared?: boolean; suspended?: "org" | "account" }) {
  const gone = o.action === "org.archived", reset = o.action === "org.reset";
  const title = gone ? `${o.orgName} was deleted from 1NEON` : reset ? `${o.orgName} was reset on 1NEON` : `${o.orgName} is back on 1NEON`;
  const says = gone ? "Nobody can open it now. neon1 can bring it back until the day below, when its projects, files, and messages are erased. Signed, billed, and paid records are kept for seven years."
    : reset ? `neon1 cleared its records so it can start fresh${o.cleared ? ", and with them your access" : ""}. neon1 can bring them back until the day below.`
    : o.undone ? "The records cleared by its reset are back."
    : o.contact ? "It has everything it had, but access is turned off, so you can't open it for now." : `You can open it again, with everything it had.${o.suspended ? ` ${o.suspended === "org" ? "It's" : "Your account there is"} still suspended, so you can look around but not make changes until it's recommissioned.` : ""}`;
  const mail = factMail({
    kicker: noticeLabel(o.action).toLowerCase(),
    title,
    preheader: gist(says, 110),
    intro: [says],
    facts: [],
    ...(o.until ? { figure: { kind: "date" as const, value: o.until, note: gone ? "The day it's erased" : "The last day to undo it" } } : {}),
    ...(gone ? {} : { action: o.contact ? { label: "Contact neon1", url: o.contact } : { label: "Open in 1NEON", url: o.url } }),
    ...(gone || reset ? { ask: { lead: "Want it back, or didn't expect this?", text: "Reply to this email." } } : {}),
    why: gone || o.cleared ? `You were a member of ${o.orgName} on 1NEON.` : `You're a member of ${o.orgName} on 1NEON.`,
    settingsUrl: o.settingsUrl,
  });
  return { subject: subjectOf(noticeLabel(o.action), o.orgName, 90), ...mail, as: "portal" as SenderKind, replyTo: HELLO };
}


/**
 * A notification by email: what happened, who did it, where, and what to do. The sender says what part of 1NEON it is
 * from ("1NEON Reach" for an important action in a free account, to neon1 only; "neon1 Alerts" for neon1's own copy of a client's changes; "1NEON Billing" for invoices and
 * payments; "1NEON" for the rest). The subject is the kind of event and where, never the whole story.
 * The headline is the sentence; the project and organization sit under it; a figure carries the one thing worth seeing
 * (an amount, what changed), and a comment's own words come before anything else
 */
/** Said with every answer to an invoice dispute: the agreement takes a dispute in 1NEON or by email */
const DISPUTE_NEXT = "If you don't agree with the answer, write to neon1 in the project's chat or by email.";

export function noticeEmail(o: NoticeOpts) {
  const at = o.at ?? new Date();
  const as = noticeSender(o);
  const credit = o.action === "invoice.issued" ? /issued credit (INV-[A-Z0-9-]+) for (\$[\d,]+\.\d{2})(?: against (INV-[A-Z0-9-]+))?/.exec(o.summary) : null;
  const label = credit ? "Credit issued" : o.quick ? noticeLabel(o.action).replace("Proposal", "Quote") : noticeLabel(o.action);
  const signup = o.action === "prospect.signedup";
  const sentence = signup ? `${o.by} created a free account` : noticeSentence(o.by, o.summary).replace(/\.$/, "");
  // neon1 sees the account's reference; a member sees the project, then the organization
  const org = o.operator && o.ref ? `${o.orgName} (${o.ref})` : o.orgName;
  const where = [o.projectKey, org].filter(Boolean).join(" · ");
  const why =
    as === "reach" ? "You're super in 1NEON, and this is an important action in a free account."
    : as === "alerts" ? "You're super in 1NEON, and this is a change in a client organization."
    : o.trial ? `You're a member of ${o.orgName}'s free account on 1NEON.`
    : `You're a member of ${o.orgName} on 1NEON.`;
  const open = { label: o.button ?? "Open in 1NEON", url: o.url };
  const money = invoiceFacts(o.action, o.summary), undone = o.action === "payment.reversed" ? reversalFacts(o.summary) : undefined, back = refundFacts(o.action, o.summary);
  let title = sentence, sub: string | undefined = where, intro: string[] = [];
  let figure: Figure | undefined, blocks: Block[] | undefined, action = open;
  const facts: Fact[] = [];
  // A credit takes money off an invoice, so it is named for that and never reads as a bill
  if (credit) {
    title = `Credit ${credit[1]}`;
    figure = { kind: "amount", value: credit[2]!, note: credit[3] ? `Comes off ${credit[3]}` : "Credit" };
    action = { label: o.button && o.button !== "See the invoice" ? o.button : "See the credit", url: o.url };
  } else if (undone) {
    title = undone.bank ? "Payment taken back" : "Payment reversed";
    figure = { kind: "amount", value: undone.again ?? undone.amount, note: !undone.again ? `${undone.bank ? "Taken back" : "Reversed"} on ${undone.number}, and nothing more is owed` : `Owed again on ${undone.number}${undone.charge ? `, ${undone.all ? `and ${undone.all} in all ` : ""}${undone.charge}` : undone.due ? `, due ${undone.due}` : ""}`, ...(undone.again ? { tone: "warn" as const } : {}) };
    intro = [undone.bank ? `The bank took back ${undone.amount} paid on ${undone.number}.` : `The payment of ${undone.amount} recorded as received ${undone.received} was reversed.`, ...(undone.on ? [`To pay another way, choose it on the invoice before ${undone.on}.`] : undone.again && o.askedOf ? [`${o.askedOf} is asked to pay it.`] : [])];
    if (undone.reason) blocks = [["", quoteOf(undone.reason)]];
    action = { label: o.button ?? "See the invoice", url: o.url };
  } else if (back) {
    title = back.on ? (back.pending ? "Refund on its way" : "Payment refunded") : back.canceled ? "Refund canceled" : "Refund didn't go through";
    figure = { kind: "amount", value: back.amount, note: back.on ? `${back.pending ? "Going back" : "Refunded"} on ${back.number}${back.again ? "" : back.deposit || back.here ? ", and not owed on it" : ", and not owed again"}` : `Not sent back on ${back.number}`, ...(back.on ? {} : { tone: "warn" as const }) };
    intro = back.on ? [back.pending ? `neon1 started this refund on ${back.on}. It goes to ${back.to} it came from.` : `neon1 refunded it on ${back.on} to ${back.to} it came from. It can take 5 to 10 business days to show there.`,
      ...(back.deposit ? ["The final invoice doesn't take it off."] : []),
      ...(back.again ? [`With the credits and bank returns on this invoice, ${back.again} is owed again${back.charge ? `, and ${back.all ? `${back.all} in all ` : ""}is ${back.charge}` : back.due ? `, due ${back.due}` : ""}.`, ...(back.chargedOn ? [`To pay another way, choose it on the invoice before ${back.chargedOn}.`] : [])] : [])]
      : ["This refund sent nothing back. neon1 has been told."];
    action = { label: o.button ?? "See the invoice", url: o.url };
  } else if (money && o.action === "payment.failed") {
    title = `The payment for ${money.number} failed`;
    figure = { kind: "amount", value: money.amount, note: "Still owed", tone: "warn" };
    // A retry is named with its day and how to stop it, so nobody pays by check and is charged as well
    const again = /didn't go through\. (.*?)\.? It's tried again on (.+?), or you can pay another way/.exec(o.summary);
    if (again) intro = [`${again[1]}. It's tried again on ${again[2]}. To stop that, choose Pay another way on the invoice before then.`];
    else if (money.bank) intro = ["The bank payment didn't go through."];
    action = { label: o.button && o.button !== "See the invoice" ? o.button : "Pay another way", url: o.url };
  } else if (money && o.action === "payment.received") {
    title = "Payment received";
    figure = { kind: "amount", value: money.amount, note: `For ${money.number}` };
    action = { label: o.button ?? "See the invoice", url: o.url };
  } else if (money) {
    title = `Invoice ${money.number}`;
    const late = o.action === "invoice.reminded", chargedNow = / now$/.test(o.summary);
    figure = { kind: "amount", value: money.amount, note: money.charge && !late ? (chargedNow ? `Charged to ${money.charge}` : `Charged to ${money.charge} on ${money.due}`) : `${late ? "Was due" : "Due"} ${money.due}`, ...(late ? { tone: "warn" as const } : {}) };
    if (money.charge && !late && !chargedNow) intro = [`To pay another way, choose it on the invoice before ${money.due}.`];
    // One person is asked to pay; anyone else hears that it's due and who has it
    if (o.askedOf && !money.charge) intro = [`${o.askedOf} is asked to pay it.`];
    action = { label: o.button ?? "See the invoice", url: o.url };
  } else if (o.action === "hours.warned") {
    // "FLOW-1: 12 of 15 hours: 80% of the high end": the count is the figure, the share its note
    const h = /(\d[\d.]*) of (\d[\d.]*) hours: (.+)$/.exec(o.summary);
    if (h) {
      title = /past|at the high end/.test(h[3]!) ? "Hours have reached the high end" : "Hours are near the high end";
      figure = { kind: "amount", value: `${h[1]} of ${h[2]} hours`, note: h[3]![0]!.toUpperCase() + h[3]!.slice(1), tone: "warn" };
      intro = ["You decide what happens next. To go past the high end, approve a revised option."];
      action = { label: "Review the options", url: o.projectUrl ? `${o.projectUrl}/needs#options` : o.url };
    }
  } else if (o.action === "comment.created") {
    const item = o.itemTitle ?? /commented on "(.*)"$/s.exec(o.summary)?.[1];
    title = `${o.by} commented`;
    sub = [item, o.projectKey, ...(o.operator ? [org] : [])].filter(Boolean).join(" · ") || undefined;
    if (o.quote) blocks = [["", quoteOf(o.quote)]];
    action = { label: "Reply in 1NEON", url: o.url };
  } else if (o.action === "prospect.kept" && o.until) {
    // The new closing date is the news, so it is the figure; the organization is already in the sentence
    title = sentence.replace(/, until .*$/, "");
    sub = undefined;
    figure = { kind: "date", value: o.until, note: "The new closing date" };
  } else if (o.action === "project.created") {
    // "Created KD-1 Billing sheet": the key moves under the headline, so it is said once
    const made = /^(?:.*? )?created ([A-Z][A-Z0-9]*-\d+) (.+)$/i.exec(sentence);
    if (made) { title = `${o.by} created ${made[2]}`; sub = [made[1], org].join(" · "); }
  } else if (o.changes?.length) {
    figure = { kind: "changes", rows: o.changes.map(parseChange) };
    // The headline already names the project, so it isn't said twice under it
    if (o.action === "project.updated" && o.projectKey) { title = `${o.by} updated ${o.projectKey}`; sub = org; }
  }
  // A sentence too long for a headline moves under it, and the headline says the kind of event. A file's name is the
  // news, so it stays in the headline and wraps there
  if (!money && !undone && o.action !== "comment.created" && !o.action.startsWith("doc.") && !(o.action === "project.updated" && o.changes?.length) && title.length > 90) {
    intro = [/[.!?]$/.test(sentence) ? sentence : `${sentence}.`];
    title = label;
  }
  // An invoice takes one dispute in 1NEON, so the answer says where a client who doesn't agree goes next
  if (o.action === "invoice.dispute_resolved" && !o.operator) intro = [...intro, DISPUTE_NEXT];
  // What neon1 knows of a free account goes into its alerts as facts, with the address to answer
  if (o.details?.length) facts.push(...(o.byEmail && o.by !== "You" ? [{ k: "Email", v: o.byEmail }] : []), ...o.details);
  if (RECORDED.has(o.action)) facts.push({ k: "When", v: when(at, o.zone) });
  const mail = factMail({
    kicker: label.toLowerCase(),
    title,
    sub,
    preheader: gist(sentence, 110),
    intro,
    figure,
    blocks,
    facts,
    action,
    why,
    settingsUrl: o.settingsUrl,
    ...(as === "reach" ? { more: ["Reply to this email to answer them directly."] } : {}),
  });
  return { subject: subjectOf(label, where, 90), text: mail.text, html: mail.html, as, replyTo: as === "reach" && o.byEmail && o.by !== "You" ? o.byEmail : undefined };
}


/** The facts neon1 knows about a free account, in the order they help: what they do, where, their link, how they came */
export function prospectFacts(t: { place?: string; link?: string; prospect?: { kind?: string; kindOther?: string; found?: string; foundOther?: string } }): Fact[] {
  const p = t.prospect;
  return [
    ...(p?.kind ? [{ k: "Does", v: describesLabel(p) }] : []),
    ...(t.place ? [{ k: "Where", v: t.place }] : []),
    ...(t.link ? [{ k: "Link", v: t.link, href: /^https?:\/\//i.test(t.link) ? t.link : undefined }] : []),
    ...(p?.found ? [{ k: "Found neon1 via", v: foundLabel(p) }] : []),
  ].filter((f) => f.v);
}


/** The email to neon1 when someone asks for a first read or a call from inside 1NEON; the reply goes to them */
export function requestEmail(o: { kind: "assessment" | "call"; what: string; updated?: boolean; note: string; who?: string; email: string; org: string; ref?: string; free: boolean; place?: string; link?: string; projects?: string; url: string; at: Date }) {
  const name = o.who || o.email;
  const org = `${o.org}${o.ref ? ` (${o.ref})` : ""}`;
  const title = `${name} ${o.updated ? "changed their request for" : "asked for"} ${o.what}`;
  const mail = factMail({
    kicker: o.free ? "free account alert" : "client alert",
    title,
    sub: org,
    preheader: `${name} asked for ${o.what}${o.note ? `: ${gist(o.note, 80)}` : ""}`,
    blocks: o.note ? [["", o.note]] : [],
    facts: [
      { k: "Email", v: o.email },
      ...(o.place ? [{ k: "Where", v: o.place }] : []),
      ...(o.link ? [{ k: "Link", v: o.link, href: /^https?:\/\//i.test(o.link) ? o.link : undefined }] : []),
      ...(o.projects ? [{ k: "Projects", v: o.projects }] : []),
    ],
    action: { label: "Open the account", url: o.url },
    why: `You're super in 1NEON, and someone in ${o.free ? "a free account" : "a client organization"} asked for the next step.`,
    more: ["Reply to this email to answer them."],
  });
  return { subject: subjectOf(o.kind === "assessment" ? (o.updated ? "First read request updated" : "First read requested") : "Call requested", `${o.org}${o.ref ? ` (${o.ref})` : ""}`), ...mail, as: (o.free ? "reach" : "alerts") as AlertSender, replyTo: o.email };
}
