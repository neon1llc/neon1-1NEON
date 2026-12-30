// apps/api/src/routes/feedback.ts - The feedback form on neon1.tech: comments, complaints, concerns, and suggestions.
// One public route with the bug form's gates (a hidden field, per-sender and daily counters, a real email when one
// is given) and no screenshots, so there is no upload step: it answers with a reference and mails neon1 at once.
//   POST /feedback   the feedback as JSON; answers with a reference to quote
import { testRun } from "../dev-guard.ts";
import { z } from "zod";
import { Check } from "../lib/verify.ts";
import { cleanPage, themeOk, viewportOk } from "../lib/formgate.ts";
import type { App, Kit } from "../lib/kit.ts";
import { takeReport } from "../lib/reportform.ts";
import { alertNeon1 } from "../lib/alert.ts";
import { feedbackMail, feedbackSubject, type Feedback } from "../lib/feedbackmail.ts";
import { CONTACT_TO } from "./contact.ts";
import { refCode, WHERE } from "./bug.ts";

// What kind of feedback it is, as the page's dropdown names it
export const KIND = {
  comment: "Comment",
  complaint: "Complaint",
  concern: "Concern",
  suggestion: "Suggestion",
} as const;
const KindKey = z.enum(Object.keys(KIND) as [keyof typeof KIND, ...(keyof typeof KIND)[]]);
// What it is about: the places the bug form names, the same ?from= values
const WhereKey = z.enum(Object.keys(WHERE) as [keyof typeof WHERE, ...(keyof typeof WHERE)[]]);

// Feedback allowed per sender an hour, and in all a day
export const PER_SENDER_HOURLY = 5;
export const DAILY = 50;

// The feedback form as the page posts it
const Body = z.object({
  kind: KindKey,
  where: WhereKey,
  what: z.string().trim().max(3000),
  email: z.string().trim().max(200).optional().default(""),
  // What the page captured: where they came from, the theme, the browser, and the window
  page: z.string().trim().max(500).optional().default(""),
  theme: z.string().trim().max(20).optional().default(""),
  browser: z.string().trim().max(300).optional().default(""),
  viewport: z.string().trim().max(40).optional().default(""),
  // Hidden from people; a bot that fills every field fills this one too
  website: z.string().max(200).optional().default(""),
  // The answer to the challenge the page asked for when it opened (lib/formgate.ts)
  gate: z.object({ id: z.string().max(40), nonce: z.string().max(20) }).optional(),
  // The answer to neon1-verify's challenge, sent instead when it is on
  check: Check.optional(),
});


// The public feedback form route
export function feedbackRoutes(app: App, k: Kit) {
  const { d } = k;

  app.post("/feedback", async (c) => {
    const { m, unchecked, spam } = await takeReport(c, k, { name: "feedback", shape: Body, sayWhat: "Say what's on your mind.", counter: "FDB", perSenderHourly: PER_SENDER_HOURLY, daily: DAILY, many: "feedback" });
    const mark = `${unchecked ? " (unchecked)" : ""}${spam ? " (possible spam)" : ""}`;

    const ref = `FDB-${refCode()}`;
    const fb: Feedback = { ref, kind: KIND[m.kind], where: WHERE[m.where], what: m.what, email: m.email, page: cleanPage(m.page), theme: themeOk(m.theme), browser: m.browser, viewport: viewportOk(m.viewport), at: new Date().toISOString() };
    const { text, html } = feedbackMail(fb);
    await alertNeon1(d, { testRun: testRun(d.cfg, undefined, fb.email), severity: "info", title: `New feedback: ${fb.kind}`, text: `About ${fb.where}. It is in your email.`, source: "feedback", to: [d.cfg.feedbackTo ?? CONTACT_TO], mail: { subject: `${feedbackSubject(fb)}${mark}`, text, html, replyTo: fb.email || undefined, as: "feedback" } });
    return c.json({ ok: true, ref });
  });
}
