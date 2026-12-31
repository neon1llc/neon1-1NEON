// apps/api/src/archive.test.ts - Archive before purge: Delete and Reset by super, Restore, the days allowed,
// the legal hold, and the minute pass that purges archives whose days are up (routes/archive.ts).

import { beforeEach, describe, expect, it, vi } from "vitest";
import { InvoiceFields, Item, PaymentFields } from "@1neon/domain";
import { createApp } from "./app.ts";
import { MemoryPayments } from "./payments.ts";
import { seed } from "./seed.ts";
import { PURGE_DRAIN_MS, finishPurge, startPurge } from "./routes/prospects.ts";
import { archiveOrg, resetOrg, restoreArchive, sweepArchives, sweepTestOrgs } from "./routes/archive.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";
import { ConflictError } from "./store/types.ts";


const OP = "pradeep@neon1.tech";
const ADMIN = "priya@harborlineoutfitters.example";
let table: MemoryTable;
let repo: Repo;
let storage: MemoryStorage;
let s: Awaited<ReturnType<typeof seed>>;
let copies: string[];
let pay: MemoryPayments;

beforeEach(async () => {
  table = new MemoryTable();
  repo = new Repo(table);
  storage = new MemoryStorage();
  s = await seed(repo, OP);
  copies = [];
  pay = new MemoryPayments();
});

const records = { put: async (key: string) => { copies.push(key); } };
const deps = () => ({ cfg: { env: "local" as const, publicUrl: "https://neon1.tech", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage, records, payments: pay });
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

  it("does not start an expired archive purge after the organization was restored", async () => {
    const t = (await repo.getTenant(s.acme.id))!;
    const archived = await call(OP, `/orgs/${t.id}/archive`, { confirm: t.name, request: "Priya asked by email", days: 0 });
    const stamp = String(archived.json.stamp);
    expect((await call(OP, `/archives/${t.id}/${stamp}/restore`, {})).status).toBe(200);
    await expect(startPurge(kit(), t.id, { request: { note: "expired archive", by: OP }, archiveStamp: stamp })).rejects.toThrow();
    expect((await repo.getTenant(t.id))!.status).toBe("active");
    expect((await repo.getTenant(t.id))!.deletingAt).toBeUndefined();
    expect(await table.get("PURGE", t.id)).toBeUndefined();
  });

  it("keeps an interrupted reset archive for reconciliation", async () => {
    const at = new Date(Date.now() - 2 * DAY).toISOString();
    const stamp = at.replace(/[-:.]/g, "");
    await table.write([{ put: { PK: "ARCHIVE", SK: `${s.acme.id}#${stamp}`, tenantId: s.acme.id, stamp, kind: "reset", name: "Harborline Outfitters", clientId: "c1", at, by: OP, purgeOn: new Date(Date.now() - DAY).toISOString(), state: "copying", rows: 1, files: ["live-file"], test: true }, guard: { create: true } }]);
    const result = await sweepArchives(kit(), { at: new Date() });
    expect(result.purged).toBe(0);
    expect(await table.get("ARCHIVE", `${s.acme.id}#${stamp}`)).toBeTruthy();
  });

  it("takes no writes during a reset, and finishes one cut short", async () => {
    const t = (await repo.getTenant(s.acme.id))!;
    const whole = (await table.query(`T#${t.id}`)).length;
    const write = table.write.bind(table);
    let cut = true;
    table.write = async (ops) => {
      if (cut && ops.some((o) => "delete" in o && o.delete.PK === `T#${t.id}`)) throw new Error("cut short");
      return write(ops);
    };
    const input = { confirm: t.name, request: "Priya asked in writing", days: 7 };
    expect((await call(OP, `/orgs/${t.id}/reset`, input)).status).toBe(500);
    cut = false;
    const stamp = (await repo.getTenant(t.id))!.resetting!;
    expect(stamp).toBeTruthy();
    expect((await call(ADMIN, `/t/${t.id}`)).status).toBe(200);
    expect((await call(ADMIN, `/t/${t.id}/notifications/read`, {})).status).toBe(409);
    const again = await call(OP, `/orgs/${t.id}/reset`, input);
    expect(again.status).toBe(201);
    expect(again.json.stamp).toBe(stamp);
    expect((await repo.getTenant(t.id))!.resetting).toBeUndefined();
    expect((await call(OP, `/archives/${t.id}/${stamp}/restore`, {})).status).toBe(200);
    expect((await table.query(`T#${t.id}`)).length).toBeGreaterThanOrEqual(whole - 1);
  });

  const under = async (tid: string, pids: string[]) => (await Promise.all(pids.map((id) => table.query(`T#${tid}#P#${id}`)))).flat();
  const cutShort = async (tid: string) => {
    const write = table.write.bind(table);
    let cut = true;
    table.write = async (ops) => {
      if (cut && ops.some((o) => "delete" in o && o.delete.PK === `T#${tid}`)) throw new Error("cut short");
      return write(ops);
    };
    const input = { confirm: (await repo.getTenant(tid))!.name, request: "Priya asked in writing", days: 7 };
    expect((await call(OP, `/orgs/${tid}/reset`, input)).status).toBe(500);
    cut = false;
    return { input, stamp: (await repo.getTenant(tid))!.resetting! };
  };

  it("clears projects' own rows after what is under them", async () => {
    const t = (await repo.getTenant(s.acme.id))!;
    const write = table.write.bind(table);
    const order: string[] = [];
    table.write = async (ops) => {
      for (const o of ops) if ("delete" in o && o.delete.PK.startsWith(`T#${t.id}`)) order.push(o.delete.PK.includes("#P#") ? "under" : o.delete.SK.startsWith("PROJ#") ? "project" : "other");
      return write(ops);
    };
    expect((await call(OP, `/orgs/${t.id}/reset`, { confirm: t.name, request: "asked", days: 7 })).status).toBe(201);
    expect(order).toContain("project");
    expect(order.lastIndexOf("under")).toBeLessThan(order.indexOf("project"));
  });

  it("finishes a reset whose projects' rows were already gone", async () => {
    const tid = s.acme.id;
    const pids = (await repo.listProjectsWithTrash(tid)).map((p) => p.id);
    const { input } = await cutShort(tid);
    await table.write(pids.map((id) => ({ delete: { PK: `T#${tid}`, SK: `PROJ#${id}` } })));
    expect((await under(tid, pids)).length).toBeGreaterThan(0);
    expect((await call(OP, `/orgs/${tid}/reset`, input)).status).toBe(201);
    expect(await under(tid, pids)).toEqual([]);
  });

  it("marks a stopped reset unfinished, tells neon1 once, and purges it with its organization", async () => {
    const tid = s.acme.id;
    const { stamp } = await cutShort(tid);
    const listed = async () => ((await call(OP, "/archives")).json.archives as { stamp: string; unfinished?: boolean }[]).find((a) => a.stamp === stamp);
    // A run still going isn't called unfinished
    expect((await listed())!.unfinished).toBeUndefined();
    vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 20 * 60_000 });
    expect((await listed())!.unfinished).toBe(true);
    vi.useRealTimers();
    const later = new Date(Date.now() + 20 * 60_000);
    const mailer = new MemoryMailer();
    const mailing = () => { const k = kit() as { d: object }; return { ...k, d: { ...k.d, mailer } } as never; };
    await sweepArchives(mailing(), { at: later });
    await sweepArchives(mailing(), { at: later });
    expect(mailer.sent.map((m) => m.subject)).toEqual([expect.stringContaining("Reset unfinished")]);
    expect(await table.get("ARCHIVE", `${tid}#${stamp}`)).toMatchObject({ alerted: true });
    const t = (await repo.getTenant(tid))!;
    await repo.saveTenant({ ...t, deletingAt: later.toISOString(), version: t.version + 1 }, t.version);
    expect((await sweepArchives(kit(), { at: later })).purged).toBe(1);
    expect(await table.get("ARCHIVE", `${tid}#${stamp}`)).toBeUndefined();
    expect(await table.query(`ARCHIVE#${tid}#${stamp}`)).toEqual([]);
  });

  it("resumes only the reset asked for, never a new one", async () => {
    const tid = s.acme.id;
    const { input, stamp } = await cutShort(tid);
    expect((await call(OP, `/orgs/${tid}/reset`, { ...input, resume: stamp })).status).toBe(201);
    const projects = await repo.listProjectsWithTrash(tid);
    const again = await call(OP, `/orgs/${tid}/reset`, { ...input, resume: stamp });
    expect([again.status, again.json.error]).toEqual([409, "finished"]);
    expect(await repo.listProjectsWithTrash(tid)).toEqual(projects);
  });

  it("doesn't turn a finished reset back into an unfinished one when its alert lands late", async () => {
    const tid = s.acme.id;
    const { input, stamp } = await cutShort(tid);
    const mailer = new MemoryMailer();
    const send = mailer.send.bind(mailer);
    mailer.send = async (...a) => { await call(OP, `/orgs/${tid}/reset`, input); return send(...a); };
    const k = kit() as { d: object };
    await sweepArchives({ ...k, d: { ...k.d, mailer } } as never, { at: new Date(Date.now() + 20 * 60_000) });
    expect(await table.get("ARCHIVE", `${tid}#${stamp}`)).toMatchObject({ state: "cleared" });
  });

  it("says a stopped reset once even when the email fails after the service took it", async () => {
    await cutShort(s.acme.id);
    const keys: string[] = [];
    const notifier = { notify: async (n: { dedupeKey?: string }) => { keys.push(n.dedupeKey!); return { delivered: { email: "error", push: "sent", sms: "skipped" } }; } };
    const k = kit() as { d: object };
    for (const minutes of [20, 21]) await sweepArchives({ ...k, d: { ...k.d, notifier } } as never, { at: new Date(Date.now() + minutes * 60_000) });
    expect(keys).toEqual([expect.stringContaining("reset-stalled:")]);
  });

  it("goes on to the next archive when one organization can't be read", async () => {
    await cutShort(s.acme.id);
    const get = repo.getTenant.bind(repo);
    repo.getTenant = async () => { throw new Error("read failed"); };
    const r = await sweepArchives(kit(), { at: new Date(Date.now() + 20 * 60_000) });
    repo.getTenant = get;
    expect(r.failed).toBe(1);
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

  it("finishes an undo that was cut short, counting what it had already put back as restored", async () => {
    const tid = s.acme.id;
    // Set before the first request, so writes that queue no notices come this way too
    const write = table.write.bind(table);
    let cut: ((ops: Parameters<typeof write>[0]) => boolean) | undefined;
    table.write = async (ops) => {
      if (cut?.(ops)) throw new Error("cut short");
      return write(ops);
    };
    await asTest(tid);
    const t = (await repo.getTenant(tid))!;
    const projects = (await repo.listProjectsWithTrash(tid)).length;
    for (let i = 0; i < 60; i++) await table.write([repo.auditOp({ tenantId: tid, actorId: "u", action: "test.event", target: `x${i}`, summary: `Event ${i}` })]);
    const stamp = String((await call(OP, `/orgs/${tid}/reset`, { confirm: t.name, days: 7 })).json.stamp);
    const rows = (await table.query(`ARCHIVE#${tid}#${stamp}`)).length;
    expect(rows).toBeGreaterThan(100);
    const undo = async () => (await call(OP, `/archives/${tid}/${stamp}/restore`, {})).json;
    // Cut short while the rows go back, then again while the copies are removed
    let left = 3;
    cut = (ops) => ops.some((o) => "put" in o && o.put.PK.startsWith(`T#${tid}#P#`)) && !left--;
    expect(await undo()).not.toHaveProperty("restored");
    let gone = 0;
    cut = (ops) => ops.some((o) => "delete" in o && o.delete.PK.startsWith(`ARCHIVE#${tid}#`)) && ++gone > 1;
    expect(await undo()).not.toHaveProperty("restored");
    expect((await table.query(`ARCHIVE#${tid}#${stamp}`)).length).toBeLessThan(rows);
    // A purge can't take it in between, however late
    expect((await sweepArchives(kit(), { at: new Date(Date.now() + 8 * DAY) })).purged).toBe(0);
    cut = undefined;
    const done = await undo();
    expect(done).toMatchObject({ skipped: 0 });
    expect(Number(done.restored)).toBeGreaterThan(100);
    expect((await repo.listProjectsWithTrash(tid)).length).toBe(projects);
    expect(await table.query("ARCHIVE")).toEqual([]);
    expect(await table.query(`ARCHIVE#${tid}#${stamp}`)).toEqual([]);
    expect(await table.query("ARCHIVE#CLAIM")).toEqual([]);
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


describe("Reset while the organization is in use", () => {
  const reset = async (tid: string) => { const t = (await repo.getTenant(tid))!; return call(OP, `/orgs/${tid}/reset`, { confirm: t.name, request: "Priya asked in writing", days: 7 }); };
  // The seeded project's first item of a kind, and an issued invoice added to it
  const project = async () => (await repo.listProjects(s.acme.id)).find((p) => p.key === "FLOW-1")!;
  async function invoice(extra: Record<string, unknown> = {}, status = "issued") {
    const p = await project(), ts = new Date().toISOString();
    const it = Item.parse({ tenantId: p.tenantId, projectId: p.id, id: "i_inv", kind: "invoice", title: "Invoice", body: "", status, rank: ts, version: 1, createdAt: ts, updatedAt: ts, updatedBy: "u", fields: InvoiceFields.parse({ type: "final", number: "INV-1-01", lines: [{ text: "Work", unitCents: 50_000 }], ...extra }) });
    await table.write([repo.itemOp(it, { create: true })]);
    return it;
  }

  it("archives an edit saved after its copy was made, and what was added meanwhile", async () => {
    const p = await project();
    const it = (await repo.listItems(p.tenantId, p.id)).find((i) => i.kind !== "invoice" && i.kind !== "payment")!;
    const write = table.write.bind(table);
    let raced = false;
    table.write = async (ops) => {
      if (!raced && ops.some((o) => "delete" in o && o.delete.PK.startsWith("T#"))) {
        raced = true;
        await write([repo.itemOp({ ...it, title: "Edited late", version: it.version + 1 }, { version: it.version }), repo.itemOp({ ...it, id: "i_late", title: "Added late" }, { create: true })]);
      }
      return write(ops);
    };
    const r = await reset(p.tenantId);
    table.write = write;
    expect(r.status).toBe(201);
    expect(raced).toBe(true);
    expect(await repo.listItems(p.tenantId, p.id)).toEqual([]);
    expect((await call(OP, `/archives/${p.tenantId}/${String(r.json.stamp)}/restore`, {})).status).toBe(200);
    expect((await repo.getItem(p.tenantId, p.id, it.id))!.title).toBe("Edited late");
    expect((await repo.getItem(p.tenantId, p.id, "i_late"))!.title).toBe("Added late");
  });

  it("refuses a restore while it is still copying, then restores every row once it finishes", async () => {
    const inv = await invoice(), tid = inv.tenantId, p = await project();
    const rows = async () => (await table.query(`T#${tid}#P#${p.id}`)).map((r) => r.SK);
    const before = await rows();
    const write = table.write.bind(table);
    let early: unknown;
    table.write = async (ops) => {
      await write(ops);
      if (!early && ops.some((o) => "put" in o && o.put.PK.startsWith(`ARCHIVE#${tid}#`))) {
        early = "trying";
        early = await restoreArchive(kit(), tid, (await repo.getTenant(tid))!.resetting!, OP).then(() => "restored", (e: unknown) => e);
      }
    };
    const r = await reset(tid);
    table.write = write;
    expect(r.status).toBe(201);
    expect(await rows()).toEqual([]);
    // The refused restore let go of the archive, so its purge date still holds
    expect(await table.query("ARCHIVE#CLAIM")).toEqual([]);
    expect((await call(OP, `/archives/${tid}/${String(r.json.stamp)}/restore`, {})).json).toMatchObject({ skipped: 0 });
    expect(await rows()).toEqual(before);
    expect(await repo.getItem(tid, p.id, inv.id)).toEqual(inv);
    expect(early).toMatchObject({ status: 409, cause: "unfinished" });
  });

  it("refuses to restore one cut short until it is resumed and finished", async () => {
    const inv = await invoice(), tid = inv.tenantId, p = await project();
    const rows = async () => (await table.query(`T#${tid}#P#${p.id}`)).map((r) => r.SK);
    const before = await rows();
    const write = table.write.bind(table);
    let cut = true;
    // Cut short once its invoices and payments are cleared
    table.write = async (ops) => {
      if (cut && ops.some((o) => "delete" in o && o.delete.PK === `T#${tid}`)) throw new Error("cut short");
      return write(ops);
    };
    expect((await reset(tid)).status).toBe(500);
    cut = false;
    const t = (await repo.getTenant(tid))!, stamp = t.resetting!;
    const copied = await table.query(`ARCHIVE#${tid}#${stamp}`);
    const early = await call(OP, `/archives/${tid}/${stamp}/restore`, {});
    expect([early.status, early.json.error]).toEqual([409, "unfinished"]);
    expect(early.json.message).toMatch(/wait.*resume/i);
    expect(await table.query(`ARCHIVE#${tid}#${stamp}`)).toEqual(copied);
    expect((await repo.getTenant(tid))!.resetting).toBe(stamp);
    expect((await call(OP, `/orgs/${tid}/reset`, { confirm: t.name, request: "Priya asked in writing", days: 7, resume: stamp })).status).toBe(201);
    expect((await call(OP, `/archives/${tid}/${stamp}/restore`, {})).json).toMatchObject({ skipped: 0 });
    expect(await rows()).toEqual(before);
    expect(await repo.getItem(tid, p.id, inv.id)).toEqual(inv);
  });

  it("stops with nothing cleared when an invoice changes as it begins", async () => {
    const inv = await invoice(), p = await project();
    const before = (await table.query(`T#${p.tenantId}#P#${p.id}`)).length;
    const write = table.write.bind(table);
    let raced = false;
    table.write = async (ops) => {
      if (!raced && ops.some((o) => "delete" in o && o.delete.PK.startsWith("T#"))) {
        raced = true;
        await write([repo.itemOp({ ...inv, status: "paid", version: 2 }, { version: 1 })]);
      }
      return write(ops);
    };
    expect((await reset(p.tenantId)).status).toBe(409);
    table.write = write;
    expect((await table.query(`T#${p.tenantId}#P#${p.id}`)).length).toBe(before);
    expect(await table.query("ARCHIVE")).toEqual([]);
  });

  it("keeps its archive when the one invoice is already gone, and finishes when asked again", async () => {
    const p = await project(), tid = p.tenantId;
    for (const { id } of await repo.listProjectsWithTrash(tid)) for (const i of await repo.listItems(tid, id)) if (i.kind === "invoice" || i.kind === "payment") await table.write([{ delete: { PK: `T#${tid}#P#${id}`, SK: `ITEM#${i.id}` } }]);
    const inv = await invoice();
    const write = table.write.bind(table);
    let cleared = 0;
    // The clearing lands, and what comes back is a conflict
    table.write = async (ops) => {
      await write(ops);
      if (!cleared && ops.some((o) => "delete" in o && o.delete.PK.startsWith("T#"))) { cleared = ops.length; throw new ConflictError(undefined); }
    };
    const r = await reset(tid);
    table.write = write;
    expect(cleared).toBe(1);
    expect([r.status, r.json.error]).toEqual([409, "conflict"]);
    const stamp = (await repo.getTenant(tid))!.resetting!;
    expect(stamp).toBeTruthy();
    expect((await table.query(`ARCHIVE#${tid}#${stamp}`)).some((c) => (c.row as { id?: string }).id === inv.id)).toBe(true);
    expect((await reset(tid)).json.stamp).toBe(stamp);
    expect((await call(OP, `/archives/${tid}/${stamp}/restore`, {})).status).toBe(200);
    expect(await repo.getItem(tid, p.id, inv.id)).toEqual(inv);
  });

  it("is refused while money is on its way or held, and closes open payment pages", async () => {
    const inv = await invoice(), p = await project(), tid = p.tenantId, ts = inv.createdAt;
    const pending = Item.parse({ ...inv, id: "i_pay", kind: "payment", status: "pending", fields: PaymentFields.parse({ invoiceId: inv.id, amountCents: 50_000, method: "ach", receivedAt: ts.slice(0, 10), recordedBy: "stripe" }) });
    await table.write([repo.itemOp(pending, { create: true })]);
    expect((await reset(tid)).json.error).toBe("money_moving");
    await table.write([{ delete: { PK: `T#${tid}#P#${p.id}`, SK: "ITEM#i_pay" } }]);
    const hold = { intent: "pi_1", amountCents: 50_000, method: "Visa", pm: "pm_1", at: ts, until: "2099-01-01", status: "held" };
    await table.write([repo.itemOp({ ...inv, fields: { ...inv.fields, hold }, version: 2 }, { version: 1 })]);
    expect((await reset(tid)).json.error).toBe("money_moving");
    await table.write([repo.itemOp({ ...inv, version: 3 }, { version: 2 })]);
    // A page someone just paid on stops it; an open one is closed
    const page = await pay.checkout({ amountCents: 50_000, invoiceNumber: "INV-1-01", description: "", successUrl: "", cancelUrl: "", metadata: { tenantId: tid, projectId: p.id, invoiceId: inv.id } });
    pay.used.add(page.id);
    expect((await reset(tid)).json.error).toBe("payment_found");
    pay.used.clear();
    pay.pages = async () => { throw new Error("down"); };
    expect((await reset(tid)).status).toBe(503);
    expect(await repo.getItem(tid, p.id, inv.id)).toBeTruthy();
    delete (pay as { pages?: unknown }).pages;
    expect((await reset(tid)).status).toBe(201);
    expect([...pay.closed]).toEqual([page.id]);
  });
});


describe("test organizations past their time", () => {
  it("archives a machine-made test organization once its time is up, and leaves the rest alone", async () => {
    const { sweepTestOrgs } = await import("./routes/archive.ts");
    const { TEST_ORG_DAYS } = await import("./lib/time.ts");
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


describe("a real organization's numbers after a reset", () => {
  it("go on from where they were, and a test organization's start over", async () => {
    const reset = async () => {
      const t = (await repo.getTenant(s.acme.id))!;
      expect((await call(OP, `/orgs/${t.id}/reset`, { confirm: t.name, request: "asked", days: 7 })).status).toBe(201);
      return (await table.query(`T#${t.id}`)).filter((r) => r.SK.startsWith("COUNTER#"));
    };
    await table.write([{ put: { PK: `T#${s.acme.id}`, SK: "COUNTER#INV", n: 41 }, guard: { always: true } }]);
    // The seed's open invoice is nobody's money on its way
    expect(await reset()).toContainEqual(expect.objectContaining({ SK: "COUNTER#INV", n: 41 }));
    await asTest(s.acme.id);
    expect((await reset()).find((r) => r.SK === "COUNTER#INV")).toBeUndefined();
  });
});


describe("an organization with long pages", () => {
  it("is reset and restored in writes DynamoDB takes, at most 4 MB each", async () => {
    await asTest(s.acme.id);
    const t = (await repo.getTenant(s.acme.id))!, p = (await repo.listProjects(t.id))[0]!, at = new Date().toISOString();
    const long = (id: string) => ({ tenantId: t.id, projectId: p.id, id, title: "Notes", state: "x".repeat(300_000), text: "y".repeat(40_000), seen: {}, version: 1, createdAt: at, updatedAt: at, updatedBy: s.raj.id });
    for (let i = 0; i < 20; i++) await repo.table.write([repo.pageOp(long(`pg_${i}`), { create: true })]);
    const write = table.write.bind(table);
    table.write = async (ops) => {
      if (JSON.stringify(ops).length > 4_194_304) throw new Error("Transaction request cannot include more than 4 MB of data");
      return write(ops);
    };
    const made = await resetOrg(kit(), t, s.pradeep.id, { days: 30, keep: { people: true, settings: true, files: true } } as never);
    expect((await repo.getTenant(t.id))!.resetting).toBeUndefined();
    const stamp = String((made as { stamp?: string }).stamp ?? (await repo.table.query("ARCHIVE", `${t.id}#`))[0]!.stamp);
    expect((await call(OP, `/archives/${t.id}/${stamp}/restore`, {})).status).toBe(200);
    expect((await repo.table.query(`T#${t.id}#P#${p.id}`)).filter((r) => String(r.state ?? "").length === 300_000)).toHaveLength(20);
  });
});


describe("the day an archive ends", () => {
  it("is the organization's day in what its people are told, not the UTC day", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2027-03-02T02:00:00Z") });
    try {
      const t = (await repo.getTenant(s.acme.id))!;
      expect((await call(OP, `/orgs/${t.id}/archive`, { confirm: t.name, request: "Priya asked by email", days: 3 })).status).toBe(201);
      // 9 PM on March 1 in New York, so three days on is March 4 there
      expect((await repo.listAudit(t.id)).find((e) => e.action === "org.archived")!.summary).toMatch(/March 4, 2027$/);
    } finally { vi.useRealTimers(); }
  });
});
