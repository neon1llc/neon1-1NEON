// apps/api/src/scripts/mail-samples.ts - One sample of every email 1NEON sends, built by the real code, so a layout
// change can be read in an inbox before it ships. Usage (from apps/api, with SES credentials for the dev account):
//   npx tsx src/scripts/mail-samples.ts --out <dir>        write each as .html and .txt
//   npx tsx src/scripts/mail-samples.ts --send <address>   send each from dev ("[DEV]" before the sender name)
// Only neon1's own addresses are accepted, the same rule dev follows; every name and value is made up.
import { mkdirSync, writeFileSync } from "node:fs";
import { SesMailer } from "../services.ts";
import type { Attachment } from "../lib/mime.ts";
import { neon1Only } from "../dev-guard.ts";
import { bugMail, bugSubject } from "../lib/bugmail.ts";
import { contactMail, contactSubject, localTimeOf } from "../lib/contactmail.ts";
import { feedbackMail, feedbackSubject } from "../lib/feedbackmail.ts";
import { chatAlertMail, chatFlagMail, chatReplyMail } from "../lib/chatmail.ts";
import { messageMail } from "../lib/messagemail.ts";
import { approveCodeEmail, codeEmail, deletionAskedEmail, signInResetEmail, factorRemovedEmail, heldEmail, inviteEmail, newDeviceEmail, noticeEmail, orgFateEmail, passkeyEmail, phoneEmail, prospectFacts, requestEmail, signInCodeEmail, siteCodeEmail, unknownPasskeyEmail } from "../emails.ts";
import { closingMail } from "../lib/closingmail.ts";
import { payablesMail } from "../lib/payablesmail.ts";
import { workDueEmail } from "../routes/workdue.ts";
import { quietEmail } from "../routes/prospects.ts";
import { decisionEmail } from "../routes/reminders.ts";
import { fromHeader, type SenderKind } from "../mail.ts";
import type { Tenant } from "@1neon/domain";
import { outlineEmail } from "../routes/nudges.ts";
import { dormantEmail } from "../routes/suspensions.ts";
import { optionsEmail } from "../lib/optionsmail.ts";

// One rendered mail, named for its file, with the sender it goes out as
interface Sample { name: string; as: SenderKind; subject: string; text: string; html: string; replyTo?: string; attachments?: Attachment[] }

// A 1x1 PNG, enough for the bug report's inline screenshot
const PNG = Uint8Array.from(Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR4nGNgYGD4DwABBAEAHhIEoQAAAABJRU5ErkJggg==", "base64"));

// Every mail the API sends, rendered from fixed sample data
export function samples(): Sample[] {
  const at = new Date("2026-11-19T22:45:00Z");
  const portal = "https://dev.neon1.tech/1NEON/o/harborline/workspace";
  const out: Sample[] = [];
  const add = (name: string, as: SenderKind, m: { subject: string; text: string; html: string; replyTo?: string }, attachments?: Attachment[]) => out.push({ name, as, ...m, attachments });

  // neon1 Reach, Bugs, Feedback: the site's forms
  const contact = { name: "Dana Kim", email: "dana@example.com", company: "Kim Dental", about: "Workflow automation, Security readiness and awareness", today: "Orders land in a shared sheet and someone retypes them into the billing system every Friday.", better: "One place for orders that the billing system reads.", timing: "This quarter", found: "LinkedIn", localTime: localTimeOf(at, "America/Los_Angeles"), at, zone: "America/New_York" };
  add("neon1-reach-contact", "requests", { subject: contactSubject(contact), ...contactMail(contact), replyTo: contact.email });
  const bug = { ref: "BUG-2KNJ49", where: "Neo chat", what: "The chat box stays open after I press Escape on my phone, and the page behind it scrolls.", email: "tomas@example.com", page: "https://neon1.tech/knowledge/", theme: "Sentinel, light", browser: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 Version/17.5 Mobile/15E148 Safari/604.1", viewport: "390x844", at: at.toISOString() };
  const shots = [{ name: "screenshot-1.png", type: "image/png", size: PNG.length, cid: "shot1@neon1" }];
  add("neon1-bugs", "bugs", { subject: bugSubject(bug), ...bugMail(bug, shots, []), replyTo: bug.email }, [{ name: "screenshot-1.png", type: "image/png", bytes: PNG, cid: "shot1@neon1" }]);
  const fb = { ref: "FDB-G8889Y", kind: "Suggestion", where: "1NEON", what: "The Next step card could say how long the first read takes.", email: "tomas@example.com", page: "https://neon1.tech/1NEON/o/kim-dental/workspace", theme: "Sentinel, dark", browser: bug.browser, viewport: "1440x900", at: at.toISOString() };
  add("neon1-feedback", "feedback", { subject: feedbackSubject(fb), ...feedbackMail(fb), replyTo: fb.email });

  // 1NEON Reach: important free-account actions, to neon1 only
  const free = { orgName: "Kim Dental", trial: true, ref: "NP-0002", by: "Dana Kim", byEmail: "dana@example.com", at, url: "https://dev.neon1.tech/1NEON/o/kim-dental/workspace", operator: true, zone: "America/New_York", settingsUrl: "https://dev.neon1.tech/1NEON/me" };
  const kimDental = { place: "Troy, NY", link: "https://kimdental.example", prospect: { kind: "dental", found: "linkedin" } };
  const details = prospectFacts({ ...kimDental, prospect: { kind: "other", kindOther: "A dental practice", found: "other", foundOther: "LinkedIn" } });
  add("1neon-reach-signup", "reach", noticeEmail({ ...free, action: "prospect.signedup", summary: "Dana Kim (dana@example.com) signed up as Kim Dental (NP-0002), A dental practice, Troy, NY, https://kimdental.example, found via LinkedIn", important: true, button: "Open the account", details }));
  const ask = { who: "Dana Kim", email: "dana@example.com", org: "Kim Dental", ref: "NP-0002", free: true, place: "Troy, NY", link: "https://kimdental.example", url: free.url, at };
  add("1neon-reach-assessment", "reach", requestEmail({ ...ask, kind: "assessment", what: "a first read", note: "The intake form first, then the billing sheet." }));
  add("1neon-reach-call", "reach", requestEmail({ ...ask, kind: "call", what: "a call", note: "" }));

  // 1NEON, from trial@: other changes in a free account, and its check-ins
  add("1neon-trial-signin", "trial", noticeEmail({ ...free, action: "member.signedin", summary: "Dana Kim signed in", important: false, details }));
  add("1neon-trial-project", "trial", noticeEmail({ ...free, action: "project.created", summary: "Created KD-1 Billing sheet to system", projectKey: "KD-1", projectUrl: "https://dev.neon1.tech/1NEON/o/kim-dental/projects/KD-1", important: true, operator: false }));
  add("1neon-trial-kept", "trial", noticeEmail({ ...free, action: "prospect.kept", summary: "Kim Dental was kept 30 more days, until January 18, 2027", until: "January 18, 2027", important: false, operator: false }));
  add("1neon-trial-file", "trial", noticeEmail({ ...free, action: "doc.uploaded", summary: 'KD-1: Uploaded "orders-export.csv"', projectKey: "KD-1", projectUrl: "https://dev.neon1.tech/1NEON/o/kim-dental/projects/KD-1", important: true, operator: false }));
  const kim = { name: "Kim Dental" } as Tenant;
  add("1neon-trial-checkin", "trial", quietEmail(kim, "https://dev.neon1.tech/1NEON/", "nudge", "December 9, 2026", "https://dev.neon1.tech/1NEON/?signup=1"));
  add("1neon-trial-closing", "trial", quietEmail(kim, "https://dev.neon1.tech/1NEON/", "final", "December 9, 2026", "https://dev.neon1.tech/1NEON/?signup=1"));

  // 1NEON: client changes, to the people in the organization
  const project = { projectKey: "FLOW-1", projectUrl: "https://dev.neon1.tech/1NEON/o/harborline/projects/FLOW-1" };
  const client = { orgName: "Harborline Outfitters", trial: false, ref: "C-0004", by: "Tomas Greer", byEmail: "tomas@example.com", at, url: portal, zone: "America/New_York", operator: false, settingsUrl: "https://dev.neon1.tech/1NEON/me" };
  add("1neon-client-comment", "portal", noticeEmail({ ...client, action: "comment.created", summary: 'FLOW-1: Tomas Greer commented on "Stock export format"', ...project, important: false, itemTitle: "Stock export format", quote: "Can the sample file carry the SKU in its first column? The billing sheet matches on it, and without it someone has to retype every row on Friday." }));
  add("1neon-client-update", "portal", noticeEmail({ ...client, action: "project.updated", summary: "FLOW-1: updated the project", ...project, important: false, changes: ["health At risk → On track", "next step Review the export → Send the sample file"] }));
  add("1neon-client-decision", "portal", noticeEmail({ ...client, by: "You", action: "decision.approved", summary: 'FLOW-1: approved A1 "Nightly stock sync" (version 2), signed by Tomas Greer', ...project, important: true }));

  // Written notices under the agreement, which email whatever the preferences say
  add("1neon-billing-pay-notice", "billing", noticeEmail({ ...client, by: "neon1", byEmail: "hello@neon1.tech", action: "project.pay_notice", summary: "FLOW-1: Pay the overdue undisputed amount. If it stays unpaid, the affected work may pause from December 16, 2026", ...project, important: true }));
  add("1neon-client-end-notice", "portal", noticeEmail({ ...client, by: "neon1", byEmail: "hello@neon1.tech", action: "project.end_notice", summary: "FLOW-1: this project may end on or after January 6, 2027 unless the delay is resolved: the sample file and the SKU list", ...project, important: true }));

  // 1NEON Billing: invoices and payments
  add("1neon-billing-invoice", "billing", noticeEmail({ ...client, by: "neon1", byEmail: "hello@neon1.tech", action: "invoice.issued", summary: "FLOW-1: issued INV-0007 for $1,200.00, due December 4, 2026", ...project, important: true, button: "See the invoice" }));
  add("1neon-billing-overdue", "billing", noticeEmail({ ...client, by: "neon1", action: "invoice.reminded", summary: "FLOW-1: INV-0007 was due December 4, 2026, and $1,200.00 is still owed. It can be paid, or any part of it disputed, from the invoice", ...project, important: true, button: "See the invoice" }));
  add("1neon-billing-payment", "billing", noticeEmail({ ...client, by: "The payment page (Stripe)", byEmail: undefined, action: "payment.failed", summary: "FLOW-1: the bank payment of $1,200.00 on INV-0007 didn't go through. $1,200.00 is still owed", ...project, important: true, button: "See the invoice" }));
  add("1neon-billing-received", "billing", noticeEmail({ ...client, by: "The payment page (Stripe)", byEmail: undefined, action: "payment.received", summary: "FLOW-1: $1,200.00 received on INV-0007, paid in full", ...project, important: true, button: "See the invoice" }));
  add("1neon-billing-reversed", "billing", noticeEmail({ ...client, by: "neon1", byEmail: "hello@neon1.tech", action: "payment.reversed", summary: "FLOW-1: $1,200.00 recorded on INV-0007 as received December 4, 2026 was reversed, so $1,200.00 is owed again, due December 25, 2026: The check was returned unpaid", ...project, important: true, button: "See the invoice" }));

  // neon1 Alerts: neon1's own copy of a client's changes
  add("neon1-alerts-client", "alerts", noticeEmail({ ...client, operator: true, action: "comment.created", summary: 'FLOW-1: Tomas Greer commented on "Stock export format"', ...project, important: false, itemTitle: "Stock export format", quote: "Can the sample file carry the SKU in its first column?" }));

  // 1NEON: invitations
  add("1neon-invite", "portal", inviteEmail({ orgName: "Harborline Outfitters", inviter: "neon1", url: "https://dev.neon1.tech/1NEON/o/harborline-outfitters/workspace?email=dana%40example.com" }));

  // neon1 Security: codes and sign-in method changes
  add("1neon-security-signin-code", "security", signInCodeEmail({ code: "482913", portal: "https://dev.neon1.tech/1NEON/", at }));
  add("1neon-security-gate-code", "security", signInCodeEmail({ code: "482913", portal: "https://dev.neon1.tech/", at, gate: true }));
  add("1neon-security-approve-code", "security", approveCodeEmail({ code: "771204", portal: "https://dev.neon1.tech/1NEON/", at }));
  add("1neon-security-email-code", "security", codeEmail({ kind: "email confirmation", title: "Confirm your email", says: "Your 1NEON confirmation code is", lead: "Enter it in 1NEON to confirm this address.", subject: "Confirm your email for 1NEON", code: "305918", portal: "https://dev.neon1.tech/1NEON/" }));
  add("1neon-security-passkey", "security", passkeyEmail({ url: "https://dev.neon1.tech/1NEON/me", email: "tomas@example.com", at }));
  add("1neon-security-factor-removed", "security", factorRemovedEmail({ url: "https://dev.neon1.tech/1NEON/me", what: "Your authenticator app", how: "removed", email: "tomas@example.com", at }));

  add("1neon-security-site-code", "security", siteCodeEmail({ code: "640127", at }));
  const me = "https://dev.neon1.tech/1NEON/me#security", notMe = "https://dev.neon1.tech/1NEON/not-me#sample", email = "tomas@example.com";
  add("1neon-security-phone", "security", phoneEmail({ url: me, notMe, email, at, last4: "0142" }));
  add("1neon-security-unknown-passkey", "security", unknownPasskeyEmail({ url: me, notMe, email, at }));
  add("1neon-security-new-device", "security", newDeviceEmail({ email, device: "Safari on iPhone", place: "Albany, NY", notMe, at, others: 2 }));
  add("1neon-security-reported", "security", heldEmail({ name: "Tomas Greer", email, url: "https://dev.neon1.tech/1NEON/" }));
  add("1neon-security-deletion-asked", "security", deletionAskedEmail({ email, at }));
  add("1neon-security-signin-reset", "security", signInResetEmail({ url: "https://neon1.tech/1NEON/", email, at }));
  const fate = { orgName: "Harborline Outfitters", url: portal, settingsUrl: "https://dev.neon1.tech/1NEON/me" };
  add("1neon-org-deleted", "portal", orgFateEmail({ ...fate, action: "org.archived", until: "January 18, 2027" }));
  add("1neon-org-reset", "portal", orgFateEmail({ ...fate, action: "org.reset", until: "January 18, 2027", cleared: true, contact: "mailto:hello@neon1.tech" }));
  add("1neon-org-back", "portal", orgFateEmail({ ...fate, action: "org.restored", suspended: "org" }));
  const bill = { type: "invoice", number: "INV-0007", dueDate: "2026-12-04", taxCents: 0, lines: [{ text: "Nightly stock sync", qty: 1, unitCents: 120000 }], billTo: { org: "Harborline Outfitters", po: "PO-5531" } } as never;
  add("1neon-payables-invoice", "billing", payablesMail(bill, { org: "Harborline Outfitters", voided: false, url: portal }));
  add("1neon-payables-voided", "billing", payablesMail(bill, { org: "Harborline Outfitters", voided: true, url: portal }));
  add("1neon-closing", "portal", closingMail({ org: "Harborline Outfitters", projectKey: "FLOW-1", projectName: "Stock export", delivered: ["Nightly stock sync", "A one-page run guide"], handover: "The run guide is on the project, with who to call if a night fails.", url: "https://dev.neon1.tech/1NEON/o/harborline/projects/FLOW-1", settingsUrl: "https://dev.neon1.tech/1NEON/me#notifications" }));
  const due = [{ p: { key: "FLOW-1" }, i: { id: "a", kind: "task", title: "Send the sample file", dueDate: "2026-11-18" } }, { p: { key: "FLOW-2" }, i: { id: "b", kind: "task", title: "Choose the label printer", dueDate: "2026-11-20" } }] as never;
  add("1neon-work-due", "portal", workDueEmail({ name: "Harborline Outfitters", slug: "harborline" } as Tenant, due, "2026-11-19", "https://dev.neon1.tech/1NEON/"));
  // Decisions, quotes, project messages, and chat use the same mail layout
  add("1neon-decision-reminder", "portal", decisionEmail({ name: "Harborline Outfitters", slug: "harborline" } as Tenant, [{ title: "Approve the stock export", projectKey: "FLOW-1" } as never], true, "https://dev.neon1.tech/1NEON/", false));
  const before = [{ id: "a", title: "Weekly export", version: 1 }] as never;
  const after = [{ id: "a", title: "Weekly export", version: 2 }, { id: "b", title: "Nightly sync", version: 1 }] as never;
  const priced = [{ id: "b", title: "Nightly sync", version: 1, fields: { pricing: "fixed", cost: "$1,700 fixed" } }] as never;
  add("1neon-options-issued", "portal", optionsEmail({ org: "Harborline Outfitters", projectKey: "FLOW-1", proposal: "Proposal 0041-r2", before, after, named: true, quick: false, url: "https://dev.neon1.tech/1NEON/o/harborline/projects/FLOW-1", settingsUrl: "https://dev.neon1.tech/1NEON/me" }));
  const pricedTwo = [{ id: "b", title: "Nightly sync", version: 1, fields: { pricing: "fixed", cost: "$1,700 fixed" } }, { id: "c", title: "Weekly export", version: 1, fields: { pricing: "estimate", rateCents: 15000, hoursLow: 20, hoursHigh: 24 } }] as never;
  add("1neon-quote-two", "portal", optionsEmail({ org: "Harborline Outfitters", projectKey: "FLOW-1", proposal: "Quote 0041-r1", after: pricedTwo, named: true, quick: true, url: "https://dev.neon1.tech/1NEON/o/harborline/projects/FLOW-1", settingsUrl: "https://dev.neon1.tech/1NEON/me" }));
  add("1neon-quote-ready", "portal", optionsEmail({ org: "Harborline Outfitters", projectKey: "FLOW-1", proposal: "Quote 0041-r1", after: priced, named: true, quick: true, url: "https://dev.neon1.tech/1NEON/o/harborline/projects/FLOW-1", settingsUrl: "https://dev.neon1.tech/1NEON/me" }));
  const tipsOrg = { name: "Harborline Outfitters", slug: "harborline" } as Tenant;
  const unfinished = [{ p: { key: "FLOW-1", name: "Stock export" }, have: 4, missing: ["today", "measure"], last: at.toISOString() }] as never;
  add("1neon-outline-tip", "portal", outlineEmail(tipsOrg, unfinished, 1, "https://dev.neon1.tech/1NEON/"));
  add("1neon-inactivity-reminder", "portal", { ...dormantEmail(tipsOrg, "December 16, 2026", "https://dev.neon1.tech/1NEON/o/harborline"), replyTo: "hello@neon1.tech" });
  add("1neon-chat-alert", "reach", chatAlertMail({ name: "Dana Kim", email: "dana@example.com", org: "Kim Dental", free: true, body: "Could we review the intake steps?", replyable: true, unread: 2, url: "https://dev.neon1.tech/1NEON/o/kim-dental/chat" }));
  add("1neon-chat-reply", "portal", chatReplyMail({ body: "I can review the intake steps with you.", url: "https://dev.neon1.tech/1NEON/o/kim-dental/chat" }));
  add("1neon-chat-flag", "reach", chatFlagMail({ name: "Dana Kim", org: "Kim Dental", free: true, reason: "Reported by Tomas Greer", body: "Please review this link.", url: "https://dev.neon1.tech/1NEON/o/kim-dental/chat" }));
  add("1neon-project-message", "portal", messageMail({ by: "Tomas Greer", org: "Harborline Outfitters", projectKey: "FLOW-1", projectName: "Stock export", body: "The sample file is ready to review.", url: "https://dev.neon1.tech/1NEON/o/harborline/projects/FLOW-1/updates", replyTo: "chat.thread.signature@reply.neon1.tech", settingsUrl: "https://dev.neon1.tech/1NEON/me#notifications" }));
  // Longer, odder, and more crowded cases: a decision list, three outlines, a long comment, a long name, right to left
  const needs = [{ title: "Approve the stock export", projectKey: "FLOW-1" }, { title: "Choose the label printer", projectKey: "FLOW-2" }, { kind: "sign", title: "Sign the service agreement", projectKey: undefined }] as never[];
  add("1neon-decision-needed-three", "portal", decisionEmail({ name: "Harborline Outfitters", slug: "harborline" } as Tenant, needs, false, "https://dev.neon1.tech/1NEON/", false));
  const three = [
    { p: { key: "FLOW-1", name: "Stock export" }, have: 4, missing: ["today", "measure"], last: at.toISOString() },
    { p: { key: "FLOW-2", name: "Label printing" }, have: 2, missing: ["today", "measure"], last: at.toISOString() },
    { p: { key: "FLOW-3", name: "Returns desk" }, have: 5, missing: ["measure"], last: at.toISOString() },
  ] as never;
  add("1neon-outline-tips-three", "portal", outlineEmail(tipsOrg, three, 1, "https://dev.neon1.tech/1NEON/"));
  const long200 = "The export works for the weekly run, but the nightly one drops the last row when the file has more than 500 lines, and the billing sheet then shows a total that is off by one order. Could you check it before Friday?";
  add("1neon-client-comment-long", "portal", noticeEmail({ ...client, action: "comment.created", summary: 'FLOW-1: Tomas Greer commented on "Stock export format"', ...project, important: false, itemTitle: "Stock export format", quote: long200 }));
  const longOrg = "Harborline Outfitters and Marine Supply Cooperative of the Northern Atlantic Coast, Limited";
  add("1neon-client-file", "portal", noticeEmail({ ...client, action: "doc.uploaded", summary: 'FLOW-1: Uploaded "stock-export.csv"', ...project, important: true }));
  add("1neon-client-long-org", "portal", noticeEmail({ ...client, orgName: longOrg, action: "doc.uploaded", summary: 'FLOW-1: Uploaded "stock-export-nightly-sync-with-the-billing-system-2026-11-19-final-v3.csv"', ...project, important: true }));
  add("1neon-project-message-rtl", "portal", messageMail({ by: "ليلى حسن", org: "Harborline Outfitters", projectKey: "FLOW-1", projectName: "Stock export", body: "ملف العينة جاهز للمراجعة. هل يمكنكم تأكيد التنسيق قبل يوم الجمعة؟", url: "https://dev.neon1.tech/1NEON/o/harborline/projects/FLOW-1/updates", replyTo: "chat.thread.signature@reply.neon1.tech", settingsUrl: "https://dev.neon1.tech/1NEON/me#notifications" }));
  add("1neon-chat-flag-auto", "reach", chatFlagMail({ name: "Dana Kim", org: "Kim Dental", free: true, reason: "Muted automatically for 24 hours: three refused messages", url: "https://dev.neon1.tech/1NEON/o/kim-dental/chat" }));
  add("1neon-client-agreement", "portal", noticeEmail({ ...client, action: "agreement.signed", by: "Tomas Greer", summary: "Tomas Greer signed neon1's service agreement, edition 2.4, for Harborline Outfitters, confirming their authority to sign. Billing contact: Dana Kim", important: true }));
  return out;
}

if (process.argv[1]?.endsWith("mail-samples.ts")) {
  const arg = (f: string) => { const i = process.argv.indexOf(f); return i > 0 ? process.argv[i + 1] : undefined; };
  const all = samples();
  const dir = arg("--out"), to = arg("--send");
  if (dir) {
    mkdirSync(dir, { recursive: true });
    for (const s of all) { writeFileSync(`${dir}/${s.name}.html`, s.html); writeFileSync(`${dir}/${s.name}.txt`, `From: ${fromHeader(s.as, "notify.neon1.tech", true)}\nSubject: ${s.subject}\n\n${s.text}`); }
    console.log(`${all.length} samples in ${dir}`);
  }
  if (to) {
    if (!neon1Only({ operatorEmails: ["hello@neon1.tech"] }, to)) throw new Error("dev mail goes only to neon1's own addresses");
    const mailer = new SesMailer("1NEON <noreply@notify.neon1.tech>", process.env.SES_CONFIG_SET, true);
    for (const s of all) { await mailer.send(to, s.subject, s.text, s.html, s.replyTo, undefined, s.attachments, s.as); console.log("sent", s.name); }
  }
}
