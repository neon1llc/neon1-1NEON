// apps/api/src/signin-clients.test.ts - Sign-in while 1NEON moves from a Cognito client with no secret to one that has one: which
// client starts, answers, renews, and ends a sign-in, and what each is sent.


import { createHmac, createSign, generateKeyPairSync } from "node:crypto";
import { readFileSync } from "node:fs";
import { Hono, type Context } from "hono";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CognitoAuth } from "./auth.ts";
import { loadConfig } from "./config.ts";
import { withSecrets } from "./lib/secrets.ts";
import { SignInUnavailable } from "./lib/signin-unavailable.ts";


const POOL = "us-east-1_test", ISS = `https://cognito-idp.us-east-1.amazonaws.com/${POOL}`, SECRET = "k".repeat(52), EMAIL = "raj@example.com";
const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const b64 = (x: unknown) => Buffer.from(JSON.stringify(x)).toString("base64url");
/** A token Cognito could have signed for one client */
const token = (use: "access" | "id", client: string) => {
  const now = Math.floor(Date.now() / 1000);
  const said = `${b64({ alg: "RS256", kid: "one" })}.${b64({ sub: "s1", iss: ISS, token_use: use, iat: now, exp: now + 900, origin_jti: "j1", ...(use === "access" ? { client_id: client, scope: "openid" } : { aud: client, email: EMAIL, email_verified: true }) })}`;
  return `${said}.${createSign("RSA-SHA256").update(said).sign(privateKey, "base64url")}`;
};
const tokens = (client: string) => ({ AuthenticationResult: { AccessToken: token("access", client), IdToken: token("id", client), RefreshToken: "renewal" } });
const hashFor = (client: string) => createHmac("sha256", SECRET).update(EMAIL + client).digest("base64");

const STAGES = { off: {}, old: { signinClientId: "second", signinSecret: SECRET }, new: { signinClientId: "second", signinSecret: SECRET, signinNew: true } };
function build(stage: Partial<{ signinClientId: string; signinSecret: string; signinNew: boolean }>, script: Record<string, unknown>[] = []) {
  const auth = new CognitoAuth({ userPoolId: POOL, clientId: "first", authDomain: "auth.example", publicUrl: "https://dev.neon1.tech", ...stage });
  const inside = auth as unknown as { idp: unknown; access: { cacheJwks(k: unknown): void }; idt: { cacheJwks(k: unknown): void } };
  const keys = { keys: [{ ...publicKey.export({ format: "jwk" }), kid: "one", use: "sig", alg: "RS256" }] };
  inside.access.cacheJwks(keys);
  inside.idt.cacheJwks(keys);
  const calls: Record<string, unknown>[] = [];
  inside.idp = { send: async (cmd: { input: Record<string, unknown> }) => { calls.push(cmd.input); return script.shift() ?? {}; } };
  return { auth, calls };
}
async function run<T>(fn: (c: Context) => Promise<T>, cookies: string[] = []) {
  let out: T | undefined, failed: unknown;
  const app = new Hono().post("/", async (c) => { try { out = await fn(c); } catch (e) { failed = e; } return c.text("ok"); });
  const res = await app.request("/", { method: "POST", headers: cookies.length ? { cookie: cookies.join("; ") } : {} });
  const set = Object.fromEntries(res.headers.getSetCookie().map((x) => x.split(";")[0]!.split(/=(.*)/s).slice(0, 2) as [string, string]));
  return { out, failed, set, cookies: Object.entries(set).map(([k, v]) => `${k}=${v}`) };
}
/** Cognito's token and revoke addresses, answering with a fresh access token for `client` */
const endpoint = (client: string, status = 200) => {
  const spy = vi.fn(async (_url: string, _init: { headers: Record<string, string>; body: URLSearchParams }) => new Response(JSON.stringify({ access_token: token("access", client) }), { status }));
  vi.stubGlobal("fetch", spy);
  return spy;
};
const sent = (spy: ReturnType<typeof endpoint>) => { const [url, init] = spy.mock.calls[0]!; return { url, as: init.headers.authorization, ...Object.fromEntries(init.body) }; };
const BASIC = `Basic ${Buffer.from(`second:${SECRET}`).toString("base64")}`;
const AT = "__Secure-1neon_at", RT = "__Secure-1neon_rt";
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });


describe("a sign-in", () => {
  it.each([["off", "first"], ["old", "first"], ["new", "second"]] as const)("with the move at %s, is begun, chosen, and answered by the %s client, with its secret's proof when it has one", async (stage, client) => {
    const { auth, calls } = build(STAGES[stage], [
      { ChallengeName: "SELECT_CHALLENGE", Session: "s1", AvailableChallenges: ["WEB_AUTHN", "EMAIL_OTP"] },
      { ChallengeName: "EMAIL_OTP", Session: "s2" },
      tokens(client),
    ]);
    const a = await run((c) => auth.start(c, EMAIL));
    const b = await run((c) => auth.choose(c, "code"), a.cookies);
    const d = await run((c) => auth.answer(c, "code", "12345678"), b.cookies);
    expect(d.out!.next.step).toBe("done");
    expect(calls.map((x) => x.ClientId)).toEqual([client, client, client]);
    const proofs = calls.map((x) => ((x.AuthParameters ?? x.ChallengeResponses) as Record<string, string>).SECRET_HASH);
    expect(proofs).toEqual(Array(3).fill(client === "second" ? hashFor("second") : undefined));
    // The renewal token is kept under the client that made it
    const kept = client === "second" ? "2.renewal" : "renewal";
    expect(d.set[RT]).toBe(kept);
    expect((d.out as { verified?: { refreshToken?: string } }).verified?.refreshToken).toBe(kept);
    expect(JSON.stringify([a, b, d])).not.toContain(SECRET);
  });

  it.each([["passkey", "WEB_AUTHN"], ["totp", "SOFTWARE_TOKEN_MFA"]] as const)("is answered with a %s through the second client with the proof too", async (kind, challenge) => {
    const passkey = { id: "cred", rawId: "cred", response: { clientDataJSON: Buffer.from(JSON.stringify({ type: "webauthn.get", challenge: "x", origin: "https://dev.neon1.tech" })).toString("base64url") } };
    const { auth, calls } = build(STAGES.new, [{ ChallengeName: challenge, Session: "s1", ChallengeParameters: { CREDENTIAL_REQUEST_OPTIONS: JSON.stringify({ challenge: "x" }) } }, tokens("second")]);
    const a = await run((c) => auth.start(c, EMAIL, true, kind === "passkey" ? "passkey" : undefined));
    const b = await run((c) => auth.answer(c, kind, kind === "passkey" ? JSON.stringify(passkey) : "123456"), a.cookies);
    expect(b.out!.next.step).toBe("done");
    expect(calls[1]).toMatchObject({ ClientId: "second", ChallengeName: challenge, ChallengeResponses: { SECRET_HASH: hashFor("second") } });
  });

  it("under way when the client changes starts again, without an error", async () => {
    const a = await run((c) => build(STAGES.old, [{ ChallengeName: "SELECT_CHALLENGE", Session: "s1", AvailableChallenges: ["WEB_AUTHN", "EMAIL_OTP"] }]).auth.start(c, EMAIL));
    const after = (name: string) => { const b = build(STAGES.new); (b.auth as unknown as { idp: unknown }).idp = { send: async () => { throw Object.assign(new Error("Invalid session for the user."), { name }); } }; return b.auth; };
    expect((await run((c) => after("NotAuthorizedException").choose(c, "code"), a.cookies)).out!.next.step).toBe("failed");
    expect((await run((c) => after("InternalErrorException").choose(c, "code"), a.cookies)).failed).toBeInstanceOf(Error);
  });

  it("writes no secret to the log", async () => {
    const logs = (["log", "info", "warn", "error"] as const).map((k) => vi.spyOn(console, k).mockImplementation(() => {}));
    endpoint("second", 500);
    const { auth } = build(STAGES.new, [{ ChallengeName: "EMAIL_OTP", Session: "s1" }]);
    const a = await run((c) => auth.start(c, EMAIL));
    await run((c) => auth.answer(c, "code", "12345678"), a.cookies);
    console.error(String((await run((c) => auth.identify(c), [`${RT}=2.renewal`])).failed));
    await auth.revoke("2.renewal").catch((e: Error) => console.error(e.message));
    const said = JSON.stringify(logs.flatMap((l) => l.mock.calls));
    expect(said).toContain("500");
    for (const s of [SECRET, BASIC.slice(6), hashFor("second")]) expect(said).not.toContain(s);
  });

  it("through Google is exchanged by the same client, with its secret", async () => {
    for (const [stage, id, as] of [["old", "first", undefined], ["new", "second", BASIC]] as const) {
      const { auth } = build(STAGES[stage]), spy = endpoint(id);
      let to = "";
      const a = await run(async (c) => { to = (await auth.login(c)).headers.get("location")!; });
      expect(new URL(to).searchParams.get("client_id")).toBe(id);
      const app = new Hono().get("/back", async (c) => { await auth.callback(c); return c.text("ok"); });
      await app.request(`/back?code=abc&state=${new URL(to).searchParams.get("state")}`, { headers: { cookie: a.cookies.join("; ") } });
      expect(sent(spy)).toMatchObject({ url: "https://auth.example/oauth2/token", as, client_id: id, grant_type: "authorization_code", code: "abc" });
      expect(to).not.toContain(SECRET);
    }
  });
});


describe("someone already signed in", () => {
  it("is known by either client's access token once 1NEON knows both, and never by another client's", async () => {
    const who = async (stage: keyof typeof STAGES, client: string) => (await run((c) => build(STAGES[stage]).auth.identify(c), [`${AT}=${token("access", client)}`])).out?.sub;
    expect([await who("off", "first"), await who("off", "second")]).toEqual(["s1", undefined]);
    for (const stage of ["old", "new"] as const) expect([await who(stage, "first"), await who(stage, "second"), await who(stage, "other")]).toEqual(["s1", "s1", undefined]);
  });

  it.each(["old", "new"] as const)("renews with the client that began it, with the move at %s", async (stage) => {
    for (const [kept, id, as] of [["renewal", "first", undefined], ["2.renewal", "second", BASIC]] as const) {
      const spy = endpoint(id), r = await run((c) => build(STAGES[stage]).auth.identify(c), [`${RT}=${kept}`]);
      expect(r.out?.sub).toBe("s1");
      expect(spy).toHaveBeenCalledTimes(1);
      expect(sent(spy)).toEqual({ url: "https://auth.example/oauth2/token", as, client_id: id, grant_type: "refresh_token", refresh_token: "renewal" });
    }
  });

  it("is ended at Cognito by the client that began it", async () => {
    for (const [kept, id, as] of [["renewal", "first", undefined], ["2.renewal", "second", BASIC]] as const) {
      const spy = endpoint(id);
      await build(STAGES.new).auth.revoke(kept);
      expect(sent(spy)).toEqual({ url: "https://auth.example/oauth2/revoke", as, client_id: id, token: "renewal" });
    }
  });

  it("isn't taken for signed out while the secret can't be read, and is once 1NEON no longer knows the client", async () => {
    const spy = endpoint("second");
    expect((await run((c) => build({ signinClientId: "second" }).auth.identify(c), [`${RT}=2.renewal`])).failed).toBeInstanceOf(SignInUnavailable);
    const gone = await run((c) => build(STAGES.off).auth.identify(c), [`${RT}=2.renewal`]);
    expect([gone.out, gone.failed]).toEqual([undefined, undefined]);
    // Nor does a sign-out everywhere stop at it: no retry could ever revoke it
    const said = vi.spyOn(console, "error").mockImplementation(() => {});
    await build(STAGES.off).auth.revoke("2.renewal");
    expect(said.mock.calls.join()).toContain("client is gone");
    expect(spy).not.toHaveBeenCalled();
  });

  it("still signs out here when the secret can't be read", async () => {
    endpoint("second");
    const r = await run((c) => build({ signinClientId: "second" }).auth.logout(c), [`${RT}=2.renewal`]);
    expect([r.failed, r.set[RT], r.set[AT]]).toEqual([undefined, "", ""]);
  });
});


describe("the settings", () => {
  const env = { APP_ENV: "dev", USER_POOL_CLIENT_ID: "first", SIGNIN_CLIENT_ID: "second", SIGNIN_SECRET_PARAM: "/1neon/dev/signin_client_secret" };
  const stored = [{ Name: env.SIGNIN_SECRET_PARAM, Value: SECRET }];

  it("bring the secret from Parameter Store, and use the second client only when told to", async () => {
    const old = await withSecrets(loadConfig({ ...env, SIGNIN_CLIENT: "old" }), async () => stored);
    expect([old.signinClientId, old.signinSecret, old.signinNew]).toEqual(["second", SECRET, false]);
    expect((await withSecrets(loadConfig({ ...env, SIGNIN_CLIENT: "new" }), async () => stored)).signinNew).toBe(true);
  });

  it("start without the secret while new sign-ins use the first client, saying so, and not after", async () => {
    const said = vi.spyOn(console, "error").mockImplementation(() => {});
    expect((await withSecrets(loadConfig({ ...env, SIGNIN_CLIENT: "old" }), async () => [])).signinSecret).toBeUndefined();
    expect(said.mock.calls.join()).toContain(env.SIGNIN_SECRET_PARAM);
    await expect(withSecrets(loadConfig({ ...env, SIGNIN_CLIENT: "new" }), async () => [])).rejects.toThrow(`Secret missing or too short: ${env.SIGNIN_SECRET_PARAM}`);
    expect(() => build({ signinClientId: "second", signinNew: true })).toThrow("SIGNIN_CLIENT=new needs");
  });

  it("follow the stage Terraform names: the second client starts sign-ins at new and renew_only alone", () => {
    const tf = readFileSync(new URL("../../../infra/modules/api/functions.tf", import.meta.url), "utf8");
    expect(tf).toMatch(/var\.signin_move == "off" \? \{\} : \{\s*(#.*\s*)*SIGNIN_CLIENT\s+= var\.signin_move == "old" \? "old" : "new"\n/);
    const api = readFileSync(new URL("handlers/api.ts", import.meta.url), "utf8");
    for (const k of ["signinClientId", "signinSecret", "signinNew"]) expect(api).toContain(`${k}: cfg.${k},`);
  });

  it("never use the second client in production while a release that can't read its sign-ins may still be restored", () => {
    // The last release without lib/signin-clients.ts. Correct this if it ships in another one than the release after v0.35.2
    const LAST_WITHOUT = [0, 35, 999];
    const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");
    const stage = /signin_move\s*=\s*"(\w+)"/.exec(read("../../../infra/envs/prod/main.tf"))![1]!;
    const blocked = /ROLLBACK_BLOCKED: v(\d+)\.(\d+)\.(\d+)/.exec(read("../../../.github/workflows/release-control.yml"))!.slice(1).map(Number);
    const covers = [0, 1, 2].reduce((sign, i) => sign || blocked[i]! - LAST_WITHOUT[i]!, 0) >= 0;
    expect(["off", "old"].includes(stage) || covers).toBe(true);
  });
});
