// apps/api/src/money-access-consent.test.ts - Both paths back from setup need the original authorization.


import { expect, it } from "vitest";
import { createApp } from "./app.ts";
import { MemoryPayments, MemoryRecords } from "./payments.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { Repo } from "./store/repo.ts";
import { MemoryTable } from "./store/memory.ts";


const operator = "operator@example.invalid";
const cfg = { env: "local" as const, publicUrl: "https://example.invalid", operatorEmails: [operator], devAuth: true };


it.each(["card", "ach"] as const)("never substitutes the returning admin for missing %s consent", async (kind) => {
  const repo = new Repo(new MemoryTable());
  const { acme, raj, harbor } = await seed(repo, operator);
  const payments = new MemoryPayments();
  const app = createApp({
    cfg, repo, payments, records: new MemoryRecords(), directory: new MemoryDirectory(),
    mailer: new MemoryMailer(), storage: new MemoryStorage(), outbox: "worker",
  });
  const request = (suffix: string, body?: unknown) => app.request(`/1NEON/api/t/${acme.id}/billing/method${suffix}`, {
    method: body ? "POST" : "GET", body: JSON.stringify(body),
    headers: { "content-type": "application/json", "x-dev-user": raj.email, "x-1neon": "1" },
  });
  const { authorization } = await (await request("")).json() as { authorization: { hash: string } };
  expect((await request("/setup", { hash: authorization.hash, consent: true })).status).toBe(200);
  const setup = payments.setups[0];
  if (!setup) throw new Error("Missing setup");
  const saved = setup.id;
  const complete = payments.complete(saved, kind);

  payments.methods.set(saved, { ...complete, tenantId: harbor.id });
  expect((await request("/confirm", { saved })).status).toBe(404);
  payments.methods.set(saved, { ...complete, by: undefined });
  const event = await payments.sign({ id: "evt_incomplete", type: "setup_intent.succeeded", data: { object: { object: "setup_intent", id: saved } } });
  const hook = await app.request("/1NEON/api/billing/stripe", { method: "POST", headers: { "stripe-signature": event.header }, body: event.body });
  expect(hook.status).toBe(200);
  expect((await repo.getTenant(acme.id))?.payMethod).toBeUndefined();
  expect((await request("/confirm", { saved })).status).toBe(409);
  expect((await repo.getTenant(acme.id))?.payMethod).toBeUndefined();
  expect((await repo.listAudit(acme.id)).some((e) => e.action === "billing.method_saved")).toBe(false);

  payments.methods.set(saved, complete);
  expect((await request("/confirm", { saved })).status).toBe(200);
  expect((await repo.getTenant(acme.id))?.payMethod).toMatchObject({ by: raj.id, hash: authorization.hash, kind });
});
