// apps/api/src/refusals.test.ts - Failed sign-ins, wrong codes, and refused requests: what is counted, who reads it,
// and what never reaches a log or another organization.


import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "./app.ts";
import { CognitoAuth } from "./auth.ts";
import { REFUSED_PK, recordRefusals } from "./lib/refusals.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const OP = "pradeep@neon1.tech";
const REFUSALS = ["signin.failed", "code.failed", "request.denied"];
const cfg = { env: "prod" as const, publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: false, originSecret: "test-secret" };

let repo: Repo;
let mailer: MemoryMailer;
let app: ReturnType<typeof createApp>;
let s: Awaited<ReturnType<typeof seed>>;
let counted: { metric: string; detail: Record<string, unknown> }[];
let step: () => Promise<unknown>;
let callback: () => Promise<unknown>;


beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  mailer = new MemoryMailer();
  counted = [];
  step = async () => ({ next: { step: "code" }, wrong: true, refused: s.raj.email });
  callback = async () => undefined;
  const auth = {
    identify: async (c: { req: { header(n: string): string | undefined } }) => {
      const email = c.req.header("x-test-user");
      return email ? { sub: `sub-${email}`, jti: `s-${email}` } : undefined;
    },
    answer: () => step(), callback: () => callback(), logout: async () => "/1NEON/", accessToken: () => "t",
  };
  app = createApp({ cfg, repo, directory: new MemoryDirectory(), mailer, storage: new MemoryStorage(), auth: auth as never, outbox: "worker", count: (metric, detail) => counted.push({ metric, detail: detail as Record<string, unknown> }) });
  for (const u of [s.raj, s.pradeep]) {
    await repo.linkSubject(`sub-${u.email}`, u.id);
    await repo.saveSession(`s-${u.email}`, u.id, true);
  }
});


const answer = () => app.request("/1NEON/api/auth/step", { method: "POST", headers: { "content-type": "application/json", "x-1neon": "1" }, body: JSON.stringify({ op: "answer", kind: "code", value: "123456" }) });
const as = (email: string, method: string, path: string, body?: unknown) =>
  app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-test-user": email }, body: body === undefined ? undefined : JSON.stringify(body) });
const record = (minutes = 17) => recordRefusals({ repo, cfg }, { now: Date.now() + minutes * 60_000 });
const trail = async (tid: string) => (await repo.listAllAudit(tid)).filter((e) => REFUSALS.includes(e.action));
const own = async (uid: string) => (await repo.listSecurityEvents(uid)).filter((e) => REFUSALS.includes(e.action));
const joined = async (uid: string) => (await repo.membershipsOf(uid)).filter((m) => m.status === "joined").map((m) => m.tenantId);

/** An organization Raj has no part in */
async function elsewhere() {
  const mine = new Set((await repo.membershipsOf(s.raj.id)).map((m) => m.tenantId));
  return (await repo.listTenants()).find((t) => !mine.has(t.id))!;
}


describe("failed sign-ins", () => {
  it("become one event with a count, in each of the person's organizations and on their own page", async () => {
    for (let i = 0; i < 3; i++) await answer();
    expect(counted.map((x) => x.metric)).toEqual(Array(3).fill("SignInFailed"));
    await record();
    const tids = await joined(s.raj.id);
    expect(tids.length).toBeGreaterThan(0);
    for (const tid of tids) {
      const events = await trail(tid);
      expect(events).toHaveLength(1);
      expect(events[0]).toMatchObject({ action: "signin.failed", actorId: "system", target: s.raj.id, tier: "audit" });
      expect(events[0]!.summary).toContain("failed 3 times");
    }
    expect(await own(s.raj.id)).toMatchObject([{ action: "signin.failed", summary: "Signing in to your account failed 3 times" }]);
    expect(await repo.table.query(REFUSED_PK)).toEqual([]);
  });

  it("wait for their window to close, and a second pass adds nothing", async () => {
    await answer();
    expect(await recordRefusals({ repo, cfg })).toEqual({ recorded: 0 });
    const [row] = await repo.table.query(REFUSED_PK);
    await record();
    await repo.table.write([{ put: row!, guard: { always: true } }]);
    await record();
    expect(await own(s.raj.id)).toHaveLength(1);
  });

  it("answer the page exactly as before, without the address", async () => {
    expect(await (await answer()).json()).toEqual({ step: "code", wrong: true });
  });

  it("for an address with no account go to neon1 alone, and the address is kept nowhere", async () => {
    step = async () => ({ next: { step: "code" }, wrong: true, refused: "stranger@example.com" });
    await answer();
    expect(JSON.stringify([counted, await repo.table.query(REFUSED_PK)])).not.toContain("stranger");
    await record();
    const neon1 = await repo.tenantIdForSlug("neon1");
    for (const t of await repo.listTenants()) expect(await trail(t.id)).toHaveLength(t.id === neon1 ? 1 : 0);
  });

  it("for neon1's own staff never show in a client's organization", async () => {
    step = async () => ({ next: { step: "failed" }, refused: OP });
    await answer();
    await record();
    const neon1 = await repo.tenantIdForSlug("neon1");
    for (const t of await repo.listTenants()) if (t.id !== neon1) expect(await trail(t.id)).toEqual([]);
    expect(await own(s.pradeep.id)).toHaveLength(1);
  });

  it("count a proved address that isn't invited, and not a visit that backed out of Google", async () => {
    step = async () => ({ next: { step: "done" }, verified: { sub: "x", email: "stranger@example.com", emailVerified: true, method: "code", accessToken: "t" } });
    expect(await (await answer()).json()).toEqual({ step: "not_invited" });
    expect(counted).toHaveLength(1);
    await app.request("/1NEON/api/auth/callback?error=access_denied");
    expect(counted).toHaveLength(1);
    await app.request("/1NEON/api/auth/callback?code=forged&state=x");
    expect(counted).toHaveLength(2);
  });

  it("ring no bell, send no mail, and stay out of the changes feed", async () => {
    await answer();
    await record();
    const tid = (await joined(s.raj.id))[0]!;
    expect((await repo.listChanges(tid, 200)).some((e) => REFUSALS.includes(e.action))).toBe(false);
    expect((await repo.table.query("OUTBOX")).filter((r) => JSON.stringify(r).includes("signin.failed"))).toEqual([]);
  });

  it("never fail the answer when they can't be counted", async () => {
    vi.spyOn(repo.table, "increment").mockRejectedValue(new Error("down"));
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect((await answer()).status).toBe(200);
    expect(log.mock.calls.join()).toContain("refusal not counted");
    log.mockRestore();
  });

  it("show at most five among a person's recent activity, so they can't bury a sign-in", async () => {
    await repo.securityEvent(s.raj.id, "signin", "Signed in with a passkey", 90);
    for (let i = 0; i < 30; i++) await repo.securityEvent(s.raj.id, "signin.failed", "Signing in to your account failed once", 90);
    const { activity } = await (await as(s.raj.email, "GET", "/me/security")).json() as { activity: { action: string }[] };
    expect(activity.filter((a) => a.action === "signin.failed")).toHaveLength(5);
    expect(activity.some((a) => a.action === "signin")).toBe(true);
  });
});


describe("wrong confirmation codes", () => {
  it("are recorded as the person's own", async () => {
    await repo.saveTotp(s.raj.id, { secret: "JBSWY3DPEHPK3PXP", confirmed: true, lastCounter: 0, fails: 0, version: 1 }, { create: true });
    const r = await as(s.raj.email, "POST", "/me/confirm", { code: "000000" });
    expect(r.status).toBe(400);
    expect(counted).toMatchObject([{ metric: "SignInFailed", detail: { refused: "code.failed", userId: s.raj.id } }]);
    await record();
    expect((await trail((await joined(s.raj.id))[0]!))[0]).toMatchObject({ action: "code.failed", actorId: s.raj.id });
  });
});


describe("refused requests", () => {
  it("inside an organization are recorded there under the person's name", async () => {
    const tid = (await joined(s.raj.id))[0]!;
    const m = (await repo.getMember(tid, s.raj.id))!;
    await repo.saveMember({ ...m, access: "viewer", version: m.version + 1 } as never, { version: m.version });
    expect((await as(s.raj.email, "GET", `/t/${tid}/activity?tier=audit`)).status).toBe(403);
    expect(counted).toMatchObject([{ metric: "RequestDenied", detail: { tenantId: tid, userId: s.raj.id } }]);
    await record();
    expect(await trail(tid)).toMatchObject([{ action: "request.denied", actorId: s.raj.id }]);
  });

  it("from outside tell the organization, without saying who", async () => {
    const other = await elsewhere();
    for (let i = 0; i < 2; i++) expect((await as(s.raj.email, "GET", `/t/${other.id}`)).status).toBe(404);
    await record();
    const events = await trail(other.id);
    expect(events).toMatchObject([{ action: "request.denied", actorId: "system", target: other.id }]);
    expect(JSON.stringify(events)).not.toContain(s.raj.id);
    expect(JSON.stringify(events)).not.toContain(s.raj.name);
    expect(await own(s.raj.id)).toHaveLength(1);
  });

  it("for organizations that don't exist share one count, so made-up IDs can't fill the table", async () => {
    for (let i = 0; i < 25; i++) await as(s.raj.email, "GET", `/t/made-up-${i}`);
    expect(await repo.table.query(REFUSED_PK)).toMatchObject([{ n: 25 }]);
  });

  it("leave out ordinary answers: signed out, and a wrong page", async () => {
    expect((await app.request("/1NEON/api/me")).status).toBe(401);
    const tid = (await joined(s.raj.id))[0]!;
    expect((await as(s.raj.email, "GET", `/t/${tid}/projects/none`)).status).toBe(404);
    expect(counted).toEqual([]);
  });
});


describe("what counts as a failed answer at Cognito", () => {
  const auth = new CognitoAuth({ userPoolId: "us-east-1_test", clientId: "c", authDomain: "a.example", publicUrl: "https://example.invalid" });
  const held = { req: { raw: new Request("https://example.invalid", { headers: { cookie: "__Secure-1neon_step=raj%40example.com|session" } }), header: (n: string) => (n.toLowerCase() === "cookie" ? "__Secure-1neon_step=raj%40example.com|session" : undefined) } } as never;
  const says = (e: object) => vi.spyOn((auth as unknown as { idp: { send(): Promise<unknown> } }).idp, "send").mockRejectedValue(Object.assign(new Error("x"), e));

  it("is a wrong or refused answer, not Cognito being busy or down", async () => {
    says({ name: "CodeMismatchException", $fault: "client" });
    expect(await auth.answer(held, "code", "123456")).toEqual({ next: { step: "code" }, wrong: true, refused: "raj@example.com" });
    says({ name: "NotAuthorizedException", $fault: "client" });
    expect(await auth.answer(held, "code", "123456")).toMatchObject({ refused: "raj@example.com" });
    for (const e of [{ name: "TooManyRequestsException", $fault: "client" }, { name: "InternalErrorException", $fault: "server" }, { name: "TimeoutError" }]) {
      says(e);
      expect(await auth.answer(held, "code", "123456")).toEqual({ next: { step: "failed" } });
    }
  });
});
