// apps/api/src/release-access.test.ts - Who reads account notices, what sign-out-everywhere ends, and the saved card, and the first overdue reminders

import { expect, it } from "vitest";
import { createApp } from "./app.ts";
import { signOutAll } from "./lib/devices.ts";
import { MemoryPayments } from "./payments.ts";
import { PURGE_DRAIN_MS, finishPurge, startPurge } from "./routes/prospects.ts";
import { OVERDUE_REMINDERS_FROM, sweepOverdueInvoices } from "./routes/reminders.ts";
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

const TOMAS = "tomas@harborlineoutfitters.example", PRIYA = "priya@harborlineoutfitters.example";

it("tells only the person and those who manage people about a suspension or a turned-off account", async () => {
  const { repo, s, read } = await setup();
  const tid = s.acme.id;
  const m = (await repo.listMembers(tid)).find((x) => x.email === PRIYA)!;
  const at = "2026-12-01T00:00:00.000Z";
  await repo.table.write([repo.memberOp({ ...m, suspended: { at, by: "system" } as never, version: m.version + 1 }, { version: m.version })]);
  const about = async (as: string) => (JSON.parse(await read(as, `/t/${tid}/members`)) as { email: string; suspended?: unknown }[]).find((x) => x.email === PRIYA)!;
  expect(await about(TOMAS)).not.toHaveProperty("suspended");
  expect(await about(PRIYA)).toHaveProperty("suspended");
  expect(await about(OP)).toHaveProperty("suspended");
});

it("shows the saved payment method only to those who can pay", async () => {
  const { repo, s, read } = await setup();
  const t = (await repo.getTenant(s.acme.id))!;
  await repo.saveTenant({ ...t, payMethod: { id: "pm_shown", kind: "card", last4: "4242", name: "Visa", at: "2026-12-01T00:00:00.000Z", edition: "1" } as never, version: t.version + 1 }, t.version);
  expect(await read(TOMAS, `/t/${t.id}`)).not.toContain("pm_shown");
  expect(await read(TOMAS, `/t/${t.id}/billing/method`)).not.toContain("4242");
  expect(await read(PRIYA, `/t/${t.id}/billing/method`)).toContain("4242");
});

it("tells neon1 when a purge can't detach the saved card", async () => {
  const { repo, storage, payments, s } = await setup();
  const t = (await repo.getTenant(s.acme.id))!;
  await repo.saveTenant({ ...t, payMethod: { id: "pm_stuck" } as never, version: t.version + 1 }, t.version);
  payments.detach = async () => { throw new Error("stripe is down"); };
  const mailer = new MemoryMailer();
  const kit = { repo, d: { storage, mailer, directory: new MemoryDirectory(), records: { put: async () => undefined }, payments }, cfg: { env: "local", operatorEmails: [OP], phoneHoldKey: "k" } } as never;
  await startPurge(kit, t.id, { request: { note: "asked", by: OP } });
  await finishPurge(kit, t.id, new Date(Date.now() + PURGE_DRAIN_MS + 1000));
  expect(mailer.sent.map((m) => m.text).join()).toContain("pm_stuck");
});

it("sends no overdue reminder for what was due before reminders began", async () => {
  const { repo, s } = await setup();
  const tid = s.acme.id;
  const p = (await repo.listProjects(tid))[0]!;
  const invoice = (id: string, dueDate: string) => ({ put: { PK: `T#${tid}#P#${p.id}`, SK: `ITEM#${id}`, type: "item", id, tenantId: tid, projectId: p.id, kind: "invoice", status: "issued", title: id, version: 1, createdAt: "2026-12-01T00:00:00.000Z", fields: { type: "final", number: id, dueDate, issuedAt: "2026-12-01T00:00:00.000Z", lines: [{ text: "Work", qty: 1, unitCents: 5000 }], taxCents: 0 } }, guard: { create: true as const } });
  await repo.table.write([invoice("old-one", "2026-12-01"), invoice("new-one", OVERDUE_REMINDERS_FROM)]);
  await sweepOverdueInvoices({ repo }, new Date("2027-01-12T16:00:00.000Z"), { only: (await repo.getTenant(tid))! });
  expect(await repo.table.get(`T#${tid}`, "REMIND#inv#old-one")).toBeUndefined();
  expect(await repo.table.get(`T#${tid}`, "REMIND#inv#new-one")).toBeTruthy();
});
