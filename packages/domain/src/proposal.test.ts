// packages/domain/src/proposal.test.ts - What a new snapshot takes in, and how its headings read.


import { describe, expect, it } from "vitest";
import { TEMPLATES } from "./defaults.ts";
import { Item, type Project } from "./model.ts";
import { EXAMPLE_TITLE } from "./outline.ts";
import { buildSnapshot, discoveryOf, noteHead, purchaseLine } from "./proposal.ts";


const made = "2026-11-01T10:00:00.000Z";
const project = { key: "FLOW-1", name: "Intake", summary: "One place to ask.", outcome: "", people: [], createdAt: made } as unknown as Project;
let n = 0;
const item = (kind: Item["kind"], title: string, extra: Partial<Item> = {}) =>
  Item.parse({ tenantId: "t", projectId: "p", id: `i${++n}`, kind, title, body: "", status: "open", rank: String(n).padStart(4, "0"), fields: {}, version: 1, createdAt: "2026-11-02T10:00:00.000Z", updatedAt: made, updatedBy: "u", ...extra });
const snap = (items: Item[]) => buildSnapshot({ project, items, orgName: "Acme", people: [], number: 39, rev: 1 });
const triage = (state: "declined" | "duplicate" | "accepted") => ({ state, note: "", by: "u", at: made });

describe("what a new proposal takes in", () => {
  it("asks only for files not sent, and only for systems someone filled in", () => {
    const system = TEMPLATES.flatMap((t) => t.items).find((i) => i.kind === "asset")!.title;
    const s = snap([item("file_request", "Sent", { status: "done" }), item("file_request", "Dropped", { status: "cancelled" }), item("file_request", "Wanted"), item("asset", system), item("asset", "Ledger"), item("asset", "Old", { status: "cancelled" })]);
    expect(s.files).toEqual(["Wanted"]);
    expect(s.assets).toEqual(["Ledger"]);
  });

  it("leaves out declined, cancelled, and duplicate requests", () => {
    const s = snap([item("request", "Yes", { triage: triage("accepted") }), item("request", "No", { triage: triage("declined") }), item("request", "Again", { triage: triage("duplicate") }), item("request", "Gone", { status: "cancelled" }), item("request", "New")]);
    expect(s.requests.map((r) => r.title)).toEqual(["Yes", "New"]);
  });

  it("learns only from answered questions, and heads today's example apart", () => {
    const s = snap([item("discovery", "Open", { body: "Some detail on the question." }), item("discovery", EXAMPLE_TITLE, { status: "done", body: "It goes by email." }), item("discovery", "Who?", { status: "done", body: "Lee." })]);
    expect(discoveryOf(s)).toEqual({ today: "It goes by email.", learned: [{ title: "Who?", body: "Lee." }] });
    expect(discoveryOf(snap([])).today).toBeUndefined();
  });

  it("drops empty measures and writes money as money", () => {
    const s = snap([item("metric", "Empty", { fields: { unit: "hours" } }), item("metric", "Cost", { fields: { unit: "$", baseline: 1450, target: 791 } }), item("metric", "Goal", { fields: { target: 5 } })]);
    expect(s.measures).toEqual(["Cost: from $1,450 to $791", "Goal"]);
  });

  it("drops a template requirement nobody kept or edited", () => {
    const s = snap([item("requirement", "Seeded", { createdAt: made }), item("requirement", "Edited", { createdAt: made, version: 2 }), item("requirement", "Added")]);
    expect(s.requirements.map((r) => r.title)).toEqual(["Edited", "Added"]);
  });

  it("calls the first revision's note a note", () => {
    expect([noteHead(1), noteHead(2)]).toEqual(["Note", "What changed in r2"]);
  });
});

describe("an expected purchase's line", () => {
  const x = { name: "Switch", estimate: "$200", example: "eight ports", buyer: "neon1", why: "The old one is full" };
  const line = "Switch, $200 (eight ports). neon1 buys it, paid back at cost with the receipt. The old one is full.";

  it("ends its note with one period, however the note was typed", () => {
    expect(purchaseLine(x)).toBe(line);
    expect(purchaseLine({ ...x, why: "The old one is full. " })).toBe(line);
    expect(purchaseLine({ ...x, buyer: "client", why: "Is it full?" })).toBe("Switch, $200 (eight ports). You buy it. Is it full?");
    expect(purchaseLine({ ...x, why: "Kept (as before.)" })).toMatch(/receipt\. Kept \(as before\.\)$/);
  });

  it("adds no second period after a name that has one", () => {
    expect(purchaseLine({ name: "Cable, 2 m.", estimate: "", example: "", buyer: "client", why: "" })).toBe("Cable, 2 m. You buy it.");
  });
});
