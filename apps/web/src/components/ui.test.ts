// apps/web/src/components/ui.test.ts - Late targets and the worst-first order that project lists share.


import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { BUILT_IN_WORKFLOWS, DEFAULT_STAGES, ESTABLISHED, flowOf, stagesFor } from "@1neon/domain";
import { currentLane, daysLate, layerHint, layerProgress, shouldConfirmDraftClose, stageSince, worstFirst } from "./ui.tsx";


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


describe("dialog draft close", () => {
  it("asks before closing an edited protected form", () => {
    expect(shouldConfirmDraftClose(true, true)).toBe(true);
  });

  it("closes without a prompt when untouched or when draft protection is not enabled", () => {
    expect(shouldConfirmDraftClose(true, false)).toBe(false);
    expect(shouldConfirmDraftClose(false, true)).toBe(false);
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

  it("maps a stage the lanes lack to the lane of the same step, else the same phase, in the workflow it came from", () => {
    const core = flowOf({ stages: DEFAULT_STAGES }, { flow: "core", template: "blank" }).stages;
    const established = flowOf({ stages: DEFAULT_STAGES }, { flow: ESTABLISHED, template: "blank" }).stages;
    const known = BUILT_IN_WORKFLOWS.flatMap((w) => w.stages);
    // Established's Hand over lands on Core's Normalize, Verify on Observe, Build on Execute
    expect(currentLane(core, "handover", known)?.id).toBe("normalize");
    expect(currentLane(core, "verify", known)?.id).toBe("observe");
    expect(currentLane(core, "build", known)?.id).toBe("execute");
    // Full's Measure has no step; its phase (Observe) does
    expect(currentLane(established, "measure", known)?.id).toBe("verify");
    // Nothing known about the id: the first shown lane
    expect(currentLane(core, "gone", known)?.id).toBe("needs");
  });

  it("is the same lane when the lanes are copies with other exits, as Next step recomputes them", () => {
    const org = { stages: DEFAULT_STAGES };
    const p = { flow: ESTABLISHED, template: "cloud_devops_ai" };
    const page = stagesFor(org, p), again = stagesFor(org, p);
    const here = currentLane(page, "handover")!;
    expect(again.indexOf(here)).toBe(-1);
    expect(again.findIndex((s) => s.id === here.id)).toBe(again.findIndex((s) => s.id === "handover"));
  });
});


describe("layer hints", () => {
  it("say nothing is in progress once a project closed or ended", () => {
    expect(layerHint("execution")).toBe("Work in progress");
    expect(layerHint("execution", true)).toBe("The work");
    expect(layerHint("needs", true)).toBe("What you need");
  });
});
