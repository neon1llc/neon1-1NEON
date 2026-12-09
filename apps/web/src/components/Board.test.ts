// apps/web/src/components/Board.test.ts - Phase grouping keeps stage visibility and project totals aligned.

import { describe, expect, it, vi } from "vitest";

vi.mock("../lib/hooks.ts", () => ({ byRank: (a: { rank: string }, b: { rank: string }) => a.rank.localeCompare(b.rank) }));

import { groupBoardStages } from "./Board.tsx";


const stage = (id: string, layer: "needs" | "execution" | "observation" | "next", name = id, hidden = false) => ({ id, layer, name, hidden, exit: "" });
const project = (stageId: string) => ({ stageId });


describe("groupBoardStages", () => {
  it("groups renamed and custom stages by their layer, in phase order", () => {
    const groups = groupBoardStages([
      stage("custom-stage", "execution", "Field work"),
      stage("start", "needs", "Intake renamed"),
    ], [project("custom-stage"), project("start")]);

    expect(groups.map((group) => group.layer)).toEqual(["needs", "execution"]);
    expect(groups[0]?.stages[0]?.name).toBe("Intake renamed");
    expect(groups[1]?.stages[0]?.id).toBe("custom-stage");
  });

  it("omits empty hidden stages but keeps a hidden stage that contains a project", () => {
    const groups = groupBoardStages([
      stage("visible", "needs"),
      stage("hidden-empty", "needs", "Hidden empty", true),
      stage("hidden-used", "execution", "Hidden used", true),
    ], [project("visible"), project("hidden-used")]);

    expect(groups.map((group) => group.count)).toEqual([1, 1]);
    expect(groups[0]?.stages.map((item) => item.id)).toEqual(["visible"]);
    expect(groups[1]?.stages.map((item) => item.id)).toEqual(["hidden-used"]);
  });

  it("omits phases with no shown stage and limits a layer filter to that phase", () => {
    const groups = groupBoardStages([
      stage("one", "needs"),
      stage("two", "observation"),
    ], [project("one"), project("two")], "observation");

    expect(groups).toEqual([{ layer: "observation", stages: [stage("two", "observation")], count: 1 }]);
    expect(groupBoardStages([], [])).toEqual([]);
  });
});
