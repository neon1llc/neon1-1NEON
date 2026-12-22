// apps/api/src/devpaymethod.test.ts - Dev's stand-in for Stripe's save page: who may call it, that a live key is refused,
// that the authorization is checked, that the card is recorded as a real save is, and the Stripe calls it makes (faked).


import { Hono } from "hono";
import { afterEach, describe, expect, it, vi } from "vitest";
import { payMethodRoutes } from "./devpaymethod.ts";
import { MemoryPayments, MemoryRecords, StripePayments } from "./payments.ts";
import { authorizationHash } from "./routes/billing.ts";
import { seed } from "./seed.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


async function build(o: { test?: boolean; machine?: boolean; operator?: boolean; access?: string; live?: boolean } = {}) {
  const repo = new Repo(new MemoryTable());
  const s = await seed(repo, "pradeep@neon1.tech");
  const t0 = (await repo.getTenant(s.acme.id))!;
  await repo.saveTenant({ ...t0, test: o.test ?? true, version: t0.version + 1 }, t0.version);
  if (o.machine !== false) await repo.table.write([{ put: { PK: "SESSION#j1", SK: "MACHINE#" }, guard: { always: true } }]);
  const payments = new MemoryPayments();
  payments.testMode = !o.live;
  const records = new MemoryRecords();
  const user = { id: "u1", name: "Priya Raman", email: "priya@example.invalid" };
  const app = new Hono();
  app.use("*", async (c, next) => {
    c.set("who" as never, { user, actor: { operator: o.operator ?? false }, jti: "j1" } as never);
    c.set("tenant" as never, (await repo.getTenant(s.acme.id)) as never);
    c.set("access" as never, (o.access ?? "admin") as never);
    await next();
  });
  app.onError((e, c) => c.json({ error: (e as { code?: string }).code ?? e.message }, ((e as { status?: number }).status ?? 500) as 400));
  payMethodRoutes(app as never, { repo, d: { payments, records }, cfg: {} } as never);
  const call = async (b?: unknown) => app.request(`/t/${s.acme.id}/dev/pay-method`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(b ?? { hash: await authorizationHash(), consent: true }) });
  return { call, repo, payments, tid: s.acme.id };
}


describe("dev pay-method stand-in", () => {
  it("saves a test card the way the real save does: payMethod and the audit event", async () => {
    const { call, repo, payments, tid } = await build();
    const r = await call();
    expect(r.status).toBe(200);
    expect(((await r.json()) as { method: { kind: string; last4: string } }).method).toMatchObject({ kind: "card", last4: "4242" });
    const t = (await repo.getTenant(tid))!;
    expect(t.payMethod).toMatchObject({ id: "pm_card_visa", kind: "card", by: "u1", email: "priya@example.invalid" });
    expect(payments.testCards).toHaveLength(1);
    expect(JSON.stringify(await repo.listAudit(tid))).toContain("billing.method_saved");
  });

  it("refuses a live key, a stale authorization, a missing consent", async () => {
    expect((await (await build({ live: true })).call()).status).toBe(409);
    expect((await (await build()).call({ hash: "old", consent: true })).status).toBe(409);
    expect((await (await build()).call({ hash: await authorizationHash(), consent: false })).status).toBe(400);
  });

  it("isn't there outside a test organization or a machine session, and is the client admin's alone", async () => {
    expect((await (await build({ test: false })).call()).status).toBe(404);
    expect((await (await build({ machine: false })).call()).status).toBe(404);
    expect((await (await build({ operator: true })).call()).status).toBe(403);
    expect((await (await build({ access: "write" })).call()).status).toBe(403);
  });
});


describe("StripePayments.saveTestCard", () => {
  afterEach(() => vi.unstubAllGlobals());
  const by = { id: "u1", name: "P", email: "p@example.invalid", edition: "1", hash: "h" };

  it("confirms a SetupIntent with pm_card_visa, no redirects, then reads it back", async () => {
    const calls: { url: string; method: string; body: string }[] = [];
    vi.stubGlobal("fetch", async (url: string, init: { method: string; body?: URLSearchParams }) => {
      calls.push({ url, method: init.method, body: init.body?.toString() ?? "" });
      const json = url.endsWith("/customers") ? { id: "cus_1" }
        : url.endsWith("/setup_intents") ? { id: "seti_1" }
        : { status: "succeeded", customer: "cus_1", metadata: { tenantId: "t1", by_id: "u1", by_hash: "h" }, payment_method: { id: "pm_1", type: "card", card: { brand: "visa", last4: "4242", exp_month: 12, exp_year: 2034 } } };
      return { ok: true, json: async () => json };
    });
    const m = await new StripePayments("sk_test_x", "whsec").saveTestCard({ tenantId: "t1", orgName: "Acme", by });
    expect(m).toMatchObject({ id: "pm_1", customer: "cus_1", kind: "card", last4: "4242", tenantId: "t1" });
    const si = calls.find((c) => c.url.endsWith("/setup_intents") && c.method === "POST")!;
    expect(si.body).toContain("payment_method=pm_card_visa");
    expect(si.body).toContain("confirm=true");
    expect(si.body).toContain("allow_redirects%5D=never");
  });

  it("is not test mode on a live key, and refuses to run", async () => {
    const live = new StripePayments("sk_live_x", "whsec");
    expect(live.testMode).toBe(false);
    await expect(live.saveTestCard({ tenantId: "t1", orgName: "Acme", by })).rejects.toThrow(/test-mode/);
    expect(new StripePayments("rk_test_x", "whsec").testMode).toBe(true);
  });
});
