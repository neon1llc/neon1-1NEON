// apps/api/src/archive.test.ts - Archive before purge: Delete and Reset by super, Restore, the days allowed,
// the legal hold, and the minute pass that purges archives whose days are up (routes/archive.ts).

import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import { PURGE_DRAIN_MS, finishPurge, startPurge } from "./routes/prospects.ts";
import { archiveOrg, sweepArchives, sweepTestOrgs } from "./routes/archive.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const OP = "pradeep@neon1.tech";
const ADMIN = "priya@harborlineoutfitters.example";
let table: MemoryTable;
let repo: Repo;
let storage: MemoryStorage;
let s: Awaited<ReturnType<typeof seed>>;
let copies: string[];

beforeEach(async () => {
  table = new MemoryTable();
  repo = new Repo(table);
  storage = new MemoryStorage();
  s = await seed(repo, OP);
  copies = [];
});

const records = { put: async (key: string) => { copies.push(key); } };
const deps = () => ({ cfg: { env: "local" as const, publicUrl: "https://neon1.tech", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage, records });
const kit = () => ({ repo, d: { storage, directory: new MemoryDirectory(), records }, cfg: { env: "local", operatorEmails: [OP], phoneHoldKey: "k" } }) as never;
const call = async (as: string, path: string, body?: unknown) => {
  const r = await createApp(deps()).request(`/1NEON/api${path}`, { method: body === undefined ? "GET" : "POST", headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  return { status: r.status, json: (await r.json().catch(() => ({}))) as Record<string, unknown> };
};
const DAY = 86_400_000;
const asTest = async (tid: string) => {
  const t = (await repo.getTenant(tid))!;
  await repo.saveTenant({ ...t, test: true, version: t.version + 1 }, t.version);
};


describe("Delete archives first", () => {
  it("shuts its people out, restores, and purges only once its days are up", async () => {
    const t = (await repo.getTenant(s.acme.id))!;
    expect((await call(ADMIN, `/t/${t.id}`)).status).toBe(200);
    expect((await call(ADMIN, `/orgs/${t.id}/archive`, { confirm: t.name, request: "Priya asked by email", days: 3 })).status).toBe(403);
    const made = await call(OP, `/orgs/${t.id}/archive`, { confirm: t.name, request: "Priya asked by email on Dec 21", days: 3 });
    expect(made.status).toBe(201);
    expect((await call(ADMIN, `/t/${t.id}`)).status).toBe(403);
    expect((await call(OP, "/archives")).json.archives).toMatchObject([{ tenantId: t.id, kind: "delete" }]);
    // Restored: open again, nothing lost
    const stamp = String(made.json.stamp);
    expect((await call(OP, `/archives/${t.id}/${stamp}/restore`, {})).status).toBe(200);
    expect((await call(ADMIN, `/t/${t.id}`)).status).toBe(200);
    expect(await table.query("ARCHIVE")).toEqual([]);
    // Archived again, then the days run out: the two-step purge takes it from there
    await call(OP, `/orgs/${t.id}/archive`, { confirm: t.name, request: "Priya asked again", days: 3 });
    const early = await sweepArchives(kit(), { at: new Date(Date.now() + 2 * DAY) });
    expect(early.purged).toBe(0);
    const at = new Date(Date.now() + 3 * DAY + 1000);
    expect((await sweepArchives(kit(), { at })).purged).toBe(1);
    expect((await repo.getTenant(t.id))!.deletingAt).toBeTruthy();
    expect(await finishPurge(kit(), t.id, new Date(at.getTime() + PURGE_DRAIN_MS + 1))).toEqual({ deleted: true });
    expect(copies).toEqual([`deleted/${t.id}/records.json`]);
    expect(await table.get("DELETED", t.id)).toMatchObject({ reason: "request", request: { note: "Priya asked again" } });
  });

  it("keeps a real organization to 30 days with who asked; a test organization to 90", async () => {
    const t = (await repo.getTenant(s.acme.id))!;
    expect((await call(OP, `/orgs/${t.id}/archive`, { confirm: t.name, request: "asked", days: 31 })).status).toBe(400);
    expect((await call(OP, `/orgs/${t.id}/archive`, { confirm: t.name, days: 14 })).status).toBe(400);
    expect((await call(OP, `/orgs/${t.id}/archive`, { confirm: "Harbor", request: "Priya asked", days: 14 })).status).toBe(400);
    await asTest(t.id);
    expect((await call(OP, `/orgs/${t.id}/archive`, { confirm: t.name, days: 90 })).status).toBe(201);
    const own = (await repo.listTenants()).find((x) => x.slug === "neon1")!;
    expect((await call(OP, `/orgs/${own.id}/archive`, { confirm: own.name, request: "never", days: 1 })).status).toBe(409);
  });

  it("waits out a legal hold, and refuses new archives while it stands", async () => {
    const t = (await repo.getTenant(s.acme.id))!;
    await call(OP, `/orgs/${t.id}/archive`, { confirm: t.name, request: "Priya asked by email", days: 0 });
    expect((await call(OP, `/orgs/${t.id}/hold`, { on: true, note: "Records request from counsel" })).status).toBe(200);
    expect(await sweepArchives(kit(), { at: new Date(Date.now() + DAY) })).toMatchObject({ purged: 0, held: 1 });
    expect((await repo.getTenant(t.id))!.deletingAt).toBeUndefined();
    const other = (await repo.getTenant(s.harbor.id))!;
    await call(OP, `/orgs/${other.id}/hold`, { on: true, note: "Records request from counsel" });
    expect((await call(OP, `/orgs/${other.id}/reset`, { confirm: other.name, request: "asked in writing", days: 5 })).status).toBe(409);
    await call(OP, `/orgs/${t.id}/hold`, { on: false });
    expect((await sweepArchives(kit(), { at: new Date(Date.now() + DAY) })).purged).toBe(1);
  });
});


describe("Reset", () => {
  it("clears everything but the organization itself, and undoes it", async () => {
    const tid = s.acme.id;
    await asTest(tid);
    const t = (await repo.getTenant(tid))!;
    const projects = (await repo.listProjectsWithTrash(tid)).length;
    expect(projects).toBeGreaterThan(0);
    const people = (await repo.listMembers(tid)).length;
    const r = await call(OP, `/orgs/${tid}/reset`, { confirm: t.name, days: 7 });
    expect(r.status).toBe(201);
    expect(await repo.listProjectsWithTrash(tid)).toEqual([]);
    expect((await repo.listMembers(tid)).filter((m) => m.email !== OP)).toEqual([]);
    const after = (await repo.getTenant(tid))!;
    expect(after.status).toBe("active");
    expect(after.clientId).toBe(t.clientId);
    expect(after.workflows).toBeUndefined();
    expect((await call(ADMIN, `/t/${tid}`)).status).toBe(404);
    // Undone: every cleared record is back
    expect((await call(OP, `/archives/${tid}/${String(r.json.stamp)}/restore`, {})).json).toMatchObject({ skipped: 0 });
    expect((await repo.listProjectsWithTrash(tid)).length).toBe(projects);
    expect((await repo.listMembers(tid)).length).toBe(people);
    expect((await call(ADMIN, `/t/${tid}`)).status).toBe(200);
  });

  it("keeps people when asked, needs a real client's written request, and purges the copy when due", async () => {
    const t = (await repo.getTenant(s.acme.id))!;
    expect((await call(OP, `/orgs/${t.id}/reset`, { confirm: t.name, days: 7, keep: { people: true } })).status).toBe(400);
    const r = await call(OP, `/orgs/${t.id}/reset`, { confirm: t.name, request: "Priya's email of Dec 21 asking for a fresh start", days: 7, keep: { people: true } });
    expect(r.status).toBe(201);
    expect(copies).toEqual([`reset/${t.id}/${String(r.json.stamp)}/records.json`]);
    expect((await call(ADMIN, `/t/${t.id}`)).status).toBe(200);
    expect(await repo.listProjectsWithTrash(t.id)).toEqual([]);
    expect((await sweepArchives(kit(), { at: new Date(Date.now() + 8 * DAY) })).purged).toBe(1);
    expect(await table.query(`ARCHIVE#${t.id}#${String(r.json.stamp)}`)).toEqual([]);
    expect(await table.get("DELETED", `${t.id}#reset#${String(r.json.stamp)}`)).toMatchObject({ reason: "reset" });
    // The audit trail of a real organization stays, with the reset in it
    expect((await repo.listAudit(t.id, 50)).some((e) => e.action === "org.reset")).toBe(true);
  });
});


describe("test organizations past their time", () => {
  it("archives a machine-made test organization once its time is up, and leaves the rest alone", async () => {
    const { sweepTestOrgs, TEST_ORG_DAYS } = await import("./routes/archive.ts");
    const t = (await repo.getTenant(s.acme.id))!;
    await repo.saveTenant({ ...t, test: true, testUntil: new Date(Date.now() + DAY).toISOString(), version: t.version + 1 }, t.version);
    // Not yet due, and a real organization or a test one with no time set never is
    expect(await sweepTestOrgs(kit())).toEqual({ archived: 0 });
    expect(await sweepTestOrgs(kit(), { at: new Date(Date.now() + 2 * DAY) })).toEqual({ archived: 1 });
    const after = (await repo.getTenant(s.acme.id))!;
    expect(after.status).toBe("archived");
    expect(Date.parse(after.archive!.purgeOn) - Date.now()).toBeGreaterThan((TEST_ORG_DAYS - 1) * DAY);
    expect((await repo.listTenants()).filter((x) => x.status === "archived")).toHaveLength(1);
    // Already archived: a second pass does nothing
    expect(await sweepTestOrgs(kit(), { at: new Date(Date.now() + 2 * DAY) })).toEqual({ archived: 0 });
  });
});


describe("showcase organizations", () => {
  const archivedTest = async (tid: string) => {
    await asTest(tid);
    const t = (await repo.getTenant(tid))!;
    await archiveOrg(kit(), t, "system", { days: 7 });
  };

  it("are restored and kept: not expired, purged, deleted, or reset, while other copies expire", async () => {
    const { pinStanding } = await import("./cases/standing.ts");
    const tid = s.acme.id;
    await asTest(tid);
    const out = (await repo.getTenant(tid))!;
    await repo.saveTenant({ ...out, neon1Out: { at: new Date().toISOString(), by: "system", name: "Priya" }, version: out.version + 1 }, out.version);
    await archivedTest(tid);
    const t = (await repo.getTenant(tid))!;
    await asTest(s.harbor.id);
    // Another copy of the same case, open and with no time set
    const h = (await repo.getTenant(s.harbor.id))!;
    await repo.saveTenant({ ...h, name: `${t.name} (replay b1)`, version: h.version + 1 }, h.version);
    const picks = [{ case: "BLK-E01", tenantId: tid, name: t.name }];
    expect(await pinStanding(kit(), picks, { since: "2000-01-01" })).toMatchObject({ pinned: ["BLK-E01"], restored: ["BLK-E01"], expiring: [h.id] });
    expect((await repo.getTenant(tid))!.standing).toBeUndefined();
    await pinStanding(kit(), picks, { apply: true, since: "2000-01-01" });
    expect(await repo.getTenant(tid)).toMatchObject({ status: "active", standing: "BLK-E01" });
    expect((await repo.getTenant(tid))!.neon1Out).toBeUndefined();
    expect((await call(OP, `/t/${tid}`)).status).toBe(200);

    const later = new Date(Date.now() + 30 * DAY);
    expect(await sweepTestOrgs(kit(), { at: later })).toEqual({ archived: 1 });
    expect((await repo.getTenant(tid))!.status).toBe("active");
    expect((await repo.getTenant(s.harbor.id))!.status).toBe("archived");
    for (const path of ["archive", "reset"]) expect((await call(OP, `/orgs/${tid}/${path}`, { confirm: t.name, days: 0 })).status).toBe(409);
    // Even one already archived is never purged
    const kept = (await repo.getTenant(tid))!;
    await archiveOrg(kit(), kept, "system", { days: 0 });
    expect(await sweepArchives(kit(), { at: later, only: tid })).toMatchObject({ purged: 0, held: 1 });
    await expect(startPurge(kit(), tid, { request: { note: "test", by: "system" } })).rejects.toThrow("showcase");
  });

  it("are left alone by the real-time passes, and run on their own test clock", async () => {
    const { liftDue } = await import("./routes/clients.ts");
    const tid = s.acme.id;
    await asTest(tid);
    const t = (await repo.getTenant(tid))!;
    await repo.saveTenant({ ...t, standing: "BLK-E01", off: { at: new Date().toISOString(), by: "system", until: new Date(Date.now() + DAY).toISOString() }, version: t.version + 1 }, t.version);
    const later = new Date(Date.now() + 2 * DAY);
    expect(await liftDue({ repo }, later)).toMatchObject({ lifted: 0 });
    expect((await repo.getTenant(tid))!.off).toBeTruthy();
    expect(await liftDue({ repo }, later, { only: (await repo.getTenant(tid))! })).toMatchObject({ lifted: 1 });
  });
});
