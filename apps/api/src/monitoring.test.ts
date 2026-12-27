// apps/api/src/monitoring.test.ts - Tests signed-in site monitoring statements.


import { describe, expect, it, vi } from "vitest";
import { allowedByDefault, decodeStatement, signStatement } from "./monitoring.ts";
import { endMonitoringSession } from "./lib/monitoring-session.ts";
import type { Kit } from "./lib/kit.ts";
import { signOutDevice } from "./lib/devices.ts";

const now = Date.now();
const statement = { email: "person@example.com", expiry: now + 5 * 60_000, nonce: "A".repeat(32), allowedByDefault: true, action: "connect" as const, sessionId: "session-value", explicit: false };


describe("signed-in site monitoring statements", () => {
  it("signs a short-lived statement and rejects edits or the wrong key", async () => {
    const token = await signStatement(statement, "test-secret");
    expect(await decodeStatement(token, "test-secret", now)).toMatchObject(statement);
    expect(await decodeStatement(token, "other-secret", now)).toBeUndefined();
    const [payload, signature] = token.split(".");
    const changed = Buffer.from(JSON.stringify({ ...statement, email: "other@example.com" })).toString("base64url");
    expect(await decodeStatement(`${changed}.${signature}`, "test-secret", now)).toBeUndefined();
    expect(payload).toBeTruthy();
  });

  it("defaults on only for a known US session without GPC or an earlier account opt-out", () => {
    expect(allowedByDefault("US", false, false)).toBe(true);
    for (const country of [undefined, "", "GB", "CH", "DE", "FR", "CA"]) expect(allowedByDefault(country, false, false)).toBe(false);
    expect(allowedByDefault("US", true, false)).toBe(false);
    expect(allowedByDefault("US", false, true)).toBe(false);
  });

  it("sends a signed end-session statement for the server-owned account email", async () => {
    const fetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}", { status: 200 }));
    const kit = {
      d: { cfg: { env: "dev", monitoringSecret: "test-secret", monitoringCollectorUrl: "https://collector.example" } },
      repo: {
        getSession: async (id: string) => id === "session-value" ? { userId: "user-1" } : undefined,
        getUser: async (id: string) => id === "user-1" ? { email: "PERSON@example.com" } : undefined,
      },
    } as unknown as Kit;

    await endMonitoringSession(kit, "session-value");

    const [, init] = fetch.mock.calls[0]!;
    const statement = JSON.parse(String(init?.body)) as { statement: string };
    expect(await decodeStatement(statement.statement, "test-secret")).toMatchObject({
      action: "end-session",
      email: "person@example.com",
      sessionId: "session-value",
      allowedByDefault: false,
    });
    fetch.mockRestore();
  });

  it("does not let the logout bridge hide a collector failure", async () => {
    const fetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}", { status: 503 }));
    const kit = {
      d: { cfg: { env: "dev", monitoringSecret: "test-secret", monitoringCollectorUrl: "https://collector.example" } },
      repo: {
        getSession: async () => ({ userId: "user-1" }),
        getUser: async () => ({ email: "person@example.com" }),
      },
    } as unknown as Kit;

    await expect(endMonitoringSession(kit, "session-value")).rejects.toThrow();
    expect(fetch).toHaveBeenCalledOnce();
    fetch.mockRestore();
  });

  it("ends site links before marking an individual 1NEON session signed out", async () => {
    const order: string[] = [];
    const repo = {
      table: {
        get: async () => ({ id: "device-1" }),
        query: async () => [{ SK: "DSESSION#device-1#session-value" }],
        write: async () => { order.push("removed-device"); },
      },
      endSession: async (id: string) => { order.push(`ended:${id}`); },
    };

    await signOutDevice(repo as never, "user-1", "device-1", async () => undefined, async (id) => { order.push(`site:${id}`); });

    expect(order).toEqual(["site:session-value", "ended:session-value", "removed-device"]);
  });
});
