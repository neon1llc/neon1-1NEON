// apps/api/src/after-report.test.ts - After "This wasn't me" nothing an intruder added at Cognito opens the account, in 1NEON or in
// bright, and a step that fails leaves the link usable.

import { beforeEach, describe, expect, it, vi } from "vitest";
import { LambdaAfterReport, type AfterReport } from "./after-report.ts";
import { createApp } from "./app.ts";
import { cognitoKeys } from "./handlers/after-report.ts";
import { Overtaken, cleanAccount as clean, isCleanAccount, type AccountKeys, type CleanAccount } from "./lib/clean-account.ts";
import { notMeToken } from "./lib/devices.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, type Passkey } from "./services.ts";
import { seed } from "./seed.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo, keys } from "./store/repo.ts";

const DAY = 86_400_000, NOW = Date.now();
const key = (id: string, days: number): Passkey => ({ id, name: "", added: new Date(NOW - days * DAY).toISOString() });

/** One account as Cognito keeps it. It counts in whole seconds: a sign-in from the same second as a sign-out is ended too */
class Pool implements AccountKeys {
  password = "planted by the intruder";
  held: Passkey[] = [];
  tokens = new Set<string>();
  now = 0;
  out = -1;
  steps: string[] = [];
  // What an intruder does just after the passkeys were read
  meanwhile = () => {};
  authenticator = true;
  locked = false;
  constructor(private names = ["ada@example.test", "sub-ada"]) {}
  async setPassword(name: string, password: string) { if (!this.names.includes(name)) return false; this.password = password; return true; }
  async signOut() { this.steps.push("out"); this.tokens.clear(); this.out = Math.floor(this.now); }
  async noAuthenticator() { this.authenticator = false; }
  async signIn(_name: string, password: string) { if (this.locked) return "locked" as const; if (this.authenticator) throw new Error("asked for a code"); if (password !== this.password) throw new Overtaken("wrong"); const token = `t${this.steps.push("in")}`; if (Math.floor(this.now) > this.out) this.tokens.add(token); return { sub: "sub-ada", token }; }
  async passkeys(token: string) { if (!this.tokens.has(token)) throw new Overtaken(); const now = [...this.held]; this.meanwhile(); return now; }
  async removePasskey(token: string, id: string) { if (!this.tokens.has(token)) throw new Overtaken(); this.held = this.held.filter((p) => p.id !== id); }
}
const cleanAccount = (pool: Pool, what: CleanAccount) => clean(pool, what, async (ms) => { pool.now += ms / 1000; });
const ask = (more: Partial<CleanAccount> = {}): CleanAccount => ({ names: ["ada@example.test", "sub-ada"], since: NOW - 7 * DAY, revoked: [], ...more });

describe("cleaning an account at Cognito", () => {
  it("takes the new passkeys, those revoked, and the planted password, and leaves nobody signed in", async () => {
    const pool = new Pool();
    pool.held = [key("old", 90), key("new", 1), key("revoked", 30), { id: "undated", name: "" }];
    pool.tokens.add("the intruder's");
    expect(await cleanAccount(pool, ask({ revoked: ["revoked"] }))).toEqual({ done: true, removed: 3, subs: ["sub-ada"], kept: ["old"], later: false });
    expect(pool.held.map((p) => p.id)).toEqual(["old"]);
    expect(pool.password).not.toContain("planted");
    expect(pool.password.length).toBeGreaterThan(60);
    expect([...pool.tokens]).toEqual([]);
  });

  it("takes an older one 1NEON never saw only when it has a full list", async () => {
    const pool = new Pool();
    pool.held = [key("mine", 90), key("unseen", 90)];
    await cleanAccount(pool, ask());
    expect(pool.held).toHaveLength(2);
    await cleanAccount(pool, ask({ known: ["mine"] }));
    expect(pool.held.map((p) => p.id)).toEqual(["mine"]);
  });

  it("looks again until none are left, and says so when they keep coming", async () => {
    const pool = new Pool();
    pool.held = [key("first", 1)];
    let more = 2;
    pool.meanwhile = () => { if (more-- > 0) pool.held.push(key(`again-${more}`, 0)); };
    expect((await cleanAccount(pool, ask())).removed).toBe(3);
    expect(pool.held).toEqual([]);
    pool.held = [key("first", 1)];
    pool.meanwhile = () => { pool.held.push(key(`${Math.random()}`, 0)); };
    await expect(cleanAccount(pool, ask())).rejects.toThrow("keep being added");
  });

  it("starts over when something else signs the account out between, and gives up when that keeps happening", async () => {
    const pool = new Pool();
    pool.held = [key("one", 1), key("two", 1)];
    let times = 2;
    pool.meanwhile = () => { if (times-- > 0) pool.tokens.clear(); };
    expect(await cleanAccount(pool, ask())).toMatchObject({ removed: 2, subs: ["sub-ada"], kept: [] });
    expect(pool.held).toEqual([]);
    pool.held = [key("one", 1)];
    pool.meanwhile = () => pool.tokens.clear();
    await expect(cleanAccount(pool, ask())).rejects.toThrow(Overtaken);
  });

  it("lets two reports at once both finish", async () => {
    for (let n = 0; n < 50; n++) {
      // One clock for both: whoever is due next goes on, in the order the calls would be made
      const pool = new Pool(), due: { at: number; go: () => void }[] = [];
      pool.held = [key("new", 1)];
      const wait = (ms: number) => new Promise<void>((go) => { due.push({ at: pool.now + ms / 1000, go }); });
      const slowly = new Proxy(pool, { get: (o, k) => { const f = Reflect.get(o, k); return typeof f === "function" ? async (...a: unknown[]) => { await wait(100 + Math.random() * 200); return f.apply(o, a); } : f; } });
      let left = 2;
      const both = Promise.all([0, 1].map(async () => { await wait(Math.random() * 2_500); const r = await clean(slowly, ask(), wait); left--; return r; }));
      both.catch(() => { left = 0; });
      while (left > 0) {
        await new Promise((tick) => setImmediate(tick));
        const next = due.sort((a, b) => a.at - b.at).shift();
        if (next) { pool.now = next.at; next.go(); }
      }
      expect((await both).every((r) => r.done)).toBe(true);
      expect(pool.now).toBeLessThan(15);
      expect(pool.held).toEqual([]);
      expect([...pool.tokens]).toEqual([]);
    }
  });

  it("does the same account once, and passes over a name that has none", async () => {
    const pool = new Pool();
    await cleanAccount(pool, ask());
    expect(pool.steps.filter((s) => s === "in")).toHaveLength(1);
    expect(await cleanAccount(new Pool(["someone@example.test"]), ask())).toEqual({ done: true, removed: 0, subs: [], kept: [], later: false });
  });

  it("still ends the planted password and every sign-in when wrong passwords have locked it", async () => {
    const pool = new Pool();
    pool.locked = true;
    pool.held = [key("new", 1)];
    pool.tokens.add("the intruder's");
    expect(await cleanAccount(pool, ask())).toEqual({ done: true, removed: 0, subs: [], kept: [], later: true });
    expect(pool.password).not.toContain("planted");
    expect([...pool.tokens]).toEqual([]);
  });

  it("takes only what the API sends", () => {
    expect(isCleanAccount(ask())).toBe(true);
    for (const bad of [undefined, null, {}, ask({ since: NaN }), ask({ names: [""] }), { ...ask(), known: "all" }, { rawPath: "/" }]) expect(isCleanAccount(bad)).toBe(false);
  });
});

describe("its calls to Cognito", () => {
  const fails = (name: string, message = "") => Object.assign(new Error(message), { name });
  const pool = (answer: (command: string, input: Record<string, unknown>) => unknown) => cognitoKeys({ send: async (c: { constructor: { name: string }; input: Record<string, unknown> }) => answer(c.constructor.name, c.input) } as never, "pool", "client");
  const jwt = `h.${Buffer.from(JSON.stringify({ sub: "sub-ada" })).toString("base64url")}.s`;

  it("signs in with the password alone, and stops at any further step", async () => {
    expect(await pool((_c, i) => { expect(i).toMatchObject({ UserPoolId: "pool", ClientId: "client", AuthFlow: "ADMIN_USER_PASSWORD_AUTH" }); return { AuthenticationResult: { AccessToken: jwt } }; }).signIn("ada", "p")).toEqual({ sub: "sub-ada", token: jwt });
    await expect(pool(() => ({ ChallengeName: "SOFTWARE_TOKEN_MFA" })).signIn("ada", "p")).rejects.toThrow("SOFTWARE_TOKEN_MFA");
  });
  it("tells an account that is switched off, or isn't there, from a failure", async () => {
    expect(await pool(() => { throw fails("NotAuthorizedException", "User is disabled."); }).signIn("ada", "p")).toBe("off");
    expect(await pool(() => { throw fails("NotAuthorizedException", "Password attempts exceeded"); }).signIn("ada", "p")).toBe("locked");
    await expect(pool(() => { throw fails("NotAuthorizedException", "Incorrect username or password."); }).signIn("ada", "p")).rejects.toBeInstanceOf(Overtaken);
    expect(await pool(() => { throw fails("UserNotFoundException"); }).setPassword("ada", "p")).toBe(false);
    await expect(pool(() => { throw fails("AccessDeniedException"); }).setPassword("ada", "p")).rejects.toThrow();
  });
  it("tells a sign-in that was ended from any other refusal", async () => {
    const at = (message: string) => pool(() => { throw fails("NotAuthorizedException", message); });
    for (const call of ["passkeys", "removePasskey"] as const) {
      await expect(at("Access Token has been revoked")[call]("t", "a")).rejects.toBeInstanceOf(Overtaken);
      await expect(at("Invalid Access Token")[call]("t", "a")).rejects.not.toBeInstanceOf(Overtaken);
    }
  });
  it("reads every page of passkeys", async () => {
    const found = await pool((_c, i) => (i.NextToken ? { Credentials: [{ CredentialId: "b" }] } : { Credentials: [{ CredentialId: "a", CreatedAt: new Date(0) }], NextToken: "2" })).passkeys("t");
    expect(found).toEqual([{ id: "a", name: "", added: "1970-01-01T00:00:00.000Z" }, { id: "b", name: "", added: undefined }]);
  });
});

describe("the functions it asks", () => {
  const sent: { fn?: string; input: unknown }[] = [];
  const lambda = (answer: unknown, failed?: string) => ({ send: async (c: { input: { FunctionName?: string; Payload?: Uint8Array } }) => { sent.push({ fn: c.input.FunctionName, input: JSON.parse(new TextDecoder().decode(c.input.Payload)) }); return { FunctionError: failed, Payload: new TextEncoder().encode(JSON.stringify(answer)) }; } }) as never;

  it("counts only a plain yes", async () => {
    sent.length = 0;
    await new LambdaAfterReport("clean", "bright", lambda({ done: true })).endInBright(["sub-ada"], true, 5);
    expect(sent).toEqual([{ fn: "bright", input: { source: "1neon-ended", subs: ["sub-ada"], reported: true, at: 5 } }]);
    await expect(new LambdaAfterReport("clean", "bright", lambda({ done: true }, "Unhandled")).clean(ask())).rejects.toThrow("didn't finish");
    // What an older bright answers, which takes this for a web request
    await expect(new LambdaAfterReport("clean", "bright", lambda({ statusCode: 404 })).endInBright(["sub-ada"], false, 5)).rejects.toThrow("didn't finish");
  });
  it("fails where a name is missing, and asks nothing where there is no bright or nobody to name", async () => {
    sent.length = 0;
    await expect(new LambdaAfterReport(undefined, undefined, lambda({})).clean(ask())).rejects.toThrow("isn't set up");
    await expect(new LambdaAfterReport("clean", undefined, lambda({})).endInBright(["sub-ada"], true, 5)).rejects.toThrow("isn't set up");
    await new LambdaAfterReport("clean", "none", lambda({})).endInBright(["sub-ada"], true, 5);
    await new LambdaAfterReport("clean", "bright", lambda({})).endInBright([], true, 5);
    expect(sent).toEqual([]);
  });
});

describe("in 1NEON", () => {
  const OP = "operator@example.test";
  let after: AfterReport, repo: Repo, uid: string, email: string, calls: string[], down: string, locked: boolean, held: Promise<void> | undefined, app: ReturnType<typeof createApp>, asked: CleanAccount | undefined, mailer: MemoryMailer;
  beforeEach(async () => {
    repo = new Repo(new MemoryTable());
    const s = await seed(repo, OP);
    uid = s.raj.id; email = s.raj.email; calls = []; down = ""; locked = false; held = undefined; asked = undefined; mailer = new MemoryMailer();
    await repo.table.write([{ put: { PK: `USER#${uid}`, SK: "COGNITO#sub-raj" }, guard: { always: true } }]);
    const step = (name: string) => { if (down && name.startsWith(down)) throw new Error("down"); calls.push(name); };
    const directory = Object.assign(new MemoryDirectory(), { signOut: async () => step("sign out"), dropTotp: async () => step("no authenticator") });
    after = {
      clean: async (a) => { if (held) { calls.push("waiting"); await held; } step("clean"); asked = a; return locked ? { subs: [], kept: [], later: true } : { subs: ["sub-raj", "sub-unseen"], kept: ["old"], later: false }; },
      endInBright: async (subs, reported, _at, kept) => step(`bright ${subs} ${reported} ${kept}`),
      trustInBright: async (subs, id) => step(`trust ${subs} ${id}`),
    };
    app = createApp({ cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true, originSecret: "x" }, repo, directory, mailer, storage: new MemoryStorage(), afterReport: after });
  });
  const post = async (path: string, body: unknown = {}) => (await app.request(`/1NEON/api${path}`, { method: "POST", headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": email }, body: JSON.stringify(body) })).status;

  const FIRST = "bright sub-raj true undefined", LAST = "bright sub-raj,sub-unseen true old";

  it("shuts bright to passkeys at once, cleans after everyone is out and the authenticator is off, then names the ones to keep", async () => {
    await repo.table.write([
      { put: { ...keys.passkey(uid, "old"), added: new Date(NOW - 90 * DAY).toISOString() }, guard: { always: true } },
      { put: { ...keys.passkey(uid, "new"), added: new Date(NOW - DAY).toISOString() }, guard: { always: true } },
      { put: { ...keys.passkeysListed(uid), at: new Date(NOW - DAY).toISOString() }, guard: { always: true } },
    ]);
    expect(await post("/auth/not-me", { token: await notMeToken(repo, uid) })).toBe(200);
    expect(calls.slice(-3)).toEqual(["no authenticator", "clean", LAST]);
    expect(calls.indexOf(FIRST)).toBeLessThan(calls.indexOf("sign out"));
    expect(calls.indexOf("sign out")).toBeLessThan(calls.indexOf("clean"));
    expect(asked).toMatchObject({ names: [email, "sub-raj"], revoked: ["new"], known: ["old"] });
    expect(Math.abs(asked!.since - (Date.now() - 7 * DAY))).toBeLessThan(60_000);
  });
  it.each(["sign out", "no authenticator", "clean", "bright"])("does everything else, and keeps the link usable, when this fails: %s", async (step) => {
    const token = await notMeToken(repo, uid);
    down = step;
    expect(await post("/auth/not-me", { token })).toBe(500);
    const after = ["sign out", "no authenticator", "clean", "bright"].filter((x) => x !== step);
    for (const one of after) expect(calls.some((c) => c.startsWith(one)), one).toBe(true);
    down = "";
    expect(await post("/auth/not-me", { token })).toBe(200);
  });
  it("tells neon1 once that a report didn't finish, however often it's tried, and again when it has", async () => {
    const token = await notMeToken(repo, uid), notices = () => mailer.sent.filter((m) => m.to === OP && m.subject.startsWith("Reported sign-in")).map((m) => m.text);
    down = "bright";
    for (let i = 0; i < 3; i++) expect(await post("/auth/not-me", { token })).toBe(500);
    expect(notices()).toEqual([expect.stringContaining("didn't finish")]);
    down = "";
    expect(await post("/auth/not-me", { token })).toBe(200);
    expect(notices()).toHaveLength(2);
    expect(notices()[1]).toContain("Every device was signed out");
  });
  it("tells neon1 of a slow report while it goes on, and nothing of one that another press finished first", async () => {
    vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
    try {
      for (const beside of [false, true]) {
        mailer.sent.length = 0;
        const token = await notMeToken(repo, uid), notices = () => mailer.sent.filter((m) => m.to === OP && m.subject.startsWith("Reported sign-in")).map((m) => m.text.includes("didn't finish"));
        let go = () => {};
        held = new Promise<void>((done) => { go = done; });
        calls.length = 0;
        const first = post("/auth/not-me", { token });
        await vi.waitFor(() => expect(calls).toContain("waiting"));
        held = undefined;
        if (beside) expect(await post("/auth/not-me", { token })).toBe(200);
        await vi.advanceTimersByTimeAsync(20_000);
        if (!beside) await vi.waitFor(() => expect(notices()).toEqual([true]));
        go();
        expect(await first).toBe(200);
        expect(notices()).toEqual(beside ? [false, false] : [true, false]);
      }
    } finally { vi.useRealTimers(); }
  });
  it.each(["/auth/not-me", "/me/security/signout-all"])("ends 1NEON's own sessions before it waits for Cognito: %s", async (path) => {
    const token = await notMeToken(repo, uid), raise = repo.raiseAssuranceFloor.bind(repo);
    repo.raiseAssuranceFloor = async (...a) => { calls.push("sessions"); return raise(...a); };
    await repo.table.write([{ put: { PK: `USER#${uid}`, SK: "DSESSION#dv_1#a-session" }, guard: { always: true } }]);
    const end = repo.endSession.bind(repo);
    repo.endSession = async (id) => { calls.push(`ended ${id}`); return end(id); };
    expect(await post(path, { token })).toBe(200);
    // bright may be asked at the same moment, which holds nothing up
    expect(calls.filter((x) => !x.startsWith("bright")).slice(0, 2)).toEqual(["sessions", "ended a-session"]);
  });
  it("tells bright again about a known passkey that signs in after a report, and never holds the sign-in up for it", async () => {
    await repo.table.write([{ put: { ...keys.passkey(uid, "mine"), added: new Date(NOW - 90 * DAY).toISOString() }, guard: { always: true } }]);
    let credentialId = "mine", jti = 0;
    const auth = { identify: async () => undefined, revoke: async () => {}, accessToken: () => "t", logout: async () => "/",
      start: async () => ({ next: { step: "done" }, verified: { sub: "sub-raj", jti: `session-number-${++jti}`, email, emailVerified: true, method: "passkey", credentialId, accessToken: "t" } }) };
    const withAuth = createApp({ cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: false, originSecret: "x" }, repo, directory: new MemoryDirectory(), mailer, storage: new MemoryStorage(), afterReport: after, auth: auth as never });
    const enter = async () => (await (await withAuth.request("/1NEON/api/auth/step", { method: "POST", headers: { "content-type": "application/json", "x-1neon": "1" }, body: JSON.stringify({ op: "start", email }) })).json() as { step: string }).step;
    expect(await enter()).toBe("done");
    expect(calls).toEqual([]);
    await repo.table.write([{ put: { ...keys.reported(uid), at: new Date(NOW).toISOString() }, guard: { always: true } }]);
    expect(await enter()).toBe("done");
    expect(calls).toEqual(["trust sub-raj mine"]);
    down = "trust";
    expect(await enter()).toBe("done");
    credentialId = "never seen";
    expect(await enter()).not.toBe("done");
    expect(calls).toHaveLength(1);
  });
  it("names the passkeys it knows itself when the clean-up couldn't reach them", async () => {
    await repo.table.write([
      { put: { ...keys.passkey(uid, "mine"), added: new Date(NOW - 90 * DAY).toISOString() }, guard: { always: true } },
      { put: { ...keys.passkey(uid, "new"), added: new Date(NOW - DAY).toISOString() }, guard: { always: true } },
    ]);
    locked = true;
    expect(await post("/auth/not-me", { token: await notMeToken(repo, uid) })).toBe(200);
    expect(calls.at(-1)).toBe("bright sub-raj true mine");
    expect(asked).not.toHaveProperty("own");
  });
  it("signs out of bright with Sign out everywhere, whichever side fails, and cleans nothing", async () => {
    down = "bright";
    expect(await post("/me/security/signout-all")).toBe(500);
    expect(calls).toContain("sign out");
    down = "sign out"; calls.length = 0;
    await repo.table.write([{ put: { PK: `USER#${uid}`, SK: "DEVICE#one" }, guard: { always: true } }]);
    expect(await post("/me/security/signout-all")).toBe(500);
    expect(calls).toContain("bright sub-raj false undefined");
    // 1NEON's own went all the same
    expect(await repo.table.query(`USER#${uid}`, "DEVICE#")).toEqual([]);
    down = "";
    expect(await post("/me/security/signout-all")).toBe(200);
    expect(calls).not.toContain("clean");
  });
  it("tells bright of a passkey added here, only once the account was reported", async () => {
    const add = () => post("/me/passkey/finish", { credential: { id: "fresh" } });
    expect(await add()).toBe(200);
    expect(calls).toEqual([]);
    await repo.table.write([{ put: { ...keys.reported(uid), at: new Date().toISOString() }, guard: { always: true } }]);
    expect(await add()).toBe(200);
    expect(calls).toEqual(["trust sub-raj fresh"]);
  });
});
