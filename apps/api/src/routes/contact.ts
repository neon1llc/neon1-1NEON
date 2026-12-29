// apps/api/src/routes/contact.ts - The contact form on neon1.tech: one public route that emails the
// message to neon1, with the sender as Reply-To. It mails only neon1's own inbox, never the address a
// visitor types, so it can't be used to send mail to anyone else. A message is saved until the email is taken
// (outbox.ts keepUntilSent). A hidden field catches simple bots,
// and counters cap messages per sender each hour and in total each day. The counters expire after a day.
import { testRun } from "../dev-guard.ts";
import { DEFAULT_TIME_ZONE, FOUND_KEYS, foundLabel, messageProblem, MIN_TEXT } from "@1neon/domain";
import { emailProblem, failFields, nameProblem, textProblem, type FieldProblems } from "../lib/vet.ts";
import { z } from "zod";
import { body, fail } from "../lib/http.ts";
import type { App, Kit } from "../lib/kit.ts";
import { network, viewerIp } from "../lib/edge.ts";
import { contactMail, contactSubject, localTimeOf } from "../lib/contactmail.ts";
import { keepUntilSent } from "../outbox.ts";
import { CONTACT_TO } from "../lib/contact.ts";
import { Check, checkForm, refuse, sender, spamShare } from "../lib/verify.ts";
import { MESSAGES } from "@neon1llc/signup-guard";
import { HTTPException } from "hono/http-exception";


// Where messages go, and how many are allowed per sender an hour and in all a day
export { CONTACT_TO };
export const PER_SENDER_HOURLY = 5;
export const DAILY = 50;
// Both counters expire a day after their first count; they only need to outlive the hour or day they cap
export const COUNTER_KEEP_S = 24 * 60 * 60;

// What each topic is called in the email: the site's services, plus "something else" (kept so
// an older page still sends). A visitor may pick any number, or none, and name their own in `other`
export const TOPICS = {
  // The seven services, as the corpus Services page names them, then tutoring through bright
  software: "Custom software",
  workflows: "Workflow automation",
  cloud: "Cloud, DevOps, and AI",
  modernization: "Modernization",
  networks: "Networks, connected devices, and IoT",
  security: "Security readiness and awareness",
  support: "General tech support",
  tutoring: "Tutoring",
  // Older keys a cached page may still send
  ai: "Cloud, DevOps, and AI",
  devices: "Networks, connected devices, and IoT",
  business: "Workflow automation",
  spaces: "Networks, connected devices, and IoT",
  other: "Something else",
} as const;

// A topic must be one of the keys above
const TopicKey = z.enum(Object.keys(TOPICS) as [keyof typeof TOPICS, ...(keyof typeof TOPICS)[]]);

// The contact form as the site posts it
const Message = z.object({
  name: z.string().trim().max(100),
  email: z.string().trim().max(200),
  company: z.string().trim().max(120).optional().default(""),
  topics: z.array(TopicKey).max(9).optional().default([]),
  // The older one-topic form, still accepted
  topic: TopicKey.optional(),
  // Their own words for what it's about, when none of the topics fits
  other: z.string().trim().max(120).optional().default(""),
  today: z.string().trim().max(3000),
  better: z.string().trim().max(1500).optional().default(""),
  timing: z.string().trim().max(200).optional().default(""),
  // "How did you find neon1?": optional, the same list as sign-up (FOUND_VIA)
  found: z.enum(FOUND_KEYS).optional(),
  // Their words for "Somewhere else"
  foundOther: z.string().trim().max(80).optional().default(""),
  // The sender's time zone from their browser (IANA name); junk is ignored
  timeZone: z.string().trim().max(64).optional(),
  // Hidden from people; a bot that fills every field fills this one too
  website: z.string().max(200).optional().default(""),
  // The human check's answer, sent when the check is on
  check: Check.optional(),
});


// The public contact form route
export function contactRoutes(app: App, k: Kit) {
  const { d, repo } = k;

  app.post("/contact", async (c) => {
    const m = await body(c, Message);
    // A filled hidden field marks the message and never drops it, with or without the check, since a
    // browser's autofill can fill that field for a real person

    // Each field's check, the same as sign-up's but lighter on the name (one name is fine here), answered
    // field by field so the site can show each beside its field. Counters don't move for a typo
    const problems: FieldProblems = {};
    const today = messageProblem(m.today);
    if (today) problems.today = today;
    const email = await emailProblem(d.vetting, m.email);
    if (email) problems.email = email;
    // A message, not an account: someone who shares a reserved name can still write
    const name = nameProblem(m.name, { neon1: true });
    if (name) problems.name = name;
    const company = textProblem(m.company, "the organization's name", MIN_TEXT);
    if (company) problems.company = company;
    if (m.found === "other" && !m.foundOther) problems.foundOther = "Say where you found neon1.";
    else if (m.found === "other") { const t = textProblem(m.foundOther, "where you found neon1"); if (t) problems.foundOther = t; }
    const other = textProblem(m.other, "the topic");
    if (other) problems.other = other;
    if (Object.keys(problems).length) failFields(problems);

    // The human check, after the field checks so a typo doesn't spend a challenge. A message from an address
    // this browser hasn't proved still arrives, marked, as does one sent while the service is down
    // What to say about the sender when the service is on: nothing, "email not confirmed", or "unchecked"
    let mark = "";
    let spam = Boolean(m.website);
    // An address neon1 blocked is refused here too, whether or not the check service is on. A list that can't be read lets it through
    if ((await d.guard?.check(m.email).catch(() => undefined)) === "blocked") fail(403, "email_refused", MESSAGES.blocked);
    if (d.verify) {
      const checked = await checkForm(c, d.verify, "contact", m.check, m.website);
      mark = checked.unchecked ? " (unchecked)" : "";
      spam = checked.suspect;
      if (!mark) {
        try {
          const address = await d.verify.run("email.check", { email: m.email });
          if (address.reason === "blocked") refuse(address);
          if (!(await d.verify.run("device.check", { email: m.email, device: sender(c).device })).known) mark = " (email not confirmed)";
        } catch (e) {
          if (e instanceof HTTPException) throw e;
          mark = " (unchecked)";
        }
      }
    }

    // The sender's address is hashed before it's counted, so no address is stored
    const ip = viewerIp(c);
    // Web Crypto, not node:crypto, so the browser demo can run the same API
    const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(network(ip))));
    const who = [...digest.slice(0, 12)].map((b) => b.toString(16).padStart(2, "0")).join("");
    const hour = new Date().toISOString().slice(0, 13);
    const expiresAt = Math.floor(Date.now() / 1000) + COUNTER_KEEP_S;
    if ((await repo.table.increment("COUNTER", `CONTACT#${who}#${hour}`, 1, expiresAt)) > PER_SENDER_HOURLY) fail(429, "too_many", "That's a lot of messages in an hour. Email hello@neon1.tech instead.");
    // Before the day's count, so refused spam doesn't use up the form for everyone
    if (spam) await spamShare(repo.table, "contact", expiresAt);
    if ((await repo.table.increment("COUNTER", `CONTACT#${hour.slice(0, 10)}`, 1, expiresAt)) > DAILY) fail(429, "busy", "The form is paused for today. Email hello@neon1.tech instead.");
    if (spam) mark += " (possible spam)";

    // Every picked topic by name, then their own words; "Not said" when they picked nothing
    const keys = [...new Set([...m.topics, ...(m.topic ? [m.topic] : [])])].filter((t) => t !== "other");
    const topic = [...new Set(keys.map((t) => TOPICS[t])), ...(m.other ? [m.other] : [])].join(", ") || "Not said";
    const now = new Date();
    const { text, html } = contactMail({
      name: m.name, email: m.email, company: m.company, about: topic, today: m.today, better: m.better, timing: m.timing,
      found: m.found ? foundLabel(m) : "",
      // Their clock when they sent it, from their browser's zone, so a reply can pick a sensible hour
      localTime: localTimeOf(now, m.timeZone),
      at: now,
      zone: DEFAULT_TIME_ZONE, // goes to neon1, so the sent time reads in neon1's zone
    });
    // From "neon1 Reach" (the website's contact form); dev's mailer marks the sender name itself
    const sent = await keepUntilSent({ ...d, repo }, { testRun: testRun(d.cfg, undefined, m.email), severity: "important", title: `Contact: ${m.company || m.name}${mark}`, text: `${m.name} asked about ${keys.map((t) => TOPICS[t]).join(", ") || "something else"}. The message comes by email.`, source: "contact-form", to: [CONTACT_TO], mail: { subject: `${contactSubject({ name: m.name, company: m.company })}${mark}`, text, html, replyTo: m.email, as: "requests" } });
    // "queued" tells the page the message is saved and the email is late
    return c.json(sent ? { ok: true } : { ok: true, queued: true });
  });
}
