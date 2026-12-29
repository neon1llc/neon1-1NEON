// apps/api/src/move.test.ts - Moving work to another project of the organization: who may, which kinds go,
// and what each move carries (sub-items, labels by name, comments, files) or drops (deliverable, part,
// relations to what stays).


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
const move = (as: string | undefined, it: Pick<Item, "id" | "version">, toProjectId = to, pid = from) => call(as, "POST", `${at(pid)}/items/${it.id}/move`, { version: it.version, toProjectId });
const itemsOf = async (pid: string) => (await repo.listItems(tid, pid)) as Item[];
const summaries = async () => (await repo.listAudit(tid)).filter((e) => e.action === "item.moved").map((e) => e.summary);


describe("who may move work", () => {
  it("lets neon1 and the client's admins and editors, and no viewer, signed-out caller, or outsider", async () => {
    for (const as of [OP, ADMIN, EDITOR]) {
      const it = await make({ title: `Moved by ${as}` });
      const r = await move(as, it);
      expect(r.status, as).toBe(200);
      expect(r.json.item).toMatchObject({ id: it.id, projectId: to });
    }
    const keep = await make({ title: "Stays" });
    expect((await move(VIEWER, keep)).status).toBe(403);
    expect((await move(undefined, keep)).status).toBe(401);
    expect((await move(OUTSIDER, keep)).status).toBe(404);
    expect((await repo.getItem(tid, from, keep.id))?.projectId).toBe(from);
  });

  it("never reaches a project of another organization, or one that isn't there", async () => {
    const it = await make({});
    const other = (await repo.listProjects(s.harbor.id))[0]!;
    expect((await move(OP, it, other.id)).status).toBe(404);
    expect((await move(OP, it, "p_nothing")).status).toBe(404);
    expect((await move(OP, it, from)).status).toBe(400);
    expect((await repo.getItem(tid, from, it.id))?.projectId).toBe(from);
  });

  it("refuses a project that is archived or trashed", async () => {
    const it = await make({});
    const target = (await repo.getProject(tid, to)) as Project;
    await repo.saveProject({ ...target, archived: true, version: target.version + 1 }, { version: target.version });
    expect((await move(OP, it)).status).toBe(409);
    const next = (await repo.getProject(tid, to)) as Project;
    await repo.saveProject({ ...next, archived: false, deletedAt: new Date().toISOString(), version: next.version + 1 }, { version: next.version });
    expect((await move(OP, it)).status).toBe(404);
  });
});


describe("which kinds go", () => {
  it("moves tasks, milestones, risks, checks, incidents, and undecided requests", async () => {
    for (const kind of ["task", "milestone", "risk", "check", "incident", "request"]) {
      const it = await make({ kind, title: `A ${kind}`, ...(kind === "risk" ? { fields: { likelihood: "low", impact: "high", mitigation: "Watch it" } } : {}) });
      expect((await move(OP, it)).status, kind).toBe(200);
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
      const r = await move(OP, it);
      expect(r.status, it.kind).toBe(409);
      expect(r.json.error).toBe("not_movable");
      expect(r.json.message).toMatch(/stay/);
    }
    expect((await itemsOf(to)).length).toBe(0);
  });

  it("keeps a decided request, and one another request is marked a duplicate of", async () => {
    const asked = await make({ kind: "request", title: "Asked" });
    const twin = await make({ kind: "request", title: "Twin" });
    await call(OP, "POST", `${at(from)}/items/${twin.id}/triage`, { version: twin.version, state: "duplicate", duplicateOf: asked.id });
    expect((await move(OP, asked)).json.message).toMatch(/duplicate/);
    const decided = (await call(OP, "POST", `${at(from)}/items/${asked.id}/triage`, { version: asked.version, state: "accepted" })).json as Item;
    expect((await move(OP, decided)).status).toBe(409);
    const moved = await make({ kind: "request", title: "Still pending" });
    expect((await move(OP, moved)).status).toBe(200);
  });

  it("keeps archived work until it is restored", async () => {
    const done = await make({ status: "done" });
    const archived = (await call(OP, "POST", `${at(from)}/items/${done.id}/archive`, { version: done.version })).json as Item;
    const r = await move(OP, archived);
    expect(r.status).toBe(409);
    expect(r.json.message).toMatch(/archived/);
  });
});


describe("what a move carries", () => {
  it("keeps the id and the history, and says where it went in both projects", async () => {
    const it = await make({ title: "Order the switch", assigneeId: s.dana.id, priority: "high", dueDate: "2026-12-30" });
    const r = await move(EDITOR, it);
    expect(r.json).toMatchObject({ moved: 1, to: { id: to }, left: { relations: 0, labels: 0 } });
    const there = (await repo.getItem(tid, to, it.id))!;
    expect(there).toMatchObject({ id: it.id, projectId: to, title: "Order the switch", priority: "high", dueDate: "2026-12-30", assigneeId: s.dana.id, version: it.version + 1 });
    expect(await repo.getItem(tid, from, it.id)).toBeUndefined();
    const fromKey = (await repo.getProject(tid, from))!.key, toKey = (await repo.getProject(tid, to))!.key;
    expect((await summaries()).slice(0, 2).sort()).toEqual([`${fromKey}: moved "Order the switch" to ${toKey}`, `${toKey}: moved "Order the switch" here from ${fromKey}`]);
  });

  it("lands after the target's own work, in the order it had", async () => {
    const first = await make({ title: "Already there" }, to);
    const parent = await make({ title: "Parent" });
    const kid = await make({ title: "Kid", parentId: parent.id });
    await move(OP, parent);
    const rank = Object.fromEntries((await itemsOf(to)).map((i) => [i.title, i.rank]));
    expect(rank["Already there"]! < rank["Parent"]!).toBe(true);
    expect(rank["Parent"]! < rank["Kid"]!).toBe(true);
    expect(first.id).toBeTruthy();
    void kid;
  });

  it("takes the sub-items along, and a moved sub-item leaves its parent", async () => {
    const top = await make({ title: "Top" });
    const mid = await make({ title: "Mid", parentId: top.id });
    const leaf = await make({ title: "Leaf", parentId: mid.id });
    const r = await move(OP, top);
    expect(r.json.moved).toBe(3);
    const there = Object.fromEntries((await itemsOf(to)).map((i) => [i.title, i]));
    expect(there["Mid"]!.parentId).toBe(top.id);
    expect(there["Leaf"]!.parentId).toBe(mid.id);
    expect(there["Top"]!.parentId).toBeUndefined();
    expect((await summaries()).slice(0, 2).every((x) => /with 2 sub-items/.test(x))).toBe(true);

    const parent = await make({ title: "Parent" });
    const child = await make({ title: "Child", parentId: parent.id });
    expect((await move(OP, child)).status).toBe(200);
    expect((await repo.getItem(tid, to, child.id))!.parentId).toBeUndefined();
    expect((await repo.getItem(tid, from, parent.id))!.parentId).toBeUndefined();
    void leaf;
  });

  it("refuses the whole move when a sub-item can't go, and names it", async () => {
    const top = await make({ title: "Top" });
    await make({ title: "Billed part", kind: "purchase", parentId: top.id });
    const r = await move(OP, top);
    expect(r.status).toBe(409);
    expect(r.json.message).toMatch(/"Billed part"/);
    expect((await repo.getItem(tid, from, top.id))!.projectId).toBe(from);
  });

  it("carries labels by name: uses the target's, makes the missing with their group, drops none it can place", async () => {
    const label = async (pid: string, body: Record<string, unknown>) => (await call(ADMIN, "POST", `${at(pid)}/labels`, body)).json as { id: string };
    const group = await label(from, { name: "Network", color: "info" });
    const kid = await label(from, { name: "Wi-Fi", color: "l1", parentId: group.id });
    const plain = await label(from, { name: "Urgent fix", color: "red" });
    const there = await label(to, { name: "urgent FIX", color: "ok" });
    const it = await make({ labelIds: [kid.id, plain.id] });
    const r = await move(OP, it);
    expect(r.json.left.labels).toBe(0);
    const labels = (await call(OP, "GET", `${at(to)}/labels`)).json.labels as { id: string; name: string; parentId?: string; color: string }[];
    const names = labels.map((l) => l.name).sort();
    expect(names).toEqual(["Network", "Wi-Fi", "urgent FIX"]);
    const net = labels.find((l) => l.name === "Network")!;
    expect(labels.find((l) => l.name === "Wi-Fi")).toMatchObject({ parentId: net.id, color: "l1" });
    const landed = (await repo.getItem(tid, to, it.id))!;
    expect([...(landed.labelIds ?? [])].sort()).toEqual([labels.find((l) => l.name === "Wi-Fi")!.id, there.id].sort());
    // Moving a second item with the same labels makes none again
    const again = await make({ labelIds: [kid.id] });
    await move(OP, again);
    expect(((await call(OP, "GET", `${at(to)}/labels`)).json.labels as unknown[]).length).toBe(3);
  });

  it("clears the deliverable and part, and the page it was made from", async () => {
    const part = (await call(OP, "POST", `${at(from)}/parts`, { name: "Sprint", startDate: "2026-12-01", endDate: "2026-12-14" })).json;
    const deliverable = (await call(OP, "POST", `${at(from)}/deliverables`, { name: "Rollout" })).json;
    const it = await make({ fields: { page: "main" } });
    const set = await call(OP, "PATCH", `${at(from)}/items/${it.id}`, { version: it.version, partId: part.id, deliverableId: deliverable.id });
    expect(set.status).toBe(200);
    await move(OP, set.json);
    const landed = (await repo.getItem(tid, to, it.id))!;
    expect(landed.partId).toBeUndefined();
    expect(landed.deliverableId).toBeUndefined();
    expect(landed.carriedFrom).toBeUndefined();
    expect(landed.fields.page).toBeUndefined();
  });

  it("keeps relations inside the moving group and drops those to what stays, counting them", async () => {
    const a = await make({ title: "A" });
    const b = await make({ title: "B", parentId: a.id });
    const stay = await make({ title: "Stays" });
    const rel = (x: Item, y: Item, type = "blocks") => call(OP, "POST", `${at(from)}/relations`, { from: x.id, to: y.id, type });
    expect((await rel(a, b, "relates_to")).status).toBe(201);
    expect((await rel(a, stay)).status).toBe(201);
    expect((await rel(stay, b, "relates_to")).status).toBe(201);
    const r = await move(OP, a);
    expect(r.json.left.relations).toBe(2);
    expect((await repo.listRelations(tid, from)).length).toBe(0);
    const kept = await repo.listRelations(tid, to);
    expect(kept.map((x) => [x.from, x.to].sort().join())).toEqual([[a.id, b.id].sort().join()]);
    expect(kept[0]!.projectId).toBe(to);
    expect((await summaries()).slice(0, 2).every((x) => /2 relations left behind/.test(x))).toBe(true);
  });

  it("brings its comments and files, which stay readable from the item", async () => {
    const it = await make({});
    await call(EDITOR, "POST", `${at(from)}/items/${it.id}/comments`, { body: "First thought" });
    await call(ADMIN, "POST", `${at(from)}/items/${it.id}/comments`, { body: "Second thought" });
    const ts = new Date().toISOString();
    const doc = DocumentRecord.parse({ tenantId: tid, projectId: from, itemId: it.id, id: "d_answer", name: "scan.pdf", contentType: "application/pdf", size: 10, key: "t/x/scan.pdf", scan: "clean", uploaded: true, state: "ready", version: 1, createdAt: ts, updatedAt: ts, updatedBy: s.pradeep.id });
    await repo.saveDoc(doc, { create: true });
    await move(OP, it);
    const thread = (await call(ADMIN, "GET", `${at(to)}/items/${it.id}/comments`)).json.comments as { body: string; projectId: string }[];
    expect(thread.map((m) => m.body)).toEqual(["First thought", "Second thought"]);
    expect(thread.every((m) => m.projectId === to)).toBe(true);
    expect(await repo.listComments(tid, from, it.id)).toEqual([]);
    expect(await repo.getDoc(tid, from, "d_answer")).toBeUndefined();
    expect(await repo.getDoc(tid, to, "d_answer")).toMatchObject({ itemId: it.id, key: "t/x/scan.pdf", projectId: to });
  });
});


describe("a move that can't be made", () => {
  it("is refused on a stale version, and changes nothing", async () => {
    const it = await make({});
    const edited = await call(ADMIN, "PATCH", `${at(from)}/items/${it.id}`, { version: it.version, title: "Edited first" });
    expect(edited.status).toBe(200);
    const r = await move(OP, it);
    expect(r.status).toBe(409);
    expect((await repo.getItem(tid, from, it.id))).toMatchObject({ projectId: from, title: "Edited first" });
    expect(await repo.getItem(tid, to, it.id)).toBeUndefined();
  });

  it("is refused when it is more than one write holds, and changes nothing", async () => {
    const it = await make({});
    for (let n = 0; n < 50; n++) await call(ADMIN, "POST", `${at(from)}/items/${it.id}/comments`, { body: `Note ${n}` });
    const r = await move(OP, it);
    expect(r.status).toBe(400);
    expect(r.json.error).toBe("too_big");
    expect((await repo.listComments(tid, from, it.id)).length).toBe(50);
    expect(await repo.getItem(tid, to, it.id)).toBeUndefined();
  });

  it("leaves no trace on a partition key it never used", async () => {
    const it = await make({});
    await move(OP, it);
    expect(await repo.table.get(keys.item(tid, from, it.id).PK, keys.item(tid, from, it.id).SK)).toBeUndefined();
  });
});


describe("work with a draft of neon1's under it", () => {
  it("is refused without saying a draft is there, and a reason they can see is still given", async () => {
    const top = await make({ title: "Shown" });
    const draft = await make({ kind: "option", title: "Secret draft", status: "draft" }, from, OP);
    const row = (await repo.getItem(tid, from, draft.id))!;
    await repo.saveItem({ ...row, parentId: top.id, version: row.version + 1 } as Item, { version: row.version });
    for (const verb of ["move", "duplicate"]) {
      const go = (as: string) => call(as, "POST", `${at(from)}/items/${top.id}/${verb}`, { version: top.version, toProjectId: to });
      const theirs = await go(ADMIN);
      expect(theirs.status, verb).toBe(409);
      expect(JSON.stringify(theirs.json), verb).not.toMatch(/Secret|draft|option/i);
      expect(JSON.stringify((await go(OP)).json), verb).toContain("Secret draft");
    }
    // An unrelated draft no longer hides why
    const change = await make({ kind: "change", title: "A change" });
    expect((await move(ADMIN, change)).json.message).not.toMatch(/as it is/);
  });
});
