// packages/domain/src/work.test.ts - Planning rules on work items: priority, dates, sub-items and their
// roll-up, hours, triage, archive, and that records stored before any of it still parse.


import { describe, expect, it } from "vitest";
import { Item, WORK_STATUSES, isFinished, settableStatus, type ItemKind } from "./model.ts";
import { asShown } from "./shown.ts";
import { MAX_DEPTH, archiveProblem, clockDay, datesProblem, isOpenWork, isOverdue, lateItems, parentProblem, priorityOf, rollups, triageOf, triageProblem } from "./work.ts";


// A stored item as written before these fields existed
const OLD = { tenantId: "t1", projectId: "p1", id: "i1", kind: "task", title: "Order the switch", body: "", status: "open", rank: "m", fields: {}, version: 1, createdAt: "2026-11-01T00:00:00.000Z", updatedAt: "2026-11-01T00:00:00.000Z", updatedBy: "u1" };
type N = { id: string; kind: ItemKind; status: string; parentId?: string; estimateHours?: number; loggedHours?: number };
const n = (id: string, over: Partial<N> = {}): N => ({ id, kind: "task", status: "open", ...over });


describe("records stored before planning fields", () => {
  it("parse unchanged, with priority none and no labels", () => {
    const i = Item.parse(OLD);
    expect(i.priority).toBe("none");
    expect(i.labelIds).toEqual([]);
    expect(i.startDate).toBeUndefined();
    expect(i.parentId).toBeUndefined();
    expect(i.archivedAt).toBeUndefined();
  });

  it("read as priority none when taken raw from the table", () => {
    expect(priorityOf({})).toBe("none");
    expect(priorityOf({ priority: "urgent" })).toBe("urgent");
  });

  it("refuse a priority outside the five", () => {
    expect(Item.safeParse({ ...OLD, priority: "critical" }).success).toBe(false);
  });
});


describe("work statuses", () => {
  it("add backlog and cancelled and keep blocked", () => {
    expect(WORK_STATUSES).toEqual(["backlog", "open", "doing", "blocked", "done", "cancelled"]);
    expect(settableStatus("task", "cancelled")).toBe(true);
    expect(settableStatus("task", "blocked")).toBe(true);
    // Kinds with their own lists don't take them
    expect(settableStatus("option", "cancelled")).toBe(false);
    // A purchase initialed and then not needed is cancelled, since it can't be deleted
    expect(settableStatus("purchase", "cancelled")).toBe(true);
  });

  it("never count cancelled work as open or overdue", () => {
    const late = { kind: "task" as const, dueDate: "2026-11-01", archivedAt: undefined };
    expect(isFinished("cancelled")).toBe(true);
    expect(isOpenWork({ ...late, status: "cancelled" })).toBe(false);
    expect(isOverdue({ ...late, status: "cancelled" }, "2026-12-01")).toBe(false);
    expect(isOverdue({ ...late, status: "open" }, "2026-12-01")).toBe(true);
    expect(isOverdue({ ...late, status: "backlog" }, "2026-12-01")).toBe(true);
    expect(isOverdue({ ...late, status: "done" }, "2026-12-01")).toBe(false);
  });

  it("leave records out of open work", () => {
    expect(isOpenWork({ kind: "invoice", status: "open" })).toBe(false);
  });
});


describe("start and due dates", () => {
  it("allow start on or before due, and either alone", () => {
    expect(datesProblem("2026-12-01", "2026-12-01")).toBeUndefined();
    expect(datesProblem("2026-11-30", "2026-12-01")).toBeUndefined();
    expect(datesProblem("2026-12-01", undefined)).toBeUndefined();
    expect(datesProblem(undefined, "2026-12-01")).toBeUndefined();
  });

  it("refuse a start after the due date", () => {
    expect(datesProblem("2026-12-02", "2026-12-01")).toMatch(/after the due date/);
  });
});


describe("sub-items", () => {
  const tree = [n("a"), n("b", { parentId: "a" }), n("c", { parentId: "b" })];

  it("accept a parent in the project", () => {
    expect(parentProblem(tree, undefined, "a")).toBeUndefined();
    expect(parentProblem(tree, "c", "a")).toBeUndefined();
  });

  it("refuse a parent outside the project, a record, and itself", () => {
    expect(parentProblem(tree, "a", "zzz")).toMatch(/not in this project/);
    expect(parentProblem([...tree, n("r", { kind: "invoice" })], "a", "r")).toMatch(/record/);
    expect(parentProblem(tree, "a", "a")).toMatch(/own parent/);
  });

  it("prevent loops: a parent can't be anything under the item", () => {
    expect(parentProblem(tree, "a", "b")).toMatch(/loop/);
    expect(parentProblem(tree, "a", "c")).toMatch(/loop/);
    expect(parentProblem(tree, "b", "c")).toMatch(/loop/);
  });

  it("stop at the depth limit, counting the item's own sub-items", () => {
    const chain = Array.from({ length: MAX_DEPTH }, (_, k) => n(`d${k}`, { parentId: k ? `d${k - 1}` : undefined }));
    expect(parentProblem(chain, undefined, `d${MAX_DEPTH - 1}`)).toMatch(/levels deep/);
    expect(parentProblem(chain, undefined, `d${MAX_DEPTH - 2}`)).toBeUndefined();
    // Moving a two-level subtree under the bottom of a long chain would pass the limit
    const moved = [...chain, n("x"), n("y", { parentId: "x" })];
    expect(parentProblem(moved, "x", `d${MAX_DEPTH - 2}`)).toMatch(/levels deep/);
  });

  it("treat an item whose parent is gone as a top item", () => {
    expect(rollups([n("a", { parentId: "gone" })]).get("a")?.percent).toBeUndefined();
  });
});


describe("roll-up", () => {
  it("counts finished leaves and leaves cancelled ones out", () => {
    const r = rollups([
      n("p"),
      n("a", { parentId: "p", status: "done" }),
      n("b", { parentId: "p", status: "doing" }),
      n("c", { parentId: "p", status: "cancelled" }),
      n("d", { parentId: "p", status: "backlog" }),
    ]);
    expect(r.get("p")).toMatchObject({ done: 1, total: 3, percent: 33 });
  });

  it("counts through levels by their leaves, not by each parent's own status", () => {
    const r = rollups([n("p", { status: "done" }), n("m", { parentId: "p", status: "done" }), n("a", { parentId: "m", status: "done" }), n("b", { parentId: "m", status: "open" }), n("c", { parentId: "p", status: "done" })]);
    expect(r.get("p")).toMatchObject({ done: 2, total: 3, percent: 67 });
    expect(r.get("m")).toMatchObject({ done: 1, total: 2, percent: 50 });
  });

  it("has no percent without countable sub-items", () => {
    const r = rollups([n("p"), n("a", { parentId: "p", status: "cancelled" }), n("solo")]);
    expect(r.get("p")?.percent).toBeUndefined();
    expect(r.get("solo")).toMatchObject({ done: 0, total: 0, percent: undefined });
  });

  it("rolls hours up to every parent and to a proposal option", () => {
    const r = rollups([
      n("opt", { kind: "option", estimateHours: 2 }),
      n("part", { parentId: "opt", estimateHours: 4, loggedHours: 1 }),
      n("t1", { parentId: "part", estimateHours: 6, loggedHours: 2.5 }),
      n("t2", { parentId: "part", estimateHours: 3, loggedHours: 0.25 }),
    ]);
    expect(r.get("part")).toMatchObject({ estimateHours: 13, loggedHours: 3.75 });
    expect(r.get("opt")).toMatchObject({ estimateHours: 15, loggedHours: 3.75 });
  });

  it("keeps logged hours of cancelled work but drops its estimate", () => {
    const r = rollups([n("p", { estimateHours: 1 }), n("a", { parentId: "p", status: "cancelled", estimateHours: 8, loggedHours: 2 })]);
    expect(r.get("p")).toMatchObject({ estimateHours: 1, loggedHours: 2 });
  });

  it("survives stored data that loops", () => {
    const r = rollups([n("a", { parentId: "b", estimateHours: 1 }), n("b", { parentId: "a", estimateHours: 1 })]);
    expect(r.size).toBe(2);
  });
});


describe("intake triage", () => {
  const req = { id: "r1", kind: "request" as const };
  const others = [{ id: "r2", kind: "request" as const, triage: undefined }, { id: "r3", kind: "request" as const, triage: { state: "duplicate" as const, duplicateOf: "r2", note: "", by: "u", at: "2026-12-01T00:00:00.000Z" } }, { id: "t1", kind: "task" as const, triage: undefined }];

  it("reads a request with no triage as pending, and other items as not triaged", () => {
    expect(triageOf({ kind: "request" }, "2026-12-15")).toBe("pending");
    expect(triageOf({ kind: "task" }, "2026-12-15")).toBeUndefined();
  });

  it("keeps a finished request with no decision out of Triage", () => {
    expect(triageOf({ kind: "request", status: "done" }, "2026-12-15")).toBeUndefined();
    expect(triageOf({ kind: "request", status: "cancelled" }, "2026-12-15")).toBeUndefined();
    expect(triageOf({ kind: "request", status: "open" }, "2026-12-15")).toBe("pending");
  });

  it("shows a declined or duplicate request still marked to do as cancelled", () => {
    const at = { note: "", by: "u", at: "2026-12-01T00:00:00.000Z" };
    const rows = [
      { kind: "request" as const, status: "open", triage: { state: "declined" as const, ...at } },
      { kind: "request" as const, status: "backlog", triage: { state: "duplicate" as const, duplicateOf: "r2", ...at } },
      { kind: "request" as const, status: "done", triage: { state: "declined" as const, ...at } },
      { kind: "request" as const, status: "open", triage: { state: "accepted" as const, ...at } },
    ];
    expect(asShown(rows).map((r) => r.status)).toEqual(["cancelled", "cancelled", "done", "open"]);
    expect(rows[0]!.status).toBe("open");
  });

  it("brings a snoozed request back on its day", () => {
    const t = { state: "snoozed" as const, until: "2026-12-20", note: "", by: "u", at: "2026-12-01T00:00:00.000Z" };
    expect(triageOf({ kind: "request", triage: t }, "2026-12-19")).toBe("snoozed");
    expect(triageOf({ kind: "request", triage: t }, "2026-12-20")).toBe("pending");
  });

  it("takes accepted and declined as they are", () => {
    expect(triageProblem(req, { state: "accepted" }, others, "2026-12-15")).toBeUndefined();
    expect(triageProblem(req, { state: "declined" }, others, "2026-12-15")).toBeUndefined();
  });

  it("needs a future day to snooze, and only then", () => {
    expect(triageProblem(req, { state: "snoozed" }, others, "2026-12-15")).toMatch(/day/);
    expect(triageProblem(req, { state: "snoozed", until: "2026-12-15" }, others, "2026-12-15")).toMatch(/after today/);
    expect(triageProblem(req, { state: "snoozed", until: "2026-12-16" }, others, "2026-12-15")).toBeUndefined();
    expect(triageProblem(req, { state: "accepted", until: "2026-12-16" }, others, "2026-12-15")).toMatch(/Only a snoozed/);
  });

  it("needs another request, standing on its own, for a duplicate", () => {
    expect(triageProblem(req, { state: "duplicate" }, others, "2026-12-15")).toMatch(/which request/);
    expect(triageProblem(req, { state: "duplicate", duplicateOf: "r1" }, others, "2026-12-15")).toMatch(/itself/);
    expect(triageProblem(req, { state: "duplicate", duplicateOf: "t1" }, others, "2026-12-15")).toMatch(/not in this project/);
    expect(triageProblem(req, { state: "duplicate", duplicateOf: "r3" }, others, "2026-12-15")).toMatch(/original/);
    expect(triageProblem(req, { state: "duplicate", duplicateOf: "r2" }, others, "2026-12-15")).toBeUndefined();
  });

  it("applies to requests only", () => {
    expect(triageProblem({ id: "t1", kind: "task" }, { state: "accepted" }, others, "2026-12-15")).toMatch(/Only requests/);
  });
});


describe("archive", () => {
  it("takes done and cancelled work only", () => {
    expect(archiveProblem({ kind: "task", status: "done" })).toBeUndefined();
    expect(archiveProblem({ kind: "task", status: "cancelled" })).toBeUndefined();
    expect(archiveProblem({ kind: "task", status: "doing" })).toMatch(/done or cancelled/);
  });

  it("refuses records and what is already archived", () => {
    expect(archiveProblem({ kind: "decision", status: "approved" })).toMatch(/Records/);
    expect(archiveProblem({ kind: "invoice", status: "done" })).toMatch(/Records/);
    expect(archiveProblem({ kind: "task", status: "done", archivedAt: "2026-12-01T00:00:00.000Z" })).toMatch(/already/);
  });

  it("takes archived work out of open work", () => {
    expect(isOpenWork({ kind: "task", status: "open", archivedAt: "2026-12-01T00:00:00.000Z" })).toBe(false);
  });
});


// A pause or an ending stops the clock that due dates are read against
describe("clockDay()", () => {
  it("is today while the work runs, and the day it paused or ended after that", () => {
    expect(clockDay({}, "2026-12-18")).toBe("2026-12-18");
    expect(clockDay({ paused: { at: "2026-12-10T15:00:00Z" } }, "2026-12-18")).toBe("2026-12-10");
    expect(clockDay({ ended: { at: "2026-12-12T09:00:00Z" } }, "2026-12-18")).toBe("2026-12-12");
  });
});


// One lateness rule: decided and cancelled work is never late, and a paused or ended project falls no later
describe("lateItems", () => {
  const item = (status: string, dueDate = "2026-12-01") => ({ kind: "task", status, dueDate, archivedAt: undefined }) as never;
  it("counts open work past due only", () => {
    const list = [item("todo"), item("done"), item("cancelled"), item("approved"), item("todo", "2026-12-30")];
    expect(lateItems({}, list, "2026-12-23")).toHaveLength(1);
  });
  it("reads a paused project on the day it paused, and counts nothing once closed", () => {
    expect(lateItems({ paused: { at: "2026-11-30T10:00:00Z" } }, [item("todo")], "2026-12-23")).toHaveLength(0);
    expect(lateItems({}, [item("todo")], "2026-12-23", true)).toHaveLength(0);
  });
});
