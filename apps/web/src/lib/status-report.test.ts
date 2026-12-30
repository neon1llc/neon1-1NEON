// apps/web/src/lib/status-report.test.ts - The status report preserves the project view's client boundary.

import { DEFAULT_STAGES, DocumentRecord, Item, Member, Project } from "@1neon/domain";
import { describe, expect, it } from "vitest";
import { doneHead, standingOf } from "./report-text.ts";
import { budgetLine } from "./docx.ts";
import { statusReport } from "./status-report.ts";


const TODAY = "2026-12-09";
const STAGES = DEFAULT_STAGES;

/** A complete project with just the fields relevant to a report */
const project = (patch: Record<string, unknown> = {}) => Project.parse({
  tenantId: "matris",
  id: "p1",
  key: "MORPH-1",
  name: "Self-service portal",
  stageId: "build",
  stageEnteredAt: "2026-12-01T15:00:00.000Z",
  health: "at_risk",
  assessedBy: "u1",
  assessedAt: "2026-12-08T15:00:00.000Z",
  rank: "a",
  createdAt: "2026-11-01T15:00:00.000Z",
  updatedAt: "2026-12-08T15:00:00.000Z",
  updatedBy: "u1",
  version: 1,
  ...patch,
});

/** A validated item on the fixed MATRIS reporting date */
const item = (kind: string, title: string, patch: Record<string, unknown> = {}) => Item.parse({
  tenantId: "matris",
  projectId: "p1",
  id: `${kind}-${title}`.replace(/[^a-zA-Z0-9_-]/g, "-"),
  kind,
  title,
  createdAt: "2026-12-01T15:00:00.000Z",
  updatedAt: "2026-12-01T15:00:00.000Z",
  updatedBy: "u1",
  version: 1,
  ...patch,
});

/** The member name visible beside project records */
const members = [Member.parse({ tenantId: "matris", userId: "u1", email: "reader@example.test", name: "Felicity Thise-Dojj", access: "viewer", status: "joined", invitedBy: "u1", invitedAt: "2026-11-01T15:00:00.000Z", version: 1, createdAt: "2026-11-01T15:00:00.000Z", updatedAt: "2026-11-01T15:00:00.000Z", updatedBy: "u1" })];

/** Run the pure builder with empty lists by default */
const build = (items: ReturnType<typeof item>[] = [], p = project(), docs: ReturnType<typeof DocumentRecord.parse>[] = []) => statusReport(p, items, docs, members, STAGES, TODAY);


describe("status report", () => {
  it("names the phase, stage age, and the assessor", () => {
    const report = build();
    expect(report.project).toMatchObject({ phase: "Execute", stage: "Build", daysInStage: 8, closed: false });
    expect(report.health).toMatchObject({ value: "At risk", assessedBy: "Felicity Thise-Dojj", assessedAt: "2026-12-08T15:00:00.000Z" });
  });

  it("uses the latest update as the completion window", () => {
    const report = build([
      item("update", "Waiting on database access", { createdAt: "2026-12-07T15:00:00.000Z", updatedAt: "2026-12-07T15:00:00.000Z", body: "Access is still needed.", fields: { health: "at_risk" } }),
      item("task", "Done after update", { status: "done", completedAt: "2026-12-08T15:00:00.000Z" }),
      item("task", "Done before update", { status: "done", completedAt: "2026-12-06T15:00:00.000Z" }),
    ]);
    expect(report.latestUpdate).toMatchObject({ title: "Waiting on database access", body: "Access is still needed.", health: "At risk" });
    expect(report.done.map((row) => row.title)).toEqual(["Done after update"]);
  });

  it("falls back to the last seven days when there is no update", () => {
    const report = build([
      item("task", "This week", { status: "done", completedAt: "2026-12-04T15:00:00.000Z" }),
      item("task", "Earlier", { status: "done", completedAt: "2026-12-01T15:00:00.000Z" }),
    ]);
    expect(report.latestUpdate).toBeUndefined();
    expect(report.done.map((row) => row.title)).toEqual(["This week"]);
  });

  it("lists past dates apart from what's coming", () => {
    const report = build([item("task", "Slipped", { status: "open", dueDate: "2026-11-30" }), item("task", "Ahead", { status: "open", dueDate: "2026-12-30" })]);
    expect(report.pastDue.map((row) => row.title)).toEqual(["Slipped"]);
    expect(report.next.map((row) => row.title)).toEqual(["Ahead"]);
  });

  it("lists nothing as past due that fell due while the project was paused", () => {
    const rows = [item("task", "Late before", { status: "open", dueDate: "2026-12-02" }), item("task", "Due in the pause", { status: "open", dueDate: "2026-12-07" })];
    const report = build(rows, project({ paused: { at: "2026-12-04T15:00:00.000Z", by: "u1", name: "neon1", reason: "waiting" } }));
    expect(report.pastDue.map((r) => r.title)).toEqual(["Late before"]);
    expect(report.next.map((r) => r.title)).toEqual(["Due in the pause"]);
  });

  it("orders open and doing work by due date and keeps at most seven", () => {
    const work = Array.from({ length: 9 }, (_, n) => item("task", `Task ${n}`, { status: n === 0 ? "doing" : "open", dueDate: `2026-12-${String(10 + n).padStart(2, "0")}` }));
    expect(build(work).next.map((row) => row.title)).toEqual(["Task 0", "Task 1", "Task 2", "Task 3", "Task 4", "Task 5", "Task 6"]);
    expect(build().next).toEqual([]);
  });

  it("collects client decisions, files, sign-offs, initials, due invoices, and the contract wait", () => {
    const projectWithWait = project({ waiting: { by: "u1", name: "neon1", at: "2026-12-07T15:00:00.000Z", need: "A VPN account for the test team" } });
    const ready = DocumentRecord.parse({ tenantId: "matris", projectId: "p1", itemId: "file-request-Uploaded-file", id: "doc1", name: "received.txt", contentType: "text/plain", size: 10, key: "hidden-key", scan: "clean", uploaded: true, version: 1, createdAt: "2026-12-08T15:00:00.000Z", updatedAt: "2026-12-08T15:00:00.000Z", updatedBy: "u1" });
    const rows = [
      item("option", "Option A", { status: "proposed" }),
      item("file_request", "Upload the network map"),
      item("file_request", "Uploaded file", { id: "file-request-Uploaded-file" }),
      item("signoff", "Processor sign-off"),
      item("handoff", "Runbook", { status: "done" }),
      item("purchase", "Load-test credits", { fields: { buyer: "neon1", estimate: "$60" } }),
      item("invoice", "Invoice 14", { status: "issued", fields: { type: "progress", lines: [{ text: "Work", qty: 1, unitCents: 2500 }], dueDate: "2026-12-08", number: "INV-14" } }),
    ];
    const report = statusReport(projectWithWait, rows, [ready], members, STAGES, TODAY);
    expect(report.needs).toMatchObject({
      options: ["Option A"],
      files: ["Upload the network map"],
      // The processor's sign-off is an outside party's to give
      signoffs: ["Accept the handover"],
      purchases: ["Load-test credits"],
      waitingOnYou: "A VPN account for the test team",
    });
    expect(report.needs.invoices).toEqual([{ title: "INV-14", dueDate: "2026-12-08", amount: "$25", state: "overdue" }]);
    expect(build().needs).toMatchObject({ options: [], files: [], signoffs: [], purchases: [], invoices: [] });
  });

  it("reports blocked work and open changes without repeating completed changes", () => {
    const report = build([
      item("task", "Waiting on access", { status: "blocked" }),
      item("change", "Spanish screens", { status: "open" }),
      item("change", "Old change", { status: "done" }),
    ]);
    expect(report.blocked.map((row) => row.title)).toEqual(["Waiting on access"]);
    expect(report.changes.map((row) => row.title)).toEqual(["Spanish screens"]);
  });

  it("lists open risks with a one-word rating, apart from the work coming next", () => {
    const report = build([
      item("risk", "Provider may reject updates", { dueDate: "2026-12-14", fields: { likelihood: "high", impact: "high", mitigation: "Keep the old path." } }),
      item("risk", "Copy review may slip", { fields: { likelihood: "low", impact: "low", mitigation: "Start early." } }),
      item("risk", "Already closed", { status: "done", fields: { likelihood: "high", impact: "high", mitigation: "Done." } }),
    ]);
    expect(report.risks.map((risk) => [risk.rating, risk.title])).toEqual([["High", "Provider may reject updates"], ["Low", "Copy review may slip"]]);
    expect(report.next).toEqual([]);
  });

  it("keeps measure baseline, latest value, target, and reach state", () => {
    const report = build([
      item("metric", "Calls per week", { fields: { unit: "calls", baseline: 140, target: 30, direction: "down", readings: [{ at: "2026-12-08", value: 29, note: "" }] } }),
      item("metric", "Not measured", { fields: { unit: "%" } }),
    ]);
    expect(report.measures).toEqual([
      { title: "Calls per week", unit: "calls", baseline: 140, latest: 29, target: 30, reached: true },
    ]);
    // A template's target alone isn't a measure anyone filled in
    expect(build([item("metric", "Seeded", { fields: { unit: "%", target: 90 } })]).measures).toEqual([]);
    expect(build().measures).toEqual([]);
  });

  it("compares logged hours and earned money with an approved hourly estimate", () => {
    const rows = [
      item("option", "Approved option", { status: "approved", fields: { pricing: "estimate", rateCents: 10000, hoursLow: 4, hoursHigh: 8 } }),
      item("decision", "Approved", { fields: { optionId: "option-Approved-option", approvedAt: "2026-12-01T15:00:00.000Z", terms: { pricing: "estimate", rateCents: 10000, hoursLow: 4, hoursHigh: 8 } } }),
      item("time", "Built report", { fields: { date: "2026-12-08", hours: 3 } }),
    ];
    expect(build(rows).budget).toEqual({ kind: "estimate", loggedHours: 3, lowHours: 4, highHours: 8, earnedCents: 30000, finalCents: 30000, lowCents: 40000, highCents: 80000, burn: { state: "ok", line: undefined } });
    expect(build().budget).toBeUndefined();
  });

  it("says so in one line when the hours are near the high end, or at it", () => {
    const rows = (hours: number) => [
      item("option", "Approved option", { status: "approved", fields: { pricing: "estimate", rateCents: 10000, hoursLow: 4, hoursHigh: 8 } }),
      item("decision", "Approved", { fields: { optionId: "option-Approved-option", approvedAt: "2026-12-01T15:00:00.000Z", terms: { pricing: "estimate", rateCents: 10000, hoursLow: 4, hoursHigh: 8 } } }),
      item("time", "Built report", { fields: { date: "2026-12-08", hours } }),
    ];
    expect(build(rows(6.5)).budget).toMatchObject({ burn: { state: "near", line: "6.5 of 8 hours: 81% of the high end" } });
    expect(build(rows(8)).budget).toMatchObject({ burn: { state: "at", line: "8 of 8 hours: at the high end" } });
  });

  it("compares fixed price, invoices, payments, and hours", () => {
    const rows = [
      item("option", "Approved option", { status: "approved" }),
      item("decision", "Approved", { fields: { optionId: "option-Approved-option", approvedAt: "2026-12-01T15:00:00.000Z", terms: { pricing: "fixed", cost: "$500 fixed" } } }),
      item("time", "Built report", { fields: { date: "2026-12-08", hours: 2 } }),
      item("invoice", "Invoice 14", { status: "issued", fields: { type: "progress", lines: [{ text: "Work", qty: 1, unitCents: 25000 }] } }),
      item("payment", "Payment 14", { status: "done", fields: { amountCents: 10000 } }),
    ];
    expect(build(rows).budget).toEqual({ kind: "fixed", loggedHours: 2, totalCents: 50000, finalCents: 50000, invoicedCents: 25000, paidCents: 10000 });
    // A change the client agreed to is part of the price, and so is the closeout's final price
    const change = item("change", "Second report", { status: "done", fields: { cost: "$200", amount: 200, agreed: { by: "u1", name: "Priya Raman", initials: "PR", at: "2026-12-05T15:00:00.000Z" } } });
    expect(build([...rows, change]).budget).toMatchObject({ totalCents: 70000, finalCents: 70000 });
    // A care plan's month and a purchase passed on are billed beside the price, not against it
    const beside = (type: string) => [
      item("invoice", type, { status: "paid", fields: { type, lines: [{ text: type, qty: 1, unitCents: 90000 }] } }),
      item("invoice", `Credit on ${type}`, { status: "issued", fields: { type: "credit", appliesTo: `invoice-${type}`, lines: [{ text: "Credit", qty: 1, unitCents: 5000 }] } }),
      item("payment", type, { status: "done", fields: { invoiceId: `invoice-${type}`, amountCents: 85000, method: "ach", receivedAt: "2026-12-09", recordedBy: "u1" } }),
    ];
    expect(build([...rows, ...beside("retainer"), ...beside("reimbursement")]).budget).toMatchObject({ totalCents: 50000, invoicedCents: 25000, paidCents: 10000 });
  });

  it("sets invoices and payments against the price without their sales tax, and skips a credit on a voided invoice", () => {
    const rows = [
      item("option", "Approved option", { status: "approved" }),
      item("decision", "Approved", { fields: { optionId: "option-Approved-option", approvedAt: "2026-12-01T15:00:00.000Z", terms: { pricing: "fixed", cost: "$500 fixed" } } }),
      item("invoice", "Final", { status: "paid", fields: { type: "final", taxCents: 4438, lines: [{ text: "Work", qty: 1, unitCents: 50000 }] } }),
      item("payment", "Final", { status: "done", fields: { invoiceId: "invoice-Final", amountCents: 54438, method: "ach", receivedAt: "2026-12-09", recordedBy: "u1" } }),
    ];
    const paid = build(rows).budget;
    expect(paid).toMatchObject({ totalCents: 50000, invoicedCents: 50000, paidCents: 50000, taxed: true });
    expect(budgetLine(paid!)).toContain("$500.00 invoiced and $500.00 paid, before sales tax.");
    const gone = [
      item("invoice", "Old", { status: "void", fields: { type: "final", lines: [{ text: "Work", qty: 1, unitCents: 50000 }] } }),
      item("invoice", "Credit on Old", { status: "issued", fields: { type: "credit", appliesTo: "invoice-Old", lines: [{ text: "Credit", qty: 1, unitCents: 5000 }] } }),
    ];
    expect(build([...rows, ...gone]).budget).toMatchObject({ invoicedCents: 50000, paidCents: 50000 });
    // Half credited, half paid: still exact
    const part = [...rows.slice(0, 3), item("invoice", "Credit on Final", { status: "issued", fields: { type: "credit", appliesTo: "invoice-Final", taxCents: 2219, lines: [{ text: "Credit", qty: 1, unitCents: 25000 }] } }), item("payment", "Half", { status: "done", fields: { invoiceId: "invoice-Final", amountCents: 27219, method: "ach", receivedAt: "2026-12-09", recordedBy: "u1" } })];
    expect(build(part).budget).toMatchObject({ invoicedCents: 25000, paidCents: 25000 });
  });

  it("excludes operator-only drafts and raw private fields from the report", () => {
    const report = build([
      item("invoice", "INTERNAL-DRAFT-NUMBER", { status: "draft", fields: { type: "progress", number: "INTERNAL-DRAFT-NUMBER", note: "OPERATOR-ONLY-NOTE", lines: [{ text: "Internal", qty: 1, unitCents: 999999 }] } }),
    ], project({ flags: ["pii", "payment"] }));
    const serialized = JSON.stringify(report);
    expect(serialized).not.toContain("INTERNAL-DRAFT-NUMBER");
    expect(serialized).not.toContain("OPERATOR-ONLY-NOTE");
    expect(serialized).not.toContain("payment");
    expect(report.needs.invoices).toEqual([]);
  });

  it("returns useful empty sections for a nearly empty and a closed project", () => {
    const nearlyEmpty = statusReport(project({ key: "NEB-1", health: "not_started", assessedBy: undefined, assessedAt: undefined, stageEnteredAt: "2026-12-08T15:00:00.000Z" }), [], [], [], STAGES, TODAY);
    const closed = statusReport(project({ key: "ZION-1", stageId: "closed" }), [], [], [], STAGES, TODAY);
    expect(nearlyEmpty).toMatchObject({ project: { key: "NEB-1", daysInStage: 1, closed: false }, health: { value: "Not assessed", assessedBy: "Nobody has assessed health yet" }, done: [], pastDue: [], next: [], blocked: [], changes: [], measures: [], needs: { options: [], files: [], signoffs: [], purchases: [], invoices: [] } });
    expect(closed.project).toMatchObject({ key: "ZION-1", closed: true });
  });

  it("treats cancelled work as closed: no open change, risk, file, or sign-off", () => {
    const report = build([
      item("change", "Dropped change", { status: "cancelled" }),
      item("risk", "Dropped risk", { status: "cancelled", fields: { likelihood: "high", impact: "high", mitigation: "None." } }),
      item("file_request", "Dropped file", { status: "cancelled" }),
      item("signoff", "Dropped approval", { status: "cancelled" }),
    ]);
    expect(report.changes).toEqual([]);
    expect(report.risks).toEqual([]);
    expect(report.needs.files).toEqual([]);
    expect(report.needs.signoffs).toEqual([]);
  });

  it("lists only real unfinished work as next", () => {
    const report = build([
      ...["discovery", "asset", "requirement", "runbook", "retro"].map((kind) => item(kind, `A ${kind}`, { status: "open" })),
      item("request", "Accepted one", { status: "open", triage: { state: "accepted", by: "u1", at: "2026-12-08T15:00:00.000Z" } }),
      item("request", "Declined one", { status: "open", dueDate: "2026-11-30", triage: { state: "declined", by: "u1", at: "2026-12-08T15:00:00.000Z" } }),
      item("request", "Repeat", { status: "open", triage: { state: "duplicate", by: "u1", at: "2026-12-08T15:00:00.000Z", duplicateOf: "x" } }),
      item("request", "Accepted and started", { status: "doing", triage: { state: "accepted", by: "u1", at: "2026-12-08T15:00:00.000Z" } }),
      item("request", "Waiting", { status: "open" }),
      item("incident", "Down now", { status: "open" }),
    ]);
    expect(report.next.map((r) => r.title)).toEqual(["Accepted and started", "Waiting", "Down now"]);
    expect(report.pastDue).toEqual([]);
    const handedOver = build([item("incident", "Fixed last month", { status: "open" })], project({ handover: { at: "2026-12-01T15:00:00.000Z", by: "u1", name: "neon1" } }));
    expect(handedOver.next).toEqual([]);
  });

  it("keeps agreed changes out of open changes, and still lists the work", () => {
    const report = build([item("change", "Agreed", { fields: { agreed: { by: "u1", name: "Priya Raman", initials: "PR", at: "2026-12-05T15:00:00.000Z" } } })]);
    expect(report.changes).toEqual([]);
    expect(report.next.map((r) => r.title)).toEqual(["Agreed"]);
  });

  it("asks a closed or ended project for nothing but money owed, and says it stopped", () => {
    const rows = [
      item("task", "Old task", { status: "open", dueDate: "2026-12-30" }),
      item("option", "Option A", { status: "proposed" }),
      item("file_request", "Upload the network map"),
      item("handoff", "Runbook", { status: "done" }),
      item("purchase", "Credits", { fields: { buyer: "neon1" } }),
      item("change", "Extra", { fields: { cost: "$60", amount: 60 } }),
      item("invoice", "Invoice 14", { status: "issued", fields: { type: "progress", lines: [{ text: "Work", qty: 1, unitCents: 2500 }], dueDate: "2026-12-08", number: "INV-14" } }),
    ];
    const waiting = { by: "u1", name: "neon1", at: "2026-12-07T15:00:00.000Z", need: "A VPN account" };
    for (const [patch, over] of [
      [{ stageId: "closed", waiting }, { word: "Closed", at: "2026-12-01T15:00:00.000Z" }],
      [{ ended: { at: "2026-12-04T15:00:00.000Z", by: "u1", name: "neon1", reason: "other" }, waiting }, { word: "Ended", at: "2026-12-04T15:00:00.000Z" }],
    ] as const) {
      const report = build(rows, project(patch));
      expect(report.over).toEqual(over);
      expect(report.next).toEqual([]);
      expect(report.needs).toEqual({ options: [], files: [], signoffs: [], changes: [], purchases: [], invoices: [expect.objectContaining({ title: "INV-14" })], waitingOnYou: undefined });
      expect(standingOf(report, (iso) => iso.slice(0, 10))).toEqual({ label: over.word, value: over.at.slice(0, 10), note: "" });
    }
    expect(build().over).toBeUndefined();
    expect(standingOf(build(), (iso) => iso.slice(0, 10))).toEqual({ label: "Health", value: "At risk", note: "Felicity Thise-Dojj, 2026-12-08" });
  });

  it("calls an assessor who is no member of the organization neon1", () => {
    expect(build([], project({ assessedBy: "operator" })).health.assessedBy).toBe("neon1");
  });

  it("dates finished work by when it was done, never by when it was due", () => {
    const report = build([
      item("task", "Stamped", { status: "done", dueDate: "2026-12-30", completedAt: "2026-12-08T15:00:00.000Z" }),
      item("task", "Unstamped", { status: "done", dueDate: "2026-12-30", updatedAt: "2026-12-07T15:00:00.000Z" }),
    ]);
    expect(report.done).toEqual([{ title: "Stamped", doneAt: "2026-12-08T15:00:00.000Z" }, { title: "Unstamped" }]);
    expect(doneHead(report)).toBe("Done in the last 7 days");
    expect(doneHead(build([item("update", "Hello")]))).toBe("Done since the last update");
  });

  it("doesn't let a cancelled step hold back the handover", () => {
    expect(build([item("handoff", "Runbook", { status: "done" }), item("handoff", "Unused", { status: "cancelled" })]).needs.signoffs).toEqual(["Accept the handover"]);
  });
});
