// apps/web/src/lib/engagement.test.ts - Kickoff, care hours, and the closeout record read only the project's own records.

import { DEFAULT_STAGES, DocumentRecord, Item, Project } from "@1neon/domain";
import { describe, expect, it } from "vitest";
import { careBurn } from "./care.ts";
import { closeout } from "./closeout.ts";
import { kickoff, kickoffOpen } from "./kickoff.ts";


const TODAY = "2026-12-09";

const project = (patch: Record<string, unknown> = {}) => Project.parse({
  tenantId: "matris", id: "p1", key: "MORPH-1", name: "Self-service portal", stageId: "build", stageEnteredAt: "2026-12-01T15:00:00.000Z",
  health: "on_track", rank: "a", createdAt: "2026-11-01T15:00:00.000Z", updatedAt: "2026-12-08T15:00:00.000Z", updatedBy: "u1", version: 1, ...patch,
});

const item = (kind: string, title: string, patch: Record<string, unknown> = {}) => Item.parse({
  tenantId: "matris", projectId: "p1", id: `${kind}-${title}`.replace(/[^a-zA-Z0-9_-]/g, "-"), kind, title,
  createdAt: "2026-12-01T15:00:00.000Z", updatedAt: "2026-12-01T15:00:00.000Z", updatedBy: "u1", version: 1, ...patch,
});

const members = [{ userId: "u1", name: "Felicity Thise-Dojj", email: "f@matris.example" }] as never[];


describe("kickoff", () => {
  it("reads each line from the project's records", () => {
    const steps = kickoff(project({ outcome: "Customers change their own plan.", people: [{ userId: "u1", role: "decision_maker" }] }), [], [{ dueDate: "2026-12-20" }]);
    expect(steps.filter((s) => s.done).map((s) => s.id)).toEqual(["outcome", "decider", "deliverable"]);
  });

  it("is offered after an approval and until every line is true or the project closes", () => {
    const open = kickoff(project(), []);
    expect(kickoffOpen(open, [], false)).toBe(false);
    expect(kickoffOpen(open, [item("decision", "Approved")], false)).toBe(true);
    expect(kickoffOpen(open, [item("decision", "Approved")], true)).toBe(false);
    // Hours are logged: the work has started, so the list no longer applies
    expect(kickoffOpen(open, [item("decision", "Approved"), item("time", "Two hours on site")], false)).toBe(false);
    expect(kickoffOpen(open.map((s) => ({ ...s, done: true })), [item("decision", "Approved")], false)).toBe(false);
  });
});


describe("care hours", () => {
  const time = (date: string, hours: number) => item("time", `Work ${date}`, { fields: { date, hours } });

  it("counts the hours logged in the month that ends on the renewal day", () => {
    const [burn] = careBurn([item("care", "Monthly care", { fields: { hours: 10, renews: "2026-12-15" }, startDate: "2026-09-01" }), time("2026-11-14", 3), time("2026-11-15", 2.5), time("2026-12-08", 4), time("2026-12-15", 1)], TODAY);
    expect(burn).toMatchObject({ included: 10, used: 6.5, left: 3.5, over: false, from: "2026-11-15", renews: "2026-12-15", lapsed: false });
  });

  it("uses the calendar month when no renewal day is set, and says when the hours are passed", () => {
    const [burn] = careBurn([item("care", "Monthly care", { fields: { hours: 2 }, startDate: "2026-09-01" }), time("2026-12-02", 3), time("2026-11-30", 5)], TODAY);
    expect(burn).toMatchObject({ used: 3, left: 0, over: true, from: "2026-12-01", renews: "2027-01-01" });
  });

  it("leaves out care without hours or already done, and marks a renewal that has passed", () => {
    expect(careBurn([item("care", "Check backups"), item("care", "Old plan", { status: "done", fields: { hours: 5 } })], TODAY)).toEqual([]);
    expect(careBurn([item("care", "Plan", { fields: { hours: 5, renews: "2026-12-01" } })], TODAY)[0]?.lapsed).toBe(true);
  });
});


describe("closeout record", () => {
  it("gathers what was agreed, accepted, changed, filed, and left open", () => {
    const doc = DocumentRecord.parse({ tenantId: "matris", projectId: "p1", id: "d1", name: "Runbook.pdf", layer: "next", contentType: "application/pdf", size: 10, key: "k", scan: "clean", uploaded: true, createdAt: "2026-12-01T15:00:00.000Z", updatedAt: "2026-12-01T15:00:00.000Z", updatedBy: "u1", version: 1 });
    const rows = [
      item("decision", "Approved: portal", { status: "approved", fields: { optionId: "o1", optionVersion: 1, approvedBy: "u1", approvedAt: "2026-11-08T15:00:00.000Z" } }),
      item("change", "Add card updates", { fields: { time: "One more week", cost: "About 6 hours", agreed: { by: "u1", name: "Felicity Thise-Dojj", initials: "FT", at: "2026-11-20T15:00:00.000Z" } } }),
      item("change", "Rename a button"),
      item("handoff", "Admin walkthrough", { status: "done", fields: { accepted: { by: "u1", name: "Felicity Thise-Dojj", at: "2026-12-05T15:00:00.000Z", note: "Works." } } }),
      item("handoff", "Hand over the keys"),
      item("care", "Monthly care", { fields: { hours: 4 } }),
      item("task", "Remove the old form", { assigneeId: "u1" }),
      item("retro", "Ask for database access on day one"),
    ];
    const record = closeout(project({ handover: { at: "2026-12-04T15:00:00.000Z", by: "u1", name: "neon1", note: "Portal is live." } }), rows, [doc], members, DEFAULT_STAGES, TODAY);
    expect(record.decisions[0]).toMatchObject({ title: "Approved: portal", by: "Felicity Thise-Dojj" });
    expect(record.changes).toEqual([{ title: "Add card updates", at: "2026-11-20T15:00:00.000Z", by: "Felicity Thise-Dojj", note: "Time: One more week. Cost: About 6 hours" }]);
    expect(record.accepted.map((x) => x.title)).toEqual(["Admin walkthrough"]);
    expect(record.notAccepted).toEqual(["Hand over the keys"]);
    expect(record.files).toEqual([{ name: "Runbook.pdf", phase: "Normalize" }]);
    expect(record.care[0]?.note).toBe("4 hours a month");
    expect(record.open.map((x) => x.title)).toContain("Remove the old form");
    expect(record.open.map((x) => x.title)).not.toContain("Monthly care");
    expect(record.lessons.map((x) => x.title)).toEqual(["Ask for database access on day one"]);
    expect(record.handover?.note).toBe("Portal is live.");
  });
  it("says the client's note once when one signature accepts every step", () => {
    const accepted = { by: "u1", name: "Felicity Thise-Dojj", at: "2026-12-05T15:00:00.000Z", note: "Works." };
    const record = closeout(project({}), ["Keys", "Docs"].map((t) => item("handoff", t, { status: "done", fields: { accepted } })), [], members, DEFAULT_STAGES, TODAY);
    expect(record.accepted.map((x) => x.note)).toEqual([undefined, undefined]);
    expect(record.acceptedNote).toBe("Works.");
  });
});
