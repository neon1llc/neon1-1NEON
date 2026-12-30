// apps/api/src/money-clock-deadlines.test.ts - Free-account expiry and inactivity across pauses and holds.


import { Tenant } from "@1neon/domain";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createApp } from "./app.ts";
import type { Deps } from "./lib/kit.ts";
import { activePause, forgetPause, PAUSE_ROW, pauseSpans } from "./lib/pause.ts";
import { sweepArchives } from "./routes/archive.ts";
import { liftDue } from "./routes/clients.ts";
import { finishPurges, PURGE_PK, sweepQuietProspects } from "./routes/prospects.ts";
import { SIGNUP_PK } from "./lib/claim-signup.ts";
import { sweepSignups } from "./routes/signup.ts";
import { sweepDormant } from "./routes/suspensions.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const OP = "operator@example.invalid";
const DAY = 86_400_000;
const start = Date.parse("2027-02-01T15:00:00Z");
const at = (days: number) => new Date(start + days * DAY).toISOString();
const step = (days: number) => vi.setSystemTime(new Date(at(days)));

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  step(0);
  forgetPause();
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
  forgetPause();
});


// An empty organization with one joined admin and no paid work to stop either clock
async function account(free = true) {
  const repo = new Repo(new MemoryTable());
  const { acme, raj } = await seed(repo, OP);
  const member = (await repo.getMember(acme.id, raj.id))!;
  const t = Tenant.parse({
    id: "t_clock", clientId: free ? "NP-9898" : "N1-9898", name: "Clock", slug: "clock",
    status: "active", stages: acme.stages, version: 1, createdAt: at(0), updatedAt: at(0), updatedBy: raj.id,
    prospect: free ? { since: at(0), terms: "1.0" } : undefined,
  });
  await repo.createTenant(t);
  await repo.saveMember({ ...member, tenantId: t.id, joinedAt: at(0), lastSeenAt: at(0) }, { create: true });
  const mailer = new MemoryMailer();
  const d: Deps = {
    cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true },
    repo, directory: new MemoryDirectory(), mailer, storage: new MemoryStorage(),
  };
  const k = { repo, d, cfg: d.cfg };
  const app = createApp(d);
  const call = async (path: string, method: string, data?: unknown, as = OP) => {
    const response = await app.request(`/1NEON/api${path}`, {
      method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as },
      body: data ? JSON.stringify(data) : undefined,
    });
    expect(response.ok, path).toBe(true);
    return JSON.parse(await response.text());
  };
  const tenant = async () => (await repo.getTenant(t.id))!;
  const quiet = async () => sweepQuietProspects(k, new Date(), { only: await tenant() });
  const pause = (on: boolean, until?: string) => call("/platform/pause", "PUT", { on, until });
  const keep = (method = "GET") => call(`/t/${t.id}/keep`, method, undefined, raj.email);
  return { repo, k, mailer, tenant, quiet, pause, keep, call };
}


it.each([[2, 5], [10, 32], [31, 33]])("an early extension keeps every paused day from day %i to %i", async (from, to) => {
  const { keep, pause, quiet, tenant } = await account();
  step(1);
  expect((await keep("POST")).deleteOn).toBe(at(60));
  step(from);
  await pause(true);
  step(to);
  expect(await quiet()).toMatchObject({ paused: true });
  await pause(false);
  const due = 60 + to - from;
  expect((await keep()).deleteOn).toBe(at(due));
  step(due - 10);
  expect((await quiet()).warned).toBe(0);
  step(due - 9);
  expect((await quiet()).warned).toBe(1);
  step(due - 1);
  expect((await quiet()).deleting).toBe(0);
  step(due);
  expect((await quiet()).deleting).toBe(1);
  expect((await tenant()).prospect?.deletingAt).toBe(at(due));
});


it("the deletion job does not start on the original extension date after a three-day pause", async () => {
  const { keep, pause, quiet, tenant } = await account();
  step(1);
  await keep("POST");
  step(2);
  await pause(true, at(5));
  step(51);
  await quiet();
  step(60);
  await quiet();
  expect((await tenant()).prospect?.deletingAt).toBeUndefined();
});


it.each(["hold", "off"])("%s stops inactivity reminders and suspension", async (stop) => {
  const { k, tenant, call, mailer } = await account(false);
  const dormant = async () => sweepDormant(k, new Date(), { only: await tenant() });
  await call(`/orgs/${(await tenant()).id}/${stop}`, "POST", { on: true, note: "Under review" });
  for (const day of [30, 45, 53, 60]) {
    step(day);
    await dormant();
  }
  expect((await tenant()).suspended).toBeUndefined();
  expect(mailer.sent.filter((m) => m.subject.includes("Sign in by"))).toHaveLength(0);
  expect((await tenant()).dormant).toBeUndefined();
});


it("hourly cleanup of an expired pause cannot cancel a new pause", async () => {
  const { repo, k, pause } = await account();
  step(1);
  await pause(true, at(2));
  step(3);
  expect(await activePause(k)).toBeUndefined();
  // Let the operator act after the hourly worker's last read, before any cleanup write
  const get = repo.table.get.bind(repo.table);
  let resumed = false;
  vi.spyOn(repo.table, "get").mockImplementation(async (pk, sk) => {
    const snapshot = await get(pk, sk);
    if (pk === PAUSE_ROW.PK && sk === PAUSE_ROW.SK && !resumed) {
      resumed = true;
      await pause(true);
    }
    return snapshot;
  });
  await liftDue(k);
  if (!resumed) await pause(true);
  step(4);
  expect((await activePause(k))?.at).toBe(at(3));
  expect(await pauseSpans(k, at(4))).toEqual([{ from: at(1), to: at(2) }, { from: at(3), to: at(4) }]);
});


it.each([21, 30])("a pause during the day %i contract check stops notices and deletion", async (day) => {
  const { repo, quiet, pause, tenant } = await account();
  if (day === 30) {
    step(21);
    expect((await quiet()).warned).toBe(1);
  }
  step(day);
  const list = repo.listProjectsWithTrash.bind(repo);
  vi.spyOn(repo, "listProjectsWithTrash").mockImplementationOnce(async (tid) => {
    await pause(true);
    return list(tid);
  });
  expect(await quiet()).toMatchObject({ warned: 0, deleting: 0, failed: 0 });
  expect((await tenant()).prospect?.deletingAt).toBeUndefined();
});


it("a pause during the purge queue read stops quiet deletion until resume", async () => {
  const { repo, k, quiet, pause, tenant } = await account();
  step(21);
  expect((await quiet()).warned).toBe(1);
  step(30);
  expect((await quiet()).deleting).toBe(1);
  step(31);
  const query = repo.table.query.bind(repo.table);
  vi.spyOn(repo.table, "query").mockImplementation(async (pk, prefix, opts) => {
    if (pk === PURGE_PK) {
      vi.mocked(repo.table.query).mockRestore();
      await pause(true);
    }
    return query(pk, prefix, opts);
  });
  expect(await finishPurges(k)).toMatchObject({ deleted: 0, waiting: 1, failed: 0 });
  expect((await tenant()).prospect?.deletingAt).toBe(at(30));
  step(32);
  await pause(false);
  expect((await finishPurges(k)).deleted).toBe(1);
  expect(await tenant()).toBeUndefined();
});


it.each([30, 60])("a pause during the day %i engagement check stops the inactivity pass", async (day) => {
  const { k, repo, tenant, pause, mailer } = await account(false);
  const run = async () => sweepDormant(k, new Date(), { only: await tenant() });
  for (const earlier of [30, 45, 53].filter((d) => d < day)) {
    step(earlier);
    expect((await run()).noticed).toBe(1);
  }
  const sent = mailer.sent.length;
  const list = repo.listProjects.bind(repo);
  vi.spyOn(repo, "listProjects").mockImplementationOnce(async (tid) => {
    await pause(true);
    return list(tid);
  });
  step(day);
  expect(await run()).toMatchObject({ noticed: 0, suspended: 0 });
  expect(mailer.sent).toHaveLength(sent);
  expect((await tenant()).suspended).toBeUndefined();
});


it.each(["off", "suspend"])("a timed %s ends at the requested instant even with a UTC offset", async (action) => {
  const { call, k, tenant } = await account(false);
  // Noon in New York is 17:00 UTC in February
  await call(`/orgs/${(await tenant()).id}/${action}`, "POST", { until: "2027-02-02T12:00:00-05:00" });
  const lift = async () => liftDue(k, new Date(), { only: await tenant() });
  step(1);
  expect((await lift()).lifted).toBe(0);
  vi.setSystemTime(new Date("2027-02-02T16:59:59.999Z"));
  expect((await lift()).lifted).toBe(0);
  vi.setSystemTime(new Date("2027-02-02T17:00:00.000Z"));
  expect((await lift()).lifted).toBe(1);
  expect((await lift()).lifted).toBe(0);
});


it("archive expiry moves by the paused hours and remains restorable if a new pause starts during the scan", async () => {
  const { k, repo, call, tenant, pause } = await account(false);
  const t = await tenant();
  const archive = await call(`/orgs/${t.id}/archive`, "POST", { confirm: t.name, request: "Close the account", days: 3 });
  const run = () => sweepArchives(k, { only: t.id });
  step(1);
  await pause(true, at(2.5));
  step(2);
  expect(await run()).toMatchObject({ purged: 0, paused: true });
  step(3);
  expect((await call("/archives", "GET")).archives).toMatchObject([{ tenantId: t.id, purgeOn: at(4.5) }]);
  expect((await run()).purged).toBe(0);
  step(4.5);
  const query = repo.table.query.bind(repo.table);
  vi.spyOn(repo.table, "query").mockImplementation(async (pk, prefix, opts) => {
    if (pk === "ARCHIVE") {
      vi.mocked(repo.table.query).mockRestore();
      await pause(true);
    }
    return query(pk, prefix, opts);
  });
  expect(await run()).toMatchObject({ purged: 0, failed: 0 });
  expect((await tenant()).deletingAt).toBeUndefined();
  await pause(false);
  await call(`/archives/${t.id}/${archive.stamp}/restore`, "POST", {});
  expect((await tenant()).status).toBe("active");
});


it("unconfirmed sign-up removal waits through a pause during directory lookup", async () => {
  const { k, repo, pause } = await account();
  const email = "pending@example.invalid";
  const directory = new MemoryDirectory();
  await directory.ensureUser(email);
  const run = () => sweepSignups({ repo, d: { ...k.d, directory } });
  await repo.table.write([{ put: { PK: SIGNUP_PK, SK: email, at: at(0), made: true }, guard: { create: true } }]);
  step(0.5);
  await pause(true, at(1));
  step(1.5);
  expect((await run()).removed).toBe(0);
  step(1.6);
  const find = repo.userIdForEmail.bind(repo);
  vi.spyOn(repo, "userIdForEmail").mockImplementationOnce(async (address) => {
    await pause(true);
    return find(address);
  });
  expect((await run()).removed).toBe(0);
  expect(directory.users.has(email)).toBe(true);
  expect(await repo.table.get(SIGNUP_PK, email)).toBeDefined();
  step(2);
  await pause(false);
  expect((await run()).removed).toBe(1);
  expect(directory.users.has(email)).toBe(false);
  expect(await repo.table.get(SIGNUP_PK, email)).toBeUndefined();
});
