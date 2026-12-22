// packages/domain/src/move.test.ts - Which work may change projects and what a move carries, as pure rules.


import { describe, expect, it } from "vitest";
import { Item } from "./model.ts";
import { MOVABLE_KINDS, moveLines, moveProblem, moveSet, movedItems, movableProblem, planLabels, splitRelations } from "./move.ts";
import type { Label } from "./work.ts";


const at = "2026-12-22T10:00:00.000Z";
const item = (id: string, over: Partial<Item> = {}): Item => Item.parse({ tenantId: "t", projectId: "p1", id, kind: "task", title: id, rank: id, version: 3, createdAt: at, updatedAt: at, updatedBy: "u", ...over });
const label = (id: string, name: string, over: Partial<Label> = {}): Label => ({ tenantId: "t", projectId: "p1", id, name, color: "info", version: 1, createdAt: at, updatedAt: at, updatedBy: "u", ...over });


describe("which items move", () => {
  it("lists the task-like kinds and keeps records, billing, and approvals out", () => {
    expect([...MOVABLE_KINDS].sort()).toEqual(["check", "incident", "milestone", "request", "risk", "task"]);
    for (const kind of ["decision", "option", "proposal", "invoice", "payment", "time", "change", "purchase", "handoff", "signoff", "constraint", "update"]) {
      expect(movableProblem({ kind, title: "x" } as Item), kind).toMatch(/stay/);
    }
  });

  it("holds back archived work and a decided request", () => {
    expect(movableProblem(item("a", { archivedAt: at }))).toMatch(/archived/);
    expect(movableProblem(item("b", { kind: "request", triage: { state: "accepted", by: "u", at, note: "" } }))).toMatch(/decided/);
    expect(movableProblem(item("c", { kind: "request", triage: { state: "pending", by: "u", at, note: "" } }))).toBeUndefined();
    expect(movableProblem(item("d", { kind: "request" }))).toBeUndefined();
  });

  it("takes an item with everything under it, level by level in rank order", () => {
    const items = [item("a"), item("c", { parentId: "a", rank: "2" }), item("b", { parentId: "a", rank: "1" }), item("d", { parentId: "b" }), item("x")];
    expect(moveSet(items, "a").map((i) => i.id)).toEqual(["a", "b", "c", "d"]);
    expect(moveSet(items, "d").map((i) => i.id)).toEqual(["d"]);
    expect(moveSet(items, "nope")).toEqual([]);
  });

  it("names the sub-item that blocks a move, and a duplicate that points here", () => {
    const items = [item("a"), item("b", { parentId: "a", kind: "purchase" })];
    expect(moveProblem(items, "a")).toMatch(/"b" can't move/);
    const dup = [item("r", { kind: "request" }), item("q", { kind: "request", triage: { state: "duplicate", duplicateOf: "r", by: "u", at, note: "" } })];
    expect(moveProblem(dup, "r")).toMatch(/duplicate/);
    expect(moveProblem(dup, "q")).toMatch(/decided/);
  });
});


describe("what a moved item becomes", () => {
  const set = [item("a", { deliverableId: "d1", partId: "s1", carriedFrom: ["s0"], labelIds: ["l1", "l2", "l9"], fields: { page: "main", waitingOn: "a vendor" } }), item("b", { parentId: "a", partId: "s1" })];
  const moved = movedItems(set, { projectId: "p2", lastRank: "m", labelMap: new Map([["l1", "n1"], ["l2", "n1"]]), at: "2026-12-23T00:00:00.000Z", by: "u2" });

  it("changes project, version, and author, and keeps the id and the rest", () => {
    expect(moved.map((i) => [i.id, i.projectId, i.version, i.updatedBy])).toEqual([["a", "p2", 4, "u2"], ["b", "p2", 4, "u2"]]);
    expect(moved[0]!.fields).toEqual({ waitingOn: "a vendor" });
  });

  it("clears what only the old project knows, and detaches the top item alone", () => {
    expect(moved[0]).not.toHaveProperty("deliverableId");
    expect(moved[0]).not.toHaveProperty("partId");
    expect(moved[0]).not.toHaveProperty("carriedFrom");
    expect(moved[1]).not.toHaveProperty("partId");
    expect(moved[1]!.parentId).toBe("a");
    const sub = movedItems([item("s", { parentId: "gone" })], { projectId: "p2", labelMap: new Map(), at, by: "u" });
    expect(sub[0]).not.toHaveProperty("parentId");
  });

  it("swaps labels through the map once, and drops those with no place", () => {
    expect(moved[0]!.labelIds).toEqual(["n1"]);
  });

  it("orders after the target's last rank", () => {
    expect(moved[0]!.rank > "m").toBe(true);
    expect(moved[1]!.rank > moved[0]!.rank).toBe(true);
  });
});


describe("labels by name", () => {
  let n = 0;
  const id = () => `new${++n}`;
  const source = [label("g", "Network"), label("k", "Wi-Fi", { parentId: "g", color: "l1" }), label("o", "Other")];

  it("uses the target's label of the same name, in any letter case", () => {
    const r = planLabels(["o"], source, [{ id: "t1", name: "OTHER" }], id, 10);
    expect(r.map.get("o")).toBe("t1");
    expect(r.make).toEqual([]);
  });

  it("makes a missing label with its color, under a group the target has or can make", () => {
    n = 0;
    const own = planLabels(["k"], source, [{ id: "tg", name: "network" }], id, 10);
    expect(own.make).toMatchObject([{ name: "Wi-Fi", color: "l1", parentId: "tg" }]);
    const both = planLabels(["k"], source, [], id, 10);
    expect(both.make.map((m) => m.name)).toEqual(["Network", "Wi-Fi"]);
    expect(both.make[1]!.parentId).toBe(both.make[0]!.id);
  });

  it("leaves a label top-level when the target's same-named group is itself nested", () => {
    const r = planLabels(["k"], source, [{ id: "tg", name: "Network", parentId: "up" }, { id: "up", name: "Up" }], id, 10);
    expect(r.make[0]).not.toHaveProperty("parentId");
  });

  it("drops what the target has no room for and counts it", () => {
    const r = planLabels(["o", "k"], source, [], id, 1);
    expect(r.make.map((m) => m.name)).toEqual(["Other"]);
    expect(r.lost).toBe(1);
    expect(planLabels(["k"], source, [], id, 1).make.map((m) => m.name)).toEqual(["Wi-Fi"]);
  });
});


describe("relations and the activity line", () => {
  it("keeps relations inside the group and drops those across its edge", () => {
    const r = splitRelations([{ from: "a", to: "b" }, { from: "a", to: "z" }, { from: "z", to: "b" }, { from: "y", to: "z" }], new Set(["a", "b"]));
    expect(r.along).toEqual([{ from: "a", to: "b" }]);
    expect(r.dropped).toHaveLength(2);
  });

  it("says where it went and what stayed behind, once, in both projects", () => {
    expect(moveLines("A-1", "B-2", { title: "Order" }, { subs: 0, relations: 0, labels: 0 })).toEqual({ out: 'A-1: moved "Order" to B-2', in: 'B-2: moved "Order" here from A-1' });
    expect(moveLines("A-1", "B-2", { title: "Order" }, { subs: 1, relations: 2, labels: 1 }).out).toBe('A-1: moved "Order" to B-2 (with 1 sub-item, 2 relations left behind, 1 label not carried)');
  });
});
