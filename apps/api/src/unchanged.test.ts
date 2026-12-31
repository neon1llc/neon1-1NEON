// apps/api/src/unchanged.test.ts - "Unchanged" answers: they read next to nothing, stop at the first save, and never
// stand in for a check of who is asking.


import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ADMIN, EDITOR, OP, OUTSIDER, VIEWER, app, call, from, repo, s, tid, to, twoProjects } from "./test/two-projects.ts";


beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2027-01-12T16:00:10Z"));
  await twoProjects();
});
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

async function get(as: string, path: string, mark?: string) {
  const r = await app.request(`/1NEON/api/t/${tid}${path}`, { headers: { "x-dev-user": as, "x-1neon": mark ? `1;${mark}` : "1" } });
  return { status: r.status, mark: r.headers.get("x-1neon-mark") ?? undefined, text: await r.text(), cache: r.headers.get("cache-control") };
}

const PATHS = () => ["/notifications", "/workspace", "/calendar", "/upcoming", "/insights", "/requests", "/projects", `/projects/${from}`, `/projects/${from}/stream`];


it("answers unchanged, with a handful of reads, until something is saved", async () => {
  const spies = (["get", "query", "queryPage", "queryIndex", "rev"] as const).map((name) => vi.spyOn(repo.table, name));
  for (const path of PATHS()) {
    const first = await get(ADMIN, path);
    expect(first, path).toMatchObject({ status: 200, mark: expect.any(String) });
    for (const spy of spies) spy.mockClear();
    expect(await get(ADMIN, path, first.mark), path).toEqual({ status: 204, mark: first.mark, text: "", cache: "no-store" });
    // Who is asking (2), the organization and their place in it (2), its mark, and for a project who is editing it and
    // whether this view is on record (2)
    expect(spies.reduce((n, spy) => n + spy.mock.calls.length, 0), path).toBeLessThanOrEqual(path === `/projects/${from}` ? 7 : 6);
  }
  const marks = await Promise.all(PATHS().map(async (path) => (await get(ADMIN, path)).mark));
  expect((await call(EDITOR, "POST", `/t/${tid}/projects/${to}/items`, { kind: "task", title: "New work" })).status).toBe(201);
  for (const [i, path] of PATHS().entries()) expect((await get(ADMIN, path, marks[i])).status, path).toBe(200);
});


it("never lets one person's mark, or one address's, stand for another's", async () => {
  for (const path of PATHS()) {
    const { mark } = await get(ADMIN, path);
    for (const as of [EDITOR, VIEWER, OP]) expect((await get(as, path, mark)).status, `${as} ${path}`).not.toBe(204);
    expect((await get(OUTSIDER, path, mark)).status, path).toBe(404);
  }
  const { mark } = await get(ADMIN, "/calendar?month=2027-01");
  expect((await get(ADMIN, "/calendar?month=2027-02", mark)).status).toBe(200);
});


it("refuses someone removed, turned off, or moved to another role, whatever they hold", async () => {
  const path = `/projects/${from}`;
  const { mark } = await get(EDITOR, path);
  const member = (await repo.listMembers(tid)).find((m) => m.email === EDITOR)!;
  await repo.saveMember({ ...member, access: "viewer", version: member.version + 1 }, { version: member.version });
  const viewer = await get(EDITOR, path, mark);
  expect(viewer.status).toBe(200);
  await repo.saveMember({ ...member, access: "viewer", status: "deactivated", version: member.version + 2 }, { version: member.version + 1 });
  // Even when the organization's own mark were the same
  expect((await get(EDITOR, path, viewer.mark)).status).toBe(404);
});


it("shows at once who is editing, and doesn't start over with each beat of their marker", async () => {
  const path = `/projects/${from}`, before = await get(ADMIN, path);
  const marker = { recordId: "i1", userId: s.pradeep.id, name: "Someone", expiresAt: "2027-01-12T16:02:00Z" };
  await repo.markEditing(tid, from, marker);
  const during = await get(ADMIN, path, before.mark);
  expect(during.status).toBe(200);
  await repo.markEditing(tid, from, { ...marker, expiresAt: "2027-01-12T16:03:00Z" });
  expect((await get(ADMIN, path, during.mark)).status).toBe(204);
});


it("answers in full after five minutes, for what changes with time or outside the organization", async () => {
  const { mark } = await get(ADMIN, "/workspace");
  vi.setSystemTime(new Date("2027-01-12T16:04:50Z"));
  expect((await get(ADMIN, "/workspace", mark)).status).toBe(204);
  vi.setSystemTime(new Date("2027-01-12T16:05:00Z"));
  expect((await get(ADMIN, "/workspace", mark)).status).toBe(200);
});


it("answers in full when the mark can't be read, and leaves chat and the member list alone", async () => {
  const { mark } = await get(ADMIN, "/projects");
  vi.spyOn(console, "error").mockImplementation(() => undefined);
  vi.spyOn(repo.table, "rev").mockRejectedValueOnce(new Error("down"));
  expect(await get(ADMIN, "/projects", mark)).toMatchObject({ status: 200, mark: undefined });
  for (const path of ["/chat", "/members"]) expect((await get(ADMIN, path)).mark, path).toBeUndefined();
});


it("records each opening of a sensitive project, and isn't started over by neon1 looking around", async () => {
  const path = `/projects/${from}`, plain = await get(ADMIN, "/projects");
  expect((await get(OP, path)).status).toBe(200);
  expect((await get(ADMIN, "/projects", plain.mark)).status).toBe(204);
  const p = (await repo.getProject(tid, from))!;
  await repo.saveProject({ ...p, flags: ["pii"], version: p.version + 1 }, { version: p.version });
  for (let i = 0; i < 2; i++) expect(await get(ADMIN, path)).toMatchObject({ status: 200, mark: undefined });
  expect((await repo.listAllAudit(tid)).filter((e) => e.action === "project.opened_sensitive")).toHaveLength(2);
});


it("doesn't pass off an answer made from an organization read before the last save", async () => {
  const rev = repo.table.rev.bind(repo.table);
  const spy = vi.spyOn(repo.table, "rev").mockImplementationOnce(async (id) => {
    const t = (await repo.getTenant(tid))!;
    await repo.saveTenant({ ...t, name: "Renamed", version: t.version + 1 }, t.version);
    return rev(id);
  });
  const old = await get(ADMIN, "/workspace");
  expect(old).toMatchObject({ status: 200, mark: expect.any(String) });
  spy.mockRestore();
  expect((await get(ADMIN, "/workspace", old.mark)).status).toBe(200);
});


it("records a client's view of a project it shows again, once in five minutes", async () => {
  const path = `/projects/${from}`, views = async () => (await repo.listAccess(tid)).filter((e) => e.action === "project.viewed").length;
  await get(ADMIN, path);
  vi.setSystemTime(new Date("2027-01-12T16:05:00Z"));
  const { mark } = await get(ADMIN, path);
  expect((await get(ADMIN, path, mark)).status).toBe(204);
  expect(await views()).toBe(1);
  vi.setSystemTime(new Date("2027-01-12T16:09:00Z"));
  for (let i = 0; i < 2; i++) expect((await get(ADMIN, path, mark)).status).toBe(204);
  expect(await views()).toBe(2);
});
