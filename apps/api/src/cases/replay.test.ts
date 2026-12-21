// apps/api/src/cases/replay.test.ts - Verify replay evidence stays within its stored tier.

import { describe, expect, it } from "vitest";
import { loadCase } from "./load.ts";
import { compareEvents, type Report } from "./replay.ts";
import { renderCase } from "./render.ts";

describe("replay event comparison", () => {
  it("treats older records without a tier as audit", () => {
    expect(compareEvents(
      [{ action: "project.updated", tier: "audit" }],
      [{ action: "project.updated" }],
    )).toEqual({
      events: { expected: ["project.updated"], actual: ["project.updated"], missing: [], extra: [] },
      accessMissing: [],
    });
  });

  it("keeps same-name records in their own tier in both directions", () => {
    const result = compareEvents(
      [{ action: "project.viewed", tier: "access" }, { action: "project.updated", tier: "audit" }],
      [{ action: "project.viewed", tier: "audit" }],
      [{ action: "project.updated", tier: "access" }],
    );
    expect(result.events).toEqual({
      expected: ["project.updated"], actual: ["project.viewed"], missing: ["project.updated"], extra: ["project.viewed"],
    });
    expect(result.accessActual).toEqual(["project.updated"]);
    expect(result.accessMissing).toEqual(["project.viewed"]);
  });

  it("matches duplicate actions one-for-one within each tier", () => {
    const result = compareEvents(
      [
        { action: "same.action", tier: "audit" }, { action: "same.action", tier: "audit" },
        { action: "same.action", tier: "access" }, { action: "same.action", tier: "access" },
      ],
      [{ action: "same.action" }, { action: "other.action", tier: "audit" }],
      [{ action: "same.action", tier: "access" }],
    );
    expect(result.events).toEqual({
      expected: ["same.action", "same.action"], actual: ["same.action", "other.action"],
      missing: ["same.action"], extra: ["other.action"],
    });
    expect(result.accessActual).toEqual(["same.action"]);
    expect(result.accessMissing).toEqual(["same.action"]);
  });

  it("does not invent access records when access storage is unavailable", () => {
    const result = compareEvents(
      [{ action: "project.viewed", tier: "access" }],
      [{ action: "project.viewed", tier: "audit" }],
    );
    expect(result.events.extra).toEqual(["project.viewed"]);
    expect(result.accessMissing).toEqual(["project.viewed"]);
    expect(result).not.toHaveProperty("accessActual");
  });

  it("does not count records from the wrong partition", () => {
    const result = compareEvents(
      [{ action: "same.action", tier: "audit" }, { action: "same.action", tier: "access" }],
      [{ action: "same.action", tier: "access" }],
      [{ action: "same.action" }],
    );
    expect(result.events.missing).toEqual(["same.action"]);
    expect(result.accessMissing).toEqual(["same.action"]);
    expect(result.misplaced).toEqual([{ action: "same.action", tier: "access" }, { action: "same.action", tier: "audit" }]);
  });

  it("renders access misses separately from call gaps", async () => {
    const c = await loadCase("BLK-E01");
    const comparison = compareEvents(
      [{ action: "project.viewed", tier: "access" }],
      [{ action: "project.viewed", tier: "audit" }],
    );
    const report: Report = {
      case: c.header.case, title: c.header.title,
      totals: { events: 1, calls: 1, native: 1, workaround: 0, gap: 0, offline: 0, accessMissing: 1 },
      events: [{ seq: 1, at: c.header.span[0], actor: "op", authored: "native", verdict: "native", ...comparison }],
    };
    expect(renderCase({ ...c, events: [] }, report)).toContain(
      "1 native, 0 workaround, 0 gap, 0 outside 1NEON. 1 access event missing.",
    );
    report.events[0] = {
      ...report.events[0]!,
      accessActual: ["item.viewed"],
      misplaced: [{ action: "project.viewed", tier: "access" }],
    };
    expect(renderCase({ ...c, events: [] }, report)).toContain(
      "Access records: 1. Rows in the wrong partition: 1.",
    );
  });
});
