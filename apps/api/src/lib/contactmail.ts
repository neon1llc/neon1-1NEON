// apps/api/src/lib/contactmail.ts - The contact form email, laid out like the bug report and feedback emails: a
// what they wrote first, then a left-aligned table of facts (from, about, timing, how they found neon1, their local time, when it was
// sent). Plain text carries the same rows in aligned columns.
import { DEFAULT_TIME_ZONE, isTimeZone } from "@1neon/domain";
import { sentAt } from "../mail.ts";
import { factMail, gist, replyTo, subjectOf } from "@neon1llc/tokens/email/fact-mail";

/** What the form sent and the route checked: everything one message holds */
export interface ContactMessage {
  name: string;
  email: string;
  company: string;
  about: string; // every topic picked by name, or "Not said"
  today: string; // "What happens today"
  better: string; // "What would be better", may be empty
  timing: string;
  found: string; // "Found neon1 via", already worded; empty when not said
  localTime: string; // their clock when they sent it, already worded; empty when the zone was unknown
  at: Date;
  zone: string; // the zone the sent time reads in (neon1's)
}

/** The sender's clock for neon1 to pick a reply hour by: "5:45 PM in Los Angeles", with the day when it differs; empty when
 * the zone is unknown or reads the same as neon1's own, since "Sent" already says it */
export function localTimeOf(at: Date, zone: string | undefined, neon1Zone = DEFAULT_TIME_ZONE): string {
  if (!isTimeZone(zone)) return "";
  const read = (z: string) => ({ day: at.toLocaleDateString("en-US", { timeZone: z, month: "short", day: "numeric" }), time: at.toLocaleTimeString("en-US", { timeZone: z, hour: "numeric", minute: "2-digit", hour12: true }).replace(/[\u202f\u00a0]/g, " ") });
  const theirs = read(zone), ours = read(neon1Zone);
  if (theirs.day === ours.day && theirs.time === ours.time) return "";
  const place = zone === "UTC" ? "UTC" : zone.split("/").pop()!.replace(/_/g, " ");
  return `${theirs.day === ours.day ? "" : `${theirs.day}, `}${theirs.time} in ${place}`;
}

/** The subject: what it is and who wrote ("Contact message — Dana Kim (Kim Dental)"); the topics are in the body and the preview line */
export function contactSubject(m: Pick<ContactMessage, "name" | "company">) {
  return subjectOf("Contact message", m.company ? `${m.name} (${m.company})` : m.name);
}

// The contact form message as a fact mail to neon1, with a reply link to the sender
export function contactMail(m: ContactMessage) {
  return factMail({
    kicker: "contact form",
    title: `${m.name} wrote`,
    sub: m.company || undefined,
    preheader: `${m.name}: ${gist(m.about)}`,
    blocks: [["What happens today", m.today], ...(m.better ? [["What would be better", m.better] as [string, string]] : [])],
    facts: [
      { k: "From", v: `${m.name} <${m.email}>` },
      { k: "About", v: m.about },
      ...(m.timing ? [{ k: "Timing", v: m.timing }] : []),
      ...(m.found ? [{ k: "Found neon1 via", v: m.found }] : []),
      ...(m.localTime ? [{ k: "Their local time", v: m.localTime }] : []),
      { k: "Sent", v: sentAt(m.at, m.zone).replace(/^Sent /, "") },
    ],
    action: { label: `Reply to ${m.name}`, url: replyTo(m.email, contactSubject(m)) },
    why: "Someone sent this through the contact form on neon1.tech.",
  });
}
