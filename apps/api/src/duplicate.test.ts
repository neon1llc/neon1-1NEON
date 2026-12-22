// apps/api/src/duplicate.test.ts - Duplicating work into this or another project: who may, which kinds copy,
// and what a copy carries (sub-items under new ids, labels by name, dates, assignee) or starts over
// (status, hours, deliverable, part, relations, comments, files).


import { beforeEach, describe, expect, it } from "vitest";
import { DocumentRecord, Item, Member, User, newId, type Project } from "@1neon/domain";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo, keys } from "./store/repo.ts";


const OP = "pradeep@neon1.tech";
const ADMIN = "priya@harborlineoutfitters.example";
const EDITOR = "tomas@harborlineoutfitters.example";
const VIEWER = "vera@harborlineoutfitters.example";
const OUTSIDER = "lee@ridgeviewauto.example";
let app: ReturnType<typeof createApp>;
let repo: Repo;
let s: Awaited<ReturnType<typeof seed>>;
let tid: string;
let from: string;
let to: string;


beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  tid = s.acme.id;
  const ts = new Date().toISOString();
  const vera = User.parse({ id: newId("u"), email: VIEWER, name: "Vera Holt", version: 1, createdAt: ts, updatedAt: ts, updatedBy: s.pradeep.id });
  await repo.createUser(vera);
  await repo.saveMember(Member.parse({ tenantId: tid, userId: vera.id, email: VIEWER, name: vera.name, access: "viewer", status: "joined", invitedBy: s.pradeep.id, invitedAt: ts, joinedAt: ts, version: 1, createdAt: ts, updatedAt: ts, updatedBy: s.pradeep.id }), { create: true });
  app = createApp({ cfg: { env: "local", publicUrl: "https://neon1.tech", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage() });
  from = (await call(ADMIN, "POST", `/t/${tid}/projects`, { name: "Source project" })).json.id;
  to = (await call(ADMIN, "POST", `/t/${tid}/projects`, { name: "Target project" })).json.id;
});


async function call(as: string | undefined, method: string, path: string, body?: unknown) {
  const r = await app.request(`/1NEON/api${path}`, {
    method,
    headers: { "content-type": "application/json", "x-1neon": "1", ...(as ? { "x-dev-user": as } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await r.text();
  return { status: r.status, json: text ? JSON.parse(text) : undefined };
}


const at = (pid: string) => `/t/${tid}/projects/${pid}`;
async function make(body: Record<string, unknown>, pid = from, as = ADMIN) {
  const r = await call(as, "POST", `${at(pid)}/items`, { kind: "task", title: "Item", ...body });
  expect(r.status, JSON.stringify(r.json)).toBe(201);
  return r.json as Item;
}
const dup = (as: string | undefined, it: Pick<Item, "id" | "version">, toProjectId = to, pid = from) => call(as, "POST", `${at(pid)}/items/${it.id}/duplicate`, { version: it.version, toProjectId });
const itemsOf = async (pid: string) => (await repo.listItems(tid, pid)) as Item[];
const summaries = async () => (await repo.listAudit(tid)).filter((e) => e.action === "item.duplicated").map((e) => e.summary);
const keyOf = async (pid: string) => (await repo.getProject(tid, pid))!.key;


describe("who may duplicate work", () => {
  it("lets neon1 and the client's admins and editors, and no viewer, signed-out caller, or outsider", async () => {
    for (const as of [OP, ADMIN, EDITOR]) {
      const it = await make({ title: `Copied by ${as}` });
      const r = await dup(as, it);
      expect(r.status, as).toBe(201);
      expect(r.json.item).toMatchObject({ projectId: to, title: `Copied by ${as}` });
      expect(r.json.item.id).not.toBe(it.id);
    }
    const keep = await make({ title: "Not copied" });
    expect((await dup(VIEWER, keep)).status).toBe(403);
    expect((await dup(undefined, keep)).status).toBe(401);
    expect((await dup(OUTSIDER, keep)).status).toBe(404);
    expect((await itemsOf(to)).filter((i) => i.title === "Not copied")).toEqual([]);
  });

  it("copies into its own project, and never into one of another organization or one that isn't there", async () => {
    const it = await make({ title: "Same project" });
    const r = await dup(EDITOR, it, from);
    expect(r.status).toBe(201);
    expect((await itemsOf(from)).filter((i) => i.title === "Same project").length).toBe(2);
    const other = (await repo.listProjects(s.harbor.id))[0]!;
    expect((await dup(OP, it, other.id)).status).toBe(404);
    expect((await dup(OP, it, "p_nothing")).status).toBe(404);
  });

  it("refuses a project that is archived, trashed, or ended", async () => {
    const it = await make({});
    const target = (await repo.getProject(tid, to)) as Project;
    await repo.saveProject({ ...target, archived: true, version: target.version + 1 }, { version: target.version });
    expect((await dup(OP, it)).status).toBe(409);
    const next = (await repo.getProject(tid, to)) as Project;
    await repo.saveProject({ ...next, archived: false, ended: { at: new Date().toISOString(), by: s.pradeep.id, name: "neon1", note: "", reason: "notice" }, version: next.version + 1 }, { version: next.version });
    expect((await dup(OP, it)).json.error).toBe("ended");
    const last = (await repo.getProject(tid, to)) as Project;
    await repo.saveProject({ ...last, ended: undefined, deletedAt: new Date().toISOString(), version: last.version + 1 }, { version: last.version });
    expect((await dup(OP, it)).status).toBe(404);
    expect((await itemsOf(to)).length).toBe(0);
  });
});


describe("which kinds copy", () => {
  it("copies tasks, milestones, risks, checks, incidents, and undecided requests", async () => {
    for (const kind of ["task", "milestone", "risk", "check", "incident", "request"]) {
      const it = await make({ kind, title: `A ${kind}`, ...(kind === "risk" ? { fields: { likelihood: "low", impact: "high", mitigation: "Watch it" } } : {}) });
      expect((await dup(OP, it)).status, kind).toBe(201);
    }
    expect((await itemsOf(to)).length).toBe(6);
    expect((await itemsOf(to)).find((i) => i.kind === "risk")!.fields).toMatchObject({ likelihood: "low", impact: "high", mitigation: "Watch it" });
  });

  it("keeps changes, purchases, options, and hours where they were made, with the reason", async () => {
    const change = await make({ kind: "change", title: "Bigger scope" });
    const purchase = await make({ kind: "purchase", title: "A switch" });
    const option = await make({ kind: "option", title: "Option A" }, from, OP);
    const hours = await make({ kind: "time", title: "Worked", fields: { date: "2026-12-01", hours: 1 } }, from, OP);
    for (const it of [change, purchase, option, hours]) {
      const r = await dup(OP, it);
      expect(r.status, it.kind).toBe(409);
      expect(r.json.error).toBe("not_copyable");
      expect(r.json.message).toMatch(/aren't copied/);
    }
    expect((await itemsOf(to)).length).toBe(0);
  });

  it("refuses a decided request and archived work", async () => {
    const asked = await make({ kind: "request", title: "Asked" });
    const decided = (await call(OP, "POST", `${at(from)}/items/${asked.id}/triage`, { version: asked.version, state: "accepted" })).json as Item;
    expect((await dup(OP, decided)).status).toBe(409);
    const done = await make({ status: "done" });
    const archived = (await call(OP, "POST", `${at(from)}/items/${done.id}/archive`, { version: done.version })).json as Item;
    const r = await dup(OP, archived);
    expect(r.status).toBe(409);
    expect(r.json.message).toMatch(/archived/);
  });
});


describe("what a copy carries and starts over", () => {
  it("keeps title, dates, assignee, and priority, and starts as open with no hours", async () => {
    const it = await make({ title: "Order the switch", assigneeId: s.dana.id, priority: "high", dueDate: "2026-12-30", startDate: "2026-12-28", estimateHours: 4 }, from, OP);
    const worked = (await call(OP, "PATCH", `${at(from)}/items/${it.id}`, { version: it.version, status: "done", loggedHours: 3 })).json as Item;
    expect(worked).toMatchObject({ status: "done", loggedHours: 3 });
    const r = await dup(EDITOR, worked);
    expect(r.json).toMatchObject({ copied: 1, to: { id: to }, left: { labels: 0 } });
    const copy = (await repo.getItem(tid, to, r.json.item.id))!;
    expect(copy).toMatchObject({ title: "Order the switch", status: "open", assigneeId: s.dana.id, priority: "high", dueDate: "2026-12-30", startDate: "2026-12-28", estimateHours: 4, loggedHours: 0, version: 1 });
    expect(copy.completedAt).toBeUndefined();
    // The original is untouched
    expect(await repo.getItem(tid, from, it.id)).toMatchObject({ status: "done", loggedHours: 3, version: worked.version });
    const a = await keyOf(from), b = await keyOf(to);
    expect((await summaries()).sort()).toEqual([`${a}: duplicated "Order the switch" to ${b}`, `${b}: duplicated from ${a}: "Order the switch"`].sort());
  });

  it("writes one activity line when the copy stays in its project, and lands beside its original", async () => {
    const first = await make({ title: "First" });
    const it = await make({ title: "Second" });
    await make({ title: "Third" });
    const r = await dup(ADMIN, it, from);
    const rank = Object.fromEntries((await itemsOf(from)).map((i) => [i.id, i.rank]));
    expect(rank[it.id]! < rank[r.json.item.id]!).toBe(true);
    const third = (await itemsOf(from)).find((i) => i.title === "Third")!;
    expect(rank[r.json.item.id]! < third.rank).toBe(true);
    expect(first.rank < rank[it.id]!).toBe(true);
    expect(await summaries()).toEqual([`${await keyOf(from)}: duplicated "Second"`]);
  });

  it("lands after the target's own work, in the order it had", async () => {
    await make({ title: "Already there" }, to);
    const parent = await make({ title: "Parent" });
    await make({ title: "Kid", parentId: parent.id });
    await dup(OP, parent);
    const rank = Object.fromEntries((await itemsOf(to)).map((i) => [i.title, i.rank]));
    expect(rank["Already there"]! < rank["Parent"]!).toBe(true);
    expect(rank["Parent"]! < rank["Kid"]!).toBe(true);
  });

  it("copies the whole subtree under new ids, and a copied sub-item has no parent of its own", async () => {
    const top = await make({ title: "Top" });
    const mid = await make({ title: "Mid", parentId: top.id, status: "blocked" });
    const leaf = await make({ title: "Leaf", parentId: mid.id });
    const r = await dup(OP, top);
    expect(r.json.copied).toBe(3);
    const there = Object.fromEntries((await itemsOf(to)).map((i) => [i.title, i]));
    expect(there["Top"]!.parentId).toBeUndefined();
    expect(there["Mid"]!.parentId).toBe(there["Top"]!.id);
    expect(there["Leaf"]!.parentId).toBe(there["Mid"]!.id);
    expect(there["Mid"]!.status).toBe("open");
    expect([top.id, mid.id, leaf.id]).not.toContain(there["Top"]!.id);
    expect((await itemsOf(from)).length).toBe(3);
    expect((await summaries()).length).toBe(2);

    const parent = await make({ title: "Parent" });
    const child = await make({ title: "Child", parentId: parent.id });
    const c = await dup(OP, child);
    expect(c.json.copied).toBe(1);
    expect((await repo.getItem(tid, to, c.json.item.id))!.parentId).toBeUndefined();
    expect((await repo.getItem(tid, from, child.id))!.parentId).toBe(parent.id);
  });

  it("refuses the whole copy when a sub-item can't go, and names it", async () => {
    const top = await make({ title: "Top" });
    await make({ title: "Billed part", kind: "purchase", parentId: top.id });
    const r = await dup(OP, top);
    expect(r.status).toBe(409);
    expect(r.json.message).toMatch(/"Billed part"/);
    expect((await itemsOf(to)).length).toBe(0);
  });

  it("carries labels by name, making the missing ones, and in its own project keeps the same labels", async () => {
    const label = async (pid: string, body: Record<string, unknown>) => (await call(ADMIN, "POST", `${at(pid)}/labels`, body)).json as { id: string };
    const group = await label(from, { name: "Network", color: "info" });
    const kid = await label(from, { name: "Wi-Fi", color: "l1", parentId: group.id });
    const there = await label(to, { name: "wi-fi", color: "ok" });
    const it = await make({ labelIds: [kid.id] });
    const r = await dup(OP, it);
    expect((await repo.getItem(tid, to, r.json.item.id))!.labelIds).toEqual([there.id]);
    expect(((await call(OP, "GET", `${at(to)}/labels`)).json.labels as unknown[]).length).toBe(1);
    const s2 = await dup(OP, it, from);
    expect((await repo.getItem(tid, from, s2.json.item.id))!.labelIds).toEqual([kid.id]);
    expect(((await call(OP, "GET", `${at(from)}/labels`)).json.labels as unknown[]).length).toBe(2);
    // A third project has neither label: both are made
    const third = (await call(ADMIN, "POST", `${at("")}`.replace(/\/projects.*$/, "/projects"), { name: "Third" })).json.id as string;
    await dup(OP, it, third);
    expect(((await call(OP, "GET", `${at(third)}/labels`)).json.labels as { name: string }[]).map((l) => l.name).sort()).toEqual(["Network", "Wi-Fi"]);
  });

  it("clears the deliverable, part, and page, and leaves relations, comments, and files with the original", async () => {
    const part = (await call(OP, "POST", `${at(from)}/parts`, { name: "Sprint", startDate: "2026-12-01", endDate: "2026-12-14" })).json;
    const deliverable = (await call(OP, "POST", `${at(from)}/deliverables`, { name: "Rollout" })).json;
    const it = await make({ fields: { page: "main" } });
    const other = await make({ title: "Other" });
    const set = (await call(OP, "PATCH", `${at(from)}/items/${it.id}`, { version: it.version, partId: part.id, deliverableId: deliverable.id })).json as Item;
    await call(OP, "POST", `${at(from)}/relations`, { from: it.id, to: other.id, type: "blocks" });
    await call(EDITOR, "POST", `${at(from)}/items/${it.id}/comments`, { body: "A thought" });
    const ts = new Date().toISOString();
    await repo.saveDoc(DocumentRecord.parse({ tenantId: tid, projectId: from, itemId: it.id, id: "d_answer", name: "scan.pdf", contentType: "application/pdf", size: 10, key: "t/x/scan.pdf", scan: "clean", uploaded: true, state: "ready", version: 1, createdAt: ts, updatedAt: ts, updatedBy: s.pradeep.id }), { create: true });
    const r = await dup(OP, set);
    const copy = (await repo.getItem(tid, to, r.json.item.id))!;
    for (const k of ["partId", "deliverableId", "carriedFrom"]) expect(copy, k).not.toHaveProperty(k);
    expect(copy.fields.page).toBeUndefined();
    expect(await repo.listRelations(tid, to)).toEqual([]);
    expect(await repo.listComments(tid, to, copy.id)).toEqual([]);
    expect((await repo.listDocs(tid, to)).length).toBe(0);
    expect((await repo.listRelations(tid, from)).length).toBe(1);
    expect((await repo.listComments(tid, from, it.id)).length).toBe(1);
    expect(await repo.getDoc(tid, from, "d_answer")).toMatchObject({ itemId: it.id });
  });

  it("makes a request pending again", async () => {
    const asked = await make({ kind: "request", title: "Maybe" });
    const snoozed = (await call(OP, "POST", `${at(from)}/items/${asked.id}/triage`, { version: asked.version, state: "pending" })).json as Item;
    const r = await dup(OP, snoozed);
    expect((await repo.getItem(tid, to, r.json.item.id))!.triage).toBeUndefined();
  });
});


describe("a copy that can't be made", () => {
  it("is refused on a stale version, and changes nothing", async () => {
    const it = await make({});
    await call(ADMIN, "PATCH", `${at(from)}/items/${it.id}`, { version: it.version, title: "Edited first" });
    const r = await dup(OP, it);
    expect(r.status).toBe(409);
    expect(r.json.error).toBe("conflict");
    expect((await itemsOf(to)).length).toBe(0);
  });

  it("is refused past the cap of one write, and changes nothing", async () => {
    const top = await make({ title: "Top" });
    for (let n = 0; n < 98; n++) await make({ title: `Sub ${n}`, parentId: top.id });
    const r = await dup(OP, top);
    expect(r.status).toBe(400);
    expect(r.json.error).toBe("too_big");
    expect((await itemsOf(to)).length).toBe(0);
    // Smaller groups go
    const small = await make({ title: "Small" });
    await make({ title: "Under", parentId: small.id });
    expect((await dup(OP, small)).status).toBe(201);
  });
});
