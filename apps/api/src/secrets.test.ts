// apps/api/src/secrets.test.ts - The API's own secrets: read from Parameter Store at start, one job each, and an origin
// secret that can be replaced without refusing a visitor.


import { readFileSync } from "node:fs";
import { sha256Hex } from "@1neon/domain";
import { Hono } from "hono";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { CognitoAuth } from "./auth.ts";
import { createApp } from "./app.ts";
import { loadConfig, type Config } from "./config.ts";
import { withInspector } from "./inspect.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { noteDevice, seal, unseal } from "./lib/devices.ts";
import { senderOf, throughEdge } from "./lib/edge.ts";
import { keyedHash, shortHash } from "./lib/hash.ts";
import { ORIGIN_OVERLAP_MS, withSecrets, type Stored } from "./lib/secrets.ts";
import { limitSignIn } from "./lib/signinlimit.ts";
import { revoker } from "./lib/signins.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const made = (c: string) => c.repeat(48);
const named = { ORIGIN_LOCK: "on", ORIGIN_SECRET_PARAM: "/1neon/dev/origin_secret", SESSION_KEY_PARAM: "/1neon/dev/session_key", PHONE_HOLD_KEY_PARAM: "/1neon/dev/phone_hold_key" };
const store = (over: Record<string, Stored> = {}): Record<string, Stored> => ({
  "/1neon/dev/origin_secret": { Name: "/1neon/dev/origin_secret", Value: made("n"), Version: 3, LastModifiedDate: new Date(Date.now() - 60_000) },
  "/1neon/dev/origin_secret:2": { Name: "/1neon/dev/origin_secret", Value: made("o"), Version: 2 },
  "/1neon/dev/session_key": { Name: "/1neon/dev/session_key", Value: made("s"), Version: 1 },
  "/1neon/dev/phone_hold_key": { Name: "/1neon/dev/phone_hold_key", Value: made("p"), Version: 1 },
  ...over,
});
const reader = (rows: Record<string, Stored>) => vi.fn(async (names: string[]) => names.flatMap((n) => rows[n] ?? []));


describe("the API's own secrets", () => {
  it("come from Parameter Store when the settings name them", async () => {
    const cfg = await withSecrets(loadConfig(named), reader(store()));
    expect([cfg.originSecret, cfg.sessionKey, cfg.phoneHoldKey]).toEqual([made("n"), made("s"), made("p")]);
  });

  it("still come from the settings when nothing is named", async () => {
    const read = reader({});
    const cfg = await withSecrets(loadConfig({ APP_ENV: "prod", ORIGIN_LOCK: "on", ORIGIN_SECRET: made("e"), PHONE_HOLD_KEY: "held" }), read);
    expect([cfg.originSecret, cfg.sessionKey, cfg.phoneHoldKey]).toEqual([made("e"), undefined, "held"]);
    expect(read).not.toHaveBeenCalled();
  });

  it("stop the function from starting when the origin secret is missing or cut short, without saying its value", async () => {
    await expect(withSecrets(loadConfig(named), reader(store({ "/1neon/dev/origin_secret": {} })))).rejects.toThrow("Secret missing or too short: /1neon/dev/origin_secret");
    const short = { Name: "/1neon/dev/origin_secret", Value: "cut-short" };
    const failed = await withSecrets(loadConfig(named), reader(store({ "/1neon/dev/origin_secret": short }))).catch((e: Error) => e.message);
    expect(failed).toContain("/1neon/dev/origin_secret");
    expect(failed).not.toContain("cut-short");
  });

  it("start without the session key or the held-number key when one can't be had, and say so", async () => {
    const said = vi.spyOn(console, "error").mockImplementation(() => {});
    const cfg = await withSecrets(loadConfig({ ...named, APP_ENV: "dev" }), reader(store({ "/1neon/dev/session_key": {}, "/1neon/dev/phone_hold_key": { Name: "/1neon/dev/phone_hold_key", Value: "cut-short" } })));
    // Sessions are then sealed and signed with the origin secret, as before the key existed
    expect([cfg.originSecret, cfg.sessionKey, cfg.phoneHoldKey]).toEqual([made("n"), undefined, undefined]);
    const lines = said.mock.calls.join();
    expect(lines).toContain("/1neon/dev/session_key");
    expect(lines).toContain("/1neon/dev/phone_hold_key");
    expect(lines).not.toContain("cut-short");
    said.mockRestore();
  });

  it("are read where the function starts, decrypted, and the session key reaches sign-in", () => {
    const start = readFileSync(new URL("./handlers/api.ts", import.meta.url), "utf8");
    expect(start).toMatch(/const cfg = await withSecrets\(await loadSmsAllowlist\(loadConfig\(\)\), async \(names\) =>\s*\(await new SSMClient\(.*?\)\.send\(new GetParametersCommand\(\{ Names: names, WithDecryption: true \}\)\)\)\.Parameters \?\? \[\]\);/);
    expect(start).toMatch(/new CognitoAuth\(\{[^}]*originSecret: cfg\.originSecret, sessionKey: cfg\.sessionKey \}\)/);
  });
});


describe("replacing the origin secret", () => {
  const through = async (cfg: Config, values: string[]) => Promise.all(values.map((v) => throughEdge(v, cfg)));
  let said: ReturnType<typeof vi.spyOn>;
  beforeEach(() => { said = vi.spyOn(console, "error").mockImplementation(() => {}); });
  afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

  it("takes the last one too for a day, and then only the new one", async () => {
    const cfg = await withSecrets(loadConfig(named), reader(store()));
    expect(await through(cfg, [made("n"), made("o"), made("x")])).toEqual([true, true, false]);
    vi.useFakeTimers({ now: Date.now() + ORIGIN_OVERLAP_MS });
    expect(await through(cfg, [made("n"), made("o")])).toEqual([true, false]);
  });

  it("says, loudly and not for every request, that CloudFront still sends the last one", async () => {
    // Days past every other test here, whatever order they run in: when it last spoke is kept per running copy
    vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 3 * 86_400_000 });
    const cfg = await withSecrets(loadConfig(named), reader(store({ "/1neon/dev/origin_secret": { Name: "/1neon/dev/origin_secret", Value: made("n"), Version: 3, LastModifiedDate: new Date() } })));
    await through(cfg, [made("n"), made("x")]);
    expect(said).not.toHaveBeenCalled();
    await through(cfg, [made("o"), made("o"), made("o")]);
    expect(said).toHaveBeenCalledOnce();
    expect(String(said.mock.calls[0])).toContain("apply the edge stack");
    expect(String(said.mock.calls[0])).not.toContain(made("o"));
    vi.setSystemTime(Date.now() + 11 * 60_000);
    await through(cfg, [made("o")]);
    expect(said).toHaveBeenCalledTimes(2);
  });

  it("doesn't ask for the last one when the change is old, or was the first", async () => {
    const old = { Name: "/1neon/dev/origin_secret", Value: made("n"), Version: 3, LastModifiedDate: new Date(Date.now() - ORIGIN_OVERLAP_MS - 1) };
    for (const row of [old, { ...old, Version: 1, LastModifiedDate: new Date() }]) {
      const read = reader(store({ "/1neon/dev/origin_secret": row }));
      const cfg = await withSecrets(loadConfig(named), read);
      expect(read).toHaveBeenCalledTimes(1);
      expect(await throughEdge(made("o"), cfg)).toBe(false);
    }
  });

  it("starts when the last can't be read, and reads it again when a request comes without the new one", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 2 * 3_600_000 });
    const rows = store({ "/1neon/dev/origin_secret": { Name: "/1neon/dev/origin_secret", Value: made("n"), Version: 3, LastModifiedDate: new Date() } });
    let down = true, asked = 0;
    const cfg = await withSecrets(loadConfig(named), async (names) => {
      if (names[0]!.endsWith(":2")) { asked += 1; if (down) throw new Error("denied"); }
      return names.flatMap((n) => rows[n] ?? []);
    });
    expect(await through(cfg, [made("n"), made("o")])).toEqual([true, false]);
    // Not again for every refused request: someone outside can't make it read without end
    expect(asked).toBe(1);
    down = false;
    vi.setSystemTime(Date.now() + 31_000);
    // The new secret needs no read, and then the old one is read and counts
    expect(await throughEdge(made("n"), cfg)).toBe(true);
    expect(asked).toBe(1);
    expect(await through(cfg, [made("o"), made("x")])).toEqual([true, false]);
    expect(asked).toBe(2);
    vi.setSystemTime(Date.now() + 120_000);
    expect(await throughEdge(made("o"), cfg)).toBe(true);
    expect(asked).toBe(2);
  });

  it("is what the API and the page check both go by", async () => {
    const cfg = { ...(await withSecrets(loadConfig(named), reader(store()))), env: "local" as const, publicUrl: "https://neon1.tech", operatorEmails: [], devAuth: false };
    const deps = { cfg, repo: new Repo(new MemoryTable()), directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage() };
    const app = createApp(deps);
    const health = async (site: { request: typeof app.request }, secret: string) => (await site.request("/1NEON/api/health", { headers: { "x-origin-verify": secret } })).status;
    expect([await health(app, made("n")), await health(app, made("o")), await health(app, made("x"))]).toEqual([200, 200, 403]);
    // The page check looks first, and hands a request that skipped CloudFront to the app to refuse
    const inspected = withInspector(app, deps as never);
    const checked = (secret: string) => Promise.resolve(inspected.fetch(new Request("https://neon1.tech/1NEON/api/me", { headers: { "x-origin-verify": secret, cookie: "__Secure-1neon_inspect=x" } }))).then((r) => r.status);
    expect(await checked(made("x"))).toBe(403);
    expect(await checked(made("o"))).not.toBe(403);
    vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + ORIGIN_OVERLAP_MS });
    expect([await health(app, made("n")), await health(app, made("o"))]).toEqual([200, 403]);
    expect(await checked(made("o"))).toBe(403);
  });
});


describe("the session key", () => {
  // What a refresh token sealed under `key` ends up revoking, with these settings
  const revoked = async (key: string, cfg: { sessionKey?: string; originSecret?: string }) => {
    const revoke = vi.fn(async () => {});
    await revoker({ cfg, d: { auth: { revoke } } } as never)(await seal(key, "refresh-token"));
    return revoke.mock.calls.flat();
  };

  it("opens what it sealed, and what was sealed with the origin secret before it", async () => {
    const cfg = { sessionKey: made("s"), originSecret: made("n") };
    expect(await revoked(made("s"), cfg)).toEqual(["refresh-token"]);
    expect(await revoked(made("n"), cfg)).toEqual(["refresh-token"]);
    const said = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await revoked(made("x"), cfg)).toEqual([]);
    // Said, because 1NEON's session ends and Cognito's token doesn't
    expect(String(said.mock.calls[0])).toContain("not revoked at Cognito");
    said.mockRestore();
  });

  it("isn't the secret CloudFront sends: that one can't open a session saved now", async () => {
    const table = new MemoryTable();
    const saved = async (uid: string, cfg: object) => {
      const h = new Hono().post("/", async (c) => { await noteDevice(new Repo(table), c, { env: "prod", publicUrl: "https://example.invalid", ...cfg } as never, uid, "jti-1", "refresh-token"); return c.text("ok"); });
      expect((await h.request("/", { method: "POST" })).status).toBe(200);
      const rows = await table.query(`USER#${uid}`, "DSESSION#");
      expect(rows).toHaveLength(1);
      return String(rows[0]!.rt);
    };
    const now = await saved("u_1", { sessionKey: made("s"), originSecret: made("n") });
    expect(await unseal(made("n"), now)).toBeUndefined();
    expect(await unseal(made("s"), now)).toBe("refresh-token");
    // Until there is a session key, a session is sealed as before
    expect(await unseal(made("n"), await saved("u_2", { originSecret: made("n") }))).toBe("refresh-token");
  });
});


describe("the counters that name an address", () => {
  const from = (ip: string) => ({ req: { header: (n: string) => (n === "cloudfront-viewer-address" ? `${ip}:443` : undefined) } }) as never;

  it("can't be matched by hashing every address, and stay the same for one sender", async () => {
    const cfg = { sessionKey: made("s") };
    const who = await senderOf(from("203.0.113.7"), cfg);
    expect(who).toMatch(/^[0-9a-f]{24}$/);
    expect(who).toBe(await senderOf(from("203.0.113.7"), cfg));
    expect(who).not.toBe(await senderOf(from("203.0.113.8"), cfg));
    expect(who).not.toBe(await shortHash("203.0.113.7"));
    expect(who).not.toBe(await senderOf(from("203.0.113.7"), { sessionKey: made("t") }));
  });

  it("are as they were until there is a session key, so the code alone changes nothing", async () => {
    expect(await senderOf(from("203.0.113.7"), {})).toBe(await shortHash("203.0.113.7"));
    expect(await keyedHash("code|a@example.com|203.0.113.7", undefined, 32)).toBe((await sha256Hex("code|a@example.com|203.0.113.7")).slice(0, 32));
  });

  it("include the sign-in tries, which name an email address", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2027-01-02T12:05:00Z") });
    const table = new MemoryTable();
    const repo = new Repo(table);
    const c = from("203.0.113.7");
    await limitSignIn(repo, {}, c, ["start", "code"], "a@example.com");
    await limitSignIn(repo, { sessionKey: made("s") }, c, ["start", "code"], "a@example.com");
    const window = Math.floor(Date.now() / 1000 / (15 * 60));
    const guess = (await sha256Hex("code|a@example.com|203.0.113.7")).slice(0, 32);
    const rows = (await table.query("COUNTER")).map((r) => String(r.SK));
    // Two from the first try, which anyone could hash their way to, and two from the second, which they couldn't
    expect(rows).toHaveLength(4);
    expect(rows.filter((sk) => sk === `SIGNIN#${guess}#${window}`)).toHaveLength(1);
    vi.useRealTimers();
  });
});


describe("a sign-in step's cookie", () => {
  // The address a step cookie made under one set of keys is taken to be about, under another
  const auth = (keys: { sessionKey?: string; originSecret?: string }) => new CognitoAuth({ userPoolId: "us-east-1_test", clientId: "c", authDomain: "a.example", publicUrl: "https://example.invalid", ...keys });
  const begun = async (keys: { sessionKey?: string; originSecret?: string }) => {
    const a = auth(keys);
    Object.assign(a, { idp: { send: async () => ({ ChallengeName: "EMAIL_OTP", Session: "sess" }) } });
    const h = new Hono().post("/", async (c) => { await a.start(c, "raj@example.com", true); return c.text("ok"); });
    return (await h.request("/", { method: "POST" })).headers.getSetCookie().find((x) => x.includes("_step="))!.split(";")[0]!;
  };
  const wrongCodeCountsAgainst = async (cookie: string, keys: { sessionKey?: string; originSecret?: string }) => {
    const a = auth(keys);
    Object.assign(a, { idp: { send: async () => { throw Object.assign(new Error("wrong"), { name: "CodeMismatchException" }); } } });
    let out: { refused?: string | null } = {};
    const h = new Hono().post("/", async (c) => { out = (await a.answer(c, "code", "000000")) as typeof out; return c.text("ok"); });
    await h.request("/", { method: "POST", headers: { cookie } });
    return out.refused;
  };

  it("is signed with the session key, and the secret CloudFront sends can't make one", async () => {
    const both = { sessionKey: made("s"), originSecret: made("n") };
    expect(await wrongCodeCountsAgainst(await begun(both), both)).toBe("raj@example.com");
    expect(await wrongCodeCountsAgainst(await begun({ originSecret: made("n") }), both)).toBeNull();
  });

  it("is signed as before until there is a session key", async () => {
    const before = { originSecret: made("n") };
    expect(await wrongCodeCountsAgainst(await begun(before), before)).toBe("raj@example.com");
  });
});


describe("the settings switch", () => {
  const read = (path: string) => readFileSync(new URL(path, import.meta.url), "utf8");

  it("is off unless an environment turns it on, and the function may read every secret it is then told to", () => {
    expect(read("../../../infra/modules/api/variables.tf")).toMatch(/variable "read_secrets" \{[^}]*default\s+= false/);
    const role = read("../../../infra/modules/api/iam.tf");
    for (const name of ["origin_secret", "session_key", "phone_hold"]) expect(role).toContain(`aws_ssm_parameter.${name}.arn`);
    // The permission is in place before the settings name the secrets
    expect(read("../../../infra/modules/api/functions.tf")).toContain("depends_on = [aws_iam_role_policy.api]");
  });

  it("never leaves the function with neither the origin secret nor its name", () => {
    const fn = read("../../../infra/modules/api/functions.tf");
    expect(fn).toMatch(/var\.read_secrets \? \{[^}]*ORIGIN_SECRET_PARAM[^}]*PHONE_HOLD_KEY_PARAM[^}]*\} : \{[^}]*ORIGIN_SECRET\s+=[^}]*PHONE_HOLD_KEY\s+=/);
  });

  it("is never on in production while a release that can't read its secrets may still be restored", () => {
    // Restoring an older release keeps today's Terraform (KEEP_PATHS), so older code would start with no origin secret
    // and refuse everyone. v0.35.0 is the first with lib/secrets.ts, and any v0.34 is without it: correct this if the reader ships in another one
    const LAST_WITHOUT_READER = [0, 34, 999];
    const set = read("../../../infra/envs/prod/main.tf").match(/read_secrets\s*=\s*(\S+)/)?.[1];
    const on = (set !== undefined && set !== "false") || /variable "read_secrets" \{[^}]*default\s+= true/.test(read("../../../infra/modules/api/variables.tf"));
    const control = read("../../../.github/workflows/release-control.yml");
    const blocked = (control.match(/ROLLBACK_BLOCKED: v(\d+)\.(\d+)\.(\d+)/) ?? []).slice(1).map(Number);
    const covers = (block: number[]) => block.length === 3 && [0, 1, 2].reduce((sign, i) => sign || block[i]! - LAST_WITHOUT_READER[i]!, 0) >= 0;
    expect(on && !(covers(blocked) && /ROLLBACK_BLOCKED_WHY:.*read_secrets/.test(control))).toBe(false);
    // The comparison itself
    expect([[0, 31, 999], [0, 33, 5], [0, 34, 0], [0, 34, 999], [1, 0, 0], []].map(covers)).toEqual([false, false, false, true, true, false]);
  });

  it("with the lock on, a function with neither refuses to start", () => {
    expect(() => loadConfig({ ORIGIN_LOCK: "on" })).toThrow("ORIGIN_LOCK=on needs ORIGIN_SECRET or ORIGIN_SECRET_PARAM");
    expect(loadConfig({ ORIGIN_LOCK: "on", ORIGIN_SECRET_PARAM: "/1neon/dev/origin_secret" }).originLock).toBe(true);
  });
});
