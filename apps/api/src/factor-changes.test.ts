// apps/api/src/factor-changes.test.ts - What it takes to change how someone signs in. Production authentication
// (devAuth off), synthetic sessions, and no network.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Hono } from "hono";
import { CognitoAuth } from "./auth.ts";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import { MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryDirectory } from "./local.ts";
import { MemoryTable } from "./store/memory.ts";
import { keys, Repo } from "./store/repo.ts";

const OP = "pradeep@neon1.tech";
const PHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 26_0 like Mac OS X) Version/26.0 Mobile/15E148 Safari/604.1";
const PC = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0 Safari/537.36";
// Cognito as the app uses it: credentials with ids and dates, all through the caller's access token
class Cog extends MemoryDirectory {
  creds: { id: string; name: string; added?: string }[] = [];
  override async factors() { return { totp: false, passkeys: this.creds.length }; }
  override async finishPasskey(_t?: unknown, c?: any) { this.creds.push({ id: c.id, name: "Passkey", added: new Date().toISOString() }); }
  async listPasskeys() { return this.creds; }
  async removePasskey(_t?: unknown, id?: string) { this.creds = this.creds.filter((x) => x.id !== id); }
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
const T0 = Date.parse("2026-12-27T12:00:00Z");
const at = (h: number) => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(T0 + h * 3600_000)); };
const plant = async (b: ReturnType<typeof br>, s: string, id: string) => {
  expect((await b.send("POST", "/me/passkey/start", s, {})).status).toBe(200);
  expect((await b.send("POST", "/me/passkey/finish", s, { credential: { id } })).status).toBe(200);
};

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
    expect((await owner.send("DELETE", "/me/totp", "s1")).error).toBe("strong_auth_required");
    expect(dir.creds).toHaveLength(1);
  });
});

it("doesn't count a passkey added straight at Cognito as proof", async () => {
  at(0);
  dir.creds = [{ id: "mine", name: "Passkey", added: "2026-10-01T00:00:00Z" }];
  const owner = br(PHONE), thief = br(PC);
  await owner.code("s1");
  dir.creds.push({ id: "unseen", name: "Passkey", added: new Date().toISOString() });
  await thief.key("t1", "unseen");
  expect((await thief.send("GET", "/me", "t1")).j.strongSession).toBe(false);
  expect((await thief.send("POST", "/me/passkey/start", "t1", {})).error).toBe("strong_auth_required");
  await owner.key("s2", "mine");
  expect((await owner.send("GET", "/me", "s2")).j.strongSession).toBe(true);
});

it("keeps counting a passkey deleted at Cognito before it was ever listed", async () => {
  at(0);
  const u = (await repo.getUser(uid))!;
  await repo.saveUser({ ...u, strongAuth: true, passkey: true, version: u.version + 1 }, u.version);
  const thief = br(PC);
  await thief.code("t0");
  await thief.code("t1");
  expect((await thief.send("POST", "/me/totp/start", "t1", {})).error).toBe("strong_auth_required");
  expect((await thief.send("POST", "/me/passkey/start", "t1", {})).error).toBe("strong_auth_required");
});

it("never lists a passkey added outside 1NEON after this release", async () => {
  at(24);
  dir.creds = [{ id: "planted", name: "Passkey", added: new Date().toISOString() }];
  const thief = br(PC);
  await thief.key("t1", "planted");
  expect((await thief.send("GET", "/me", "t1")).j.strongSession).toBe(false);
  expect((await thief.send("POST", "/me/passkey/start", "t1", {})).error).toBe("strong_auth_required");
});

it("trusts a passkey added here", async () => {
  at(0);
  const owner = br(PHONE);
  await owner.code("s1");
  await plant(owner, "s1", "added-here");
  await owner.key("s2", "added-here");
  expect((await owner.send("GET", "/me", "s2")).j.strongSession).toBe(true);
});

it("sends Cognito the same passkey id it then trusts", async () => {
  const a = new CognitoAuth({ userPoolId: "us-east-1_test", clientId: "c", authDomain: "a.example", publicUrl: "https://dev.neon1.tech" });
  const claims = { verify: async () => ({ sub: "u", email: "a@neon1.tech", email_verified: true, origin_jti: "j" }) };
  let sent = "", trusted: string | undefined;
  Object.assign(a, { idt: claims, access: claims, idp: { send: async (cmd: any) => { sent = cmd.input.ChallengeResponses.CREDENTIAL; return { AuthenticationResult: { AccessToken: "a", IdToken: "i" } }; } } });
  const h = new Hono();
  h.post("/", async (c) => { const r = await a.answer(c, "passkey", '{"id":"planted","rawId":"known","id":"known"}'); trusted = "verified" in r ? r.verified?.credentialId : undefined; return c.text("ok"); });
  await h.request("/", { method: "POST", headers: { cookie: "__Secure-1neon_step=a%40neon1.tech|sess" } });
  expect(trusted).toBe("known");
  expect(sent).toBe('{"id":"known","rawId":"known"}');
});
