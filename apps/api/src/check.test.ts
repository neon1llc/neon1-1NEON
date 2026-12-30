// apps/api/src/check.test.ts - The contact form with the human check on: what each answer from neon1-verify does,
// and that the routes pass on only what they should. The service is a stand-in that records its calls.
import { Guard, memoryStore } from "@neon1llc/signup-guard";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import type { VerifyAnswer } from "./lib/verify.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";

let mailer: MemoryMailer;
let calls: [string, Record<string, unknown>][];
let answers: Record<string, VerifyAnswer>;

function make(on = true, guard?: Guard) {
  return createApp({ cfg: { env: "local", publicUrl: "https://neon1.tech", operatorEmails: [], devAuth: true }, repo: new Repo(new MemoryTable()), directory: new MemoryDirectory(), mailer, storage: new MemoryStorage(), guard, ...(on ? { verify: { run: async (op, input) => { calls.push([op, input]); return answers[op] ?? { ok: true }; } } } : {}) });
}
beforeEach(() => {
  mailer = new MemoryMailer();
  calls = [];
  answers = { "gate.verify": { ok: true, pass: "p" }, "device.check": { ok: true, known: true }, "code.start": { ok: true, send: { to: "tomas@example.com", code: "123456" }, ticket: "t" } };
});

const good = { name: "Tomas Greer", email: "tomas@example.com", today: "We retype orders from email every Friday." };
const post = (app: ReturnType<typeof make>, path: string, body: unknown, headers: Record<string, string> = {}) =>
  app.request(`/1NEON/api${path}`, { method: "POST", headers: { "content-type": "application/json", "x-1neon": "1", "x-forwarded-for": "203.0.113.7", ...headers }, body: JSON.stringify(body) });
const check = { id: "a".repeat(32), nonce: "1" };

describe("contact form with the human check", () => {
  it("is as before when the service is off", async () => {
    const app = make(false);
    expect((await post(app, "/contact", good)).status).toBe(200);
    expect((await app.request("/1NEON/api/check/challenge/contact")).status).toBe(404);
  });
  it("sends a proved address plainly and marks an unproved one", async () => {
    await post(make(), "/contact", { ...good, check });
    expect(mailer.sent[0]!.subject).not.toContain("not confirmed");
    answers["device.check"] = { ok: true, known: false };
    await post(make(), "/contact", { ...good, check });
    expect(mailer.sent[1]!.subject).toContain("(email not confirmed)");
  });
  it("sends nothing when the check asks for more or refuses", async () => {
    const cases: [VerifyAnswer, number, string][] = [
      [{ ok: false, reason: "ask", challenge: { id: "x" } }, 409, "check_again"],
      [{ ok: false, reason: "email" }, 403, "check_email"],
      [{ ok: false, reason: "too_many" }, 429, "too_many"],
      [{ ok: false, reason: "busy" }, 429, "check_busy"],
      [{ ok: false, reason: "refused" }, 403, "refused"],
    ];
    for (const [answer, status, error] of cases) {
      answers["gate.verify"] = answer;
      const r = await post(make(), "/contact", { ...good, check });
      expect(r.status).toBe(status);
      expect(((await r.json()) as { error: string }).error).toBe(error);
    }
    answers["gate.verify"] = { ok: true };
    answers["email.check"] = { ok: false, reason: "blocked" };
    expect((await post(make(), "/contact", { ...good, check })).status).toBe(403);
    expect(mailer.sent).toHaveLength(0);
  });
  it("delivers a message whose hidden field was filled, marked, and says when it can't", async () => {
    const app = make();
    const filled = { ...good, check, website: "https://autofilled.example" };
    expect((await post(app, "/contact", filled)).status).toBe(200);
    expect(mailer.sent[0]!.subject).toContain("(possible spam)");
    expect(calls[0]![1].hidden).toBe("filled");
    // Past the share for possible spam the sender is told, never answered as if it went
    for (let i = 1; i < 10; i++) expect((await post(app, "/contact", filled, { "x-forwarded-for": `203.0.113.${i}` })).status).toBe(200);
    expect((await post(app, "/contact", filled, { "x-forwarded-for": "203.0.113.99" })).status).toBe(429);
    // Refused spam leaves the form's day to people
    for (let i = 100; i < 150; i++) await post(app, "/contact", filled, { "x-forwarded-for": `203.0.113.${i}` });
    expect((await post(app, "/contact", { ...good, check }, { "x-forwarded-for": "203.0.113.200" })).status).toBe(200);
    const what = "The menu closes when I scroll the page.";
    expect((await post(app, "/bug", { where: "site", what, check, website: "x" })).status).toBe(200);
    expect((await post(app, "/feedback", { kind: "comment", where: "site", what, check, website: "x" })).status).toBe(200);
    expect(mailer.sent.slice(-2).every((m) => m.subject.endsWith("(possible spam)"))).toBe(true);
  });
  it("tells neon1 when the day's codes run high, and still sends the person theirs", async () => {
    answers["code.start"] = { ...answers["code.start"]!, alert: true };
    expect((await post(make(), "/check/code", { email: good.email, check })).status).toBe(200);
    expect(mailer.sent.map((m) => m.to).sort()).toEqual(["hello@neon1.tech", "tomas@example.com"]);
  });
  it("names its own operation and action, whatever the page sends", async () => {
    await post(make(), "/check/code", { email: good.email, check: { ...check, op: "email.unblock", action: "contact" }, op: "device.remember" });
    expect(calls.map(([op]) => op)).toEqual(["gate.verify", "code.start"]);
    expect(calls[0]![1].action).toBe("code");
    expect(mailer.sent[0]).toMatchObject({ to: "tomas@example.com" });
  });

  it("can't be skipped by writing the path another way", async () => {
    answers["gate.verify"] = { ok: false, reason: "ask", challenge: { id: "x" } };
    for (const path of ["/%63ontact", "/con%74act", "/contact/", "//contact", "/Contact"]) {
      const r = await post(make(), path, good);
      // Asked for the check, refused as unknown, or refused as needing a sign-in; never taken
      expect([401, 404, 409], path).toContain(r.status);
    }
    expect(mailer.sent).toHaveLength(0);
  });

  it("tells the service the browser's name from the request, never from the page", async () => {
    const claimed = { ...check, agent: "Mozilla/5.0" };
    await post(make(), "/contact", { ...good, check: claimed }, { "user-agent": "curl/8.5.0" });
    await post(make(), "/check/code", { email: good.email, check: claimed });
    await make().request("/1NEON/api/check/challenge/contact", { headers: { "user-agent": "curl/8.5.0", "x-forwarded-for": "203.0.113.7" } });
    const sent = (op: string) => calls.filter(([name]) => name === op).map(([, input]) => input.agent);
    expect(sent("gate.verify")).toEqual(["curl/8.5.0", ""]);
    expect(sent("gate.issue")).toEqual(["curl/8.5.0"]);
  });
  it("answers the page with the ticket and never the code, and keeps the cookies off scripts", async () => {
    const started = await (await post(make(), "/check/code", { email: good.email, check })).text();
    expect(started).toContain('"ticket":"t"');
    expect(started).not.toContain("123456");
    answers["code.confirm"] = { ok: true, device: "d.tag", clearance: "c.tag" };
    const r = await post(make(), "/check/confirm", { email: good.email, code: "123456", ticket: "t" });
    const cookies = r.headers.getSetCookie();
    expect(cookies).toHaveLength(2);
    for (const cookie of cookies) expect(cookie).toMatch(/^__Host-neon1_(pass|clear)=.*Path=\/; HttpOnly; Secure; SameSite=Lax/);
    expect(await r.text()).not.toContain("d.tag");
  });
  it("sends no code to an address neon1 blocked, until it's allowed", async () => {
    const guard = new Guard(memoryStore()), app = make(true, guard);
    await guard.block(good.email, "owner");
    const start = async () => (await post(app, "/check/code", { email: "Tomas+again@example.com", check })).json();
    expect(await start()).toMatchObject({ ok: false, reason: "blocked" });
    expect(mailer.sent).toHaveLength(0);
    expect(calls.map(([op]) => op)).not.toContain("code.start");
    await guard.unblock(good.email, "owner");
    expect(await start()).toMatchObject({ ok: true, ticket: "t" });
    expect(mailer.sent).toHaveLength(1);
  });
  it("refuses another site's page", async () => {
    expect((await post(make(), "/check/address", { email: good.email }, { origin: "https://example.com" })).status).toBe(403);
  });
});

describe("when neon1-verify is down", () => {
  const down = () => createApp({ cfg: { env: "local", publicUrl: "https://neon1.tech", operatorEmails: [], devAuth: true }, repo: new Repo(new MemoryTable()), directory: new MemoryDirectory(), mailer, storage: new MemoryStorage(), verify: { run: async () => { throw new Error("down"); } } });
  it("still takes the contact message, marked unchecked", async () => {
    expect((await post(down(), "/contact", good)).status).toBe(200);
    expect(mailer.sent[0]!.subject).toContain("(unchecked)");
    expect((await post(down(), "/contact", { ...good, website: "x" })).status).toBe(200);
    expect(mailer.sent[1]!.subject).toContain("(unchecked) (possible spam)");
  });
  it("still takes bug reports and feedback, marked", async () => {
    expect((await post(down(), "/feedback", { kind: "comment", where: "site", what: "The menu closes when I scroll the page." })).status).toBe(200);
    expect((await post(down(), "/bug", { where: "site", what: "The menu closes when I scroll the page." })).status).toBe(200);
    expect(mailer.sent.map((m) => m.subject.endsWith("(unchecked)"))).toEqual([true, true]);
  });
  it("sends no code and clears nothing", async () => {
    for (const [path, body] of [["/check/code", { email: good.email, check }], ["/check/confirm", { email: good.email, code: "1", ticket: "t" }], ["/check/address", { email: good.email }]] as const) {
      const r = await post(down(), path, body);
      expect(r.status).toBe(503);
      expect(r.headers.getSetCookie()).toHaveLength(0);
    }
    expect((await down().request("/1NEON/api/check/challenge/contact")).status).toBe(503);
    expect(mailer.sent).toHaveLength(0);
  });
});

describe("letting a client's domain through", () => {
  const OP = "pradeep@neon1.tech";
  async function setup() {
    const repo = new Repo(new MemoryTable());
    await seed(repo, OP);
    const set: unknown[] = [];
    const app = createApp({ cfg: { env: "local", publicUrl: "https://neon1.tech", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer, storage: new MemoryStorage(), guard: { setDomain: async (...a: unknown[]) => set.push(a) } as never, verify: { run: async (op, input) => { calls.push([op, input]); return { ok: true }; } } });
    const put = (email: string, domain: string) =>
      app.request("/1NEON/api/signup/allowed-domain", { method: "PUT", headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": email }, body: JSON.stringify({ domain }) });
    return { put, set };
  }

  it("reaches sign-up's list and the check's", async () => {
    const { put, set } = await setup();
    expect((await put(OP, " Harborline.example ")).status).toBe(200);
    expect(set).toHaveLength(1);
    expect(calls).toEqual([["email.allowDomain", expect.objectContaining({ domain: "harborline.example", why: "client" })]]);
  });
  it("is the operator's alone, and takes only a domain", async () => {
    const { put, set } = await setup();
    expect((await put("tomas@harborlineoutfitters.example", "example.com")).status).toBe(403);
    expect((await put(OP, "someone@example.com")).status).toBe(400);
    expect(set).toHaveLength(0);
    expect(calls).toHaveLength(0);
  });
});
