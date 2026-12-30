// apps/api/src/account-takeover.test.ts - What a stolen session or mailbox must not be able to keep or do
// with sign-in methods. Production authentication (devAuth off), synthetic sessions, and no network.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Hono } from "hono";
import { CognitoAuth } from "./auth.ts";
import { madeAt, madeHere, refusedSignIn } from "./lib/passkeys.ts";
import { made } from "./testing/passkey.ts";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import { MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryDirectory } from "./local.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";

const OP = "pradeep@neon1.tech";
const PHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) Version/26.0 Mobile/15E148 Safari/604.1";
const PC = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36";
// Cognito as the app uses it: credentials with ids and dates, all through the caller's access token
class Cog extends MemoryDirectory {
  creds: { id: string; name: string; added?: string }[] = [];
  override async factors() { return { totp: false, passkeys: this.creds.length }; }
  override async finishPasskey(_t?: unknown, c?: any) { this.creds.push({ id: c.id, name: "Passkey", added: new Date().toISOString() }); }
  override async listPasskeys() { return this.creds; }
  override async removePasskey(_t?: unknown, id?: string) { this.creds = this.creds.filter((x) => x.id !== id); }
}
let repo: Repo, dir: Cog, mailer: MemoryMailer, app: ReturnType<typeof createApp>, email: string, uid: string, method: { id?: string } = {};
const clean = async () => { for (const p of ["DEVICE#", "SEC#", "SIGNEDIN", "PASSKEY"]) for (const r of await repo.table.query(`USER#${uid}`, p)) await repo.table.write([{ delete: { PK: String(r.PK), SK: String(r.SK) } }]); };
beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  const s = await seed(repo, OP);
  email = s.raj.email; uid = s.raj.id;
  await clean();
  for (const m of await repo.membershipsOf(uid)) { const x = (await repo.getTenant(m.tenantId))!; await repo.saveTenant({ ...x, agreements: [], version: x.version + 1 }, x.version); }
  dir = new Cog(); mailer = new MemoryMailer(); method = {};
  const auth = {
    identify: async (c: any) => { const j = c.req.header("x-test-session"); return j ? { sub: `sub-${email}`, jti: j } : undefined; },
    start: async (c: any, to: string) => ({ next: { step: "done" }, verified: { sub: `sub-${to}`, jti: c.req.header("x-test-session"), email: to, emailVerified: true, method: method.id ? "passkey" : "code", credentialId: method.id, accessToken: "t", refreshToken: "rt" } }),
    logout: async () => "/1NEON/", revoke: async () => {}, accessToken: () => "t",
  };
  app = createApp({ cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: false, originSecret: "x" }, repo, directory: dir as any, mailer, storage: new MemoryStorage(), auth: auth as never });
});
afterEach(() => vi.useRealTimers());
const br = (ua: string) => {
  const jar = new Map<string, string>();
  const send = async (m: string, path: string, s?: string, b?: unknown) => {
    const r = await app.request(`/1NEON/api${path}`, { method: m, headers: { "content-type": "application/json", "x-1neon": "1", "user-agent": ua, ...(s ? { "x-test-session": s } : {}), ...(jar.size ? { cookie: [...jar].map(([k, v]) => `${k}=${v}`).join("; ") } : {}) }, body: b === undefined ? undefined : JSON.stringify(b) });
    for (const l of r.headers.getSetCookie()) { const [k, v] = l.split(";")[0]!.split("="); v ? jar.set(k!, v) : jar.delete(k!); }
    const j: any = await r.clone().json().catch(() => ({}));
    return { status: r.status, error: j.error, j };
  };
  return { jar, send, code: (s: string) => { method = {}; return send("POST", "/auth/step", s, { op: "start", email }); }, key: async (s: string, id: string) => { method = { id }; const r = await send("POST", "/auth/step", s, { op: "start", email }); method = {}; return r; } };
};
const tid = async () => (await repo.membershipsOf(uid)).find((m) => m.access === "admin")!.tenantId;
const T0 = Date.parse("2026-12-27T12:00:00Z");
const at = (h: number) => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(T0 + h * 3600_000)); };
const invite = () => ({ people: [{ email: "eve@example.com", name: "Eve Example", access: "admin", title: "" }] });
const notMe = async () => mailer.sent.filter((m) => m.to === email && /not-me#/.test(m.text)).at(-1)!.text.match(/not-me#([\w-]{43})/)![1];
const plant = async (b: ReturnType<typeof br>, s: string, id: string) => {
  expect((await b.send("POST", "/me/passkey/start", s, {})).status).toBe(200);
  expect((await b.send("POST", "/me/passkey/finish", s, { credential: made(id) })).status).toBe(200);
};

describe("\"This wasn't me\" removes what was just added", () => {
  it("revokes a passkey added from a stolen session, and the owner is not shut out", async () => {
    at(0);
    const owner = br(PHONE), thief = br(PC), t = await tid();
    await owner.code("s1");
    at(1);
    await plant(thief, "s1", "planted");
    const token = await notMe();
    at(2);
    expect((await owner.send("POST", "/auth/not-me", undefined, { token })).status).toBe(200);
    // Still listed at Cognito, but it signs nobody in
    await thief.key("t1", "planted");
    expect((await thief.send("GET", "/me", "t1")).status).toBe(401);
    await owner.code("o1");
    // The owner's sign-in had the access token to delete it for good
    expect(dir.creds).toEqual([]);
    at(27);
    await owner.code("o2");
    expect((await owner.send("POST", "/me/passkey/start", "o2", {})).status).toBe(200);
    expect((await owner.send("POST", "/me/confirm/email", "o2", {})).status).toBe(200);
    expect((await thief.send("POST", `/t/${t}/members/invite`, "t1", invite())).status).toBe(401);
  });

  it("keeps an older passkey, and removes a recent authenticator and text codes", async () => {
    at(0);
    dir.creds = [{ id: "mine", name: "Passkey", added: "2026-10-01T00:00:00Z" }];
    const owner = br(PHONE);
    await owner.key("s1", "mine");
    await repo.saveTotp(uid, { secret: "JBSWY3DPEHPK3PXP", confirmed: true, lastCounter: -1, addedAt: new Date().toISOString(), version: 1 }, { create: true });
    const u = (await repo.getUser(uid))!;
    await repo.saveUser({ ...u, smsFactorAt: new Date().toISOString(), version: u.version + 1 }, u.version);
    await plant(owner, "s1", "new-one");
    const token = await notMe();
    at(1);
    await owner.send("POST", "/auth/not-me", undefined, { token });
    expect(await repo.getTotp(uid)).toBeUndefined();
    expect((await repo.getUser(uid))!.smsFactorAt).toBeUndefined();
    await owner.key("s2", "mine");
    expect((await owner.send("GET", "/me", "s2")).status).toBe(200);
    expect(dir.creds.map((c) => c.id)).toEqual(["mine"]);
  });

  it("turns away Cognito's own page, and any unknown passkey, while a report is fresh", async () => {
    at(0);
    const owner = br(PHONE), thief = br(PC);
    await owner.code("s1");
    await plant(thief, "s1", "planted");
    await owner.send("POST", "/auth/not-me", undefined, { token: await notMe() });
    // Added straight at Cognito, so 1NEON never saw it
    dir.creds.push({ id: "unseen", name: "Passkey", added: new Date().toISOString() });
    await thief.key("t1", "unseen");
    expect((await thief.send("GET", "/me", "t1")).status).toBe(401);
    expect(await refusedSignIn(repo, uid, "hosted", undefined)).toBe(true);
    await owner.code("o1");
    expect(dir.creds).toEqual([]);
  });

  it("holds second steps and moving a project to Trash", async () => {
    at(0);
    const owner = br(PHONE), t = await tid();
    await owner.code("s1");
    await plant(owner, "s1", "recent");
    await owner.send("POST", "/auth/not-me", undefined, { token: await notMe() });
    await owner.code("o1");
    for (const path of ["/me/passkey/start", "/me/totp/start"]) expect((await owner.send("POST", path, "o1", {})).error).toBe("held");
    const p = (await repo.listProjects(t))[0]!;
    expect((await owner.send("DELETE", `/t/${t}/projects/${p.id}`, "o1", { version: p.version, confirm: p.key })).error).toBe("held");
  });
});

describe("changing second steps takes a proof from the last ten minutes", () => {
  it("still counts a passkey deleted straight at Cognito", async () => {
    at(0);
    dir.creds = [{ id: "mine", name: "Passkey", added: "2026-10-01T00:00:00Z" }];
    const owner = br(PHONE), thief = br(PC);
    await owner.key("s1", "mine");
    await dir.removePasskey("t", "mine");
    at(1);
    expect((await thief.send("POST", "/me/passkey/start", "s1", {})).status).toBe(403);
    await thief.code("t0");
    expect((await thief.send("POST", "/me/passkey/start", "t0", {})).status).toBe(403);
    expect((await thief.send("POST", "/me/totp/start", "t0", {})).status).toBe(403);
  });

  it("refuses an add or a removal hours after the passkey sign-in", async () => {
    at(0);
    dir.creds = [{ id: "mine", name: "Passkey", added: "2026-10-01T00:00:00Z" }];
    const owner = br(PHONE);
    await owner.key("s1", "mine");
    expect((await owner.send("POST", "/me/passkey/start", "s1", {})).status).toBe(200);
    at(11);
    expect((await owner.send("POST", "/me/passkey/start", "s1", {})).error).toBe("strong_auth_required");
    expect((await owner.send("DELETE", "/me/passkeys/mine", "s1")).error).toBe("strong_auth_required");
    expect(dir.creds).toHaveLength(1);
  });
});

it("never trusts an unseen passkey again after a report, even on a first listing", async () => {
  at(0);
  const owner = br(PHONE), thief = br(PC);
  await owner.code("s1");
  await plant(owner, "s1", "recent");
  await owner.send("POST", "/auth/not-me", undefined, { token: await notMe() });
  for (const r of await repo.table.query(`USER#${uid}`, "PASSKEY")) await repo.table.write([{ delete: { PK: String(r.PK), SK: String(r.SK) } }]);
  dir.creds = [{ id: "unlisted", name: "Passkey", added: new Date().toISOString() }];
  at(24 * 60);
  await thief.key("t1", "unlisted");
  expect((await thief.send("GET", "/me", "t1")).status).toBe(401);
  expect(await refusedSignIn(repo, uid, "hosted", undefined, true)).toBe(false);
});

it("keeps counting a passkey deleted at Cognito before it was ever listed", async () => {
  at(0);
  const u = (await repo.getUser(uid))!;
  await repo.saveUser({ ...u, strongAuth: true, passkey: true, version: u.version + 1 }, u.version);
  const thief = br(PC);
  await thief.code("t0");
  await thief.code("t1");
  expect((await thief.send("POST", "/me/totp/start", "t1", {})).error).toBe("strong_auth_required");
});

it("never lists a passkey added outside 1NEON after v0.29.5", async () => {
  at(24);
  dir.creds = [{ id: "planted", name: "Passkey", added: new Date().toISOString() }];
  const thief = br(PC);
  await thief.key("t1", "planted");
  expect((await thief.send("GET", "/me", "t1")).j.strongSession).toBe(false);
});

it("sends Cognito the same passkey id it then trusts", async () => {
  const a = new CognitoAuth({ userPoolId: "us-east-1_test", clientId: "c", authDomain: "a.example", publicUrl: "https://dev.neon1.tech" });
  const claims = { verify: async () => ({ sub: "u", email: "a@neon1.tech", email_verified: true, origin_jti: "j" }) };
  let sent = "", trusted: string | undefined;
  Object.assign(a, { idt: claims, access: claims, idp: { send: async (cmd: any) => { sent = cmd.input.ChallengeResponses.CREDENTIAL; return { AuthenticationResult: { AccessToken: "a", IdToken: "i" } }; } } });
  const h = new Hono();
  h.post("/", async (c) => { const r = await a.answer(c, "passkey", `{"id":"planted",${JSON.stringify(made("known", "https://dev.neon1.tech")).slice(1)}`); trusted = "verified" in r ? r.verified?.credentialId : undefined; return c.text("ok"); });
  await h.request("/", { method: "POST", headers: { cookie: "__Secure-1neon_step=a%40neon1.tech|sess" } });
  expect(trusted).toBe("known");
  expect(sent).toBe(JSON.stringify(made("known", "https://dev.neon1.tech")));
});

describe("a passkey answer's address", () => {
  const HERE = "https://neon1.tech";
  const elsewhere: [string, object][] = [
    ["a subdomain", made("k", "https://dev.neon1.tech")],
    ["another port", made("k", "https://neon1.tech:8443")],
    ["plain http", made("k", "http://neon1.tech")],
    ["a name that only starts alike", made("k", "https://neon1.tech.example.com")],
    ["a frame on another site", made("k", HERE, { crossOrigin: true })],
    ["no address", made("k", HERE, { origin: undefined })],
    // From here on, nothing says which page it was
    ["no client data", { id: "k", response: {} }],
    ["no response", { id: "k" }],
    ["client data that isn't JSON", { id: "k", response: { clientDataJSON: "eA" } }],
    ["a second spelling of the right bytes", { id: "k", response: { clientDataJSON: `${made("k", HERE).response.clientDataJSON}=` } }],
  ];

  it("is 1NEON's own, exactly", () => {
    expect(madeHere(made("k", HERE), HERE)).toBe(true);
    expect(madeHere(made("k", "https://dev.neon1.tech"), "https://dev.neon1.tech")).toBe(true);
    // Not every browser says whether the page was framed
    expect(madeHere(made("k", HERE, { crossOrigin: undefined }), HERE)).toBe(true);
    for (const [what, credential] of elsewhere) expect(madeHere(credential, HERE), what).toBe(false);
    expect(elsewhere.map(([, credential]) => Boolean(madeAt(credential)))).toEqual([true, true, true, true, true, true, false, false, false, false]);
  });

  it("is checked before Cognito sees the answer, and only one made on another page counts as a failed try", async () => {
    const a = new CognitoAuth({ userPoolId: "us-east-1_test", clientId: "c", authDomain: "a.example", publicUrl: HERE, originSecret: "test-secret" });
    let sent = 0;
    Object.assign(a, { idp: { send: async (cmd: { input: { ChallengeResponses?: object } }) => { if (cmd.input.ChallengeResponses) sent += 1; return { ChallengeName: "WEB_AUTHN", Session: "sess" }; } } });
    const h = new Hono();
    h.post("/start", async (c) => { await a.start(c, "raj@example.com", true, "passkey"); return c.text("ok"); });
    let out: unknown;
    h.post("/answer", async (c) => { out = await a.answer(c, "passkey", await c.req.text()); return c.text("ok"); });
    const cookie = (await h.request("/start", { method: "POST" })).headers.getSetCookie().find((x) => x.includes("_step="))!.split(";")[0]!;
    for (const [what, credential] of elsewhere) {
      await h.request("/answer", { method: "POST", headers: { cookie }, body: JSON.stringify(credential) });
      expect(out, what).toEqual({ next: { step: "failed" }, ...(madeAt(credential) ? { refused: "raj@example.com" } : {}) });
    }
    expect(sent).toBe(0);
    await h.request("/answer", { method: "POST", headers: { cookie }, body: JSON.stringify(made("k", HERE)) });
    expect(sent).toBe(1);
  });

  it("is checked when a passkey is added", async () => {
    const b = br(PC);
    await b.code("s1");
    const added = dir.creds.length;
    const add = (credential: object) => b.send("POST", "/me/passkey/finish", "s1", { credential });
    expect(await add(made("other", "https://sub.example.invalid"))).toMatchObject({ status: 400, error: "passkey_address" });
    expect(dir.creds.length).toBe(added);
    expect((await add(made("mine"))).status).toBe(200);
    expect(dir.creds.length).toBe(added + 1);
  });
});
