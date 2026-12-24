// apps/api/src/clock.test.ts - Dev's test clock: the advance format, who may move it, and that it only goes forward.


import { Hono } from "hono";
import { describe, expect, it } from "vitest";
import { clockMiddleware, clockRoutes, parseAdvance } from "./clock.ts";
import { AsyncLocalStorage } from "node:async_hooks";
import { timeNow, useClockStore } from "./lib/time.ts";


useClockStore(new AsyncLocalStorage<number>());


// An app with only the clock, the organization and caller set as the tenant middleware would, and a table in memory
function build(o: { test?: boolean; machine?: boolean; operator?: boolean; access?: string }) {
  const rows = new Map<string, Record<string, unknown>>();
  if (o.machine !== false) rows.set("SESSION#j1|MACHINE#", {});
  const tenant = { id: "t1", test: o.test ?? true };
  const repo = {
    table: {
      get: async (PK: string, SK: string) => rows.get(`${PK}|${SK}`),
      write: async (ops: { put?: Record<string, unknown> }[]) => { for (const x of ops) if (x.put) rows.set(`${x.put.PK}|${x.put.SK}`, x.put); },
      query: async () => [],
    },
    getTenant: async () => tenant,
    listTenants: async () => [tenant],
  };
  const app = new Hono();
  app.use("*", async (c, next) => {
    c.set("who" as never, { user: { id: "u1" }, actor: { operator: o.operator ?? true }, jti: "j1" } as never);
    c.set("tenant" as never, tenant as never);
    c.set("access" as never, (o.access ?? undefined) as never);
    await next();
  });
  app.onError((e, c) => c.json({ error: (e as { code?: string }).code ?? e.message }, ((e as { status?: number }).status ?? 500) as 400));
  app.use("/t/:tid/*", clockMiddleware({ repo } as never) as never);
  clockRoutes(app as never, { repo, d: {}, cfg: {}, drainNow: async () => undefined } as never);
  // A route registered after the clock, as every organization route is: what its date rules go by
  app.get("/t/t1/offset", (c) => c.json({ ms: Math.round((timeNow().getTime() - Date.now()) / 1000) * 1000 }));
  const call = (method: string, b?: unknown) => app.request("/t/t1/dev/clock", { method, headers: { "content-type": "application/json" }, ...(b ? { body: JSON.stringify(b) } : {}) });
  const offset = async () => ((await (await app.request("/t/t1/offset")).json()) as { ms: number }).ms;
  return { call, rows, offset };
}


describe("test clock", () => {
  it("reads minutes, hours, and days", () => {
    expect(parseAdvance("90m")).toBe(90 * 60_000);
    expect(parseAdvance("3d")).toBe(3 * 86_400_000);
    expect(parseAdvance("-1d")).toBeUndefined();
    expect(parseAdvance("1w")).toBeUndefined();
  });

  it("moves forward and adds up", async () => {
    const { call } = build({});
    await call("POST", { advance: "2d" });
    const r = await call("POST", { advance: "1d" });
    expect(r.status).toBe(200);
    expect(((await r.json()) as { offsetMs: number }).offsetMs).toBe(3 * 86_400_000);
    expect(((await (await call("GET")).json()) as { offsetMs: number }).offsetMs).toBe(3 * 86_400_000);
  });

  it("puts an organization on its calendar with its first move: activity marked then, and no passes for the days skipped", async () => {
    const { call, rows } = build({});
    const r = (await (await call("POST", { advance: "76d" })).json()) as { now: string; days: number };
    expect(r.days).toBe(0);
    expect(rows.get("T#t1|ACTIVE")?.at).toBe(r.now);
    // A move marked quiet does the same, as a driver's do until its scenario starts
    const q = (await (await call("POST", { advance: "3d", quiet: true })).json()) as { now: string; days: number };
    expect(q.days).toBe(0);
    expect(rows.get("T#t1|ACTIVE")?.at).toBe(q.now);
    // Later moves cross their days
    expect(((await (await call("POST", { advance: "2d" })).json()) as { days: number }).days).toBe(2);
  });

  it("isn't there for an organization that isn't a test one, or a session that isn't a machine's", async () => {
    expect((await build({ test: false }).call("GET")).status).toBe(404);
    expect((await build({ machine: false }).call("GET")).status).toBe(404);
  });

  it("is for neon1 or an admin there only", async () => {
    expect((await build({ operator: false, access: "member" }).call("GET")).status).toBe(403);
    expect((await build({ operator: false, access: "admin" }).call("GET")).status).toBe(200);
  });

  it("won't run more than 1,100 days ahead", async () => {
    const { call } = build({});
    expect((await call("POST", { advance: "1101d" })).status).toBe(400);
  });

  it("runs a machine session's requests in a test organization on its clock, and nobody else's", async () => {
    const mine = build({});
    await mine.call("POST", { advance: "12d" });
    expect(await mine.offset()).toBe(12 * 86_400_000);
    expect(await build({ test: false }).offset()).toBe(0);
    expect(await build({ machine: false }).offset()).toBe(0);
  });
});


describe("passes on one organization's clock", () => {
  it("ends a timed suspension for that organization alone, without reading every organization", async () => {
    const { liftDue } = await import("./routes/clients.ts");
    const writes: unknown[] = [];
    const t = { id: "t1", name: "Test org", version: 3, suspended: { until: "2027-03-01T00:00:00.000Z" } };
    const repo = {
      table: { write: async (ops: unknown[]) => { writes.push(...ops); }, get: async () => undefined },
      listTenants: async () => { throw new Error("read every organization"); },
      eachTenant: async function* (only: unknown) { yield only; },
      listMembers: async () => [],
      tenantOp: (next: unknown) => ({ put: next }),
      auditOp: (e: { action: string }) => ({ audit: e.action }),
    };
    const before = await liftDue({ repo } as never, new Date("2027-02-28T00:00:00Z"), { only: t as never });
    expect(before.lifted).toBe(0);
    const r = await liftDue({ repo } as never, new Date("2027-03-02T00:00:00Z"), { only: t as never });
    expect(r.lifted).toBe(1);
    expect(writes).toContainEqual({ audit: "access.recommissioned" });
    // No hourly claim row: the clock may cross the same hour again in another organization
    expect(writes.some((w) => JSON.stringify(w).includes("LIFT#"))).toBe(false);
  });
});
