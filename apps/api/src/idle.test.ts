// apps/api/src/idle.test.ts - A sign-in nobody uses ends by itself, and one in use never does.


import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "./app.ts";
import { IDLE_S, lastUsed, noteUse } from "./lib/idle.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { seed } from "./seed.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const HOUR = 3600_000;
let repo: Repo;
let app: ReturnType<typeof createApp>;
let email: string;
let uid: string;
let loggedOut: number;
let revoked: number;
let started: unknown[];


beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-29T12:00:00Z") });
  repo = new Repo(new MemoryTable());
  const s = await seed(repo, "pradeep@neon1.tech");
  ({ email, id: uid } = s.raj);
  await repo.linkSubject("sub", uid);
  loggedOut = revoked = 0;
  started = [];
  const auth = {
    identify: async (c: { req: { header(n: string): string | undefined } }) => { const jti = c.req.header("x-test-session"); return jti ? { sub: "sub", jti } : undefined; },
    logout: async () => { loggedOut++; return "/"; }, endRenewal: async () => { revoked++; }, endWithBrowser: () => {}, stepEmail: async () => undefined, accessToken: () => "t",
    start: async (_c: unknown, _to: string, remember: boolean) => {
      started.push(remember);
      return { next: { step: "done" }, verified: { sub: "sub", jti: "new", email, emailVerified: true, method: "code", accessToken: "t", remembered: remember } };
    },
  };
  app = createApp({ cfg: { env: "prod", publicUrl: "http://t", operatorEmails: ["pradeep@neon1.tech"], devAuth: false }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage(), auth: auth as never, outbox: "worker" });
  return () => vi.useRealTimers();
});


const pass = (ms: number) => vi.setSystemTime(Date.now() + ms);
const me = (jti: string, header = "1") => app.request("/1NEON/api/me", { headers: { "x-1neon": header, "x-test-session": jti } });
const signIn = (body: object, jti?: string) => app.request("/1NEON/api/auth/step", { method: "POST", headers: { "content-type": "application/json", "x-1neon": "1", ...(jti ? { "x-test-session": jti } : {}) }, body: JSON.stringify({ op: "start", email, ...body }) });


describe("a sign-in", () => {
  it("without Remember me ends after four unused hours, and says why each time it's tried", async () => {
    await signIn({ remember: false });
    pass(IDLE_S.browser * 1000 - 1000);
    expect((await me("new")).status).toBe(200);
    // That use started the clock again
    pass(3 * HOUR);
    expect((await me("new")).status).toBe(200);
    pass(IDLE_S.browser * 1000 + 1000);
    for (let i = 0; i < 2; i++) {
      const r = await me("new");
      expect([r.status, await r.json()]).toMatchObject([401, { error: "signed_out_idle" }]);
    }
    // The renewal is revoked once, and the cookies stay to say why
    expect([loggedOut, revoked]).toEqual([0, 1]);
    expect((await repo.sessionState("new", uid)).ended).toBe(true);
  });

  it("with Remember me lasts two unused weeks", async () => {
    await signIn({ remember: true });
    pass(13 * 24 * HOUR);
    expect((await me("new")).status).toBe(200);
    pass(14 * 24 * HOUR + 1000);
    expect((await me("new")).status).toBe(401);
  });

  it("gets the short limit once the browser stops keeping sessions, unless it was already over", async () => {
    const off = () => app.request("/1NEON/api/auth/keep", { method: "POST", headers: { "x-1neon": "1", "x-test-session": "new", cookie: "n1_keep=s" } });
    await signIn({ remember: true });
    expect((await off()).status).toBe(200);
    expect((await lastUsed(repo, "new"))?.remembered).toBe(false);
    await noteUse(repo, "new", true);
    pass(14 * 24 * HOUR + 1000);
    expect((await off()).status).toBe(200);
    expect((await me("new")).status).toBe(401);
  });

  it("isn't kept going by a page left open", async () => {
    await signIn({ remember: false });
    for (let i = 0; i < 4; i++) { pass(HOUR - 1000); expect((await me("new", "away")).status).toBe(200); }
    pass(HOUR);
    expect((await me("new", "away")).status).toBe(401);
  });

  it("from before this was kept starts its two weeks now", async () => {
    await repo.saveSession("old", uid, false);
    expect(await lastUsed(repo, "old")).toBeUndefined();
    expect((await me("old")).status).toBe(200);
    expect(await lastUsed(repo, "old")).toEqual({ at: Date.now(), remembered: true });
  });

  it("carries on when its use can't be written down", async () => {
    await repo.saveSession("old", uid, false);
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    vi.spyOn(repo.table, "write").mockRejectedValue(new Error("down"));
    expect((await me("old")).status).toBe(200);
    log.mockRestore();
  });

  it("keeps its Remember me choice when confirmed with a passkey", async () => {
    await repo.saveSession("a", uid, false);
    await noteUse(repo, "a", false);
    await signIn({ prefer: "passkey" }, "a");
    await signIn({ prefer: "passkey" });
    expect(started).toEqual([false, true]);
  });

  it("still can't change anything without the page's own header", async () => {
    const r = await app.request("/1NEON/api/me", { method: "PATCH", headers: { "x-1neon": "yes" }, body: "{}" });
    expect(await r.json()).toMatchObject({ error: "csrf" });
  });
});
