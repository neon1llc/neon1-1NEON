// apps/api/src/money-reads.test.ts - Keep client visibility and read costs under test as an organization grows.


import { afterEach, expect, it, vi } from "vitest";
import { DocumentRecord, Item } from "@1neon/domain";
import { createApp } from "./app.ts";
import { asClient } from "./lib/viewer.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const operator = "operator@example.invalid";
const cfg = { env: "local" as const, publicUrl: "https://example.invalid", operatorEmails: [operator], devAuth: true };
const roles = ["operator", "admin", "editor", "viewer"] as const;
type Role = typeof roles[number];

afterEach(() => { vi.useRealTimers(); });


// Keep real memberships and one project. Its drafts have attachments, editing markers and old notices.
async function fixture(role: Role = "admin") {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-12-10T18:00:00Z"));
  const table = new MemoryTable();
  const repo = new Repo(table);
  const { acme, raj, dana, pradeep, lee } = await seed(repo, operator);
  const tid = acme.id;
  const project = (await repo.listProjects(tid)).find((p) => p.key === "FLOW-1")!;
  const pid = project.id;
  table.restore(table.snapshot().filter((r) => !r.PK.startsWith(`T#${tid}#`) &&
    !(r.PK === `T#${tid}` && (r.SK.startsWith("CAL#") || (r.SK.startsWith("PROJ#") && r.id !== pid)))));
  if (role === "viewer") await repo.saveMember({ ...(await repo.getMember(tid, dana.id))!, access: "viewer" }, { version: 1 });
  const user = role === "operator" ? pradeep : role === "admin" ? raj : dana;
  const at = "2026-12-10T17:00:00.000Z";
  const common = { tenantId: tid, projectId: pid, createdAt: at, updatedAt: at, updatedBy: pradeep.id, version: 1 };
  const items = ["task", "option", "invoice"].map((kind, n) => Item.parse({
    ...common, id: "i" + n, kind, title: n ? "Private " + kind : "Shared task", body: "",
    fields: kind === "invoice" ? { type: "final", lines: [{ text: "Work", unitCents: 200 }] } : {},
    rank: String(n + 1), status: n ? "draft" : "open", assigneeId: n ? undefined : raj.id,
  }));
  for (const [n, item] of items.entries()) {
    await repo.saveItem(item, { create: true });
    const doc = DocumentRecord.parse({ ...common, id: "d" + item.id, itemId: item.id, name: item.title, size: 1, key: "file", contentType: "text/plain", scan: "clean", uploaded: true });
    await table.write([repo.docOp(doc, { create: true })]);
    await repo.markEditing(tid, pid, { recordId: item.id, userId: pradeep.id, name: pradeep.name, expiresAt: "2026-12-10T19:00:00Z" });
    await table.write([repo.auditOp({ tenantId: tid, actorId: "system", target: item.id, action: "comment.created", summary: project.key + ": " + item.title }, new Date(Date.parse(at) + n).toISOString())]);
  }
  const docs = await repo.listDocs(tid, pid);
  const edits = await repo.listEdits(tid, pid);
  const events = await repo.listAllAudit(tid);
  const app = createApp({ cfg, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage(), outbox: "worker" });
  const queries = vi.spyOn(table, "query");
  const pages = vi.spyOn(table, "queryPage");
  const gets = vi.spyOn(table, "get");
  const indexes = vi.spyOn(table, "queryIndex");
  async function get(path: string, email = user.email, status = 200) {
    for (const spy of [queries, pages, gets, indexes]) spy.mockClear();
    const res = await app.request(`/1NEON/api/t/${tid}/${path}`, { headers: { "x-dev-user": email, "x-1neon": "1" } });
    const body = await res.json();
    expect(res.status, JSON.stringify(body)).toBe(status);
    return body;
  }
  const reads = () => queries.mock.calls.length + pages.mock.calls.length + gets.mock.calls.length + indexes.mock.calls.length;
  async function grow(n: number) {
    for (let i = 1; i <= n; i++) await repo.saveProject({ ...project, id: "pExtra" + i, key: "OTHER-" + i }, { create: true });
  }
  return { repo, tid, project, items, docs, edits, events, lee, get, grow, reads, queries, pages, gets };
}


it.each(roles)("preserves project, bell and Home responses for %s", async (role) => {
  const { project, items, docs, edits, events, get, lee } = await fixture(role);
  const op = role === "operator";
  const visible = <T>(rows: T[]) => op ? rows : rows.slice(0, 1);
  const notes = visible(events).reverse();
  expect(await get("notifications")).toEqual({
    unread: notes.length,
    events: notes.map((e) => ({
      ...e, group: "comments", level: "normal", unread: true,
      link: { project: project.key, item: e.target, layer: e.target === "i1" ? "needs" : "execution" },
    })),
  });
  const waiting = op ? [{ itemId: "i2", title: "Check and issue the draft: private invoice", kind: "invoice", action: "issue" }]
    : role === "admin" ? [{ itemId: "i0", title: "Shared task", kind: "task", action: "do" }] : [];
  expect(await get("workspace")).toEqual({
    counts: { projects: 1, archived: 0, deciding: 1, building: 0, people: 3, team: 2, invited: 0, documents: visible(docs).length },
    waiting: waiting.map((w) => ({ ...w, projectId: project.id, projectKey: project.key, projectName: project.name })),
    waitingTotal: waiting.length, assigned: { rows: [], total: 0, projects: [] }, updates: [], away: [],
    glance: [{ key: project.key, name: project.name, stage: "Decide", layer: "needs", closed: false, health: project.health, targetDate: project.targetDate, done: 0, total: op ? 2 : 1, overdue: 0, blocked: 0 }],
    activity: notes.map((e) => ({ ...e, by: "" })),
  });
  expect(await get("projects/" + project.id)).toEqual({ project, items: visible(items), docs: visible(docs), edits: visible(edits) });
  for (const path of ["projects/" + project.id, "workspace", "notifications"]) await get(path, lee.email, 404);
});


it.each([1, 8, 24])("opening a project ignores unrelated projects (%i)", async (n) => {
  const { project, get, grow, reads, queries } = await fixture();
  const path = "projects/" + project.id;
  const before = await get(path);
  const cost = reads();
  await grow(n);
  expect(await get(path)).toEqual(before);
  expect(reads()).toBeLessThanOrEqual(cost);
  expect(queries.mock.calls.filter(([pk]) => pk.includes("#P#pExtra"))).toHaveLength(0);
});


it.each(["admin", "operator"] as const)("counts the reads behind the bell and Home for %s", async (role) => {
  const { get, grow, reads } = await fixture(role);
  for (const count of [1, 25]) {
    if (count > 1) await grow(count - 1);
    await get("notifications");
    const bell = reads();
    await get("workspace");
    const home = reads();
    process.stdout.write(JSON.stringify({ role, count, bell, home }) + "\n");
    expect(bell).toBeLessThanOrEqual(12);
    // neon1's Home also reads the one first read request row, to list what still waits on it
    expect(home).toBeLessThanOrEqual(9 + count * 2 + (role === "operator" ? 1 : 0));
  }
});


it("checks both ends of relations and reads past hidden pages without visiting unrelated projects", async () => {
  const { repo, tid, project, items, get, grow, queries } = await fixture();
  await grow(8);
  const task = items[0]!;
  await repo.saveItem({ ...task, id: "i3" }, { create: true });
  const at = (n: number) => new Date(Date.parse(task.createdAt) + 1000 * n).toISOString();
  const event = (target: string, n: number) => repo.auditOp({
    tenantId: tid, actorId: "system", action: "relation.created", target, summary: project.key + ": " + target,
  }, at(n));
  for (const [id, to] of [["rShown", "i3"], ["rHidden", "i1"]] as const) {
    await repo.table.write([repo.relationOp({
      tenantId: tid, projectId: project.id, id, from: task.id, to, kind: "relates_to",
      version: 1, createdAt: at(1), updatedAt: at(1), updatedBy: task.updatedBy,
    }, { create: true })]);
  }
  await repo.table.write([event("rShown", 1), ...Array.from({ length: 65 }, (_, i) => event("rHidden", i + 2))]);
  const bell = await get("notifications");
  expect(bell).toMatchObject({ unread: 2, events: [{ target: "rShown" }, { target: task.id }] });
  expect(queries.mock.calls.filter(([pk]) => pk.includes("#P#pExtra"))).toHaveLength(0);
});


it("finds drafts in Trash even when a notice or attachment points to their former project", async () => {
  const { repo, tid, project, items, get } = await fixture();
  const other = { ...project, id: "pTrash", key: "TRASH-1", deletedAt: project.createdAt };
  await repo.saveProject(other, { create: true });
  const item = items[1]!;
  await repo.table.write([
    { delete: { PK: `T#${tid}#P#${project.id}`, SK: "ITEM#" + item.id } },
    repo.itemOp({ ...item, projectId: other.id }, { create: true }),
    repo.auditOp({ tenantId: tid, actorId: "system", action: "comment.created", target: item.id, summary: "Private without a key" }),
  ]);
  expect(await get("notifications")).toMatchObject({ unread: 1, events: [{ target: "i0" }] });
  expect(await get("projects/" + project.id)).toMatchObject({ docs: [{ itemId: "i0" }], edits: [{ recordId: "i0" }] });
});


it.each(["workspace", "calendar", "insights"])("%s reads live project items once in bounded parallel groups", async (path) => {
  const { get, grow, queries, repo, tid, project, items } = await fixture("operator");
  await grow(20);
  await repo.saveProject({ ...project, id: "pArchived", key: "OLD-1", archived: true }, { create: true });
  await repo.saveItem({ ...items[0]!, id: "iLate", dueDate: "2026-12-01" }, { create: true });
  await repo.saveItem({ ...items[0]!, id: "iNews", kind: "update", title: "Latest" }, { create: true });
  const before = await get(path);
  if (path === "workspace") expect(before).toMatchObject({ counts: { projects: 21 }, updates: [{ title: "Latest" }] });
  if (path === "calendar") expect(before).toMatchObject({ entries: [{ itemId: "iLate", overdue: true }] });
  if (path === "insights") expect(before).toMatchObject({ work: { overdue: 1 } });

  // Make simultaneous reads observable without measuring wall time on a shared machine
  let active = 0, peak = 0;
  const query = MemoryTable.prototype.query.bind(repo.table);
  queries.mockImplementation(async (pk, prefix, opts) => {
    if (prefix !== "ITEM#") return query(pk, prefix, opts);
    peak = Math.max(peak, ++active);
    try { return await query(pk, prefix, opts); } finally { active--; }
  });
  expect(await get(path)).toEqual(before);
  const partitions = queries.mock.calls.filter(([, prefix]) => prefix === "ITEM#").map(([pk]) => pk);
  expect(partitions).not.toContain(`T#${tid}#P#pArchived`);
  expect(partitions).toHaveLength(21);
  expect(new Set(partitions).size).toBe(21);
  expect(peak).toBeGreaterThan(1);
  expect(peak).toBeLessThanOrEqual(10);
});


it.each([-2000, -1999, 0, 1999, 2000])("checks only the old comment's audit window at offset %i ms", async (offset) => {
  const { repo, tid, project, items, grow, queries, pages } = await fixture();
  await grow(8);
  const option = items[1]!;
  await repo.saveItem({ ...option, status: "proposed", version: 2 }, { version: 1 });
  const note = {
    tenantId: tid, projectId: project.id, itemId: option.id, id: "legacy", authorId: option.updatedBy,
    authorName: "Writer", body: "No draft flag", at: "2026-12-10T16:00:00.000Z",
  };
  const event = (ms: number, actorId: string) => repo.auditOp({
    tenantId: tid, actorId, target: option.id, action: "comment.drafted", summary: "Old note",
  }, new Date(Date.parse(note.at) + ms).toISOString());
  // Several pages of other authors inside the window, with unrelated history on either side
  await repo.table.write([repo.commentOp(note), event(offset, note.authorId), ...Array.from({ length: 70 }, (_, i) => event(i - 1000, "other"))]);
  for (const side of [-1, 1]) for (let i = 0; i < 4; i++) {
    await repo.table.write(Array.from({ length: 75 }, (_, j) => event(side * (5000 + 100 * i + j), "other")));
  }
  const seen = await asClient("reader", [operator], () => repo.listComments(tid, project.id, option.id));
  expect(seen).toEqual(Math.abs(offset) < 2000 ? [] : [note]);
  expect(queries.mock.calls.filter(([pk]) => pk.endsWith("#AUDIT") || pk.includes("#P#pExtra"))).toEqual([]);
  const evaluated = await Promise.all(pages.mock.results.map((r) => r.value));
  expect(evaluated.reduce((n, p) => n + p.evaluated, 0)).toBeLessThan(150);
});


it("shares the export audit read with old and deleted comments", async () => {
  const { repo, tid, project, items, queries, get } = await fixture();
  const option = items[1]!;
  await repo.saveItem({ ...option, status: "proposed", version: 2 }, { version: 1 });
  const note = { tenantId: tid, projectId: project.id, authorId: option.updatedBy, authorName: "Writer", at: option.createdAt };
  await repo.table.write([
    repo.commentOp({ ...note, id: "old", itemId: option.id, body: "Shared" }),
    repo.commentOp({ ...note, id: "gone", itemId: "iGone", body: "Deleted task" }),
    repo.auditOp({ tenantId: tid, actorId: note.authorId, action: "task.deleted", target: "iGone", summary: "Deleted" }),
  ]);
  const result = await get("export/history");
  expect(result).toMatchObject({ comments: expect.arrayContaining([expect.objectContaining({ id: "old" }), expect.objectContaining({ id: "gone" })]) });
  expect(queries.mock.calls.filter(([pk]) => pk.endsWith("#AUDIT"))).toHaveLength(1);
});


it.each(roles)("the workspace overdue count matches Delivery for %s with hidden charts", async (role) => {
  const { repo, project, items, get } = await fixture(role);
  const late = { ...items[0]!, dueDate: "2026-12-09" };
  await repo.saveItem({ ...late, id: "iLate" }, { create: true });
  await repo.saveItem({ ...late, id: "iArchived", archivedAt: project.createdAt }, { create: true });
  await repo.saveItem({ ...late, id: "iMetric", kind: "metric" }, { create: true });
  await repo.saveItem({ ...late, id: "iBlocked", status: "blocked", dueDate: "2026-12-15" }, { create: true });
  await repo.saveItem({ ...late, id: "iDraft", kind: "option", status: "draft" }, { create: true });
  const overdue = role === "operator" ? 2 : 1;
  expect(await get("workspace")).toMatchObject({ glance: [{ overdue, blocked: 1 }] });
  expect(await get("insights")).toMatchObject({ work: { overdue } });
});


it.each(["notifications", "activity", "stream", "comments"])("%s skips invoice opens outside the changes feed before resolving drafts", async (page) => {
  const { repo, tid, project, get, queries, grow, items } = await fixture();
  await grow(8);
  const other = { ...items[2]!, id: "iElsewhere", projectId: "pExtra1", status: "issued" as const };
  await repo.saveItem(other, { create: true });
  const path = page === "stream" ? `projects/${project.id}/stream`
    : page === "comments" ? `projects/${project.id}/items/i0/comments` : page;
  const before = await get(path);
  await repo.table.write([repo.auditOp({ tenantId: tid, actorId: other.updatedBy, action: "invoice.opened", target: other.id, summary: "Opened invoice" })]);
  expect(await get(path)).toEqual(before);
  expect(queries.mock.calls.filter(([pk]) => pk.includes("#P#pExtra"))).toHaveLength(0);
  expect(await get("activity?tier=audit")).toEqual(expect.arrayContaining([expect.objectContaining({ target: other.id, action: "invoice.opened" })]));
});


it("an item's own history does not look up unrelated comments, even across several pages", async () => {
  const { repo, tid, project, get, queries, grow, items } = await fixture();
  await grow(8);
  const other = { ...items[0]!, id: "iElsewhere", projectId: "pExtra1" };
  await repo.saveItem(other, { create: true });
  const path = `projects/${project.id}/items/i0/comments`;
  const before = await get(path);
  await repo.table.write(Array.from({ length: 55 }, () => repo.auditOp({
    tenantId: tid, actorId: other.updatedBy, action: "comment.created", target: other.id, summary: "OTHER-1: another task",
  })));
  expect(await get(path)).toEqual(before);
  expect(queries.mock.calls.filter(([pk]) => pk.includes("#P#pExtra"))).toHaveLength(0);
});


it.each(["admin", "operator"] as const)("looks up each bell destination once for %s and keeps all notices", async (role) => {
  const { repo, tid, project, items, get, gets } = await fixture(role);
  const task = items[0]!;
  await repo.table.write(Array.from({ length: 20 }, (_, i) => repo.auditOp({
    tenantId: tid, actorId: "system", action: i % 2 ? "calendar.updated" : "comment.created",
    target: i % 2 ? "eMissing" : task.id, summary: project.key + ": message " + i,
  })));
  const bell = await get("notifications");
  expect(bell).toMatchObject({
    unread: role === "operator" ? 23 : 21,
    events: expect.arrayContaining([
      expect.objectContaining({ target: task.id, link: { project: project.key, layer: "execution", item: task.id } }),
      expect.objectContaining({ target: "eMissing", link: { page: "workspace", anchor: "coming-up" } }),
    ]),
  });
  const destinations = gets.mock.calls.map(([, sk]) => sk).filter((sk) => sk === "ITEM#i0" || sk === "CAL#eMissing");
  expect(destinations.sort()).toEqual(["CAL#eMissing", "ITEM#i0"]);
});
