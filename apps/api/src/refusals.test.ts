// apps/api/src/refusals.test.ts - Failed sign-ins, wrong codes, and refused requests: what is counted, who reads it,
// and what never reaches a log or another organization.


import { Hono, type Context } from "hono";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "./app.ts";
import { CognitoAuth } from "./auth.ts";
import { hold } from "./lib/hold.ts";
import { REFUSED_PK, recordRefusals } from "./lib/refusals.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const OP = "pradeep@neon1.tech";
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
    stepEmail: async () => undefined, answer: () => step(), callback: () => callback(), logout: async () => "/1NEON/", accessToken: () => "t",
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
const trail = (tid: string) => repo.listRefusals(tid);
const own = (uid: string) => repo.listOwnRefusals(uid, 50);
const joined = async (uid: string) => (await repo.membershipsOf(uid)).filter((m) => m.status === "joined").map((m) => m.tenantId);

/** Midnight UTC, some days ago */
const day = (ago: number) => Math.floor(Date.now() / 86_400_000 - ago) * 86_400_000;

/** An organization Raj has no part in */
async function elsewhere() {
  const mine = new Set((await repo.membershipsOf(s.raj.id)).map((m) => m.tenantId));
  return (await repo.listTenants()).find((t) => !mine.has(t.id))!;
}


describe("failed sign-ins", () => {
  it("become one record with a count, in each of the person's organizations and on their own page", async () => {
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
    expect(await own(s.raj.id)).toMatchObject([{ summary: "Signing in to your account failed once" }]);
  });

  it("add up to one record a day, however many windows, and never touch the audit trail or its feed", async () => {
    const tid = (await joined(s.raj.id))[0]!;
    const feed = (await repo.listChanges(tid, 200)).length, audit = (await repo.listAllAudit(tid)).length;
    for (let i = 0; i < 40; i++) await repo.table.write([{ put: { PK: REFUSED_PK, SK: `${new Date(day(2) + i * 900_000).toISOString()}#signin.failed#${s.raj.id}#-`, n: 2 }, guard: { always: true } }]);
    await record();
    expect(await trail(tid)).toMatchObject([{ summary: `Signing in as ${s.raj.name} failed 80 times`, at: new Date(day(2) + 40 * 900_000).toISOString() }]);
    expect(await own(s.raj.id)).toHaveLength(1);
    expect([(await repo.listChanges(tid, 200)).length, (await repo.listAllAudit(tid)).length]).toEqual([feed, audit]);
  });

  it("lose nothing when one window can't be saved and a later one is waiting", async () => {
    const at = (i: number, n: number) => ({ put: { PK: REFUSED_PK, SK: `${new Date(day(2) + i * 900_000).toISOString()}#signin.failed#${s.raj.id}#-`, n }, guard: { always: true as const } });
    await repo.table.write([at(0, 7), at(1, 1)]);
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const write = vi.spyOn(repo.table, "write").mockRejectedValueOnce(new Error("busy"));
    expect(await record()).toEqual({ recorded: 0, failed: 1 });
    write.mockRestore();
    log.mockRestore();
    expect(await record()).toEqual({ recorded: 2 });
    expect(await own(s.raj.id)).toMatchObject([{ summary: "Signing in to your account failed 8 times" }]);
  });

  it("show to an admin in the audit view and the export", async () => {
    await answer();
    await record();
    const tid = (await joined(s.raj.id))[0]!;
    const view = await (await as(OP, "GET", `/t/${tid}/activity?tier=audit`)).text();
    expect(view).toContain("signin.failed");
    expect(await (await as(OP, "GET", `/t/${tid}/activity?user=${s.raj.id}`)).text()).toContain("signin.failed");
    expect(await (await as(OP, "GET", `/t/${tid}/activity`)).text()).not.toContain("signin.failed");
    expect(await (await as(OP, "GET", `/t/${tid}/export/history`)).text()).toContain("signin.failed");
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

  it("at an address 1NEON didn't sign still reach the alarm, and are held against nobody", async () => {
    step = async () => ({ next: { step: "code" }, wrong: true, refused: null });
    expect(await (await answer()).json()).toEqual({ step: "code", wrong: true });
    expect(counted).toEqual([{ metric: "SignInFailed", detail: { refused: "signin.failed" } }]);
  });

  it("for neon1's own staff never show in a client's organization", async () => {
    step = async () => ({ next: { step: "failed" }, refused: OP });
    await answer();
    await record();
    const neon1 = await repo.tenantIdForSlug("neon1");
    for (const t of await repo.listTenants()) if (t.id !== neon1) expect(await trail(t.id)).toEqual([]);
    expect(await own(s.pradeep.id)).toHaveLength(1);
  });

  it("count a proved address that isn't invited, and not a callback that proved nobody", async () => {
    step = async () => ({ next: { step: "done" }, verified: { sub: "x", email: "stranger@example.com", emailVerified: true, method: "code", accessToken: "t" } });
    expect(await (await answer()).json()).toEqual({ step: "not_invited" });
    expect(counted).toHaveLength(1);
    await app.request("/1NEON/api/auth/callback?error=access_denied");
    expect(counted).toHaveLength(1);
    await app.request("/1NEON/api/auth/callback?code=forged&state=x");
    expect(counted).toHaveLength(1);
    callback = async () => ({ sub: "x", email: "stranger@example.com", emailVerified: true, method: "hosted", accessToken: "t" });
    await app.request("/1NEON/api/auth/callback?code=real&state=y");
    expect(counted).toHaveLength(2);
  });

  it("ring no bell and send no mail", async () => {
    await answer();
    const before = (await repo.table.query("OUTBOX")).length;
    await record();
    expect((await repo.table.query("OUTBOX")).length).toBe(before);
  });

  it("never fail the answer when they can't be counted", async () => {
    // Only the record of the failure: a try the limits can't count is refused before it gets here (signinlimit.test.ts)
    const increment = repo.table.increment.bind(repo.table);
    vi.spyOn(repo.table, "increment").mockImplementation(async (pk, ...rest) => { if (pk === REFUSED_PK) throw new Error("down"); return increment(pk, ...rest); });
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect((await answer()).status).toBe(200);
    expect(log.mock.calls.join()).toContain("refusal not counted");
    log.mockRestore();
  });

  it("show at most five days among a person's recent activity, so they can't bury a sign-in", async () => {
    await repo.securityEvent(s.raj.id, "signin", "Signed in with a passkey", 90);
    for (let i = 1; i <= 30; i++) await repo.table.write([{ put: { PK: REFUSED_PK, SK: `${new Date(day(i)).toISOString()}#signin.failed#${s.raj.id}#-`, n: 1 }, guard: { always: true } }]);
    await record();
    const { activity } = await (await as(s.raj.email, "GET", "/me/security")).json() as { activity: { action: string }[] };
    expect(activity.filter((a) => a.action === "signin.failed")).toHaveLength(5);
    expect(activity.some((a) => a.action === "signin")).toBe(true);
  });
});


describe("wrong confirmation codes", () => {
  it("are recorded as the person's own", async () => {
    await repo.saveTotp(s.raj.id, { secret: "JBSWY3DPEHPK3PXP", confirmed: true, lastCounter: 0, version: 1 }, { create: true });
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

  it("for what only neon1 has go to neon1 and the person's own page", async () => {
    expect((await as(s.raj.email, "GET", "/chat/inbox")).status).toBe(404);
    expect((await as(s.raj.email, "POST", "/orgs", {})).status).toBe(403);
    await record();
    expect(await trail((await repo.tenantIdForSlug("neon1"))!)).toMatchObject([{ action: "request.denied", actorId: s.raj.id, summary: expect.stringContaining("2 times") }]);
    expect(await own(s.raj.id)).toHaveLength(1);
  });

  it("while the account is held after This wasn't me are recorded", async () => {
    const tid = (await joined(s.raj.id))[0]!;
    await hold(repo, s.raj.id);
    const r = await as(s.raj.email, "POST", `/t/${tid}/members`, {});
    expect(await r.json()).toMatchObject({ error: "held" });
    await record();
    expect(await own(s.raj.id)).toMatchObject([{ action: "request.denied" }]);
  });

  it("don't count someone just removed, whose open page keeps asking", async () => {
    const tid = (await joined(s.raj.id))[0]!;
    const m = (await repo.getMember(tid, s.raj.id))!;
    await repo.saveMember({ ...m, status: "deactivated", version: m.version + 1 } as never, { version: m.version });
    expect((await as(s.raj.email, "GET", `/t/${tid}`)).status).toBe(404);
    expect(counted).toEqual([]);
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
  const auth = new CognitoAuth({ userPoolId: "us-east-1_test", clientId: "c", authDomain: "a.example", publicUrl: "https://example.invalid", originSecret: "test-secret" });
  const idp = (auth as unknown as { idp: { send(): Promise<unknown> } }).idp;
  const says = (e: object) => vi.spyOn(idp, "send").mockRejectedValue(Object.assign(new Error("x"), e));
  const offers = (r: object) => vi.spyOn(idp, "send").mockResolvedValue(r as never);
  afterEach(() => { vi.restoreAllMocks(); });
  const WRONG = { name: "CodeMismatchException" };
  const COOKIE = "__Secure-1neon_step";

  /** One call as a browser holding this step cookie; gives the answer and the step cookie it was left with */
  async function call<T>(cookie: string, act: (c: Context) => Promise<T>) {
    const h = new Hono();
    let out!: T;
    h.get("/", async (c) => { out = await act(c); return c.text("ok"); });
    const r = await h.request("/", { headers: { cookie: `${COOKIE}=${cookie}` } });
    const set = r.headers.getSetCookie().find((s) => s.startsWith(`${COOKIE}=`));
    return { out, cookie: set?.slice(COOKIE.length + 1).split(";")[0] ?? cookie };
  }
  const answer = async (cookie: string, kind: "code" | "passkey" = "code", value = "123456") => (await call(cookie, (c) => auth.answer(c, kind, value))).out;
  async function begin(email: string) {
    offers({ ChallengeName: "EMAIL_OTP", Session: "session" });
    return (await call("", (c) => auth.start(c, email))).cookie;
  }
  // The cookie is written percent-encoded, so its own encoded address is encoded twice
  const parts = (cookie: string) => decodeURIComponent(cookie).split("|");
  const written = (p: string[]) => encodeURIComponent(p.join("|"));

  it("is only an answer Cognito judged, not an expired session, or Cognito being busy or down", async () => {
    const held = await begin("raj@example.com");
    says(WRONG);
    expect(await answer(held)).toEqual({ next: { step: "code" }, wrong: true, refused: "raj@example.com" });
    says({ name: "NotAuthorizedException", message: "Incorrect username or password." });
    expect(await answer(held)).toMatchObject({ refused: "raj@example.com" });
    for (const e of [{ name: "NotAuthorizedException", message: "Invalid session for the user, session is expired." }, { name: "ExpiredCodeException" }, { name: "TooManyRequestsException" }, { name: "InternalErrorException" }, { name: "TimeoutError" }]) {
      says(e);
      expect(await answer(held)).toEqual({ next: { step: "failed" } });
    }
  });

  // Cognito answers all of these as a wrong code, seen on dev 2026-12-29
  it("is never held against an address the caller wrote into the cookie, or a session they made up", async () => {
    const mine = parts(await begin("raj@example.com"));
    const theirs = encodeURIComponent("victim@example.com");
    says(WRONG);
    const wrong = { next: { step: "code" }, wrong: true, refused: null };
    expect(await answer(written([theirs, ...mine.slice(1)]))).toEqual(wrong);
    expect(await answer(written([mine[0]!, "made-up", ...mine.slice(2)]))).toEqual(wrong);
    expect(await answer(written([mine[0]!, mine[1]!, String(Number(mine[2]) + 9999), mine[3]!]))).toEqual(wrong);
    expect(await answer(written(mine.slice(0, 3)))).toEqual(wrong);
    expect(await answer(written([theirs, "session"]))).toEqual(wrong);
  });

  it("stops counting when the step runs out", async () => {
    const held = await begin("raj@example.com");
    says(WRONG);
    vi.spyOn(Date, "now").mockReturnValue(Date.now() + 301_000);
    expect(await answer(held)).toEqual({ next: { step: "code" }, wrong: true, refused: null });
  });

  it("keeps to what began here when a method is chosen, so choosing can't sign a cookie the caller wrote", async () => {
    offers({ ChallengeName: "SELECT_CHALLENGE", AvailableChallenges: ["WEB_AUTHN", "EMAIL_OTP"], Session: "first" });
    const held = (await call("", (c) => auth.start(c, "raj@example.com"))).cookie;
    const choose = async (cookie: string) => {
      offers({ ChallengeName: "EMAIL_OTP", Session: "second" });
      const next = (await call(cookie, (c) => auth.choose(c, "code"))).cookie;
      says(WRONG);
      return answer(next);
    };
    expect(await choose(held)).toMatchObject({ refused: "raj@example.com" });
    expect(await choose(written([encodeURIComponent("victim@example.com"), "first"]))).toEqual({ next: { step: "code" }, wrong: true, refused: null });
  });

  it("is never a passkey answer that can't be read, which Cognito wasn't asked about", async () => {
    const held = await begin("raj@example.com");
    const send = says({});
    send.mockClear();
    expect(await answer(held, "passkey", "x")).toEqual({ next: { step: "failed" } });
    expect(send).not.toHaveBeenCalled();
  });
});
