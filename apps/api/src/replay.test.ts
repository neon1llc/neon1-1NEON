// apps/api/src/replay.test.ts - Which requests may skip pacing limits: machine sessions, in test organizations only.


import { describe, expect, it } from "vitest";
import { machineSessionKey, replayExempt } from "./replay.ts";


// A request context holding `jti`, a table with the machine rows in `marked`, and the person's organizations
function setup(marked: string[], orgs: { test?: boolean; status?: string }[]) {
  const repo = {
    table: { get: async (PK: string, SK: string) => (marked.some((j) => machineSessionKey(j).PK === PK && SK === "MACHINE#") ? { PK, SK } : undefined) },
    membershipsOf: async () => orgs.map((o, i) => ({ tenantId: `t${i}`, status: o.status ?? "joined" })),
    getTenant: async (id: string) => orgs[Number(id.slice(1))],
  };
  const ctx = (jti?: string, path = "/me", method = "GET", body: unknown = {}) => ({ get: () => ({ jti, user: { id: "u1" } }), req: { path, method, json: async () => body } });
  return { k: { repo } as never, ctx };
}


describe("replay exemption", () => {
  it("lets a machine session skip pacing in a test organization only", async () => {
    const { k, ctx } = setup(["j1"], [{ test: true }]);
    expect(await replayExempt(k, ctx("j1") as never, { test: true })).toBe(true);
    expect(await replayExempt(k, ctx("j1") as never, {})).toBe(false);
  });

  it("holds any other session to the limits, even in a test organization", async () => {
    const { k, ctx } = setup(["j1"], [{ test: true }]);
    expect(await replayExempt(k, ctx("j2") as never, { test: true })).toBe(false);
    expect(await replayExempt(k, ctx(undefined) as never, { test: true })).toBe(false);
  });

  it("skips the account-wide counter only when every organization is a test one", async () => {
    const all = setup(["j1"], [{ test: true }, { test: true }]);
    expect(await replayExempt(all.k, all.ctx("j1") as never)).toBe(true);
    const mixed = setup(["j1"], [{ test: true }, {}]);
    expect(await replayExempt(mixed.k, mixed.ctx("j1") as never)).toBe(false);
    // An invitation still waiting exempts nobody, and takes nothing away
    const waiting = setup(["j1"], [{ test: true, status: "invited" }]);
    expect(await replayExempt(waiting.k, waiting.ctx("j1") as never)).toBe(false);
    const both = setup(["j1"], [{ test: true }, { status: "invited" }]);
    expect(await replayExempt(both.k, both.ctx("j1") as never)).toBe(true);
  });

  it("judges an account-wide count inside an organization by that organization alone", async () => {
    const op = setup(["j1"], [{}, { test: true }]);
    expect(await replayExempt(op.k, op.ctx("j1", "/1NEON/api/t/t1/chat") as never)).toBe(true);
    expect(await replayExempt(op.k, op.ctx("j1", "/1NEON/api/t/t0/chat") as never)).toBe(false);
    expect(await replayExempt(op.k, op.ctx("j1", "/1NEON/api/me") as never)).toBe(false);
  });

  it("lets a machine session make test organizations without counting, and only test ones", async () => {
    const op = setup(["j1"], [{}]);
    expect(await replayExempt(op.k, op.ctx("j1", "/1NEON/api/orgs", "POST", { name: "Case", test: true }) as never)).toBe(true);
    expect(await replayExempt(op.k, op.ctx("j1", "/1NEON/api/orgs", "POST", { name: "Case" }) as never)).toBe(false);
    expect(await replayExempt(op.k, op.ctx("j2", "/1NEON/api/orgs", "POST", { name: "Case", test: true }) as never)).toBe(false);
  });
});
