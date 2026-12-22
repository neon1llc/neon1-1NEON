// apps/web/src/components/ui.test.ts - Late targets and the worst-first order that project lists share.


import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { currentLane, daysLate, layerProgress, stageSince, worstFirst } from "./ui.tsx";


describe("days past a target", () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 11, 10, 15, 30)); });
  afterEach(() => { vi.useRealTimers(); });

  it("counts whole days for an open project past its target", () => {
    expect(daysLate("2026-12-08")).toBe(2);
    expect(daysLate("2026-12-09")).toBe(1);
  });

  it("is zero on the target day, before it, with no target, and once closed", () => {
    expect(daysLate("2026-12-10")).toBe(0);
    expect(daysLate("2027-01-09")).toBe(0);
    expect(daysLate(undefined)).toBe(0);
    expect(daysLate("2026-12-01", true)).toBe(0);
  });
});


describe("worst first", () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 11, 10, 9)); });
  afterEach(() => { vi.useRealTimers(); });

  type Row = { key: string; health: "on_track" | "at_risk" | "off_track" | "not_started"; targetDate?: string; closed?: boolean };
  const order = (rows: Row[]) => [...rows].sort(worstFirst<Row>((p) => Boolean(p.closed))).map((p) => p.key);

  it("puts off track, then at risk, then not assessed, then on track", () => {
    expect(order([
      { key: "ok", health: "on_track" },
      { key: "new", health: "not_started" },
      { key: "risk", health: "at_risk" },
      { key: "off", health: "off_track" },
    ])).toEqual(["off", "risk", "new", "ok"]);
  });

  it("breaks a tie by the longest past its target", () => {
    expect(order([
      { key: "soon", health: "off_track", targetDate: "2026-12-20" },
      { key: "late2", health: "off_track", targetDate: "2026-12-08" },
      { key: "late9", health: "off_track", targetDate: "2026-12-01" },
    ])).toEqual(["late9", "late2", "soon"]);
  });

  it("keeps closed work last, whatever its health was", () => {
    expect(order([
      { key: "done", health: "off_track", targetDate: "2026-11-01", closed: true },
      { key: "open", health: "on_track" },
    ])).toEqual(["open", "done"]);
  });
});


describe("layer progress", () => {
  const layerOf = () => "execution" as const;

  it("counts cancelled work as neither done nor left to do", () => {
    const p = layerProgress([
      { kind: "task", status: "done" },
      { kind: "task", status: "open" },
      { kind: "task", status: "cancelled" },
    ], layerOf);
    expect(p.execution).toEqual([1, 2]);
  });
});


describe("the stage chip", () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(new Date(2026, 11, 10, 15, 30)); });
  afterEach(() => { vi.useRealTimers(); });

  it("says nothing on the day a stage began, else since the date", () => {
    expect(stageSince(new Date(2026, 11, 10, 9).toISOString())).toBe("");
    expect(stageSince(new Date(2026, 11, 3, 9).toISOString())).toBe("since Dec 3");
  });
});


describe("the lane a project is in", () => {
  const full = [{ id: "intake" }, { id: "test" }, { id: "measure" }];
  it("is the lane of the project's stage in the workflow it uses now", () => {
    expect(currentLane(full, "test")?.id).toBe("test");
  });

  it("falls back to the first shown lane when a switch left a stage the lanes lack", () => {
    expect(currentLane([{ id: "a", hidden: true }, { id: "b" }], "verify")?.id).toBe("b");
    expect(currentLane(full, "verify")?.id).toBe("intake");
  });
});
