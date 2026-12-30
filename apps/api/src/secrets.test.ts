// apps/api/src/secrets.test.ts - The API's own secrets: read from Parameter Store at start, one job each, and an origin
// secret that can be replaced without refusing a visitor.


import { describe, expect, it, vi } from "vitest";
import { loadConfig } from "./config.ts";
import { seal, unseal } from "./lib/devices.ts";
import { senderOf, throughEdge } from "./lib/edge.ts";
import { shortHash } from "./lib/hash.ts";
import { ORIGIN_OVERLAP_MS, withSecrets, type Stored } from "./lib/secrets.ts";
import { revoker } from "./lib/signins.ts";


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

  it("stop the function from starting when one is missing or cut short, without saying its value", async () => {
    await expect(withSecrets(loadConfig(named), reader(store({ "/1neon/dev/session_key": {} })))).rejects.toThrow("Secret missing or too short: /1neon/dev/session_key");
    const short = { Name: "/1neon/dev/origin_secret", Value: "cut-short" };
    const failed = await withSecrets(loadConfig(named), reader(store({ "/1neon/dev/origin_secret": short }))).catch((e: Error) => e.message);
    expect(failed).toContain("/1neon/dev/origin_secret");
    expect(failed).not.toContain("cut-short");
  });
});


describe("replacing the origin secret", () => {
  it("takes the last one too for a day, and then only the new one", async () => {
    const cfg = await withSecrets(loadConfig(named), reader(store()));
    expect([made("n"), made("o"), made("x")].map((v) => throughEdge(v, cfg))).toEqual([true, true, false]);
    vi.useFakeTimers({ now: Date.now() + ORIGIN_OVERLAP_MS });
    try {
      expect([made("n"), made("o")].map((v) => throughEdge(v, cfg))).toEqual([true, false]);
    } finally {
      vi.useRealTimers();
    }
  });

  it("doesn't ask for the last one when the change is old, or was the first", async () => {
    const old = { Name: "/1neon/dev/origin_secret", Value: made("n"), Version: 3, LastModifiedDate: new Date(Date.now() - ORIGIN_OVERLAP_MS - 1) };
    for (const row of [old, { ...old, Version: 1, LastModifiedDate: new Date() }]) {
      const read = reader(store({ "/1neon/dev/origin_secret": row }));
      const cfg = await withSecrets(loadConfig(named), read);
      expect(read).toHaveBeenCalledTimes(1);
      expect(throughEdge(made("o"), cfg)).toBe(false);
    }
  });

  it("carries on with the new one when the last can't be read", async () => {
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
    const rows = store();
    const cfg = await withSecrets(loadConfig(named), async (names) => {
      if (names[0]!.endsWith(":2")) throw new Error("denied");
      return names.flatMap((n) => rows[n] ?? []);
    });
    expect(throughEdge(made("n"), cfg)).toBe(true);
    expect(throughEdge(made("o"), cfg)).toBe(false);
    quiet.mockRestore();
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
    expect(await revoked(made("x"), cfg)).toEqual([]);
  });

  it("isn't the secret CloudFront sends: that one can't open a session sealed now", async () => {
    expect(await unseal(made("n"), await seal(made("s"), "refresh-token"))).toBeUndefined();
  });
});


describe("the counters that name an address", () => {
  const from = (ip: string) => ({ req: { header: (n: string) => (n === "cloudfront-viewer-address" ? `${ip}:443` : undefined) } }) as never;

  it("can't be matched by hashing every address, and stay the same for one sender", async () => {
    const cfg = { sessionKey: made("s"), originSecret: made("n") };
    const who = await senderOf(from("203.0.113.7"), cfg);
    expect(who).toMatch(/^[0-9a-f]{24}$/);
    expect(who).toBe(await senderOf(from("203.0.113.7"), cfg));
    expect(who).not.toBe(await senderOf(from("203.0.113.8"), cfg));
    expect(who).not.toBe(await shortHash("203.0.113.7"));
    expect(who).not.toBe(await senderOf(from("203.0.113.7"), { originSecret: made("n") }));
  });
});
