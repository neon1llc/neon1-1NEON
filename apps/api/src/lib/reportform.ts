// apps/api/src/lib/reportform.ts - How the two report forms on neon1.tech (report a bug, and feedback) take a
// post: the same gates in the same order, the same field problems, and the same counters. Each route keeps its
// own shape, limits, and words.

import type { Context } from "hono";
import { messageProblem } from "@1neon/domain";
import { z } from "zod";
import { emailProblem, failFields, type FieldProblems } from "./vet.ts";
import { fail } from "./http.ts";
import { Check, checkForm, senderShare, spamShare } from "./verify.ts";
import { cleanPage, originCheck, readForm, themeOk, verifyGate, viewportOk } from "./formgate.ts";
import { senderOf } from "./edge.ts";
import type { Kit } from "./kit.ts";
import { COUNTER_KEEP_S } from "../routes/contact.ts";


/** What both forms post, whatever else each adds */
export const reportFields = {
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
};
type Posted = z.infer<z.ZodObject<typeof reportFields>>;

/** What the page captured, as the mail says it */
export const captured = (m: Posted) => ({ page: cleanPage(m.page), theme: themeOk(m.theme), browser: m.browser, viewport: viewportOk(m.viewport) });

interface ReportForm<T> {
  name: "bug" | "feedback";
  shape: z.ZodType<T>;
  // What to say in place of the message check's "Say what's going on."
  sayWhat: string;
  // The counters' prefixes and limits: per sender an hour, and in all a day
  counter: string;
  perSenderHourly: number;
  daily: number;
  // What too many of them are called
  many: string;
}

/** Take one post through the gates and counters. Refuses it, or answers with its fields and how it was judged */
export async function takeReport<T extends Posted>(c: Context, k: Kit, form: ReportForm<T>): Promise<{ m: T; unchecked: boolean; spam: boolean }> {
  const { d, repo } = k;
  // Where it came from and how big it is, before anything is read; then the shape, then the gates
  originCheck(c, k);
  const raw = await readForm(c);
  const parsed = form.shape.safeParse(raw);
  if (!parsed.success) fail(400, "invalid", parsed.error.issues.map((i) => `${i.path.join(".") || "body"}: ${i.message}`).join("; "));
  const m = parsed.data;
  // A filled hidden field marks the message and never drops it, with or without the check, since a
  // browser's autofill can fill that field for a real person
  // Where neon1-verify is on it takes the form gate's place, with no email step. A report sent while it is down
  // still arrives, marked, within the route's own counters
  let unchecked = false;
  let spam = Boolean(m.website);
  if (d.verify) {
    const checked = await checkForm(c, d.verify, form.name, m.check, m.website);
    unchecked = Boolean(checked.unchecked);
    spam = checked.suspect;
  }
  // Otherwise, a challenge this server issued, answered at person speed, once
  else await verifyGate(k, form.name, m.gate);

  // Field by field, as the contact form answers, so the page shows each beside its field
  const problems: FieldProblems = {};
  const what = messageProblem(m.what);
  if (what) problems.what = what.replace("Say a little more", "Add a little more").replace("Say what's going on.", form.sayWhat);
  if (m.email) {
    const e = await emailProblem(d.vetting, m.email);
    if (e) problems.email = e;
  }
  if (Object.keys(problems).length) failFields(problems);

  // The sender's address, hashed before it's counted, so no address is stored
  const who = await senderOf(c, k.d.cfg);
  const day = new Date().toISOString().slice(0, 10);
  const keep = Math.floor(Date.now() / 1000) + COUNTER_KEEP_S;
  await senderShare(repo.table, { counter: form.counter, hourly: form.perSenderHourly, many: form.many }, who, keep);
  // Before the day's count, so refused spam doesn't use up the form for everyone
  if (spam) await spamShare(repo.table, form.name, keep);
  if ((await repo.table.increment("COUNTER", `${form.counter}#${day}`, 1, keep)) > form.daily) fail(429, "busy", "The form is paused for today. Email hello@neon1.tech instead.");

  return { m, unchecked, spam };
}
