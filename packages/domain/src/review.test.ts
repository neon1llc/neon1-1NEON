// packages/domain/src/review.test.ts - rules tightened after review: acceptance, stopped clocks, signed names, and triage
import { describe, expect, it } from "vitest";
import { acceptanceOf } from "./lifecycle.ts";
import { signedNameProblem } from "./billing.ts";
import type { Item } from "./model.ts";
import { clockDay, triageProblem } from "./work.ts";

describe("acceptance", () => {
  const step = (status: string, accepted?: boolean) => ({ kind: "handoff" as const, status, fields: accepted ? { accepted: {} } : {} });
  it("does not wait for a cancelled step", () => expect(acceptanceOf([step("done", true), step("cancelled")])).toBe("accepted"));
});

describe("a paused project's clock", () => {
  it("stops on the organization's date, not UTC's", () => {
    const paused = { at: "2026-03-02T02:30:00Z" };
    expect(clockDay({ paused }, "2026-03-10", "America/New_York")).toBe("2026-03-01");
    expect(clockDay({ paused }, "2026-03-10", "UTC")).toBe("2026-03-02");
  });
});

describe("a signed name", () => {
  it("is matched on the last name, not a generation suffix", () => expect(signedNameProblem("Sam Rivera", "Sam Rivera Jr.")).toBeUndefined());
});

describe("a request's triage", () => {
  it("won't make an original into a duplicate", () => {
    const others = [{ id: "a", kind: "request" as const, triage: undefined }, { id: "b", kind: "request" as const, triage: { state: "duplicate" as const, duplicateOf: "x" } as Item["triage"] }];
    expect(triageProblem({ id: "x", kind: "request" }, { state: "duplicate", duplicateOf: "a" }, others, "2026-03-01")).toMatch(/point to this one/);
  });
});
