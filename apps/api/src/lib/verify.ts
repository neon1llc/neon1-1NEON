// apps/api/src/lib/verify.ts - The private human check and email checks (neon1-verify), called as a function by
// the site's public forms. Without the service (VERIFY_FUNCTION unset) every form works as it did before it.
import { InvokeCommand, LambdaClient } from "@aws-sdk/client-lambda";
import type { Context } from "hono";
import { getCookie, setCookie } from "hono/cookie";
import { z } from "zod";
import { fail } from "./http.ts";
import { viewerIp } from "./edge.ts";

/** What the service answers; fields depend on the operation */
export interface VerifyAnswer {
  ok: boolean;
  reason?: string;
  message?: string;
  suggest?: string;
  known?: boolean;
  // The table behind the service is down; the send goes on without it
  degraded?: boolean;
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

/** Calls the neon1-verify function directly; IAM allows this role to invoke that one function only */
export class LambdaVerifier implements Verifier {
  private client = new LambdaClient({});
  constructor(private fn: string) {}
  async run(op: string, input: Record<string, unknown>) {
    // `op` goes last, so nothing from a page can name the operation
    const r = await this.client.send(new InvokeCommand({ FunctionName: this.fn, Payload: new TextEncoder().encode(JSON.stringify({ ...input, op })) }), { abortSignal: AbortSignal.timeout(8_000) });
    if (r.FunctionError) throw Object.assign(new Error("verify failed"), { name: "VerifyError" });
    return JSON.parse(new TextDecoder().decode(r.Payload)) as VerifyAnswer;
  }
}

// Host-only, and readable by no script. The first is the 90-day device pass, the second a day's clearance
export const PASS_COOKIE = "__Host-neon1_pass";
export const CLEAR_COOKIE = "__Host-neon1_clear";
const COOKIE = { path: "/", secure: true, httpOnly: true, sameSite: "Lax" } as const;

export function keep(c: Context, r: VerifyAnswer) {
  if (r.device) setCookie(c, PASS_COOKIE, r.device, { ...COOKIE, maxAge: 90 * 86_400 });
  if (r.clearance) setCookie(c, CLEAR_COOKIE, r.clearance, { ...COOKIE, maxAge: 86_400 });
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

/** Who is asking, as the service wants it: the viewer's address and the two cookies */
export function sender(c: Context) {
  const ip = viewerIp(c);
  return { ...(ip === "unknown" ? {} : { ip }), device: getCookie(c, PASS_COOKIE), clearance: getCookie(c, CLEAR_COOKIE) };
}

/** Turn a refusal into the answer the page acts on. Never returns */
export function refuse(r: VerifyAnswer): never {
  if (r.challenge) fail(409, "check_again", "One quick check.", { challenge: r.challenge });
  if (r.reason === "email") fail(403, "check_email", "Verify your email to send this.");
  if (r.reason === "too_many") fail(429, "too_many", r.message ?? "That's a lot of tries. Email hello@neon1.tech instead.");
  fail(403, "refused", r.message ?? "That didn't go through. Email hello@neon1.tech instead.");
}
