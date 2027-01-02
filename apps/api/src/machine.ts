// apps/api/src/machine.ts - Dev-only machine sign-in: automation signs in as a test identity by answering the
// dev pool's custom challenge (infra/modules/machine-auth) instead of an email code or passkey. Only builds made
// with MACHINE_SIGNIN=1 (dev.yml) contain it; production builds drop it and CI checks that they do.
// Usage: POST /auth/machine {op:"start", email} -> {nonce, pool, session}; then {op:"answer", email, session, answer}
// Free sign-up: {op:"start", email, signup:true} makes the sign-in account first, and the answer carries the sign-up
// form as signup:{name, kind, org, ...}. The key stands in for the bot check, the rate counters, and the emailed code.


import type { Context } from "hono";
import { MESSAGES } from "@neon1llc/signup-guard";
import { InitiateAuthCommand, RespondToAuthChallengeCommand } from "@aws-sdk/client-cognito-identity-provider";
import { cleanName } from "@1neon/domain";
import { z } from "zod";
import type { CognitoAuth, Verified } from "./auth.ts";
import { machineInbox } from "./devmail.ts";
import { checkSignUp, pend, SignUpBody } from "./routes/signup.ts";
import { secretHash } from "./lib/signin-clients.ts";
import { markMachineSession } from "./replay.ts";
import { body, fail } from "./lib/http.ts";
import type { App, Kit } from "./lib/kit.ts";


/** The two steps, finishing through the same admission (invite check, session record) as any sign-in.
 * Nothing runs at import, so a bundle that never calls this drops the whole module */
export function machineRoutes(app: App, k: Kit, auth: CognitoAuth, admit: (c: Context, r: Verified | undefined) => Promise<string>) {
  const { idp, client } = auth.cognito;
  const Body = z.discriminatedUnion("op", [
    z.object({ op: z.literal("start"), email: z.string().trim().toLowerCase().email().max(254), signup: z.boolean().default(false) }),
    z.object({ op: z.literal("answer"), email: z.string().trim().toLowerCase().email().max(254), session: z.string().min(1).max(4096), answer: z.string().regex(/^[0-9a-f]{64}$/), remember: z.boolean().default(true), signup: z.record(z.string(), z.unknown()).optional() }),
  ]);
  app.post("/auth/machine", async (c) => {
    const b = await body(c, Body);
    // Any refusal reads the same, whether the identity, the answer, or the pool said no
    const refuse = () => fail(403, "machine_refused", "Machine sign-in refused.");
    if (b.op === "start") {
      // A free sign-up needs its sign-in account before the challenge can start; only the test inboxes' aliases
      // get one here, the same addresses the trigger lets through
      if (b.signup && machineInbox(b.email) && !(await k.repo.userIdForEmail(b.email))) await k.d.directory.ensureUser(b.email);
      const r = await idp.send(new InitiateAuthCommand({ ClientId: client.id, AuthFlow: "CUSTOM_AUTH", AuthParameters: { USERNAME: b.email, ...(await secretHash(client, b.email)) } })).catch(refuse);
      const p = r.ChallengeParameters ?? {};
      if (r.ChallengeName !== "CUSTOM_CHALLENGE" || !r.Session || !p.nonce) return refuse();
      return c.json({ step: "machine", nonce: p.nonce, pool: p.pool, scheme: p.scheme, session: r.Session });
    }
    const r = await idp.send(new RespondToAuthChallengeCommand({ ClientId: client.id, ChallengeName: "CUSTOM_CHALLENGE", Session: b.session, ChallengeResponses: { USERNAME: b.email, ANSWER: b.answer, ...(await secretHash(client, b.email)) } })).catch(refuse);
    if (!r.AuthenticationResult) return refuse();
    // The form, shaped and checked as the public sign-up checks it, before the session is kept
    const form = b.signup ? SignUpBody.safeParse({ ...b.signup, email: b.email, terms: true }) : undefined;
    if (form && !form.success) return fail(400, "invalid", form.error.issues.map((i) => `${i.path.join(".") || "signup"}: ${i.message}`).join("; "));
    if (form?.data) {
      const f = { ...form.data, name: cleanName(form.data.name) };
      const refused = await k.d.guard?.check(f.email);
      if (refused) return fail(403, "email_refused", MESSAGES[refused]);
      const { place } = await checkSignUp(k.d.vetting, f, false);
      await pend(k, f, f.kind === "individual" || !f.org ? f.name : f.org, place, "machine", { test: true });
    }
    const v = await auth.adopt(c, "machine", r.AuthenticationResult, b.remember);
    const result = await admit(c, v);
    if (result !== "ok") {
      await auth.logout(c);
      return c.json({ step: result }, 403);
    }
    // Replays of this session may skip pacing limits in test organizations (replay.ts)
    if (v?.jti) await markMachineSession(k, v.jti);
    return c.json({ step: "done" });
  });
}
