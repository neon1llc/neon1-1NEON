// apps/api/src/auth.test.ts - On-page sign-in against a scripted Cognito: the choice step when a passkey was asked for and none is offered.


import { Hono } from "hono";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createApp } from "./app.ts";
import { FetchError, JwksNotAvailableInCacheError, JwtInvalidSignatureError } from "aws-jwt-verify/error";
import { CognitoAuth } from "./auth.ts";
import { SignInUnavailable } from "./lib/signin-unavailable.ts";
import type { Config } from "./config.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


// Cognito's answers in order, and the calls made to it
function build(script: Record<string, unknown>[]) {
  const calls: { name: string; input: Record<string, unknown> }[] = [];
  const auth = new CognitoAuth({ userPoolId: "us-east-1_test", clientId: "client", authDomain: "auth.example", publicUrl: "https://dev.neon1.tech" });
  (auth as unknown as { idp: unknown }).idp = {
    send: async (cmd: { constructor: { name: string }; input: Record<string, unknown> }) => {
      calls.push({ name: cmd.constructor.name, input: cmd.input });
      const next = script.shift();
      if (!next) throw new Error("script ran out");
      return next;
    },
  };
  return { auth, calls };
}

// Runs one auth call inside a request, returning its answer and the cookies it set
async function run(fn: (c: import("hono").Context) => Promise<unknown>, cookie = "") {
  const app = new Hono();
  let out: unknown;
  app.post("/", async (c) => { out = await fn(c); return c.text("ok"); });
  const res = await app.request("/", { method: "POST", headers: cookie ? { cookie } : {} });
  return { out: out as { next: { step: string; methods?: string[] } }, cookies: res.headers.get("set-cookie") ?? "" };
}


describe("a passkey asked for", () => {
  it("says no passkey works here, and sends no code, when Cognito offers only an email code", async () => {
    const { auth, calls } = build([{ ChallengeName: "SELECT_CHALLENGE", Session: "s1", AvailableChallenges: ["EMAIL_OTP"] }]);
    const { out } = await run((c) => auth.start(c, "pradeep@neon1.tech", true, "passkey"));
    expect(out.next.step).toBe("no_passkey");
    // Only the start call: nothing answered the choice, so no code was emailed
    expect(calls.map((x) => x.name)).toEqual(["InitiateAuthCommand"]);
  });

  it("goes straight to the passkey when Cognito offers it", async () => {
    const { auth } = build([{ ChallengeName: "WEB_AUTHN", Session: "s2", ChallengeParameters: { CREDENTIAL_REQUEST_OPTIONS: "{\"challenge\":\"abc\"}" } }]);
    const { out } = await run((c) => auth.start(c, "pradeep@neon1.tech", true, "passkey"));
    expect(out.next.step).toBe("passkey");
  });
});


describe("a plain sign-in", () => {
  it("sends the code at once when only a code is on offer, using the session in Cognito's answer", async () => {
    const { auth, calls } = build([
      { ChallengeName: "SELECT_CHALLENGE", Session: "s1", AvailableChallenges: ["EMAIL_OTP"] },
      { ChallengeName: "EMAIL_OTP", Session: "s2" },
    ]);
    // No step cookie reaches the request: the session must come from the answer, not the cookie
    const { out } = await run((c) => auth.start(c, "raj@example.com"));
    expect(out.next.step).toBe("code");
    expect(calls[1]!.name).toBe("RespondToAuthChallengeCommand");
    expect(calls[1]!.input).toMatchObject({ ChallengeName: "SELECT_CHALLENGE", Session: "s1", ChallengeResponses: { ANSWER: "EMAIL_OTP" } });
  });

  it("offers the choice when a passkey and a code are both on offer", async () => {
    const { auth, calls } = build([{ ChallengeName: "SELECT_CHALLENGE", Session: "s1", AvailableChallenges: ["WEB_AUTHN", "EMAIL_OTP"] }]);
    const { out } = await run((c) => auth.start(c, "raj@example.com"));
    expect(out.next).toEqual({ step: "choose", methods: ["passkey", "code"] });
    expect(calls).toHaveLength(1);
  });

  it("fails when nothing is on offer", async () => {
    const { auth } = build([{ ChallengeName: "SELECT_CHALLENGE", Session: "s1", AvailableChallenges: [] }]);
    const { out } = await run((c) => auth.start(c, "raj@example.com"));
    expect(out.next.step).toBe("failed");
  });
});


describe("the Google sign-in", () => {
  it("goes straight to Google and always asks which account", async () => {
    const { auth } = build([]);
    const app = new Hono();
    app.get("/", (c) => auth.login(c));
    const res = await app.request("/");
    const q = new URL(res.headers.get("location")!).searchParams;
    expect([q.get("prompt"), q.get("identity_provider")]).toEqual(["select_account", "Google"]);
  });
});


describe("renewing a sign-in whose access token ran out", () => {
  afterEach(() => vi.unstubAllGlobals());
  // Only the refresh cookie arrives, so identify() asks Cognito's token endpoint
  const renew = async (answer: () => Promise<Response>) => {
    const fetched = vi.fn(answer);
    vi.stubGlobal("fetch", fetched);
    const { auth } = build([]);
    let thrown: unknown;
    const { out } = await run(async (c) => { try { return await auth.identify(c) ?? "signed out"; } catch (e) { thrown = e; return "threw"; } }, "__Secure-1neon_rt=made-up");
    return { out: out as unknown, thrown, fetched };
  };

  it("reads Cognito's refusal of the token as signed out", async () => {
    const { out, thrown, fetched } = await renew(async () => new Response(JSON.stringify({ error: "invalid_grant" }), { status: 400 }));
    expect(fetched).toHaveBeenCalledTimes(1);
    expect(thrown).toBeUndefined();
    expect(out).toBe("signed out");
  });

  it("does not read a limit, a server fault, or no answer as signed out", async () => {
    for (const answer of [async () => new Response("", { status: 429 }), async () => new Response("", { status: 503 }), async () => { throw Object.assign(new Error("timed out"), { name: "TimeoutError" }); }]) {
      const { thrown, fetched } = await renew(answer);
      expect(fetched).toHaveBeenCalledTimes(1);
      expect(thrown).toBeInstanceOf(SignInUnavailable);
    }
  });

  it("tells a renewed token it can't check apart from one that is wrong", async () => {
    const renewed = async (failure: Error) => {
      vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ access_token: "renewed" }), { status: 200 })));
      const { auth } = build([]);
      Object.assign(auth, { access: { verify: async () => { throw failure; } } });
      let thrown: unknown;
      const { out } = await run(async (c) => { try { return await auth.identify(c) ?? "signed out"; } catch (e) { thrown = e; return "threw"; } }, "__Secure-1neon_rt=made-up");
      return { out: out as unknown, thrown };
    };
    // The library's own errors, each named plain "Error": the signing keys couldn't be fetched, and a signature that is wrong
    expect((await renewed(new FetchError("https://cognito-idp.example.test/jwks.json", "socket hang up"))).thrown).toBeInstanceOf(SignInUnavailable);
    expect((await renewed(new JwksNotAvailableInCacheError("https://issuer.example.test"))).thrown).toBeInstanceOf(SignInUnavailable);
    const wrong = await renewed(new JwtInvalidSignatureError("Invalid signature"));
    expect(wrong.thrown).toBeUndefined();
    expect(wrong.out).toBe("signed out");
  });

  it("does not read an answer that breaks off as signed out", async () => {
    const { thrown } = await renew(async () => new Response("{\"access_tok", { status: 200 }));
    expect(thrown).toBeInstanceOf(SignInUnavailable);
  });

  it("gives the renewal a time limit", async () => {
    const { fetched } = await renew(async () => new Response("", { status: 400 }));
    expect((fetched.mock.calls[0] as unknown as [string, RequestInit])[1].signal).toBeInstanceOf(AbortSignal);
  });
});


describe("a request made while Cognito can't be asked", () => {
  it("is answered 503 with one error line, not 401", async () => {
    const cfg: Config = { env: "prod", publicUrl: "http://t", authDomain: "a", userPoolId: "p", clientId: "c", mailFrom: "f", operatorEmails: ["pradeep@neon1.tech"], devAuth: false, smsAllowedDestinations: ["+1"] };
    const auth = { identify: async () => { throw new SignInUnavailable("HTTP 429"); } };
    const app = createApp({ cfg, repo: new Repo(new MemoryTable()), directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage(), auth: auth as never, outbox: "worker" });
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const res = await app.request("/1NEON/api/me", { headers: { "x-1neon": "1" } });
    expect(res.status).toBe(503);
    expect(res.headers.get("retry-after")).toBe("30");
    expect((await res.json() as { error: string }).error).toBe("signin_unavailable");
    expect(logged.mock.calls.map((x) => String(x[0]))).toEqual([JSON.stringify({ level: "error", message: "sign-in unavailable", reason: "HTTP 429" })]);
    logged.mockRestore();
  });
});
