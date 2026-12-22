// apps/web/src/components/measures.test.ts - What a measure card and the health line say for a client.


import { describe, expect, it } from "vitest";
import { MetricFields } from "@1neon/domain";
import { assessorName, measureLines } from "../components/ui.tsx";

const m = (fields: Record<string, unknown>) => MetricFields.parse({ readings: [], ...fields });

describe("a measure with no reading", () => {
  it("says so once, with where it starts, and never a target alone or a dash", () => {
    const a = measureLines(m({ baseline: 40, unit: "percent", limit: "min", target: 95 }));
    expect(a.head).toBe("No readings yet");
    expect(a.detail).toBe("Limit: at least 95 percent");
    const b = measureLines(m({ baseline: 120 }));
    expect(b).toEqual({ head: "No readings yet", detail: "Starts at 120 · lower is better".replace("lower", "higher") });
  });

  it("is only the one line when nothing is set", () => {
    expect(measureLines(m({}))).toEqual({ head: "No readings yet", detail: "" });
  });

  it("shows the latest and the way it moved once read", () => {
    const l = measureLines(m({ baseline: 10, target: 5, readings: [{ at: "2026-12-01", value: 8 }] }));
    expect(l.head).toMatch(/^Latest, /);
    expect(l.detail).toBe("From 10 · Target 5 · lower is better");
  });
});

describe("who assessed health", () => {
  it("names a member, else neon1 (not a member of the client's organization)", () => {
    const names = new Map([["u1", "Ellen Park"]]);
    expect(assessorName("u1", names)).toBe("Ellen Park");
    expect(assessorName("op", names)).toBe("neon1");
    expect(assessorName(undefined, names)).toBe("someone");
  });
});
