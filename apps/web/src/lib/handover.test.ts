// apps/web/src/lib/handover.test.ts - The closed project's handover summary: the agreement as approved,
// agreed or finished changes, measures with something to compare, owners by name, and an empty project says so.

import { describe, expect, it } from "vitest";
import { handoffSteps, handoverSummary, unownedSystems, withUnit, type HandoverItem } from "./handover.ts";


const item = (kind: string, title: string, patch: Partial<HandoverItem> = {}): HandoverItem => ({ id: `${kind}-${title}`, kind, title, status: "open", fields: {}, ...patch });
const names = new Map([["u1", "Maria Lopez"]]);


describe("handover summary", () => {
  it("names the agreement by its approved terms", () => {
    const opt = item("option", "Option title now", { status: "approved" });
    const dec = item("decision", "Approved", { fields: { optionId: opt.id, approvedAt: "2026-11-01T10:00:00Z", terms: { title: "Orders typed once" } } });
    expect(handoverSummary([opt, dec], names).agreed).toBe("Orders typed once");
  });

  it("lists agreed or finished changes, three and then how many more", () => {
    const items = ["A", "B", "C", "D"].map((t) => item("change", t, { status: "done" }));
    items.push(item("change", "Only asked"), item("change", "Agreed", { fields: { agreed: { name: "Priya" } } }), item("change", "Dropped", { status: "cancelled", fields: { agreed: { name: "Priya" } } }));
    expect(handoverSummary(items, names).changes).toEqual(["A", "B", "C", "and 2 more"]);
    expect(handoverSummary(items.slice(0, 3), names).changes).toEqual(["A", "B", "C"]);
  });

  it("says how many more results and systems there are", () => {
    const metrics = [1, 2, 3, 4, 5].map((n) => item("metric", `M${n}`, { fields: { unit: "hours", baseline: n } }));
    const systems = [1, 2, 3, 4].map((n) => item("asset", `Owned ${n}`, { assigneeId: "u1" })).concat([1, 2, 3, 4, 5].map((n) => item("asset", `Bare ${n}`)));
    const s = handoverSummary([...metrics, ...systems], names);
    expect([s.results.length, s.moreResults]).toEqual([3, 2]);
    expect(s.ownersLine).toBe("Owned 1: Maria Lopez. Owned 2: Maria Lopez. Owned 3: Maria Lopez, and 1 more. No owner named yet: Bare 1; Bare 2; Bare 3; and 2 more.");
    expect(handoverSummary([], names).ownersLine).toBe("");
  });

  it("shows a measure before and now in its unit, keeping zero", () => {
    const m = item("metric", "Time to a complete intake", { fields: { unit: "hours", baseline: 62, target: 4, readings: [{ at: "2026-11-01", value: 0, note: "" }] } });
    const [r] = handoverSummary([m], names).results;
    expect(r).toMatchObject({ title: "Time to a complete intake", before: "62 hours", now: "0 hours", target: "4 hours", reached: true });
  });

  it("writes money, percentages, and large numbers the way people read them", () => {
    expect(withUnit(1450, "$")).toBe("$1,450");
    expect(withUnit(-20, "USD")).toBe("-$20");
    expect(withUnit(12.5, "%")).toBe("12.5%");
    expect(withUnit(2500, "min")).toBe("2,500 min");
    expect(withUnit(1, "days")).toBe("1 day");
    expect(withUnit(1, "dollars a year")).toBe("1 dollar a year");
    expect(withUnit(1, "status")).toBe("1 status");
    expect(withUnit(2, "days")).toBe("2 days");
  });

  it("leaves out a measure with nothing to compare", () => {
    expect(handoverSummary([item("metric", "Not measured yet", { fields: { unit: "%" } })], names).results).toEqual([]);
  });

  it("names owners of systems and accounts, or no one yet", () => {
    const s = handoverSummary([item("asset", "Google Workspace", { assigneeId: "u1" }), item("asset", "Router")], names);
    expect(s.owners).toEqual([{ title: "Google Workspace", owner: "Maria Lopez" }, { title: "Router", owner: undefined }]);
  });

  it("leaves out a seeded system nobody filled in", () => {
    const s = handoverSummary([item("asset", "Systems and data it reads from or writes to"), item("asset", "Router")], names);
    expect(s.owners.map((o) => o.title)).toEqual(["Router"]);
    expect(handoverSummary([item("asset", "Systems and data it reads from or writes to", { assigneeId: "u1" })], names).owners).toHaveLength(1);
  });

  it("keeps cancelled steps out of acceptance and the handoff count", () => {
    const active = item("handoff", "Receiver", { status: "done" });
    const cancelled = item("handoff", "Unused starter", { status: "cancelled" });
    expect(handoffSteps([active, cancelled, item("task", "Other")])).toEqual([active]);
    expect(handoverSummary([active, cancelled], names).handoff).toEqual([1, 1]);
    expect(handoffSteps([cancelled])).toEqual([]);
    expect(handoverSummary([cancelled], names).empty).toBe(true);
  });

  it("counts the handoff checklist and says when there's nothing to show", () => {
    expect(handoverSummary([item("handoff", "Walkthrough", { status: "done" }), item("handoff", "Runbook")], names).handoff).toEqual([1, 2]);
    expect(handoverSummary([], names).empty).toBe(true);
  });
});


describe("who holds a system", () => {
  const zap = item("asset", "Zapier account", { fields: { heldBy: "automation@dana.example" } });
  const bare = item("asset", "Mac mini build box");
  it("takes a role, outside party or shared address when no one in the organization is assigned", () => {
    expect(handoverSummary([zap, bare], names).owners).toEqual([{ title: "Zapier account", owner: "automation@dana.example" }, { title: "Mac mini build box", owner: undefined }]);
  });
  it("lists only systems with no owner of either kind for the close warning", () => {
    expect(unownedSystems([zap, bare, item("asset", "Airtable", { assigneeId: "u1" }), item("asset", "Old tool", { status: "cancelled" })])).toEqual(["Mac mini build box"]);
  });
});
