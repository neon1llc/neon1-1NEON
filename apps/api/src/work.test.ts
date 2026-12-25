// apps/api/src/work.test.ts - Planning on work items through the API: priority, dates, labels,
// sub-items, relations, deliverables, hours, triage, archive, and saved views, with who may do what.


import { beforeEach, describe, expect, it } from "vitest";
import { Item, Member, User, newId } from "@1neon/domain";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo, keys } from "./store/repo.ts";


const OP = "pradeep@neon1.tech";
const ADMIN = "priya@harborlineoutfitters.example";
const EDITOR = "tomas@harborlineoutfitters.example";
const VIEWER = "vera@harborlineoutfitters.example";
let app: ReturnType<typeof createApp>;
let repo: Repo;
let table: MemoryTable;
let tid: string;
let pid: string;


beforeEach(async () => {
  table = new MemoryTable();
  repo = new Repo(table);
  const s = await seed(repo, OP);
  tid = s.acme.id;
  // A client viewer, who reads and comments but changes nothing
  const ts = new Date().toISOString();
  const vera = User.parse({ id: newId("u"), email: VIEWER, name: "Vera Holt", version: 1, createdAt: ts, updatedAt: ts, updatedBy: s.pradeep.id });
  await repo.createUser(vera);
  await repo.saveMember(Member.parse({ tenantId: tid, userId: vera.id, email: VIEWER, name: vera.name, access: "viewer", status: "joined", invitedBy: s.pradeep.id, invitedAt: ts, joinedAt: ts, version: 1, createdAt: ts, updatedAt: ts, updatedBy: s.pradeep.id }), { create: true });
  app = createApp({
    cfg: { env: "local", publicUrl: "https://neon1.tech", operatorEmails: [OP], devAuth: true },
    repo,
    directory: new MemoryDirectory(),
    mailer: new MemoryMailer(),
    storage: new MemoryStorage(),
  });
  pid = (await call(ADMIN, "POST", `/t/${tid}/projects`, { name: "Planning project" })).json.id;
});


async function call(as: string, method: string, path: string, body?: unknown) {
  const r = await app.request(`/1NEON/api${path}`, {
    method,
    headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await r.text();
  return { status: r.status, json: text ? JSON.parse(text) : undefined };
}


const base = () => `/t/${tid}/projects/${pid}`;
// Make an item as the admin (or whoever) and return it
async function make(body: Record<string, unknown>, as = ADMIN) {
  const r = await call(as, "POST", `${base()}/items`, { kind: "task", title: "Item", ...body });
  expect(r.status, JSON.stringify(r.json)).toBe(201);
  return r.json as Item;
}


describe("priority, dates, and statuses", () => {
  it("default an item's priority to none, and keep one that is set", async () => {
    expect((await make({})).priority).toBe("none");
    expect((await make({ priority: "urgent", startDate: "2026-12-01", dueDate: "2026-12-09" })).priority).toBe("urgent");
    expect((await call(ADMIN, "POST", `${base()}/items`, { kind: "task", title: "x", priority: "critical" })).status).toBe(400);
  });

  it("read an item stored before these fields as priority none, and still edit it", async () => {
    const ts = new Date().toISOString();
    const old = { tenantId: tid, projectId: pid, id: "i_old", kind: "task", title: "Old task", body: "", status: "open", rank: "m", fields: {}, version: 1, createdAt: ts, updatedAt: ts, updatedBy: "u" };
    await table.write([{ put: { ...keys.item(tid, pid, "i_old"), type: "item", ...old }, guard: { create: true } }]);
    const read = await call(ADMIN, "GET", base());
    const got = (read.json.items as Item[]).find((i) => i.id === "i_old")!;
    expect(Item.parse(got).priority).toBe("none");
    const edit = await call(ADMIN, "PATCH", `${base()}/items/i_old`, { version: 1, priority: "high" });
    expect(edit.json.priority).toBe("high");
  });

  it("refuse a start after the due date, on create and on an edit that sends only one date", async () => {
    expect((await call(ADMIN, "POST", `${base()}/items`, { kind: "task", title: "x", startDate: "2026-12-10", dueDate: "2026-12-01" })).status).toBe(400);
    const it = await make({ dueDate: "2026-12-05" });
    const late = await call(ADMIN, "PATCH", `${base()}/items/${it.id}`, { version: it.version, startDate: "2026-12-06" });
    expect(late.status).toBe(400);
    expect(late.json.message).toMatch(/after the due date/);
    expect((await call(ADMIN, "PATCH", `${base()}/items/${it.id}`, { version: it.version, startDate: "2026-12-05" })).status).toBe(200);
  });

  it("take backlog and cancelled, keep blocked, and clear completion when cancelled", async () => {
    let it = await make({ status: "backlog" });
    for (const status of ["blocked", "cancelled", "open", "done", "cancelled"]) {
      const r = await call(ADMIN, "PATCH", `${base()}/items/${it.id}`, { version: it.version, status });
      expect(r.status, status).toBe(200);
      it = r.json;
    }
    expect(it.completedAt).toBeUndefined();
    expect((await call(ADMIN, "PATCH", `${base()}/items/${it.id}`, { version: it.version, status: "paused" })).status).toBe(400);
  });

  it("never show cancelled work as overdue", async () => {
    const past = "2026-01-05";
    await make({ title: "Dropped", status: "cancelled", dueDate: past });
    await make({ title: "Late", status: "open", dueDate: past });
    const cal = await call(ADMIN, "GET", `/t/${tid}/calendar?month=2026-01`);
    const entry = (title: string) => (cal.json.entries as { title: string; overdue: boolean; done: boolean }[]).find((e) => e.title === title)!;
    expect(entry("Late")).toMatchObject({ overdue: true, done: false });
    expect(entry("Dropped")).toMatchObject({ overdue: false, done: true });
  });

  it("refuse planning fields on a record", async () => {
    const r = await call(OP, "POST", `${base()}/items`, { kind: "time", title: "Hours", fields: { date: "2026-12-01", hours: 1 }, priority: "high" });
    expect(r.status).toBe(400);
  });
});


describe("labels", () => {
  const labels = () => `${base()}/labels`;

  it("let an editor add one and a viewer read it, but not change it", async () => {
    const made = await call(EDITOR, "POST", labels(), { name: "Wiring", color: "amber" });
    expect(made.status).toBe(201);
    expect((await call(VIEWER, "GET", labels())).json.labels).toHaveLength(1);
    expect((await call(VIEWER, "POST", labels(), { name: "Nope", color: "red" })).status).toBe(403);
    expect((await call(VIEWER, "PATCH", `${labels()}/${made.json.id}`, { version: 1, name: "X" })).status).toBe(403);
    expect((await call(VIEWER, "DELETE", `${labels()}/${made.json.id}?version=1`)).status).toBe(403);
  });

  it("take portal colors only, and names once", async () => {
    expect((await call(ADMIN, "POST", labels(), { name: "A", color: "#ff0000" })).status).toBe(400);
    expect((await call(ADMIN, "POST", labels(), { name: "Wiring", color: "ok" })).status).toBe(201);
    expect((await call(ADMIN, "POST", labels(), { name: "wiring", color: "ok" })).status).toBe(400);
  });

  it("group one level deep and refuse a loop", async () => {
    const a = (await call(ADMIN, "POST", labels(), { name: "Site", color: "l1" })).json;
    const b = (await call(ADMIN, "POST", labels(), { name: "Rack", color: "l2", parentId: a.id })).json;
    expect((await call(ADMIN, "POST", labels(), { name: "Cable", color: "l3", parentId: b.id })).status).toBe(400);
    expect((await call(ADMIN, "PATCH", `${labels()}/${a.id}`, { version: a.version, parentId: b.id })).status).toBe(400);
    expect((await call(ADMIN, "PATCH", `${labels()}/${a.id}`, { version: a.version, parentId: a.id })).status).toBe(400);
  });

  it("put children at the top when their group is removed", async () => {
    const a = (await call(ADMIN, "POST", labels(), { name: "Site", color: "l1" })).json;
    const b = (await call(ADMIN, "POST", labels(), { name: "Rack", color: "l2", parentId: a.id })).json;
    expect((await call(ADMIN, "DELETE", `${labels()}/${a.id}?version=${a.version}`)).status).toBe(200);
    const left = (await call(ADMIN, "GET", labels())).json.labels;
    expect(left).toHaveLength(1);
    expect(left[0].id).toBe(b.id);
    expect(left[0].parentId).toBeUndefined();
  });

  it("go on items only from the project", async () => {
    const l = (await call(ADMIN, "POST", labels(), { name: "Wiring", color: "info" })).json;
    expect((await make({ labelIds: [l.id] })).labelIds).toEqual([l.id]);
    expect((await call(ADMIN, "POST", `${base()}/items`, { kind: "task", title: "x", labelIds: ["l_other"] })).status).toBe(400);
    expect((await call(ADMIN, "POST", `${base()}/items`, { kind: "task", title: "x", labelIds: [l.id, l.id] })).status).toBe(400);
  });
});


describe("sub-items", () => {
  it("roll progress up through the levels", async () => {
    const top = await make({ title: "Cutover" });
    const mid = await make({ title: "Racks", parentId: top.id });
    await make({ title: "A", parentId: mid.id, status: "done" });
    await make({ title: "B", parentId: mid.id });
    await make({ title: "C", parentId: top.id, status: "done" });
    await make({ title: "D", parentId: top.id, status: "cancelled" });
    const sums = (await call(VIEWER, "GET", `${base()}/progress`)).json.items;
    expect(sums[top.id]).toMatchObject({ done: 2, total: 3, percent: 67 });
    expect(sums[mid.id]).toMatchObject({ done: 1, total: 2, percent: 50 });
  });

  it("refuse a loop, a parent from elsewhere, a record, and the item itself", async () => {
    const a = await make({ title: "A" });
    const b = await make({ title: "B", parentId: a.id });
    const c = await make({ title: "C", parentId: b.id });
    const patch = (it: Item, parentId: string) => call(ADMIN, "PATCH", `${base()}/items/${it.id}`, { version: it.version, parentId });
    expect((await patch(a, c.id)).status).toBe(400);
    expect((await patch(a, a.id)).status).toBe(400);
    expect((await patch(a, "i_missing")).status).toBe(400);
    const hours = (await call(OP, "POST", `${base()}/items`, { kind: "time", title: "Hours", fields: { date: "2026-12-01", hours: 1 } })).json;
    expect((await patch(a, hours.id)).status).toBe(400);
    expect((await call(ADMIN, "PATCH", `${base()}/items/${a.id}`, { version: a.version, parentId: null })).status).toBe(200);
  });
});


describe("hours", () => {
  it("are neon1's to set, and anyone on the project may read the roll-up", async () => {
    const it = await make({});
    for (const as of [EDITOR, ADMIN]) {
      expect((await call(as, "PATCH", `${base()}/items/${it.id}`, { version: it.version, estimateHours: 4 })).status).toBe(403);
      expect((await call(as, "POST", `${base()}/items`, { kind: "task", title: "x", loggedHours: 1 })).status).toBe(403);
    }
    const set = await call(OP, "PATCH", `${base()}/items/${it.id}`, { version: it.version, estimateHours: 4, loggedHours: 1.25 });
    expect(set.status).toBe(200);
    expect((await call(OP, "PATCH", `${base()}/items/${it.id}`, { version: set.json.version, loggedHours: 1.1 })).status).toBe(400);
    expect((await call(VIEWER, "GET", `${base()}/progress`)).json.items[it.id]).toMatchObject({ estimateHours: 4, loggedHours: 1.25 });
  });

  it("add up to a part and to the proposal option above it", async () => {
    // Shared, so the client has it
    const option = (await call(OP, "POST", `${base()}/items`, { kind: "option", title: "Option A", status: "proposed", estimateHours: 2 })).json;
    const part = await make({ title: "Part", parentId: option.id, estimateHours: 4 }, OP);
    await make({ title: "T1", parentId: part.id, estimateHours: 6, loggedHours: 2.5 }, OP);
    await make({ title: "T2", parentId: part.id, estimateHours: 3, loggedHours: 0.25 }, OP);
    const sums = (await call(ADMIN, "GET", `${base()}/progress`)).json.items;
    expect(sums[part.id]).toMatchObject({ estimateHours: 13, loggedHours: 2.75 });
    expect(sums[option.id]).toMatchObject({ estimateHours: 15, loggedHours: 2.75 });
  });
});


describe("relations", () => {
  const rel = () => `${base()}/relations`;

  it("are stored once and read from both items", async () => {
    const a = await make({ title: "Order switch" });
    const b = await make({ title: "Install switch" });
    // "Install switch is blocked by Order switch"
    const r = await call(EDITOR, "POST", rel(), { from: b.id, to: a.id, type: "blocked_by" });
    expect(r.status).toBe(201);
    expect(r.json).toMatchObject({ kind: "blocks", from: a.id, to: b.id });
    expect((await call(VIEWER, "GET", rel())).json.relations).toHaveLength(1);
    expect((await call(VIEWER, "GET", `${base()}/items/${a.id}/relations`)).json.relations).toEqual([{ id: r.json.id, type: "blocks", itemId: b.id, title: "Install switch" }]);
    expect((await call(VIEWER, "GET", `${base()}/items/${b.id}/relations`)).json.relations).toEqual([{ id: r.json.id, type: "blocked_by", itemId: a.id, title: "Order switch" }]);
  });

  it("allow one relation per pair, whichever way it is asked for", async () => {
    const a = await make({ title: "A" });
    const b = await make({ title: "B" });
    expect((await call(ADMIN, "POST", rel(), { from: a.id, to: b.id, type: "relates_to" })).status).toBe(201);
    for (const [from, to, type] of [[a.id, b.id, "relates_to"], [b.id, a.id, "relates_to"], [b.id, a.id, "blocks"], [a.id, b.id, "duplicate_of"]]) {
      expect((await call(ADMIN, "POST", rel(), { from, to, type })).status, `${type} ${from}`).toBe(409);
    }
  });

  it("show a constraint blocking a task, and refuse other records", async () => {
    const window = await make({ kind: "constraint", title: "Build window" }, OP);
    const score = await make({ title: "Score vendors" });
    const r = await call(EDITOR, "POST", rel(), { from: score.id, to: window.id, type: "blocked_by" });
    expect(r.status).toBe(201);
    expect(r.json).toMatchObject({ kind: "blocks", from: window.id, to: score.id });
    const news = await make({ kind: "update", title: "News", fields: { health: "on_track" } }, OP);
    expect((await call(EDITOR, "POST", rel(), { from: news.id, to: score.id, type: "blocks" })).status).toBe(409);
  });

  it("read a duplicate from the original as duplicated_by", async () => {
    const a = await make({ title: "Original" });
    const b = await make({ title: "Copy" });
    await call(ADMIN, "POST", rel(), { from: b.id, to: a.id, type: "duplicate_of" });
    expect((await call(ADMIN, "GET", `${base()}/items/${a.id}/relations`)).json.relations[0].type).toBe("duplicated_by");
    expect((await call(ADMIN, "GET", `${base()}/items/${b.id}/relations`)).json.relations[0].type).toBe("duplicate_of");
  });

  it("refuse itself, a stranger, and a viewer's change; and can be removed", async () => {
    const a = await make({ title: "A" });
    const b = await make({ title: "B" });
    expect((await call(ADMIN, "POST", rel(), { from: a.id, to: a.id, type: "blocks" })).status).toBe(409);
    expect((await call(ADMIN, "POST", rel(), { from: a.id, to: "i_missing", type: "blocks" })).status).toBe(409);
    expect((await call(VIEWER, "POST", rel(), { from: a.id, to: b.id, type: "blocks" })).status).toBe(403);
    const r = await call(ADMIN, "POST", rel(), { from: a.id, to: b.id, type: "blocks" });
    expect((await call(VIEWER, "DELETE", `${rel()}/${r.json.id}`)).status).toBe(403);
    expect((await call(ADMIN, "DELETE", `${rel()}/${r.json.id}`)).status).toBe(200);
    expect((await call(ADMIN, "GET", rel())).json.relations).toEqual([]);
  });

  it("drop out of reads when one of their items is deleted", async () => {
    const a = await make({ title: "A" });
    const b = await make({ title: "B" });
    await call(ADMIN, "POST", rel(), { from: a.id, to: b.id, type: "blocks" });
    expect((await call(ADMIN, "DELETE", `${base()}/items/${b.id}?version=${b.version}`)).status).toBe(200);
    expect((await call(ADMIN, "GET", rel())).json.relations).toEqual([]);
  });
});


describe("deliverables", () => {
  it("group items with progress, for a client viewer to read", async () => {
    const d = (await call(OP, "POST", `${base()}/deliverables`, { name: "Network cutover", dueDate: "2026-12-31" })).json;
    await make({ deliverableId: d.id, status: "done" });
    await make({ deliverableId: d.id });
    await make({ deliverableId: d.id, status: "cancelled" });
    const read = await call(VIEWER, "GET", `${base()}/deliverables`);
    expect(read.json.deliverables[0]).toMatchObject({ name: "Network cutover", progress: { done: 1, total: 2, percent: 50 } });
    expect((await call(VIEWER, "GET", `${base()}/progress`)).json.deliverables[d.id].percent).toBe(50);
  });

  it("are set by neon1 only, and only items of the project join", async () => {
    const d = (await call(OP, "POST", `${base()}/deliverables`, { name: "Rollout" })).json;
    for (const who of [ADMIN, EDITOR, VIEWER]) {
      expect((await call(who, "POST", `${base()}/deliverables`, { name: "No" })).status).toBe(403);
      expect((await call(who, "PATCH", `${base()}/deliverables/${d.id}`, { version: 1, name: "X" })).status).toBe(403);
      expect((await call(who, "DELETE", `${base()}/deliverables/${d.id}?version=1`)).status).toBe(403);
      expect((await call(who, "GET", `${base()}/deliverables`)).status).toBe(200);
    }
    expect((await call(OP, "PATCH", `${base()}/deliverables/${d.id}`, { version: 1, name: "Rollout 2" })).json.name).toBe("Rollout 2");
    expect((await call(ADMIN, "POST", `${base()}/items`, { kind: "task", title: "x", deliverableId: "d_other" })).status).toBe(400);
    expect((await call(OP, "DELETE", `${base()}/deliverables/${d.id}?version=2`)).status).toBe(200);
  });
});


describe("parts", () => {
  const part = (body: Record<string, unknown> = {}) => call(OP, "POST", `${base()}/parts`, { name: "Part 1", startDate: "2026-12-01", endDate: "2026-12-14", ...body });

  it("plan a stretch of work, with state and progress, for a client viewer to read", async () => {
    const now = new Date();
    const day = (n: number) => new Date(now.getTime() + n * 86_400_000).toISOString().slice(0, 10);
    const cur = (await part({ name: "Now", startDate: day(-3), endDate: day(3) })).json;
    const next = (await part({ name: "Next", startDate: day(10), endDate: day(20) })).json;
    await make({ partId: cur.id, status: "done" });
    await make({ partId: cur.id });
    await make({ partId: cur.id, status: "cancelled" });
    const read = await call(VIEWER, "GET", `${base()}/parts`);
    expect(read.status).toBe(200);
    expect(read.json.parts.map((s: { name: string; state: string }) => [s.name, s.state])).toEqual([["Now", "current"], ["Next", "upcoming"]]);
    expect(read.json.parts[0].progress).toEqual({ done: 1, total: 2, percent: 50, carried: 0 });
    expect(read.json.parts[1].progress.percent).toBeUndefined();
    const progress = (await call(VIEWER, "GET", `${base()}/progress`)).json;
    expect(progress.parts[cur.id].percent).toBe(50);
    expect(progress.parts[next.id].total).toBe(0);
    expect(progress.deliverables).toEqual({});
  });

  it("are set by neon1 only", async () => {
    const s = (await part()).json;
    for (const who of [ADMIN, EDITOR, VIEWER]) {
      expect((await call(who, "POST", `${base()}/parts`, { name: "No", startDate: "2027-01-01", endDate: "2027-01-02" })).status).toBe(403);
      expect((await call(who, "PATCH", `${base()}/parts/${s.id}`, { version: 1, name: "X" })).status).toBe(403);
      expect((await call(who, "DELETE", `${base()}/parts/${s.id}?version=1`)).status).toBe(403);
      expect((await call(who, "GET", `${base()}/parts`)).status).toBe(200);
    }
    expect((await call(OP, "PATCH", `${base()}/parts/${s.id}`, { version: 1, name: "Part one" })).json).toMatchObject({ name: "Part one", version: 2 });
    const trail = await repo.listAudit(tid);
    expect(trail.map((a) => a.action)).toEqual(expect.arrayContaining(["part.created", "part.updated"]));
  });

  it("refuse dates that end before they start, and let parts run side by side", async () => {
    expect((await part({ startDate: "2026-12-10", endDate: "2026-12-01" })).status).toBe(400);
    const a = (await part()).json;
    expect((await part({ name: "Alongside", startDate: "2026-12-10", endDate: "2026-12-20" })).status).toBe(201);
    expect((await call(OP, "PATCH", `${base()}/parts/${a.id}`, { version: 1, endDate: "2026-11-01" })).status).toBe(400);
    expect((await call(OP, "PATCH", `${base()}/parts/${a.id}`, { version: 1, endDate: "2026-12-15" })).status).toBe(200);
  });

  it("take items in and out, and only items of the project join", async () => {
    const s = (await part()).json;
    const it = await make({ partId: s.id });
    expect(it.partId).toBe(s.id);
    const out = await call(EDITOR, "PATCH", `${base()}/items/${it.id}`, { version: it.version, partId: null });
    expect(out.json.partId).toBeUndefined();
    const back = await call(EDITOR, "PATCH", `${base()}/items/${it.id}`, { version: out.json.version, partId: s.id });
    expect(back.json.partId).toBe(s.id);
    expect((await call(ADMIN, "POST", `${base()}/items`, { kind: "task", title: "x", partId: "s_other" })).status).toBe(400);
    expect((await call(ADMIN, "PATCH", `${base()}/items/${it.id}`, { version: back.json.version, partId: "s_other" })).status).toBe(400);
    // A record is not planned into a part
    expect((await call(OP, "POST", `${base()}/items`, { kind: "update", title: "News", partId: s.id })).status).toBe(400);
  });

  it("clear every item of a part with more than one batch of them", async () => {
    const s = (await part()).json;
    const ids: string[] = [];
    for (let n = 0; n < 95; n++) ids.push((await make({ partId: s.id })).id);
    expect((await call(OP, "DELETE", `${base()}/parts/${s.id}?version=1`)).status).toBe(200);
    for (const id of ids) expect((await repo.getItem(tid, pid, id))!.partId).toBeUndefined();
  });

  it("clear their items when removed, and leave a stale delete alone", async () => {
    const s = (await part()).json;
    const a = await make({ partId: s.id });
    const b = await make({ partId: s.id });
    const other = await make({});
    expect((await call(OP, "DELETE", `${base()}/parts/${s.id}?version=9`)).status).toBe(409);
    expect((await repo.getItem(tid, pid, a.id))!.partId).toBe(s.id);
    expect((await call(OP, "DELETE", `${base()}/parts/${s.id}?version=1`)).status).toBe(200);
    for (const i of [a, b]) {
      const now = (await repo.getItem(tid, pid, i.id))!;
      expect(now.partId).toBeUndefined();
      expect(now.version).toBe(i.version + 1);
    }
    expect((await repo.getItem(tid, pid, other.id))!.version).toBe(other.version);
    expect((await call(VIEWER, "GET", `${base()}/parts`)).json.parts).toEqual([]);
    expect((await repo.listAudit(tid)).map((x) => x.action)).toContain("part.deleted");
  });
});


describe("request triage", () => {
  const req = (as = ADMIN) => make({ kind: "request", title: "Add a printer" }, as);
  const triage = (as: string, it: Item, body: Record<string, unknown>) => call(as, "POST", `${base()}/items/${it.id}/triage`, { version: it.version, ...body });

  it("is neon1's and the client's approver's, not an editor's or a viewer's", async () => {
    const r = await req();
    for (const as of [EDITOR, VIEWER]) expect((await triage(as, r, { state: "accepted" })).status, as).toBe(403);
    const ok = await triage(OP, r, { state: "accepted", note: "Fits the care plan." });
    expect(ok.status).toBe(200);
    expect(ok.json.triage).toMatchObject({ state: "accepted", note: "Fits the care plan." });
    // With no decision maker named, the client's admin decides; accepting moves backlog work to to do
    const later = await make({ kind: "request", title: "A second screen", status: "backlog" });
    expect((await triage(ADMIN, later, { state: "accepted" })).json).toMatchObject({ status: "open", triage: { state: "accepted" } });
  });

  it("snoozes to a later day, declines, and goes back to pending", async () => {
    let r = await req();
    expect((await triage(OP, r, { state: "snoozed" })).status).toBe(400);
    expect((await triage(OP, r, { state: "snoozed", until: "2020-01-01" })).status).toBe(400);
    r = (await triage(OP, r, { state: "snoozed", until: "2099-01-01" })).json;
    expect(r.triage).toMatchObject({ state: "snoozed", until: "2099-01-01" });
    r = (await triage(OP, r, { state: "declined" })).json;
    expect(r.triage?.until).toBeUndefined();
    r = (await triage(OP, r, { state: "pending" })).json;
    expect(r.triage?.state).toBe("pending");
  });

  it("marks a duplicate of another request only", async () => {
    const a = await req();
    const b = await req();
    const task = await make({ title: "A task" });
    expect((await triage(OP, b, { state: "duplicate" })).status).toBe(400);
    expect((await triage(OP, b, { state: "duplicate", duplicateOf: b.id })).status).toBe(400);
    expect((await triage(OP, b, { state: "duplicate", duplicateOf: task.id })).status).toBe(400);
    const done = await triage(OP, b, { state: "duplicate", duplicateOf: a.id });
    expect(done.json.triage).toMatchObject({ state: "duplicate", duplicateOf: a.id });
    // A duplicate can't be the original of another
    const c = await req();
    expect((await triage(OP, c, { state: "duplicate", duplicateOf: b.id })).status).toBe(400);
  });

  it("applies to requests, and a client can't set it by editing or creating", async () => {
    const task = await make({ title: "A task" });
    expect((await triage(OP, task, { state: "accepted" })).status).toBe(400);
    const r = await call(EDITOR, "POST", `${base()}/items`, { kind: "request", title: "Another", triage: { state: "accepted", by: "u", at: new Date().toISOString() } });
    expect(r.status).toBe(201);
    expect(r.json.triage).toBeUndefined();
    const edit = await call(EDITOR, "PATCH", `${base()}/items/${r.json.id}`, { version: r.json.version, triage: { state: "accepted" } });
    expect(edit.json.triage).toBeUndefined();
  });
});


describe("archive", () => {
  const act = (as: string, it: Item, what: "archive" | "unarchive") => call(as, "POST", `${base()}/items/${it.id}/${what}`, { version: it.version });

  it("is neon1's alone, and takes done or cancelled work only", async () => {
    const open = await make({});
    const done = await make({ status: "done" });
    expect((await act(OP, open, "archive")).status).toBe(409);
    for (const as of [EDITOR, ADMIN, VIEWER]) expect((await act(as, done, "archive")).status, as).toBe(403);
    expect((await act(OP, done, "archive")).json.archivedAt).toBeTruthy();
    expect((await make({ status: "cancelled" }).then((c) => act(OP, c, "archive"))).status).toBe(200);
  });

  it("puts work away without deleting it, and restores it", async () => {
    const done = await make({ title: "Finished", status: "done" });
    const archived = (await act(OP, done, "archive")).json as Item;
    const all = (await call(ADMIN, "GET", base())).json.items as Item[];
    expect(all.find((i) => i.id === done.id)?.archivedAt).toBeTruthy();
    expect(((await call(ADMIN, "GET", `${base()}?archived=hide`)).json.items as Item[]).some((i) => i.id === done.id)).toBe(false);
    expect(((await call(ADMIN, "GET", `${base()}?archived=only`)).json.items as Item[]).map((i) => i.id)).toEqual([done.id]);
    // Archived work refuses edits until restored
    expect((await call(ADMIN, "PATCH", `${base()}/items/${done.id}`, { version: archived.version, title: "Renamed" })).status).toBe(409);
    expect((await act(OP, archived, "archive")).status).toBe(409);
    const back = (await act(OP, archived, "unarchive")).json as Item;
    expect(back.archivedAt).toBeUndefined();
    expect((await call(ADMIN, "PATCH", `${base()}/items/${done.id}`, { version: back.version, title: "Renamed" })).status).toBe(200);
    expect((await act(OP, back, "unarchive")).status).toBe(409);
  });

  it("never archives a record", async () => {
    const time = (await call(OP, "POST", `${base()}/items`, { kind: "time", title: "Hours", fields: { date: "2026-12-01", hours: 1 } })).json;
    expect((await act(OP, time, "archive")).status).toBe(409);
  });
});


describe("saved views", () => {
  const path = () => `/t/${tid}/views`;
  // The demo organization starts with one shared view; these begin with none
  beforeEach(async () => {
    for (const v of (await call(OP, "GET", path())).json.views) await call(OP, "DELETE", `${path()}/${v.id}?version=${v.version}`);
  });

  it("are made and changed by neon1 alone; clients read only the shared ones", async () => {
    await call(OP, "POST", path(), { name: "Private" });
    for (const as of [EDITOR, ADMIN, VIEWER]) {
      expect((await call(as, "GET", path())).json.views, as).toEqual([]);
      expect((await call(as, "POST", path(), { name: "Mine" })).status, as).toBe(403);
      expect((await call(as, "POST", path(), { name: "Mine", projectId: pid, visibility: "shared" })).status, as).toBe(403);
    }
  });

  it("can be shared with a project: everyone reads them, only the maker or a neon1 admin changes them", async () => {
    const made = await call(OP, "POST", path(), { name: "Open items", projectId: pid, visibility: "shared", filter: { partId: "none" } });
    expect(made.status).toBe(201);
    expect(made.json).toMatchObject({ visibility: "shared", filter: { partId: "none" } });
    // A shared view needs a project, and its name is the project's to hold once
    expect((await call(OP, "POST", path(), { name: "Loose", visibility: "shared" })).status).toBe(400);
    expect((await call(OP, "POST", path(), { name: "open items", projectId: pid, visibility: "shared" })).status).toBe(409);
    // Clients see it (and no personal view), and cannot change or delete it
    await call(OP, "POST", path(), { name: "Private", projectId: pid });
    for (const as of [EDITOR, ADMIN, VIEWER]) {
      expect((await call(as, "GET", path())).json.views.map((v: { name: string }) => v.name), as).toEqual(["Open items"]);
      expect((await call(as, "PATCH", `${path()}/${made.json.id}`, { version: 1, name: "Mine now" })).status, as).toBe(403);
      expect((await call(as, "DELETE", `${path()}/${made.json.id}?version=1`)).status, as).toBe(403);
    }
    // Another neon1 admin sees it, may change it, and still doesn't see the maker's personal ones
    const other = "neon1-second-admin@neon1.tech";
    const ts = new Date().toISOString();
    const second = User.parse({ id: newId("u"), email: other, name: "Second", operator: true, version: 1, createdAt: ts, updatedAt: ts, updatedBy: made.json.userId });
    await repo.createUser(second);
    const cfgApp = createApp({ cfg: { env: "local", publicUrl: "https://neon1.tech", operatorEmails: [OP, other], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage() });
    const asOther = async (method: string, p: string, b?: unknown) => { const r = await cfgApp.request(`/1NEON/api${p}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": other }, body: b === undefined ? undefined : JSON.stringify(b) }); return { status: r.status, json: (await r.json()) as { views: { name: string }[] } & Record<string, unknown> }; };
    expect((await asOther("GET", path())).json.views.map((v: { name: string }) => v.name)).toEqual(["Open items"]);
    expect((await asOther("PATCH", `${path()}/${made.json.id}`, { version: 1, name: "Open work" })).json).toMatchObject({ name: "Open work", userId: made.json.userId });
    expect((await asOther("DELETE", `${path()}/${made.json.id}?version=2`)).status).toBe(200);
    expect((await call(OP, "GET", path())).json.views.map((v: { name: string }) => v.name)).toEqual(["Private"]);
  });

  it("keeps views saved before sharing existed personal", async () => {
    const made = await call(OP, "POST", path(), { name: "Old" });
    const k = keys.view(tid, made.json.userId, made.json.id);
    const row = (await table.get(k.PK, k.SK))!;
    const { visibility: _v, ...old } = row as Record<string, unknown>;
    await table.write([{ put: old as never, guard: { always: true } }]);
    expect((await call(OP, "GET", path())).json.views[0].visibility).toBe("personal");
    expect((await call(EDITOR, "GET", path())).json.views).toEqual([]);
  });

  it("keep a filter, group, and sort, and change them", async () => {
    const made = await call(OP, "POST", path(), { name: "Urgent by label", projectId: pid, filter: { priorities: ["urgent", "high"] }, group: "label", sort: [{ field: "dueDate" }] });
    expect(made.status).toBe(201);
    expect(made.json).toMatchObject({ group: "label", filter: { priorities: ["urgent", "high"], archived: "hide" }, sort: [{ field: "dueDate", dir: "asc" }] });
    const next = await call(OP, "PATCH", `${path()}/${made.json.id}`, { version: 1, group: "status", name: "By status" });
    expect(next.json).toMatchObject({ name: "By status", group: "status", version: 2 });
    expect((await call(OP, "GET", path())).json.views).toHaveLength(1);
    expect((await call(OP, "DELETE", `${path()}/${made.json.id}?version=2`)).status).toBe(200);
    expect((await call(OP, "GET", path())).json.views).toEqual([]);
  });

  it("refuse a repeated name, a project that doesn't exist, and a bad definition", async () => {
    await call(OP, "POST", path(), { name: "Mine" });
    expect((await call(OP, "POST", path(), { name: "mine" })).status).toBe(409);
    expect((await call(OP, "POST", path(), { name: "Other", projectId: "p_missing" })).status).toBe(404);
    expect((await call(OP, "POST", path(), { name: "Bad", group: "color" })).status).toBe(400);
    expect((await call(OP, "POST", path(), { name: "Sorty", sort: [{ field: "title" }, { field: "rank" }, { field: "status" }, { field: "updated" }] })).status).toBe(400);
  });

  it("stay with the person who made them", async () => {
    const made = await call(OP, "POST", path(), { name: "Mine" });
    // Views are listed and read by their owner's ID, so another person's list starts empty
    expect(await repo.listViews(tid, "someone-else")).toEqual([]);
    expect(await repo.getView(tid, "someone-else", made.json.id)).toBeUndefined();
    expect((await repo.listViews(tid, made.json.userId)).map((v) => v.id)).toEqual([made.json.id]);
  });
});
