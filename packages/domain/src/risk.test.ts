// packages/domain/src/risk.test.ts - Risk ratings and mitigation are required, and an outcome link is optional.


import { describe, expect, it } from "vitest";
import { Item, RiskFields } from "./model.ts";


describe("RiskFields", () => {
  it("accepts the ratings, mitigation, and an optional outcome", () => {
    expect(RiskFields.parse({ likelihood: "high", impact: "medium", mitigation: "Keep a rollback ready." })).toEqual({
      likelihood: "high",
      impact: "medium",
      mitigation: "Keep a rollback ready.",
    });
    expect(RiskFields.parse({ likelihood: "low", impact: "low", mitigation: "Watch the feed.", became: "i_incident" }).became).toBe("i_incident");
  });

  it("rejects missing mitigation and ratings outside the scale", () => {
    expect(RiskFields.safeParse({ likelihood: "urgent", impact: "high", mitigation: "Review weekly" }).success).toBe(false);
    expect(RiskFields.safeParse({ likelihood: "low", impact: "high", mitigation: " " }).success).toBe(false);
  });

  it("keeps parsing older generic items without a migration", () => {
    const at = "2026-12-01T00:00:00.000Z";
    expect(Item.parse({ tenantId: "t1", projectId: "p1", id: "i1", kind: "task", title: "Old task", version: 1, createdAt: at, updatedAt: at, updatedBy: "u1" }).fields).toEqual({});
  });
});
