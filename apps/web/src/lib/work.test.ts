// apps/web/src/lib/work.test.ts - The planning fetchers ask the right paths and refuse a reply of the wrong shape.


import type { Item, Project } from "@1neon/domain";
import { beforeEach, describe, expect, it, vi } from "vitest";


// The API client is replaced, so no request leaves the test
const calls: string[] = [];
let reply: unknown = {};
vi.mock("./api.ts", () => ({
  HttpError: class extends Error {},
  api: async (path: string) => { calls.push(path); return reply; },
}));

const work = await import("./work.ts");


beforeEach(() => { calls.length = 0; });


describe("planning reads", () => {
  it("reads each list from its project path and unwraps it", async () => {
    reply = { labels: [{ id: "l1" }] };
    expect(await work.fetchLabels("t1", "p1")).toEqual([{ id: "l1" }]);
    reply = { deliverables: [] };
    expect(await work.fetchDeliverables("t1", "p1")).toEqual([]);
    reply = { parts: [] };
    expect(await work.fetchParts("t1", "p1")).toEqual([]);
    reply = { views: [{ id: "v1" }] };
    expect(await work.fetchViews("t1")).toEqual([{ id: "v1" }]);
    expect(calls).toEqual(["/t/t1/projects/p1/labels", "/t/t1/projects/p1/deliverables", "/t/t1/projects/p1/parts", "/t/t1/views"]);
  });

  it("refuses a reply that isn't the shape the page reads", async () => {
    reply = { labels: "nope" };
    await expect(work.fetchLabels("t1", "p1")).rejects.toThrow();
    reply = { items: {} };
    await expect(work.fetchProgress("t1", "p1")).rejects.toThrow();
  });

  it("keeps a project's reads under the project key, so a write's refresh covers them", () => {
    for (const key of [work.wk.labels("t1", "p1"), work.wk.deliverables("t1", "p1"), work.wk.parts("t1", "p1"), work.wk.progress("t1", "p1")]) {
      expect(key.slice(0, 3)).toEqual(["project", "t1", "p1"]);
    }
  });
});


// --- The pure rules the planning controls share ---

const T = "2026-12-15";
const mk = (id: string, patch: Record<string, unknown> = {}) => ({ id, kind: "task", title: id, status: "open", ...patch }) as unknown as Item;

describe("relations", () => {
  it("words each direction, and groups rows in the order a panel lists them", () => {
    expect(work.RELATION_WORDS).toMatchObject({ blocks: "Blocks", blocked_by: "Blocked by", relates_to: "Relates to", duplicate_of: "Duplicate of", duplicated_by: "Duplicated by" });
    expect(work.RELATION_CHOICES).not.toContain("duplicated_by");
    const rows = [{ type: "duplicated_by" }, { type: "blocked_by" }, { type: "blocks" }, { type: "blocked_by" }] as const;
    expect(work.relationGroups(rows).map((g) => [g.type, g.rows.length])).toEqual([["blocks", 1], ["blocked_by", 2], ["duplicated_by", 1]]);
    expect(work.relationGroups([])).toEqual([]);
  });

  it("calls an item blocked only while a blocker is open work", () => {
    const items = new Map([["a", mk("a", { title: "Open one" })], ["b", mk("b", { status: "done" })], ["c", mk("c", { status: "cancelled" })], ["d", mk("d", { archivedAt: "2026-12-01" })], ["e", mk("e", { title: "Doing", status: "doing" })]]);
    const rows = ["a", "b", "c", "d", "e", "gone"].map((itemId) => ({ type: "blocked_by" as const, itemId }));
    expect(work.openBlockers(rows, items)).toEqual(["Open one", "Doing"]);
    // Only blocked_by holds an item up: what it blocks does not
    expect(work.openBlockers([{ type: "blocks", itemId: "a" }], items)).toEqual([]);
  });

  it("offers items not yet related, not itself, not a record, narrowed by the typed title", () => {
    const items = [mk("self"), mk("x", { title: "Fix the login" }), mk("y", { title: "Billing page" }), mk("r", { kind: "decision", title: "Fix decision" }), mk("z", { title: "Fix the form" })];
    expect(work.relatable({ id: "self" }, items, [{ itemId: "z" }], "").map((i) => i.id)).toEqual(["x", "y"]);
    expect(work.relatable({ id: "self" }, items, [], "FIX").map((i) => i.id)).toEqual(["x", "z"]);
  });
});

describe("labels", () => {
  const L = [{ id: "a" }, { id: "k1", parentId: "a" }, { id: "b" }, { id: "k2", parentId: "a" }, { id: "orphan", parentId: "gone" }] as { id: string; parentId?: string }[];

  it("orders top-level labels in the project's order with the nested ones right after their parent", () => {
    expect(work.labelTree(L).map((r) => `${r.depth}${r.label.id}`)).toEqual(["0a", "1k1", "1k2", "0b", "0orphan"]);
  });

  it("names a nested label with its parent ahead of it, and counts the items that carry one", () => {
    const by = new Map([["a", { name: "Area" }]]);
    expect(work.labelName({ name: "Billing", parentId: "a" }, by)).toBe("Area / Billing");
    expect(work.labelName({ name: "Bug" }, by)).toBe("Bug");
    expect(work.labelUse("a", [{ labelIds: ["a", "b"] }, { labelIds: ["b"] }, {}])).toBe(1);
  });
});

describe("triage", () => {
  const req = (id: string, triage?: Record<string, unknown>, extra: Record<string, unknown> = {}) => ({ id, kind: "request", title: id, triage, ...extra }) as unknown as Item;

  it("counts requests waiting on neon1: new, or snoozed to a day that has come", () => {
    const items = [
      req("new"), req("due", { state: "snoozed", until: "2026-12-15" }), req("later", { state: "snoozed", until: "2026-12-20" }),
      req("yes", { state: "accepted" }), req("no", { state: "declined" }), req("gone", undefined, { archivedAt: "2026-12-01" }), mk("task"),
    ];
    expect(work.triageCount(items, T)).toBe(2);
    expect(work.pendingRequests(items, T).map((i) => i.id)).toEqual(["new", "due"]);
  });

  it("tells the person who asked what was decided, in the fewest words", () => {
    const names = { item: (id: string) => (id === "o" ? "Original" : undefined), date: (d: string) => `on ${d}` };
    const say = (t?: Record<string, unknown>) => work.triageWords(req("x", t), T, names);
    expect(say()).toBeUndefined();
    expect(say({ state: "accepted", note: "" })).toBe("Accepted");
    expect(say({ state: "accepted", note: " Intake and history only " })).toBe("Accepted: Intake and history only");
    expect(say({ state: "declined", note: " Out of scope " })).toBe("Declined: Out of scope");
    expect(say({ state: "snoozed", until: "2026-12-20", note: "" })).toBe("Snoozed until on 2026-12-20");
    expect(say({ state: "snoozed", until: "2026-12-14", note: "" })).toBeUndefined();
    expect(say({ state: "duplicate", duplicateOf: "o", note: "" })).toBe("Duplicate of Original");
    expect(work.triageWords(mk("t"), T, names)).toBeUndefined();
  });

  it("starts a snooze the day after today, across a month's end", () => {
    expect(work.dayAfter("2026-12-15")).toBe("2026-12-16");
    expect(work.dayAfter("2026-12-31")).toBe("2027-01-01");
  });
});

describe("archive and errors", () => {
  it("offers Archive with the reason it can't be taken, or Unarchive once put away", () => {
    expect(work.archiveChoice(mk("a", { status: "done" }))).toEqual({ label: "Archive", reason: undefined });
    expect(work.archiveChoice(mk("a", { status: "doing" })).reason).toBe("Only done or cancelled work can be archived.");
    expect(work.archiveChoice(mk("a", { status: "done", archivedAt: "2026-12-01" }))).toEqual({ label: "Unarchive" });
  });

  it("says in one line what lost to someone else's save", () => {
    expect(work.staleLine("“Fix login”")).toBe("Someone changed “Fix login” first. Showing the latest.");
  });

  it("plans only work: not records, options, measures, or purchases", () => {
    expect([ "task", "request", "milestone" ].map(work.isWorkKind)).toEqual([true, true, true]);
    expect(["decision", "option", "metric", "purchase", "invoice"].map(work.isWorkKind)).toEqual([false, false, false, false, false]);
  });
});


// A project as the list returns it
const project = (id: string, over: Partial<Project> = {}) => ({ id, key: id.toUpperCase(), name: id, archived: false, ...over }) as Project;


describe("the projects work can move to", () => {
  it("are the organization's other open projects, and not archived, trashed, or ended ones", () => {
    const all = [project("a"), project("b"), project("c", { archived: true }), project("d", { deletedAt: "2026-12-01T00:00:00.000Z" }), project("e", { ended: { at: "2026-12-01T00:00:00.000Z", by: "u", name: "n", note: "", reason: "notice" } })];
    expect(work.targetsFor(all, "a").map((x) => x.id)).toEqual(["b"]);
    expect(work.targetsFor(all, "z").map((x) => x.id)).toEqual(["a", "b"]);
    expect(work.targetsFor(undefined, "a")).toEqual([]);
  });
});


describe("the projects a copy can go to", () => {
  it("start with this project when it is open, then the others", () => {
    const all = [project("b"), project("a"), project("c", { archived: true })];
    expect(work.copyTargetsFor(all, "a").map((x) => x.id)).toEqual(["a", "b"]);
    expect(work.copyTargetsFor([project("a", { archived: true }), project("b")], "a").map((x) => x.id)).toEqual(["b"]);
    expect(work.copyTargetsFor(undefined, "a")).toEqual([]);
  });

  it("asks the duplicate path with the version read and the project it goes to", async () => {
    const seen: { path: string; init?: unknown }[] = [];
    reply = { item: { id: "n" }, copied: 2, to: { id: "p2", key: "B-1", name: "B" }, left: { labels: 0 } };
    const api = (await import("./api.ts")) as unknown as { api: (p: string, i?: unknown) => Promise<unknown> };
    const was = api.api;
    api.api = async (path, init) => { seen.push({ path, init }); return reply; };
    const r = await work.duplicateItem("t1", "p1", "i1", 4, "p2");
    api.api = was;
    expect(r.copied).toBe(2);
    expect(seen).toEqual([{ path: expect.stringMatching(/\/projects\/p1\/items\/i1\/duplicate$/), init: { method: "POST", body: { version: 4, toProjectId: "p2" } } }]);
  });
});
