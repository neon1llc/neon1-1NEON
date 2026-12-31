// apps/api/src/lib/verify.ts - The private human check and email checks (neon1-verify), called as a function by
// the site's public forms. Without the service (VERIFY_FUNCTION unset) every form works as it did before it.
import { withLimits } from "./limits.ts";
import { keepsSessions } from "./session-choice.ts";
import { InvokeCommand, LambdaClient } from "@aws-sdk/client-lambda";
import type { Context } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { HTTPException } from "hono/http-exception";
import { z } from "zod";
import { fail } from "./http.ts";
import { viewerIp } from "./edge.ts";
import type { TableStore } from "../store/types.ts";

/** What the service answers; fields depend on the operation */
export interface VerifyAnswer {
  ok: boolean;
  reason?: string;
  message?: string;
  suggest?: string;
  known?: boolean;
  // The table behind the service is down; the send goes on without it
  degraded?: boolean;
  // The hidden field was filled: deliver, marked as possible spam
  suspect?: boolean;
  // This code tipped the day's total into the busy range
  alert?: boolean;
  challenge?: unknown;
  pass?: string;
  ticket?: string;
  send?: { to: string; code: string };
  device?: string;
  clearance?: string;
}

export interface Verifier {
  run(op: string, input: Record<string, unknown>): Promise<VerifyAnswer>;
}

// Every copy of the function is taken, as in a flood. That is "busy", never an outage, so nothing goes unchecked
function busy(e: unknown): undefined {
  if ((e as Error)?.name === "TooManyRequestsException") return undefined;
  throw e;
}

/** Calls the neon1-verify function directly; IAM allows this role to invoke that one function only */
export class LambdaVerifier implements Verifier {
  // Longer than the signal below, so that decides
  private client = new LambdaClient(withLimits({}, 9000));
  constructor(private fn: string) {}
  async run(op: string, input: Record<string, unknown>) {
    // `op` goes last, so nothing from a page can name the operation
    const r = await this.client.send(new InvokeCommand({ FunctionName: this.fn, Payload: new TextEncoder().encode(JSON.stringify({ ...input, op })) }), { abortSignal: AbortSignal.timeout(8_000) }).catch(busy);
    if (!r) return { ok: false, reason: "busy" } as VerifyAnswer;
    if (r.FunctionError) throw Object.assign(new Error("verify failed"), { name: "VerifyError" });
    return JSON.parse(new TextDecoder().decode(r.Payload)) as VerifyAnswer;
  }
}

// Host-only, and readable by no script. The first is the 90-day device pass, the second a day's clearance
export const PASS_COOKIE = "__Host-neon1_pass";
const CLEAR_COOKIE = "__Host-neon1_clear";
const COOKIE = { path: "/", secure: true, httpOnly: true, sameSite: "Lax" } as const;

// With "sessions" off, a passed check lasts just long enough to send the form it was for
const BRIEF = 10 * 60;


export function keep(c: Context, r: VerifyAnswer) {
  const kept = keepsSessions(c);
  if (r.device) setCookie(c, PASS_COOKIE, r.device, { ...COOKIE, maxAge: kept ? 90 * 86_400 : BRIEF });
  if (r.clearance) setCookie(c, CLEAR_COOKIE, r.clearance, { ...COOKIE, maxAge: kept ? 86_400 : BRIEF });
}


/** "sessions" was just switched off: forget the checks this browser has already passed */
export function forgetChecks(c: Context) {
  for (const name of [PASS_COOKIE, CLEAR_COOKIE]) if (getCookie(c, name)) deleteCookie(c, name, { path: "/", secure: true });
}

/** The page's answer to a challenge, sent along with a form */
export const Check = z.object({
  id: z.string().max(64),
  nonce: z.string().max(32),
  answer: z.number().int().min(0).max(9).optional(),
  // Counts only: never which keys or what was typed
  signals: z.object({ keys: z.number(), pointers: z.number(), touches: z.number(), webdriver: z.boolean() }).partial().optional(),
  // False when the visitor turned monitoring off
  monitoring: z.boolean().optional(),
});

/** Who is asking, as the service wants it: the viewer's address, the browser's name, and the two cookies */
export function sender(c: Context) {
  const ip = viewerIp(c);
  return { ...(ip === "unknown" ? {} : { ip }), agent: c.req.header("user-agent") ?? "", device: getCookie(c, PASS_COOKIE), clearance: getCookie(c, CLEAR_COOKIE) };
}

/** Turn a refusal into the answer the page acts on. Never returns */
export function refuse(r: VerifyAnswer): never {
  if (r.challenge) fail(409, "check_again", "One quick check.", { challenge: r.challenge });
  if (r.reason === "email") fail(403, "check_email", "Verify your email to send this.");
  // Its own code: "busy" already means a form paused for the day, which a page must not retry
  if (r.reason === "busy") fail(429, "check_busy", "Busy right now. Try again in a moment, or email hello@neon1.tech.");
  if (r.reason === "too_many") fail(429, "too_many", r.message ?? "That's a lot of tries. Email hello@neon1.tech instead.");
  fail(403, "refused", r.message ?? "That didn't go through. Email hello@neon1.tech instead.");
}

/** The check for a form whose message must still arrive when the service can't be reached: `unchecked` then,
 * and the form's own counters are what limit it. A refusal or a further step still ends the request. `trap` is
 * the hidden field: filled, the message is marked, never dropped, since autofill fills such fields too */
export async function checkForm(c: Context, verify: Verifier, action: "contact" | "bug" | "feedback", check: z.infer<typeof Check> | undefined, trap = "") {
  try {
    const r = await verify.run("gate.verify", { action, ...(check ?? {}), ...sender(c), ...(trap ? { hidden: "filled" } : {}) });
    if (!r.ok) refuse(r);
    return { unchecked: Boolean(r.degraded), suspect: Boolean(trap || r.suspect) };
  } catch (e) {
    if (e instanceof HTTPException) throw e;
    console.error(JSON.stringify({ level: "error", message: "verify unreachable", action, error: (e as Error).name }));
    return { unchecked: true, suspect: Boolean(trap) };
  }
}

// Possible spam gets a smaller share of a form's day, so scripts that fill the trap can't pause it for people
const SPAM_DAILY = 10;
export async function spamShare(table: TableStore, form: string, keep: number) {
  const day = new Date().toISOString().slice(0, 10);
  // Refused out loud, so a person whose browser filled the field knows it didn't go
  if ((await table.increment("COUNTER", `SPAM#${form}#${day}`, 1, keep)) > SPAM_DAILY) fail(429, "too_many", "That didn't send. Email hello@neon1.tech instead.");
}

// Messages one sender may put through one form in a day. Far under any form's own day, so nobody can use that up
// alone, and more than a person or a shared office network sends
export const PER_SENDER_DAILY = 10;

/** Count a message against its sender, by the hour and by the day. Runs before the form's own day is counted. One
 * refused for the hour doesn't count toward the day */
export async function senderShare(table: TableStore, form: { counter: string; hourly: number; many: string }, who: string, keep: number) {
  const hour = new Date().toISOString().slice(0, 13);
  const day = hour.slice(0, 10);
  if ((await table.increment("COUNTER", `${form.counter}#${who}#${hour}`, 1, keep)) > form.hourly) fail(429, "too_many", `That's a lot of ${form.many} in an hour. Email hello@neon1.tech instead.`);
  if ((await table.increment("COUNTER", `${form.counter}#${who}#${day}`, 1, keep)) > PER_SENDER_DAILY) fail(429, "too_many", `That's a lot of ${form.many} in a day. Email hello@neon1.tech instead.`);
}

/** A call for the email step, which stops safely when the service can't be reached: nothing is sent */
export async function ask(verify: Verifier, op: string, input: Record<string, unknown>) {
  try {
    return await verify.run(op, input);
  } catch (e) {
    console.error(JSON.stringify({ level: "error", message: "verify unreachable", op, error: (e as Error).name }));
    fail(503, "paused", "Email checks are paused. Email hello@neon1.tech instead.");
  }
}
