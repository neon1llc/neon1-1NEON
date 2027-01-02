// apps/web/src/lib/palette-labels.test.ts - How typed words find palette actions.

import { describe, expect, it } from "vitest";
import { holds, scoreAction } from "./palette-labels.ts";

describe("palette action matching", () => {
  it("requires short words at a word start and allows longer words inside", () => {
    expect(holds("Billing", "ill")).toBe(false);
    expect(holds("email", "mail")).toBe(true);
    expect(holds("quickbooks", "books")).toBe(true);
  });

  it("ranks label starts above inner and keyword matches", () => {
    expect(scoreAction({ label: "Build report" }, "bu")).toBe(1);
    expect(scoreAction({ label: "Build report" }, "re")).toBe(0.9);
    expect(scoreAction({ label: "Build report" }, "port")).toBe(0.7);
    expect(scoreAction({ label: "Build report", words: "invoice" }, "inv")).toBe(0.5);
    expect(scoreAction({ label: "Build report" }, "missing")).toBe(0);
    expect(scoreAction({ label: "Build report" }, "  ")).toBe(1);
  });
});
