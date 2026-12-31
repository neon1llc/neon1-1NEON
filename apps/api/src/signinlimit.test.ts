// apps/api/src/signinlimit.test.ts - The limit on sign-in tries, and the ways in that are shut.


import { beforeEach, describe, expect, it, vi } from "vitest";
import { Hono } from "hono";
import { createApp } from "./app.ts";
import { CognitoAuth } from "./auth.ts";
import type { Config } from "./config.ts";
import { SIGNIN_LIMITS } from "./lib/signinlimit.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { seed } from "./seed.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const cfg: Config = { env: "prod", publicUrl: "http://t", authDomain: "a", userPoolId: "p", clientId: "c", mailFrom: "f", operatorEmails: ["pradeep@neon1.tech"], devAuth: false, smsAllowedDestinations: ["+1"] };
let repo: Repo;
let app: ReturnType<typeof createApp>;
let s: Awaited<ReturnType<typeof seed>>;
let held: string | undefined;
let called: string[];
let verified: Record<string, unknown> | undefined;


beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-29T12:00:10Z") });
  repo = new Repo(new MemoryTable());
  s = await seed(repo, "pradeep@neon1.tech");
  held = s.raj.email;
  called = [];
  const auth = {
    identify: async () => undefined, stepEmail: async () => held, logout: async () => "/1NEON/", accessToken: () => "t",
    login: async (c: { redirect(u: string): Response }) => c.redirect("https://google.example/"),
    revoke: async (t: string) => void called.push(`revoke ${t}`), callback: async () => verified,
    start: async () => (called.push("start"), { next: { step: "code" } }),
    choose: async () => (called.push("choose"), { next: { step: "code" } }),
    answer: async () => (called.push("answer"), { next: { step: "code" }, wrong: true }),
  };
  app = createApp({ cfg, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage(), auth: auth as never, outbox: "worker" });
  return () => vi.useRealTimers();
});


const step = async (body: object, ip = "203.0.113.5") => app.request("/1NEON/api/auth/step", { method: "POST", headers: { "content-type": "application/json", "x-1neon": "1", "cloudfront-viewer-address": `${ip}:4000` }, body: JSON.stringify(body) });
const times = async (n: number, f: (i: number) => Promise<Response>) => { const out: number[] = []; for (let i = 0; i < n; i++) out.push((await f(i)).status); return out; };


describe("sign-in tries", () => {
  it("refuse a try that can't be counted, before Cognito is asked", async () => {
    vi.spyOn(repo.table, "increment").mockRejectedValueOnce(new Error("down"));
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const r = await step({ op: "start", email: s.raj.email });
    expect(r.status).toBe(503);
    expect(await r.json()).toMatchObject({ error: "signin_busy" });
    expect(called).toEqual([]);
    expect(log).toHaveBeenCalledOnce();
    log.mockRestore();
    // The next try is counted and goes on as usual
    expect((await step({ op: "start", email: s.raj.email })).status).toBe(200);
    expect(called).toEqual(["start"]);
  });

  it("refuse an answer that can't be counted, so a code can't be guessed while the counts are down", async () => {
    vi.spyOn(repo.table, "increment").mockRejectedValue(new Error("down"));
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const answer = () => step({ op: "answer", kind: "code", value: "000000" });
    expect(new Set(await times(SIGNIN_LIMITS.answersEach + 5, answer))).toEqual(new Set([503]));
    expect(called).toEqual([]);
    log.mockRestore();
  });

  it("stop after too many codes to one address, before Cognito is asked, and say when to come back", async () => {
    const start = () => step({ op: "start", email: s.raj.email });
    expect(new Set(await times(SIGNIN_LIMITS.codes, start))).toEqual(new Set([200]));
    called = [];
    const r = await start();
    expect(r.status).toBe(429);
    expect(await r.json()).toMatchObject({ error: "too_many", message: "Too many sign-in tries from this connection. Try again in 15 minutes." });
    expect(called).toEqual([]);
    // Another address from the same connection, and the same address from elsewhere, still get in
    expect((await step({ op: "start", email: "sam@example.com" })).status).toBe(200);
    expect((await step({ op: "start", email: s.raj.email }, "198.51.100.7")).status).toBe(200);
    vi.setSystemTime(new Date("2026-12-29T12:15:01Z"));
    expect((await start()).status).toBe(200);
  });

  it("count a code picked from the choice, and leave a passkey free of the code limit", async () => {
    expect((await times(SIGNIN_LIMITS.codes + 1, () => step({ op: "choose", method: "code" }))).at(-1)).toBe(429);
    expect((await step({ op: "choose", method: "passkey" })).status).toBe(200);
    expect((await step({ op: "start", email: s.raj.email, prefer: "passkey" })).status).toBe(200);
  });

  it("stop guesses at one address, and guesses spread over many", async () => {
    const guess = () => step({ op: "answer", kind: "code", value: "123456" });
    expect((await times(SIGNIN_LIMITS.answersEach + 1, guess)).at(-1)).toBe(429);
    const spread = await times(SIGNIN_LIMITS.answers, (i) => { held = `p${i}@example.com`; return guess(); });
    expect(spread.at(-1)).toBe(429);
    expect(spread[0]).toBe(200);
  });

  it("count against the address a sign-in is about, whether or not its cookie is still signed", async () => {
    const auth = new CognitoAuth({ userPoolId: "us-east-1_test", clientId: "c", authDomain: "a.example", publicUrl: "http://t", originSecret: "s" } as never);
    const read = async (cookie: string) => { let got: string | undefined; const h = new Hono().get("/", async (c) => { got = await auth.stepEmail(c); return c.text(""); }); await h.request("/", { headers: { cookie: `__Secure-1neon_step=${cookie}` } }); return got; };
    expect(await read(encodeURIComponent("Raj%40example.com|session|1"))).toBe("raj@example.com");
    expect(await read("")).toBeUndefined();
  });

  it("stop one connection starting for address after address, an IPv6 home counting as one", async () => {
    const codes = await times(SIGNIN_LIMITS.starts + 1, (i) => step({ op: "start", email: `p${i}@example.com` }, `2001:db8:1:2::${i.toString(16)}`));
    expect(codes.filter((x) => x === 429)).toHaveLength(1);
    expect(codes.at(-1)).toBe(429);
  });

  it("keep no address in the counters", async () => {
    await step({ op: "start", email: s.raj.email });
    const rows = JSON.stringify(await repo.table.query("COUNTER"));
    expect(rows).toContain("SIGNIN#");
    expect(rows).not.toContain(s.raj.email);
    expect(rows).not.toContain("203.0.113");
  });
});


describe("Cognito's own page", () => {
  it("is never where sign-in leads, except to Google", async () => {
    expect((await app.request("/1NEON/api/auth/login")).headers.get("location")).toBe("/1NEON/");
    expect((await app.request("/1NEON/api/auth/login?provider=google")).headers.get("location")).toBe("https://google.example/");
  });

  it("gets nobody in without Google, whoever they are", async () => {
    verified = { sub: "x", email: s.raj.email, emailVerified: true, method: "hosted", accessToken: "t", refreshToken: "r", jti: "hosted-1" };
    const r = await app.request("/1NEON/api/auth/callback?code=c&state=s");
    expect(r.headers.get("location")).toBe("/1NEON/?signin=failed");
    expect(called).toEqual(["revoke r"]);
    expect((await repo.sessionState("hosted-1", s.raj.id)).known).toBe(false);
    verified = { ...verified, google: true, jti: "hosted-2" };
    expect((await app.request("/1NEON/api/auth/callback?code=c&state=s")).headers.get("location")).toBe("/1NEON/");
    expect((await repo.sessionState("hosted-2", s.raj.id)).known).toBe(true);
  });
});
