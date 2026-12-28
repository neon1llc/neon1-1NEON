// apps/web/src/lib/closeout.test.ts - The closeout record claims only what the project's records say.

import { DEFAULT_STAGES, Item, Project } from "@1neon/domain";
import { describe, expect, it } from "vitest";
import { closeout } from "./closeout.ts";
import { closeoutClosing, readerDate } from "./reportText.ts";


const at = "2026-12-01T15:00:00.000Z";
const project = Project.parse({ tenantId: "matris", id: "p1", key: "MORPH-1", name: "Portal", stageId: "closed", stageEnteredAt: at, health: "on_track", rank: "a", createdAt: at, updatedAt: at, updatedBy: "u1", version: 1 });
const item = (kind: string, title: string, patch: Record<string, unknown> = {}) => Item.parse({ tenantId: "matris", projectId: "p1", id: `${kind}-${title}`.replace(/[^a-zA-Z0-9_-]/g, "-"), kind, title, createdAt: at, updatedAt: at, updatedBy: "u1", version: 1, ...patch });
const build = (items: ReturnType<typeof item>[]) => closeout(project, items, [], [], DEFAULT_STAGES, "2026-12-09");


describe("closeout record", () => {
  it("leaves cancelled handover steps out of acceptance", () => {
    const record = build([
      item("handoff", "Signed", { status: "done", fields: { accepted: { name: "Priya Raman", at, by: "u2" } } }),
      item("handoff", "Waiting"),
      item("handoff", "Dropped", { status: "cancelled" }),
    ]);
    expect(record.accepted.map((r) => r.title)).toEqual(["Signed"]);
    expect(record.notAccepted).toEqual(["Waiting"]);
  });

  it("doesn't say there was no care plan once its work is done", () => {
    const done = build([item("care", "Nine month check", { status: "done" })]);
    expect(done.care).toEqual([]);
    expect(closeoutClosing(done)).not.toContain("care plan");
    expect(closeoutClosing(build([item("care", "Dropped", { status: "cancelled" })]))).toContain("care plan");
  });

  it("marks a decision a later one replaced", () => {
    const record = build([
      item("decision", "First", { fields: { approvedAt: at } }),
      item("decision", "Second", { fields: { approvedAt: "2026-12-02T15:00:00.000Z", supersedes: ["decision-First"] } }),
    ]);
    expect(record.decisions.map((d) => d.note)).toEqual(["replaced by a later decision", undefined]);
  });

  it("lists as still open only real unfinished work", () => {
    const record = build([
      item("task", "Unfinished"),
      item("runbook", "How to ship"),
      item("retro", "What worked"),
      item("asset", "Router"),
      item("incident", "Fixed, never ticked"),
      item("incident", "Being chased", { status: "doing" }),
      item("change", "Agreed and delivered", { fields: { cost: "$450", agreed: { by: "u2", name: "Priya Raman", initials: "PR", at } } }),
      item("change", "Never agreed", { fields: { cost: "$900" } }),
    ]);
    expect(record.open.map((r) => r.title)).toEqual(["Unfinished", "Being chased", "Never agreed"]);
    expect(record.lessons.map((r) => r.title)).toEqual(["What worked"]);
  });

  it("dates a date alone as written", () => {
    expect(readerDate("2026-04-20")).toBe("Apr 20, 2026");
    expect(readerDate("2026-04-20", "long")).toBe("April 20, 2026");
  });
});
