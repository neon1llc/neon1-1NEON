// apps/api/src/machine.ts - Dev-only machine sign-in: automation signs in as a test identity by answering the
// dev pool's custom challenge (infra/modules/machine-auth) instead of an email code or passkey. Only builds made
// with MACHINE_SIGNIN=1 (dev.yml) contain it; production builds drop it and CI checks that they do.
// Usage: POST /auth/machine {op:"start", email} -> {nonce, pool, session}; then {op:"answer", email, session, answer}


import { InitiateAuthCommand, RespondToAuthChallengeCommand } from "@aws-sdk/client-cognito-identity-provider";
import { z } from "zod";
import type { CognitoAuth, Verified } from "./auth.ts";
import { body, fail } from "./lib/http.ts";
import type { App } from "./lib/kit.ts";


/** The two steps, finishing through the same admission (invite check, session record) as any sign-in.
 * Nothing runs at import, so a bundle that never calls this drops the whole module */
export function machineRoutes(app: App, auth: CognitoAuth, admit: (r: Verified | undefined) => Promise<string>) {
  const { idp, clientId } = auth.cognito;
  const Body = z.discriminatedUnion("op", [
    z.object({ op: z.literal("start"), email: z.string().trim().toLowerCase().email().max(254) }),
    z.object({ op: z.literal("answer"), email: z.string().trim().toLowerCase().email().max(254), session: z.string().min(1).max(4096), answer: z.string().regex(/^[0-9a-f]{64}$/), remember: z.boolean().default(true) }),
  ]);
  app.post("/auth/machine", async (c) => {
    const b = await body(c, Body);
    // Any refusal reads the same, whether the identity, the answer, or the pool said no
    const refuse = () => fail(403, "machine_refused", "Machine sign-in refused.");
    if (b.op === "start") {
      const r = await idp.send(new InitiateAuthCommand({ ClientId: clientId, AuthFlow: "CUSTOM_AUTH", AuthParameters: { USERNAME: b.email } })).catch(refuse);
      const p = r.ChallengeParameters ?? {};
      if (r.ChallengeName !== "CUSTOM_CHALLENGE" || !r.Session || !p.nonce) return refuse();
      return c.json({ step: "machine", nonce: p.nonce, pool: p.pool, scheme: p.scheme, session: r.Session });
    }
    const r = await idp.send(new RespondToAuthChallengeCommand({ ClientId: clientId, ChallengeName: "CUSTOM_CHALLENGE", Session: b.session, ChallengeResponses: { USERNAME: b.email, ANSWER: b.answer } })).catch(refuse);
    if (!r.AuthenticationResult) return refuse();
    const result = await admit(await auth.adopt(c, "machine", r.AuthenticationResult, b.remember));
    if (result !== "ok") {
      await auth.logout(c);
      return c.json({ step: result }, 403);
    }
    return c.json({ step: "done" });
  });
}
