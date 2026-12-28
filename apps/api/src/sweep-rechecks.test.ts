// apps/api/src/sweep-rechecks.test.ts - The timed passes act on rows as they are now, not on a stale list:
// an archive restored as its purge runs, a request edited as it comes due, and a lagging organization index.

import { stagesFor } from "@1neon/domain";
import { beforeEach, describe, expect, it } from "vitest";
import { sweepArchives, resetOrg, archiveOrg, restoreArchive } from "./routes/archive.ts";
import { oncePerMail } from "./lib/reply.ts";
import { sweepRequests } from "./routes/requests.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";
import type { Row } from "./store/types.ts";


// An eventual read can return what was there before: hold a snapshot and serve it to eventual queries only
class LaggingTable extends MemoryTable {
  stale = new Map<string, Row[]>();
  async lag(pk: string) { this.stale.set(pk, await super.query(pk)); }
  override async query(pk: string, prefix = "", opts: { limit?: number; reverse?: boolean; eventual?: boolean } = {}) {
    const old = opts.eventual ? this.stale.get(pk) : undefined;
    return old ? old.filter((r) => r.SK.startsWith(prefix)) : super.query(pk, prefix, opts);
  }
}

const OP = "pradeep@neon1.tech";
const DAY = 86_400_000;
let table: LaggingTable;
let repo: Repo;
let storage: MemoryStorage;
let removed: string[];
let s: Awaited<ReturnType<typeof seed>>;

beforeEach(async () => {
  table = new LaggingTable();
  repo = new Repo(table);
  storage = new MemoryStorage();
  removed = [];
  const remove = storage.remove.bind(storage);
  storage.remove = async (key: string) => { removed.push(key); await remove(key); };
  s = await seed(repo, OP);
  const t = (await repo.getTenant(s.acme.id))!;
  await repo.saveTenant({ ...t, test: true, version: t.version + 1 }, t.version);
});

const kit = () => ({ repo, d: { storage, directory: new MemoryDirectory() }, cfg: { env: "local", operatorEmails: [OP] } }) as never;
const later = () => new Date(Date.now() + 2 * DAY);
const org = async () => (await repo.getTenant(s.acme.id))!;
const reset = async () => {
  const project = (await repo.listProjects(s.acme.id))[0]!;
  await table.write([{ put: { PK: `T#${s.acme.id}#P#${project.id}`, SK: "DOC#d1", id: "d1", key: "files/d1" }, guard: { always: true } }]);
  return resetOrg(kit(), await org(), "u_op", { days: 1, keep: { people: false, settings: false, files: false } });
};

describe("archive purge", () => {
  it("leaves a reset restored before the pass alone, though the list still shows it", async () => {
    const a = await reset();
    await table.lag("ARCHIVE");
    await restoreArchive(kit(), a.tenantId, a.stamp, "u_op");
    expect(await sweepArchives(kit(), { at: later() })).toMatchObject({ purged: 0, failed: 0 });
    expect(removed).toEqual([]);
    expect(await table.query("DELETED")).toEqual([]);
  });

  it("refuses a restore once the purge has begun on a reset's files", async () => {
    const a = await reset();
    let restore: unknown;
    const remove = storage.remove;
    storage.remove = async (key) => { restore = await restoreArchive(kit(), a.tenantId, a.stamp, "u_op").then(() => "restored", (e: { status: number }) => e.status); await remove(key); };
    expect(await sweepArchives(kit(), { at: later() })).toMatchObject({ purged: 1 });
    expect(restore).toBe(409);
    expect(await table.query("ARCHIVE#CLAIM")).toEqual([]);
  });

  it("finishes a purge cut short, which no restore can undo", async () => {
    const a = await reset();
    const remove = storage.remove;
    storage.remove = async () => { throw new Error("storage down"); };
    expect(await sweepArchives(kit(), { at: later() })).toMatchObject({ failed: 1 });
    await expect(restoreArchive(kit(), a.tenantId, a.stamp, "u_op")).rejects.toMatchObject({ status: 409 });
    storage.remove = remove;
    expect(await sweepArchives(kit(), { at: later() })).toMatchObject({ purged: 1 });
    expect(removed).toEqual(["files/d1"]);
  });

  it("waits while a restore is under way or was cut short", async () => {
    const a = await reset();
    await table.write([{ put: { PK: "ARCHIVE#CLAIM", SK: `${a.tenantId}#${a.stamp}`, by: "restore" }, guard: { create: true } }]);
    expect(await sweepArchives(kit(), { at: later() })).toMatchObject({ purged: 0 });
    expect(removed).toEqual([]);
    await restoreArchive(kit(), a.tenantId, a.stamp, "u_op");
    expect(await table.query("ARCHIVE#CLAIM")).toEqual([]);
  });

  it("leaves an organization restorable when its deletion can't start", async () => {
    const a = await archiveOrg(kit(), await org(), "u_op", { days: 1 });
    const write = table.write.bind(table);
    table.write = async (ops) => {
      if (ops.some((o) => "put" in o && o.put.PK === "PURGE")) throw new Error("busy");
      return write(ops);
    };
    expect(await sweepArchives(kit(), { at: later() })).toMatchObject({ failed: 1 });
    await restoreArchive(kit(), a.tenantId, a.stamp, "u_op");
    expect((await org()).status).toBe("active");
  });

  it("still purges after a restore that changed nothing", async () => {
    const a = await archiveOrg(kit(), await org(), "u_op", { days: 1 });
    const write = table.write.bind(table);
    table.write = async (ops) => {
      if (ops.some((o) => "put" in o && o.put.SK === "META")) throw new Error("busy");
      return write(ops);
    };
    await expect(restoreArchive(kit(), a.tenantId, a.stamp, "u_op")).rejects.toThrow("busy");
    table.write = write;
    expect(await sweepArchives(kit(), { at: later() })).toMatchObject({ purged: 1 });
  });

  it("keeps the files of a reset cut short before its records were cleared", async () => {
    const write = table.write.bind(table);
    table.write = async (ops) => {
      if (ops.some((o) => "delete" in o && o.delete.SK === "DOC#d1")) throw new Error("cut short");
      return write(ops);
    };
    await expect(reset()).rejects.toThrow("cut short");
    table.write = write;
    expect(await sweepArchives(kit(), { at: later() })).toMatchObject({ purged: 0, failed: 0 });
    expect(await table.query("ARCHIVE")).toMatchObject([{ state: "copying" }]);
    expect(removed).toEqual([]);
  });

  it("never starts deleting an organization restored mid-pass", async () => {
    const a = await archiveOrg(kit(), await org(), "u_op", { days: 1 });
    let restore: unknown;
    const get = repo.getTenant.bind(repo);
    let calls = 0;
    repo.getTenant = async (tid) => {
      const t = await get(tid);
      if (++calls === 2) { repo.getTenant = get; restore = await restoreArchive(kit(), a.tenantId, a.stamp, "u_op").then(() => "restored", (e: { status: number }) => e.status); }
      return t;
    };
    await sweepArchives(kit(), { at: later() });
    expect(restore).toBe(409);
  });
});

describe("an assessment request edited as it comes due", () => {
  it("waits its new half hour and goes once", async () => {
    const mailer = new MemoryMailer();
    const cfg = { env: "local" as const, publicUrl: "https://neon1.tech", operatorEmails: [OP] };
    const k = { repo, d: { mailer }, cfg } as never;
    const t = await org();
    await repo.saveTenant({ ...t, test: false, version: t.version + 1 }, t.version);
    const project = { ...(await repo.listProjects(t.id))[0]!, id: "p_new", key: "NEW-9", stageId: stagesFor(t, undefined)[0]!.id };
    await table.write([{ put: { PK: `T#${t.id}`, SK: "PROJ#p_new", ...project }, guard: { create: true } }]);
    const user = (await repo.listMembers(t.id))[0]!.userId;
    const t0 = Date.now();
    const save = async (version: number, dueAt: string) => table.write([
      { put: { PK: `T#${t.id}`, SK: "REQUEST#assessment", note: `v${version}`, projects: [project.key], by: user, editedAt: new Date(t0 + version).toISOString(), state: "waiting", dueAt, version }, guard: { always: true } },
      { put: { PK: "REQUEST#PENDING", SK: t.id, dueAt, version }, guard: { always: true } },
    ]);
    await save(1, new Date(t0 - 1000).toISOString());
    await table.lag("REQUEST#PENDING");
    await save(2, new Date(t0 + 30 * 60_000).toISOString());
    expect(await sweepRequests(k, { at: new Date(t0) })).toMatchObject({ sent: 0 });
    expect(mailer.sent).toEqual([]);
    table.stale.clear();
    expect(await sweepRequests(k, { at: new Date(t0 + 31 * 60_000) })).toMatchObject({ sent: 1 });
    expect(await sweepRequests(k, { at: new Date(t0 + 120 * 60_000) })).toMatchObject({ sent: 0 });
  });
});

describe("the organization index", () => {
  it("is read again, organization by organization, before a pass acts", async () => {
    const listed = await repo.listTenants();
    const t = await org();
    await repo.saveTenant({ ...t, status: "archived", version: t.version + 1 }, t.version);
    repo.listTenants = async () => [...listed, { ...listed[0]!, id: "t_gone" }];
    const seen = [];
    for await (const x of repo.eachTenant()) seen.push([x.id, x.status]);
    expect(seen).toContainEqual([t.id, "archived"]);
    expect(seen.map(([id]) => id)).not.toContain("t_gone");
  });
});

describe("an emailed reply run twice", () => {
  it("posts once, and again only when the first try failed", async () => {
    let posts = 0;
    const post = async () => { posts++; return { posted: true }; };
    await expect(oncePerMail(repo, "m1", async () => { throw new Error("down"); })).rejects.toThrow("down");
    await oncePerMail(repo, "m1", post);
    expect(await oncePerMail(repo, "m1", post)).toEqual({ posted: false, reason: "duplicate" });
    expect(posts).toBe(1);
  });
});

describe("a pass that hits one bad organization", () => {
  it("still reads the others", async () => {
    const all = await repo.listTenants();
    const get = repo.getTenant.bind(repo);
    repo.getTenant = async (tid) => { if (tid === all[0]!.id) throw new Error("throttled"); return get(tid); };
    const seen = [];
    for await (const t of repo.eachTenant()) seen.push(t.id);
    expect(seen).toEqual(all.slice(1).map((t) => t.id));
  });
});
