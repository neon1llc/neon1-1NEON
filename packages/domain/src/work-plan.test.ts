// packages/domain/src/work-plan.test.ts - Project labels, relations, deliverables, and saved views.


import { describe, expect, it } from "vitest";
import { Item, type ItemKind } from "./model.ts";
import { Deliverable, Label, SavedView, deliverableProgress, labelProblem, labelsOf, normalizeRelation, pairOf, relationProblem, relationsOf, runView, type Relation } from "./work.ts";


const ts = "2026-12-01T00:00:00.000Z";
const meta = { version: 1, createdAt: ts, updatedAt: ts, updatedBy: "u1" };
const item = (id: string, over: Record<string, unknown> = {}) => Item.parse({ tenantId: "t1", projectId: "p1", id, kind: "task", title: id, rank: id, ...meta, ...over });
const label = (id: string, name: string, parentId?: string) => Label.parse({ tenantId: "t1", projectId: "p1", id, name, color: "info", parentId, ...meta });
const rel = (id: string, type: Relation["type"], from: string, to: string): Relation => ({ tenantId: "t1", projectId: "p1", id, type, from, to, ...meta });


describe("labels", () => {
  it("take a color from the portal's tokens only", () => {
    expect(Label.safeParse({ ...label("l1", "Wiring"), color: "#ff00ff" }).success).toBe(false);
    for (const c of ["red", "amber", "ok", "info", "l1", "l2", "l3", "l4"]) expect(Label.safeParse({ ...label("l1", "Wiring"), color: c }).success).toBe(true);
  });

  it("need a name not already used, ignoring case", () => {
    const have = [label("a", "Wiring")];
    expect(labelProblem({ name: " wiring " }, have)).toMatch(/already/);
    expect(labelProblem({ id: "a", name: "WIRING" }, have)).toBeUndefined();
  });

  it("sit under a top-level label in the project, one level deep", () => {
    const have = [label("a", "Site"), label("b", "Rack", "a"), label("c", "Other")];
    expect(labelProblem({ name: "Cable", parentId: "a" }, have)).toBeUndefined();
    expect(labelProblem({ name: "Cable", parentId: "zzz" }, have)).toMatch(/not in this project/);
    expect(labelProblem({ name: "Cable", parentId: "b" }, have)).toMatch(/one level/);
  });

  it("prevent loops: not its own parent, and a group takes no parent", () => {
    const have = [label("a", "Site"), label("b", "Rack", "a"), label("c", "Other")];
    expect(labelProblem({ id: "c", name: "Other", parentId: "c" }, have)).toMatch(/own parent/);
    expect(labelProblem({ id: "a", name: "Site", parentId: "c" }, have)).toMatch(/groups others/);
    expect(labelProblem({ id: "b", name: "Rack", parentId: "c" }, have)).toBeUndefined();
  });

  it("read as an item's labels, leaving out any since removed", () => {
    expect(labelsOf({ labelIds: ["a", "gone"] }, [label("a", "Site"), label("b", "Rack")]).map((l) => l.id)).toEqual(["a"]);
    expect(labelsOf({}, [label("a", "Site")])).toEqual([]);
  });
});


describe("relations", () => {
  it("store blocked_by once, as the other item blocking this one", () => {
    expect(normalizeRelation("blocked_by", "a", "b")).toEqual({ type: "blocks", from: "b", to: "a" });
    expect(normalizeRelation("blocks", "a", "b")).toEqual({ type: "blocks", from: "a", to: "b" });
    expect(normalizeRelation("duplicate_of", "b", "a")).toEqual({ type: "duplicate_of", from: "b", to: "a" });
  });

  it("store relates_to in one order whichever item it was made from", () => {
    expect(normalizeRelation("relates_to", "b", "a")).toEqual(normalizeRelation("relates_to", "a", "b"));
    expect(pairOf("a", "b")).toBe(pairOf("b", "a"));
  });

  it("read both ways from one row", () => {
    const all = [rel("r1", "blocks", "a", "b"), rel("r2", "duplicate_of", "c", "a"), rel("r3", "relates_to", "a", "d")];
    expect(relationsOf("a", all)).toEqual([{ id: "r1", type: "blocks", itemId: "b" }, { id: "r2", type: "duplicated_by", itemId: "c" }, { id: "r3", type: "relates_to", itemId: "d" }]);
    expect(relationsOf("b", all)).toEqual([{ id: "r1", type: "blocked_by", itemId: "a" }]);
    expect(relationsOf("c", all)).toEqual([{ id: "r2", type: "duplicate_of", itemId: "a" }]);
    expect(relationsOf("d", all)).toEqual([{ id: "r3", type: "relates_to", itemId: "a" }]);
    expect(relationsOf("zzz", all)).toEqual([]);
  });

  it("refuse itself, strangers, records, and a pair already related either way", () => {
    const items = [{ id: "a", kind: "task" as ItemKind }, { id: "b", kind: "task" as ItemKind }, { id: "inv", kind: "invoice" as ItemKind }];
    const have = [{ from: "a", to: "b" }];
    expect(relationProblem("a", "a", items, have)).toMatch(/itself/);
    expect(relationProblem("a", "zzz", items, have)).toMatch(/in this project/);
    expect(relationProblem("a", "inv", items, have)).toMatch(/Records/);
    expect(relationProblem("b", "a", items, have)).toMatch(/already related/);
    expect(relationProblem("a", "b", items, [])).toBeUndefined();
  });
});


describe("deliverables", () => {
  it("count the items that name them, leaving cancelled work out", () => {
    const items = [item("a", { deliverableId: "d1", status: "done" }), item("b", { deliverableId: "d1" }), item("c", { deliverableId: "d1", status: "cancelled" }), item("e", { deliverableId: "d2", status: "done" }), item("f")];
    expect(deliverableProgress({ id: "d1" }, items)).toEqual({ done: 1, total: 2, percent: 50 });
    expect(deliverableProgress({ id: "none" }, items)).toEqual({ done: 0, total: 0, percent: undefined });
  });

  it("need a name", () => {
    expect(Deliverable.safeParse({ tenantId: "t1", projectId: "p1", id: "d1", name: " ", ...meta }).success).toBe(false);
    expect(Deliverable.parse({ tenantId: "t1", projectId: "p1", id: "d1", name: "Network cutover", ...meta }).summary).toBe("");
  });
});


describe("saved views", () => {
  const items = [
    item("a", { priority: "low", dueDate: "2026-12-20", labelIds: ["l1"], assigneeId: "u1" }),
    item("b", { priority: "urgent", labelIds: ["l1", "l2"] }),
    item("c", { priority: "high", dueDate: "2026-12-10", status: "done", archivedAt: ts }),
    item("d", { kind: "request", title: "Add a printer" }),
    item("e"),
  ];
  const view = (over: Record<string, unknown>) => SavedView.parse({ tenantId: "t1", userId: "u1", id: "v1", name: "Mine", ...meta, ...over });

  it("default to all, ungrouped, hiding what is archived", () => {
    const v = view({});
    expect(v.group).toBe("none");
    expect(v.filter.archived).toBe("hide");
    expect(runView(v, items, "2026-12-15")[0]!.items.map((i) => i.id)).toEqual(["a", "b", "d", "e"]);
  });

  it("sorts by priority, urgent first, with unprioritized last, then by a second key", () => {
    const v = view({ sort: [{ field: "priority" }, { field: "title", dir: "desc" }] });
    expect(runView(v, items, "2026-12-15")[0]!.items.map((i) => i.id)).toEqual(["b", "a", "e", "d"]);
  });

  it("puts items without a date last in either direction", () => {
    const asc = runView(view({ sort: [{ field: "dueDate" }] }), items, "2026-12-15")[0]!.items.map((i) => i.id);
    const desc = runView(view({ sort: [{ field: "dueDate", dir: "desc" }] }), items, "2026-12-15")[0]!.items.map((i) => i.id);
    expect(asc.at(0)).toBe("a");
    expect(desc.at(0)).toBe("a");
    expect(asc.slice(1)).toEqual(["b", "d", "e"]);
  });

  it("filters by priority, label, assignee, kind, text, and due window", () => {
    const ids = (f: Record<string, unknown>) => runView(view({ filter: f }), items, "2026-12-15")[0]!.items.map((i) => i.id);
    expect(ids({ priorities: ["urgent", "low"] })).toEqual(["a", "b"]);
    expect(ids({ labelIds: ["l2"] })).toEqual(["b"]);
    expect(ids({ assigneeId: "u1" })).toEqual(["a"]);
    expect(ids({ assigneeId: null })).toEqual(["b", "d", "e"]);
    expect(ids({ kinds: ["request"] })).toEqual(["d"]);
    expect(ids({ text: "PRINTER" })).toEqual(["d"]);
    expect(ids({ dueBefore: "2026-12-31" })).toEqual(["a"]);
    expect(ids({ triage: ["pending"] })).toEqual(["d"]);
  });

  it("shows archived work only when asked", () => {
    const ids = (archived: string) => runView(view({ filter: { archived } }), items, "2026-12-15")[0]!.items.map((i) => i.id);
    expect(ids("only")).toEqual(["c"]);
    expect(ids("include")).toEqual(["a", "b", "c", "d", "e"]);
  });

  it("groups by priority in the order the items sort, and by label with an item in each of its labels", () => {
    const byPriority = runView(view({ group: "priority", sort: [{ field: "priority" }] }), items, "2026-12-15");
    expect(byPriority.map((g) => g.key)).toEqual(["urgent", "low", "none"]);
    const byLabel = runView(view({ group: "label" }), items, "2026-12-15");
    expect(byLabel.find((g) => g.key === "l1")!.items.map((i) => i.id)).toEqual(["a", "b"]);
    expect(byLabel.find((g) => g.key === "l2")!.items.map((i) => i.id)).toEqual(["b"]);
    expect(byLabel.find((g) => g.key === "none")!.items.map((i) => i.id)).toEqual(["d", "e"]);
  });

  it("keeps at most three sort keys and a bounded name", () => {
    expect(SavedView.safeParse({ ...view({}), sort: Array(4).fill({ field: "title" }) }).success).toBe(false);
    expect(SavedView.safeParse({ ...view({}), name: "" }).success).toBe(false);
  });
});
