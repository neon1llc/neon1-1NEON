// apps/api/src/money-access-credits.test.ts - Personal credit follows the signed-in account across organizations.


import { Credits, MemoryCreditStore, MICRO } from "@neon1llc/credits";
import { expect, it } from "vitest";
import { createApp } from "./app.ts";
import { FakeCheckout } from "./credits-checkout.ts";
import { MemoryPayments } from "./payments.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const operator = "operator@example.invalid";
const cfg = { env: "local" as const, publicUrl: "https://example.invalid", operatorEmails: [operator], devAuth: true };


it.each(["card", "bank"])("keeps simultaneous %s top-ups separate across roles and tenants", async (method) => {
  const repo = new Repo(new MemoryTable());
  const { pradeep, acme, raj, dana, lee, noor } = await seed(repo, operator);
  const m = await repo.getMember(acme.id, dana.id);
  if (!m) throw new Error("Missing editor");
  const viewer = { ...dana, id: "u_viewer", email: "viewer@example.invalid" };
  await repo.createUser(viewer);
  await repo.saveMember({ ...m, userId: viewer.id, email: viewer.email, access: "viewer" }, { create: true });

  const checkout = new FakeCheckout();
  const topUpUrl = "/1NEON/me#credits";
  const ledger = new Credits(new MemoryCreditStore(), { freeMonthly: 750000, freePool: 15000000, enabled: true, topUpUrl });
  const app = createApp({
    cfg, repo, directory: new MemoryDirectory(), storage: new MemoryStorage(), mailer: new MemoryMailer(),
    payments: new MemoryPayments(), credits: { ledger, checkout, topUpUrl }, outbox: "worker",
  });
  const call = (email: string, path: string, body?: unknown) => app.request("/1NEON/api" + path, {
    method: body ? "POST" : "GET", body: JSON.stringify(body),
    headers: { "x-1neon": "1", "content-type": "application/json", ...(email ? { "x-dev-user": email } : {}) },
  });
  for (const path of ["/me/credits", "/me/ai-credit", "/me/credits/quote?dollars=10"]) expect((await call("", path)).status).toBe(401);
  const start = "/me/credits/checkout";
  expect((await call("", start, { method, dollars: 10 })).status).toBe(401);

  const people = [pradeep, raj, dana, viewer, noor, lee];
  await Promise.all(people.map(async ({ email }, i) => {
    const input = { method, dollars: 10 + i };
    expect((await call(email, "/me/credits/quote?dollars=" + input.dollars)).status).toBe(200);
    expect((await call(email, start, { ...input, accountId: acme.id })).status).toBe(400);
    expect((await call(email, start, input)).status).toBe(201);
    // A portal session, even an operator's, is not a payment notification
    expect((await call(email, "/billing/stripe", { type: "checkout.session.completed" })).status).toBe(400);
  }));
  expect(checkout.sessions.size).toBe(people.length);
  for (const session of checkout.sessions.values()) session.status = "paid";
  await Promise.all(people.map(async ({ email, id }, i) => {
    const foreign = people[(i + 1) % people.length];
    if (!foreign) throw new Error("Missing second account");
    for (const path of ["/me/credits", "/me/ai-credit", "/me/credits"]) {
      const response = await call(email, path + "?accountId=" + foreign.id);
      expect(response.status).toBe(200);
      expect(await response.json()).toMatchObject({ paidMicro: (10 + i) * MICRO });
    }
    expect((await ledger.balance(id)).paid).toBe((10 + i) * MICRO);
  }));
});
