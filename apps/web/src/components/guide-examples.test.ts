// apps/web/src/components/guide-examples.test.ts - Guided-input examples fit the type of work: only
// physical installs mention landlords and trades, and unknown types get the neutral base.


import { TEMPLATES, type ItemKind } from "@1neon/domain";
import { describe, expect, it } from "vitest";
import { guideFor } from "./guide.tsx";


const KINDS: ItemKind[] = ["discovery", "asset", "requirement", "option", "file_request", "constraint", "task", "milestone", "risk", "change", "purchase", "signoff", "metric", "check", "incident", "handoff", "runbook", "training", "care", "retro"];
const ON_SITE = /landlord|electrician|drill|camera|front desk|building management/i;


describe("guided-input examples", () => {
  it("keeps on-site examples out of every type but physical installs", () => {
    for (const template of [undefined, ...TEMPLATES.map((t) => t.id).filter((id) => id !== "network_systems")]) {
      for (const kind of KINDS) {
        expect(guideFor(kind, template), `${template} ${kind}`).toBeDefined();
        expect(JSON.stringify(guideFor(kind, template)), `${template} ${kind}`).not.toMatch(ON_SITE);
      }
    }
  });
  it("keeps the landlord starters for network work", () => {
    expect(guideFor("signoff", "network_systems")?.starters).toContain("Landlord approval");
    expect(guideFor("constraint", "network_systems")?.starters).toContain("Landlord approval before exterior work");
  });
  it("gives an unknown or missing template the base", () => {
    for (const kind of KINDS) {
      expect(guideFor(kind, "no_such_type")).toEqual(guideFor(kind));
      expect(guideFor(kind, "blank")).toEqual(guideFor(kind));
    }
  });
});
