// apps/api/src/data-deletion.test.ts - What deleting a free account removes from the global rows, the number it
// holds, and super's deletion of a client on request.

import { forgetKey } from "./lib/passforget.ts";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import { PURGE_DRAIN_MS, dropExpiredPhoneHolds, finishPurge, finishPurges, startPurge } from "./routes/prospects.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { keys, Repo } from "./store/repo.ts";
import { outboxOp } from "./outbox.ts";
import { phoneDigest } from "./sms.ts";


const KEY = "test-hold-key";
const OP = "pradeep@neon1.tech";
const ADMIN = "priya@harborlineoutfitters.example";
let table: MemoryTable;
let repo: Repo;
let s: Awaited<ReturnType<typeof seed>>;
let copies: { key: string; record: unknown }[];
let broken: boolean;


beforeEach(async () => {
  table = new MemoryTable();
  repo = new Repo(table);
  s = await seed(repo, OP);
  copies = [];
  broken = false;
});


const records = { put: async (key: string, record: unknown) => { if (broken) throw new Error("down"); copies.push({ key, record }); } };
const kit = () => ({ repo, d: { storage: new MemoryStorage(), directory: new MemoryDirectory(), records }, cfg: { env: "local", operatorEmails: [OP], phoneHoldKey: KEY } }) as never;
const later = (at: Date) => new Date(at.getTime() + PURGE_DRAIN_MS + 1);


describe("deleting a free account", () => {
  it("removes sign-in rows and queued notices, and holds the confirmed number for 30 days as a keyed identifier", async () => {
    const tid = s.calder.id;
    const uid = s.noor.id;
    await repo.linkSubject("sub-noor", uid);
    await repo.saveSession("jti-noor", uid, false);
    const user = (await repo.getUser(uid))!;
    await table.write([repo.userOp({ ...user, smsPhone: "+12125550100", smsVerifiedAt: new Date().toISOString(), smsPendingPhone: "+12125550111", version: user.version + 1 }, user.version)]);
    await table.write([{ put: { ...keys.smsOwner("+12125550111"), type: "sms-owner", userId: uid, version: 1 }, guard: { create: true } }]);
    await table.increment("SMSPHONE#+12125550100", "HOUR#1", 1, Math.floor(Date.now() / 1000) + 3600);
    await repo.securityEvent(uid, "passkey.added", "A passkey was added");
    await table.write([{ put: { ...forgetKey(uid), id: "pf1", email: user.email, version: 1 }, guard: { create: true } }]);
    await table.write([{ put: { ...keys.smsOwner("+12125550100"), type: "sms-owner", userId: uid, version: 1 }, guard: { create: true } }]);
    await table.write([outboxOp("S#test#1", { kind: "sms-confirmed", userId: uid, to: "+12125550100", verifiedAt: new Date().toISOString() })]);
    await table.write([{ put: { PK: "REQUEST#PENDING", SK: tid, dueAt: new Date().toISOString() }, guard: { always: true } }]);
    const at = new Date();
    await startPurge(kit(), tid, { at });
    expect(await finishPurge(kit(), tid, later(at))).toEqual({ deleted: true });
    expect(await repo.userIdForSubject("sub-noor")).toBeUndefined();
    expect(await repo.getSession("jti-noor")).toBeFalsy();
    expect((await table.query("OUTBOX")).filter((r) => (r.payload as { userId?: string }).userId === uid)).toEqual([]);
    expect(await table.get("REQUEST#PENDING", tid)).toBeUndefined();
    // No row keeps either number: the confirmed one is held only as a keyed identifier, the unconfirmed one not at all
    expect(await table.query("SMSPHONE#+12125550100")).toEqual([]);
    expect(await table.query("SMSPHONE#+12125550111")).toEqual([]);
    const holds = await table.query("PHONEHOLD");
    expect(holds.map((h) => h.SK)).toEqual([await phoneDigest(KEY, "+12125550100")]);
    expect(JSON.stringify(holds)).not.toContain("2125550100");
    expect(Number(holds[0]!.ttl)).toBe(Math.floor(later(at).getTime() / 1000) + 30 * 86_400);
    expect(await repo.listSecurityEvents(uid)).toEqual([]);
    expect(await table.query("PASSFORGET")).toEqual([]);
    expect(await dropExpiredPhoneHolds({ repo }, new Date(later(at).getTime() + 29 * 86_400_000))).toBe(0);
    expect(await dropExpiredPhoneHolds({ repo }, new Date(later(at).getTime() + 31 * 86_400_000))).toBe(1);
    expect(await table.query("PHONEHOLD")).toEqual([]);
  });
});


describe("someone who last signed in before their links were listed", () => {
  const withAccount = async () => {
    const directory = new MemoryDirectory(), uid = s.noor.id, { email } = (await repo.getUser(uid))!;
    directory.users.add(email);
    directory.subjects.set("sub-old", email);
    await repo.linkSubject("sub-old", uid);
    await table.write([{ delete: keys.subjectRef(uid, "sub-old") }]);
    return { directory, uid, email, k: { ...(kit() as object), d: { storage: new MemoryStorage(), directory, records } } as never };
  };

  it("loses the link with the account, also when a pass stops after the account went", async () => {
    const { directory, email, k } = await withAccount(), tid = s.calder.id, at = new Date();
    await startPurge(k, tid, { at });
    const write = table.write.bind(table);
    vi.spyOn(table, "write").mockImplementation(async (ops) => { if (!directory.users.has(email)) throw new Error("busy"); return write(ops); });
    await expect(finishPurge(k, tid, later(at))).rejects.toThrow("busy");
    vi.restoreAllMocks();
    expect(directory.users.has(email)).toBe(false);
    expect(await repo.userIdForSubject("sub-old")).toBe(s.noor.id);
    expect(await finishPurge(k, tid, later(at))).toEqual({ deleted: true });
    expect(await repo.userIdForSubject("sub-old")).toBeUndefined();
  });

  it("keeps the account while its link can't be looked up, and never takes someone else's link", async () => {
    const { directory, email, k } = await withAccount(), tid = s.calder.id, at = new Date();
    await startPurge(k, tid, { at });
    const look = directory.subjectOf.bind(directory);
    directory.subjectOf = async () => { throw new Error("TooManyRequests"); };
    await expect(finishPurge(k, tid, later(at))).rejects.toThrow();
    expect(directory.users.has(email)).toBe(true);
    directory.subjectOf = look;
    await table.write([{ put: { ...keys.subject("sub-old"), userId: s.pradeep.id }, guard: { always: true } }]);
    expect(await finishPurge(k, tid, later(at))).toEqual({ deleted: true });
    expect(await repo.userIdForSubject("sub-old")).toBe(s.pradeep.id);
  });

  it("has a script for links left behind earlier, which touches no one who is still here", async () => {
    const { clearLeftLinks } = await import(new URL("../../../scripts/clear-left-links.mjs", import.meta.url).href);
    await repo.linkSubject("sub-noor", s.noor.id);
    await repo.linkSubject("sub-gone", "u_gone");
    const store = {
      links: async () => Promise.all(["sub-noor", "sub-gone"].map((sub) => table.get(keys.subject(sub).PK, "USER"))).then((r) => r.filter(Boolean)),
      person: (id: string) => repo.getUser(id),
      remove: ({ PK, SK }: { PK: string; SK: string }) => table.write([{ delete: { PK, SK } }]),
    };
    expect(await clearLeftLinks(store)).toBe(1);
    expect(await repo.userIdForSubject("sub-gone")).toBe("u_gone");
    expect(await clearLeftLinks(store, true)).toBe(1);
    expect(await repo.userIdForSubject("sub-gone")).toBeUndefined();
    expect(await repo.userIdForSubject("sub-noor")).toBe(s.noor.id);
  });

  it("removes each row once, since a transaction refuses the same row twice", async () => {
    const { uid, k } = await withAccount(), tid = s.calder.id, at = new Date();
    await repo.linkSubject("sub-old", uid);
    await startPurge(k, tid, { at });
    const gone: string[] = [], write = table.write.bind(table);
    vi.spyOn(table, "write").mockImplementation(async (ops) => { for (const o of ops) if ("delete" in o && o.delete) gone.push(`${o.delete.PK} ${o.delete.SK}`); return write(ops); });
    expect(await finishPurge(k, tid, later(at))).toEqual({ deleted: true });
    vi.restoreAllMocks();
    expect(gone.filter((g) => g.startsWith("SUB#"))).toEqual(["SUB#sub-old USER"]);
  });
});


describe("deleting a client on request", () => {
  const call = async (as: string, tid: string, body: unknown) => {
    const app = createApp({ cfg: { env: "local", publicUrl: "https://neon1.tech", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage(), records });
    return (await app.request(`/1NEON/api/orgs/${tid}/archive`, { method: "POST", headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, body: JSON.stringify(body) })).status;
  };

  it("is super's alone, needs the exact name and who asked, and never takes neon1", async () => {
    const t = (await repo.getTenant(s.harbor.id))!;
    const body = { confirm: t.name, request: "Priya Raman asked by email on Nov 27" };
    expect(await call(ADMIN, t.id, body)).toBe(403);
    expect(await call(OP, t.id, { ...body, confirm: "wrong" })).toBe(400);
    expect(await call(OP, t.id, { confirm: t.name, request: "" })).toBe(400);
    const own = (await repo.listTenants()).find((x) => x.slug === "neon1")!;
    expect(await call(OP, own.id, { ...body, confirm: own.name })).toBe(409);
    expect((await repo.getTenant(t.id))!.archive).toBeUndefined();
    expect(await call(OP, t.id, body)).toBe(201);
    expect((await repo.getTenant(t.id))!.status).toBe("archived");
    expect(await call(OP, t.id, body)).toBe(409);
  });

  it("copies the records to the locked store first, and removes nothing if it can't", async () => {
    const tid = s.harbor.id;
    const at = new Date();
    await startPurge(kit(), tid, { at, request: { note: "asked by email", by: s.pradeep.id } });
    // One of its locked copies is still waiting to be tried again
    const late = { kind: "record" as const, tenantId: tid, key: `t/${tid}/billing/late.json`, record: { said: "yes" } };
    await table.write([outboxOp("S#test#2", late)]);
    broken = true;
    await expect(finishPurge(kit(), tid, later(at))).rejects.toThrow();
    expect((await repo.listProjects(tid)).length).toBeGreaterThan(0);
    broken = false;
    expect(await finishPurge(kit(), tid, later(at))).toEqual({ deleted: true });
    expect(copies.map((c) => c.key)).toEqual([`deleted/${tid}/records.json`, late.key]);
    expect((await table.query("OUTBOX")).filter((r) => (r.payload as { kind: string }).kind === "record")).toEqual([]);
    expect(await repo.getTenant(tid)).toBeUndefined();
    expect(await table.get("DELETED", tid)).toMatchObject({ reason: "request", request: { note: "asked by email" } });
  });

  it("stops a purge already under way for a legal hold, and finishes once it's lifted", async () => {
    const tid = s.harbor.id, at = new Date();
    const hold = async (on: boolean) => {
      const t = (await repo.getTenant(tid))!;
      await repo.saveTenant({ ...t, hold: on ? { at: at.toISOString(), by: s.pradeep.id, note: "Records request" } : undefined, version: t.version + 1 }, t.version);
    };
    await startPurge(kit(), tid, { at, request: { note: "asked by email", by: s.pradeep.id } });
    // The first try takes the inventory, then fails
    broken = true;
    await expect(finishPurge(kit(), tid, later(at))).rejects.toThrow();
    broken = false;
    await hold(true);
    const people = (await repo.listMembers(tid)).length, projects = (await repo.listProjects(tid)).length;
    expect(await finishPurge(kit(), tid, later(at))).toEqual({ deleted: false, pending: "held" });
    expect(copies).toEqual([]);
    expect([(await repo.listMembers(tid)).length, (await repo.listProjects(tid)).length]).toEqual([people, projects]);
    // Placed between steps, it stops the ones left
    await hold(false);
    const k = kit() as { d: { records: { put: (key: string, record: unknown) => Promise<void> } } };
    k.d.records = { put: async (key, record) => { copies.push({ key, record }); await hold(true); } };
    expect(await finishPurge(k as never, tid, later(at))).toEqual({ deleted: false, pending: "held" });
    expect((await repo.listProjects(tid)).length).toBe(projects);
    await hold(false);
    expect(await finishPurge(kit(), tid, later(at))).toEqual({ deleted: true });
  });

  it("removes access records and repeat markers, including reads during the drain", async () => {
    const tid = s.harbor.id;
    const view = { tenantId: tid, actorId: s.pradeep.id, action: "project.viewed", target: "p_example", summary: "Viewed project" };
    await repo.recordAccess(view);
    await repo.recordAccess({ ...view, tenantId: s.acme.id });
    const at = new Date();
    await startPurge(kit(), tid, { at, request: { note: "asked by email", by: s.pradeep.id } });
    await repo.recordAccess({ ...view, target: "p_late" });
    expect(await finishPurge(kit(), tid, later(at))).toEqual({ deleted: true });
    expect(await table.query(keys.access(tid))).toEqual([]);
    expect(await table.query(`T#${tid}`, "ACCESSSEEN#")).toEqual([]);
    expect(await repo.listAllAccess(s.acme.id)).toHaveLength(1);
  });

  it("never deletes a client without a request", async () => {
    await expect(startPurge(kit(), s.harbor.id)).rejects.toThrow();
  });
});


describe("a deletion that fails", () => {
  it("is logged as an error each time it's tried, naming the organization and the step, so it can't go on failing unseen", async () => {
    const tid = s.acme.id;
    const at = new Date();
    // A client's requested deletion needs its locked copy first, and the records store is down
    await startPurge(kit(), tid, { at, request: { note: "Asked by email", by: s.raj.id } });
    broken = true;
    const logged = vi.spyOn(console, "error").mockImplementation(() => undefined);
    try {
      expect(await finishPurges(kit(), { at: later(at) })).toMatchObject({ deleted: 0, failed: 1 });
      const lines = logged.mock.calls.map((c) => JSON.parse(String(c[0])) as { level: string; message: string; tenant?: string; steps?: string[] });
      expect(lines).toContainEqual(expect.objectContaining({ level: "error", message: "deletion failed", tenant: tid, steps: ["locked copy of records"] }));
    } finally {
      logged.mockRestore();
    }
    expect(await repo.getTenant(tid)).toBeTruthy();
  });
});
