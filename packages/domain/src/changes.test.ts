// packages/domain/src/changes.test.ts - Activity wording and calendar repeats: every edit says what
// moved, a save with no change records nothing, and repeating events land on the right days.


import { describe, expect, it } from "vitest";
import { changeRecord, itemChanges, projectChanges, stageChanges } from "./changes.ts";
import { dayWords } from "./day-words.ts";
import { DecisionTerms, changeNeedsApproval, occurrences, type Item, type Project } from "./model.ts";
import { businessDaysBetween, changesOutsidePrice, changesToPrice, daysSinceUpdate, initialsWaiting, projectDecisions } from "./decisions.ts";
import { federalHolidays } from "./workdays.ts";


const nameOf = (id: string) => ({ u1: "Maria", u2: "Priya" })[id] ?? "someone";


// Dates read the way people write them
describe("dayWords()", () => {
  it("writes a calendar date in words and leaves anything else alone", () => {
    expect(dayWords("2026-11-03")).toBe("Nov 3, 2026");
    expect(dayWords(undefined)).toBe("none");
    expect(dayWords("soon")).toBe("soon");
  });
});


// Item edits: each changed field in words, nothing for an unchanged save
describe("itemChanges()", () => {
  const before = { title: "Order flour", status: "open", assigneeId: "u1", dueDate: "2026-11-03", body: "", fields: { readings: [1] } } as unknown as Item;
  it("names status, assignee, due date, and list changes", () => {
    const after = { ...before, status: "done", assigneeId: "u2", dueDate: "2026-11-07", fields: { readings: [1, 2] } } as unknown as Item;
    expect(itemChanges(before, after, nameOf)).toEqual([
      "status To do → Done",
      "assigned to Priya (was Maria)",
      "due Nov 3, 2026 → Nov 7, 2026",
      "readings: 1 added",
    ]);
  });
  it("is empty when nothing changed", () => {
    expect(itemChanges(before, { ...before }, nameOf)).toEqual([]);
  });
});


// Project edits: health and people
describe("projectChanges()", () => {
  it("names health and who joined, and skips decision makers", () => {
    const before = { name: "Bakery", health: "at_risk", archived: false, people: [{ userId: "u1", role: "contributor" }] } as unknown as Project;
    const after = { ...before, health: "on_track", people: [...before.people, { userId: "u2", role: "decision_maker" }, { userId: "u3", role: "viewer" }] } as unknown as Project;
    expect(projectChanges(before, after, nameOf)).toEqual(["health At risk → On track", "added someone as viewer"]);
  });
});


// The summary line carries short changes inline and always keeps the full list in details
describe("changeRecord()", () => {
  it("returns nothing for no changes", () => {
    expect(changeRecord("Updated MIG-1", [])).toBeUndefined();
  });
  it("puts short changes in the summary", () => {
    expect(changeRecord("Updated MIG-1", ["health At risk → On track"])).toEqual({ summary: "Updated MIG-1: health At risk → On track", details: ["health At risk → On track"] });
  });
  it("shortens a long summary and keeps every change in details", () => {
    const many = Array.from({ length: 20 }, (_, i) => `change number ${i} with quite a few words in it`);
    const r = changeRecord("Updated MIG-1", many)!;
    expect(r.summary.length).toBeLessThanOrEqual(300);
    expect(r.summary).toContain("and 19 more");
    expect(r.details).toHaveLength(12);
  });
});


// Stage edits
describe("stageChanges()", () => {
  it("names added, renamed, and reordered lanes", () => {
    const a = [{ id: "s1", name: "Listen" }, { id: "s2", name: "Build" }];
    const b = [{ id: "s2", name: "Make" }, { id: "s1", name: "Listen" }, { id: "s3", name: "Care" }];
    expect(stageChanges(a, b)).toEqual(['renamed lane "Build" → "Make"', 'added lane "Care"', "reordered lanes"]);
  });
});


// Repeating events on the calendar
describe("occurrences()", () => {
  it("shows a one-off only inside the range", () => {
    expect(occurrences({ date: "2026-11-10", repeat: "none" }, "2026-11-01", "2026-11-30")).toEqual(["2026-11-10"]);
    expect(occurrences({ date: "2026-10-10", repeat: "none" }, "2026-11-01", "2026-11-30")).toEqual([]);
  });
  it("steps weekly from the first day, never before it", () => {
    expect(occurrences({ date: "2026-11-04", repeat: "weekly" }, "2026-11-01", "2026-11-30")).toEqual(["2026-11-04", "2026-11-11", "2026-11-18", "2026-11-25"]);
    expect(occurrences({ date: "2026-10-07", repeat: "weekly" }, "2026-11-01", "2026-11-14")).toEqual(["2026-11-04", "2026-11-11"]);
  });
  it("keeps a monthly day, using the last day of a short month, and stops at until", () => {
    expect(occurrences({ date: "2026-01-31", repeat: "monthly" }, "2026-02-01", "2026-04-30")).toEqual(["2026-02-28", "2026-03-31", "2026-04-30"]);
    expect(occurrences({ date: "2026-01-15", repeat: "monthly", until: "2026-03-01" }, "2026-01-01", "2026-06-30")).toEqual(["2026-01-15", "2026-02-15"]);
  });
});


// A change waits on the decision maker's initials only while it is still open
describe("initialsWaiting()", () => {
  it("drops a change once it is done, declined, or cancelled", () => {
    const change = (status: string) => ({ kind: "change", status, fields: { time: "About a week" } }) as unknown as Item;
    expect(initialsWaiting([change("open")])).toHaveLength(1);
    for (const s of ["done", "declined", "cancelled"]) expect(initialsWaiting([change(s)])).toHaveLength(0);
  });

  it("leaves a change with no effect written to neon1 to price, not to the decision maker", () => {
    const change = (fields: object, status = "open") => ({ kind: "change", status, createdAt: "2026-12-01T00:00:00Z", fields }) as unknown as Item;
    expect(changesToPrice([change({})])).toHaveLength(1);
    expect(initialsWaiting([change({})])).toHaveLength(0);
    expect(changesToPrice([change({ cost: "About 2 hours" })])).toHaveLength(0);
    for (const st of ["done", "declined", "cancelled"]) expect(changesToPrice([change({}, st)])).toHaveLength(0);
  });

  it("counts the days since the client last heard, from the newest update or the stage's start", () => {
    const update = (at: string) => ({ kind: "update", createdAt: at });
    expect(daysSinceUpdate([], "2026-12-01T15:00:00Z", "2026-12-15")).toBe(14);
    expect(daysSinceUpdate([update("2026-12-03T09:00:00Z"), update("2026-12-10T23:00:00Z"), { kind: "task", createdAt: "2026-12-14T00:00:00Z" }], "2026-12-01T00:00:00Z", "2026-12-15")).toBe(5);
    expect(daysSinceUpdate([update("2026-12-20T00:00:00Z")], "2026-12-01T00:00:00Z", "2026-12-15")).toBe(0);
  });

  it("asks for a change's initials in the reminders, as for a purchase", () => {
    const change = { id: "c1", kind: "change", status: "open", title: "Spanish screens", updatedAt: "2026-12-01T00:00:00Z", fields: { cost: "About 10 hours" } } as unknown as Item;
    expect(projectDecisions({ id: "p", key: "FLOW-1", template: "blank" }, [change], "2026-12-10").map((d) => [d.kind, d.title])).toEqual([["agree", 'Approve the change "Spanish screens"']]);
  });
});


describe("business days", () => {
  it("skips weekends and US federal holidays, observed on the nearest weekday", () => {
    expect([...federalHolidays(2026)].sort()).toEqual(["2026-01-01", "2026-01-19", "2026-02-16", "2026-05-25", "2026-06-19", "2026-07-03", "2026-09-07", "2026-10-12", "2026-11-11", "2026-11-26", "2026-12-25"]);
    // Wed 2026-12-23 to Tue 2026-12-29: Thu, (Fri is Christmas), Mon, Tue
    expect(businessDaysBetween("2026-12-23", "2026-12-29")).toBe(3);
  });
});


describe("changesOutsidePrice()", () => {
  it("lists changes approved after the price in force, until a new decision takes them in", () => {
    const decision = { id: "d1", kind: "decision", status: "done", fields: { approvedAt: "2026-12-01T00:00:00Z" } };
    const change = { id: "c1", kind: "change", status: "open", title: "More screens", fields: { cost: "$900", agreed: { by: "u", name: "Dana", initials: "DK", at: "2026-12-05T00:00:00Z" } } };
    expect(changesOutsidePrice([decision, change] as never).map((i) => i.id)).toEqual(["c1"]);
    const later = { ...decision, id: "d2", fields: { approvedAt: "2026-12-09T00:00:00Z", supersedes: ["d1"] } };
    expect(changesOutsidePrice([decision, later, change] as never)).toHaveLength(0);
  });

  it("drops a change once issued invoices ask for all of it, and keeps the rest after the final invoice too", () => {
    const decision = { id: "d1", kind: "decision", status: "done", fields: { approvedAt: "2026-12-01T00:00:00Z" } };
    const change = (id: string) => ({ id, kind: "change", status: "open", title: id, fields: { cost: "$900", agreed: { by: "u", name: "Dana", initials: "DK", at: "2026-12-05T00:00:00Z" } } });
    const bill = (status: string, type: string, ref?: string, unitCents = 90_000) => ({ id: `i-${type}`, kind: "invoice", status, fields: { type, ...(type === "final" ? { issuedAt: "2026-12-10T00:00:00Z", changesApart: true } : {}), lines: ref ? [{ ref, qty: 1, unitCents }] : [] } });
    const left = (...bills: unknown[]) => changesOutsidePrice([decision, change("c1"), change("c2"), ...bills] as never).map((i) => i.id);
    expect(left(bill("issued", "progress", "c1"))).toEqual(["c2"]);
    expect(left(bill("draft", "progress", "c1"), bill("void", "final"))).toEqual(["c1", "c2"]);
    expect(left(bill("issued", "progress", "c1", 40_000))).toEqual(["c1", "c2"]);
    expect(left(bill("issued", "progress", "c1", 40_000), bill("paid", "final", "c1", 50_000))).toEqual(["c2"]);
    // A final from before finals said what they leave off settled what was agreed before it, and nothing agreed since
    const older = { ...bill("paid", "final"), fields: { type: "final", issuedAt: "2026-12-10T00:00:00Z", lines: [] } };
    expect(left(older)).toEqual([]);
    expect(left({ ...older, fields: { ...older.fields, issuedAt: "2026-12-03T00:00:00Z" } })).toEqual(["c1", "c2"]);
  });
});

describe("opaque ids", () => {
  it("never shows a raw id for a link field", () => {
    const base = { title: "r", status: "open", kind: "risk" } as never;
    const out = itemChanges(base, { ...(base as object), fields: { became: "i01madcgsbc6szqndxxanm8" } } as never, (() => "") as never);
    expect(out.join(" ")).toContain("became none → a linked item");
  });
});


describe("a long option's terms", () => {
  it("fit the decision whole, however long an option may be", () => {
    expect(DecisionTerms.parse({ title: "Full rebuild", body: "a".repeat(20_000) }).body).toHaveLength(20_000);
  });
});


describe("a change that states only a dollar amount", () => {
  it("waits on initials, and counts as priced", () => {
    const only = { kind: "change", status: "open", createdAt: "2026-12-01T00:00:00Z", fields: { amount: 400 } } as unknown as Item;
    expect(changeNeedsApproval(only.fields)).toBe(true);
    expect(initialsWaiting([only])).toHaveLength(1);
    expect(changesToPrice([only])).toHaveLength(0);
  });
});
