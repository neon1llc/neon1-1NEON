// apps/api/src/release-review.test.ts - Who reads account notices, what sign-out-everywhere ends, and the saved card at a purge

import { expect, it } from "vitest";
import { createApp } from "./app.ts";
import { signOutAll } from "./lib/devices.ts";
import { MemoryPayments } from "./payments.ts";
import { PURGE_DRAIN_MS, finishPurge, startPurge } from "./routes/prospects.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo, keys } from "./store/repo.ts";

const OP = "pradeep@neon1.tech";
const setup = async () => {
  const table = new MemoryTable(), repo = new Repo(table), storage = new MemoryStorage(), payments = new MemoryPayments();
  const s = await seed(repo, OP);
  const app = createApp({ cfg: { env: "local", publicUrl: "https://neon1.tech", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage, payments });
  const read = async (as: string, path: string) => (await app.request(`/1NEON/api${path}`, { headers: { "x-1neon": "1", "x-dev-user": as } })).text();
  return { table, repo, storage, payments, s, read };
};

it("shows a colleague's suspension only to that person, admins, and neon1", async () => {
  const { repo, s, read } = await setup();
  const tid = s.acme.id;
  const members = await repo.listMembers(tid);
  const about = members.find((m) => m.email === "priya@harborlineoutfitters.example")!;
  await repo.table.write([repo.auditOp({ tenantId: tid, actorId: "system", action: "account.suspended", target: about.userId, summary: "SUSPENSION-NOTICE" }, new Date().toISOString())]);
  for (const path of [`/t/${tid}/workspace`, `/t/${tid}/activity`, `/t/${tid}/notifications`]) {
    expect(await read("tomas@harborlineoutfitters.example", path)).not.toContain("SUSPENSION-NOTICE");
    expect(await read("priya@harborlineoutfitters.example", path)).toContain("SUSPENSION-NOTICE");
  }
});

it("ends device sessions when signing out everywhere", async () => {
  const { repo } = await setup();
  const ended: string[] = [];
  repo.endSession = async (jti: string) => { ended.push(jti); };
  const key = keys.deviceSession("u1", "d1", "jti1");
  await repo.table.write([{ put: { ...key }, guard: { create: true } }]);
  await signOutAll(repo, "u1", async () => undefined);
  expect(ended).toContain("jti1");
});

it("detaches the saved card when an organization is purged", async () => {
  const { repo, storage, payments, s } = await setup();
  const t = (await repo.getTenant(s.acme.id))!;
  await repo.saveTenant({ ...t, payMethod: { id: "pm_1" } as never, version: t.version + 1 }, t.version);
  const kit = { repo, d: { storage, directory: new MemoryDirectory(), records: { put: async () => undefined }, payments }, cfg: { env: "local", operatorEmails: [OP], phoneHoldKey: "k" } } as never;
  await startPurge(kit, t.id, { request: { note: "asked", by: OP } });
  await finishPurge(kit, t.id, new Date(Date.now() + PURGE_DRAIN_MS + 1000));
  expect(payments.detached).toContain("pm_1");
});
