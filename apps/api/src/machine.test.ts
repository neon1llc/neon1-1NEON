// apps/api/src/machine.test.ts - Dev machine sign-in against a scripted Cognito: the two steps, refusals, and the admission check.


import { Hono } from "hono";
import { describe, expect, it } from "vitest";
import { CognitoAuth, type Verified } from "./auth.ts";
import { machineRoutes } from "./machine.ts";


const ANSWER = "a".repeat(64);

// An app with only the machine route, Cognito answering from the script, and admission returning `admitted`
function build(script: (Record<string, unknown> | Error)[], admitted = "ok") {
  const calls: { name: string; input: Record<string, unknown> }[] = [];
  const seen: (Verified | undefined)[] = [];
  let loggedOut = false;
  const auth = new CognitoAuth({ userPoolId: "us-east-1_test", clientId: "client", authDomain: "auth.example", publicUrl: "https://dev.neon1.tech" });
  (auth as unknown as { idp: unknown }).idp = {
    send: async (cmd: { constructor: { name: string }; input: Record<string, unknown> }) => {
      calls.push({ name: cmd.constructor.name, input: cmd.input });
      const next = script.shift();
      if (!next) throw new Error("script ran out");
      if (next instanceof Error) throw next;
      return next;
    },
  };
  // Token checks need the real pool, so adoption is stood in for
  auth.adopt = async (_c, method) => ({ sub: "s1", email: "test+a@example.com", emailVerified: true, accessToken: "at", jti: "j1", method });
  auth.logout = async () => { loggedOut = true; return "/"; };
  const app = new Hono();
  machineRoutes(app as never, auth, async (r) => { seen.push(r); return admitted; });
  const post = (b: unknown) => app.request("/auth/machine", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b) });
  return { post, calls, seen, loggedOut: () => loggedOut };
}

const refused = (name: string) => Object.assign(new Error(name), { name });


describe("machine sign-in", () => {
  it("starts a custom challenge and hands back its nonce and session", async () => {
    const { post, calls } = build([{ ChallengeName: "CUSTOM_CHALLENGE", Session: "s", ChallengeParameters: { nonce: "n", pool: "p", scheme: "machine-signin-v1" } }]);
    const res = await post({ op: "start", email: "Test+A@example.com" });
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ step: "machine", nonce: "n", pool: "p", scheme: "machine-signin-v1", session: "s" });
    expect(calls[0]?.input).toMatchObject({ AuthFlow: "CUSTOM_AUTH", AuthParameters: { USERNAME: "test+a@example.com" } });
  });

  it("refuses the same way when Cognito won't start one", async () => {
    const { post } = build([refused("NotAuthorizedException")]);
    const res = await post({ op: "start", email: "owner@example.com" });
    expect(res.status).toBe(403);
    expect(((await res.json()) as { error: string }).error).toBe("machine_refused");
  });

  it("finishes a right answer through admission, as a machine sign-in", async () => {
    const { post, seen, calls } = build([{ AuthenticationResult: { AccessToken: "a", IdToken: "i", RefreshToken: "r" } }]);
    const res = await post({ op: "answer", email: "test+a@example.com", session: "s", answer: ANSWER });
    expect(await res.json()).toEqual({ step: "done" });
    expect(seen[0]?.method).toBe("machine");
    expect(calls[0]?.input).toMatchObject({ ChallengeName: "CUSTOM_CHALLENGE", ChallengeResponses: { USERNAME: "test+a@example.com", ANSWER } });
  });

  it("refuses a wrong answer", async () => {
    const { post, seen } = build([refused("NotAuthorizedException")]);
    const res = await post({ op: "answer", email: "test+a@example.com", session: "s", answer: ANSWER });
    expect(res.status).toBe(403);
    expect(seen).toHaveLength(0);
  });

  it("signs straight back out someone admission turns away", async () => {
    const b = build([{ AuthenticationResult: { AccessToken: "a", IdToken: "i", RefreshToken: "r" } }], "not_invited");
    const res = await b.post({ op: "answer", email: "test+a@example.com", session: "s", answer: ANSWER });
    expect(res.status).toBe(403);
    expect(await res.json()).toEqual({ step: "not_invited" });
    expect(b.loggedOut()).toBe(true);
  });

  it("rejects an answer that isn't a hex HMAC before calling Cognito", async () => {
    const { post, calls } = build([]);
    const res = await post({ op: "answer", email: "test+a@example.com", session: "s", answer: "guess" });
    expect(res.status).toBe(400);
    expect(calls).toHaveLength(0);
  });
});
