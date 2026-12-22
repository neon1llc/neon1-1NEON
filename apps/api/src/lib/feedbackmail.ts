// apps/api/src/lib/feedbackmail.ts - The feedback email, laid out like the bug report's: what they wrote, then a left-aligned table of facts
// (sender, page, device, time). Plain
// text carries the same rows in aligned columns.
import { sentAt } from "../mail.ts";
import { factMail, gist, replyTo, subjectOf } from "./factmail.ts";
import { browserName } from "./bugmail.ts";

/** What the page sent and the route fixed: everything one piece of feedback holds */
export interface Feedback {
  ref: string;
  kind: string; // the dropdown's words ("Concern")
  where: string; // the dropdown's words ("Neo chat")
  what: string;
  email: string;
  page: string;
  theme: string;
  browser: string; // the raw agent string
  viewport: string;
  at: string; // ISO time
}

// A sent time without its Sent prefix
const when = (iso: string) => sentAt(new Date(iso)).replace(/^Sent /, "");

/** The subject: what it is and where ("Feedback FDB-G8889Y: Concern, Neo chat") */
export function feedbackSubject(f: Feedback) {
  return subjectOf(`Feedback ${f.ref}`, `${f.kind}, ${f.where}`);
}

// The feedback as a fact mail to neon1, with the sender's device facts
export function feedbackMail(f: Feedback) {
  const device = [browserName(f.browser), f.viewport, f.theme].filter(Boolean).join(" · ");
  return factMail({
    kicker: "feedback",
    title: `${f.kind} about ${f.where}`,
    sub: f.ref,
    preheader: `${f.kind}: ${gist(f.what, 90)}`,
    blocks: [["", f.what]],
    facts: [
      { k: "From", v: f.email || "No email left" },
      ...(f.page ? [{ k: "Page", v: f.page, mono: true }] : []),
      ...(device ? [{ k: "Device", v: device }] : []),
      { k: "Sent", v: when(f.at) },
    ],
    action: f.email ? { label: "Reply to them", url: replyTo(f.email, feedbackSubject(f)) } : undefined,
    why: "Someone sent this with Feedback on neon1.tech or in 1NEON.",
    ...(f.email ? {} : { more: ["They left no email."] }),
    textHead: `${f.ref}  ${f.kind}  ${f.where}`,
  });
}
