// apps/api/src/keep.test.ts - neon1.tech's "sessions" switch: with it off, nothing about a sign-in outlasts the browser.

import { Hono, type Context } from "hono";
import { describe, expect, it } from "vitest";
import { CognitoAuth } from "./auth.ts";
import { deviceEndsWithBrowser } from "./lib/devices.ts";
import { keepsSessions, restateKeep } from "./lib/keep.ts";
import { forgetChecks, keep } from "./lib/verify.ts";

const auth = () => {
  const a = new CognitoAuth({ userPoolId: "us-east-1_test", clientId: "client", authDomain: "auth.example", publicUrl: "https://dev.neon1.tech" });
  const claims = { verify: async () => ({ sub: "u1", email: "a@neon1.tech", email_verified: true, origin_jti: "j1" }) };
  Object.assign(a, { idt: claims, access: claims });
  return a;
};

// Runs one step inside a request and returns the Set-Cookie headers, one per cookie
async function cookies(fn: (c: Context) => unknown, cookie = "") {
  const app = new Hono();
  app.post("/", async (c) => { await fn(c); return c.text("ok"); });
  const res = await app.request("/", { method: "POST", headers: cookie ? { cookie } : {} });
  return res.headers.getSetCookie();
}
const named = (all: string[], name: string) => all.find((x) => x.startsWith(`${name}=`)) ?? "";
const lasting = (cookie: string) => /Max-Age=[1-9]/i.test(cookie);

describe("the sessions choice", () => {
  it("is on unless the cookie names s", async () => {
    for (const [value, on] of [["", true], ["on", true], ["p", true], ["s", false], ["sp", false]] as const) {
      let kept: boolean | undefined;
      await cookies((c) => { kept = keepsSessions(c); }, value ? `n1_keep=${value}` : "");
      expect([value, kept]).toEqual([value, on]);
    }
  });

  it("keeps the sign-in 30 days only while on, whatever Remember me says", async () => {
    const tokens = { AccessToken: "a", IdToken: "i", RefreshToken: "r" };
    const on = named(await cookies((c) => auth().adopt(c, "code" as never, tokens, true)), "__Secure-1neon_rt");
    const off = named(await cookies((c) => auth().adopt(c, "code" as never, tokens, true), "n1_keep=s"), "__Secure-1neon_rt");
    expect(on).toContain("Max-Age=2592000");
    expect(off).toContain("__Secure-1neon_rt=r");
    expect(off).not.toContain("Max-Age");
  });

  it("switched off while signed in, leaves the sign-in to end with the browser", async () => {
    const all = await cookies((c) => { auth().endWithBrowser(c); deviceEndsWithBrowser(c); forgetChecks(c); }, "__Secure-1neon_rt=r; __Secure-1neon_dv=d; __Host-neon1_pass=p; __Host-neon1_clear=q; n1_keep=s");
    expect(lasting(named(all, "__Secure-1neon_rt"))).toBe(false);
    expect(named(all, "__Secure-1neon_rt")).toContain("=r");
    expect(lasting(named(all, "__Secure-1neon_dv"))).toBe(false);
    expect(named(all, "__Secure-1neon_dv")).toContain("=d");
    expect(named(all, "__Host-neon1_pass")).toContain("Max-Age=0");
    expect(named(all, "__Host-neon1_clear")).toContain("Max-Age=0");
  });

  it("sets the choice again from the server, for the whole of neon1.tech, and ignores anything else", async () => {
    const set = named(await cookies((c) => restateKeep(c, "https://dev.neon1.tech"), "n1_keep=sp"), "n1_keep");
    expect(set).toContain("n1_keep=sp");
    expect(set).toContain("Domain=neon1.tech");
    expect(set).toContain("Max-Age=34560000");
    expect(await cookies((c) => restateKeep(c, "https://neon1.tech"), "n1_keep=x")).toEqual([]);
  });

  it("accepts a choice that says when it was made", async () => {
    for (const value of ["s.1700000000000", "on.1700000000000"]) {
      expect(named(await cookies((c) => restateKeep(c, "https://neon1.tech"), `n1_keep=${value}`), "n1_keep")).toContain(`n1_keep=${value}`);
    }
    let kept: boolean | undefined;
    await cookies((c) => { kept = keepsSessions(c); }, "n1_keep=s.1700000000000");
    expect(kept).toBe(false);
  });

  it("lets a passed check last only long enough to send, when off", async () => {
    const answer = { ok: true, device: "d", clearance: "c" };
    const on = await cookies((c) => keep(c, answer));
    const off = await cookies((c) => keep(c, answer), "n1_keep=sp");
    expect(named(on, "__Host-neon1_pass")).toContain("Max-Age=7776000");
    for (const name of ["__Host-neon1_pass", "__Host-neon1_clear"]) expect(named(off, name)).toContain("Max-Age=600");
  });
});
