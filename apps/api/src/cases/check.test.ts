// apps/api/src/cases/check.test.ts - The case checker's repeated-comment and shared-source findings.


import { expect, it } from "vitest";
import { checkCase, checkLane, checkPrimarySources } from "./check.ts";
import { loadCase } from "./load.ts";

it("flags repeated comments above 60% within a case and across cases", async () => {
  const first = await loadCase("BLK-E01");
  const second = await loadCase("BLK-E02");
  const comment = (seq: number, text: string) => ({
    ...first.events[0]!, seq, call: { method: "POST" as const, path: "/comments", body: { text } },
  });
  first.events = [comment(1, "Please call before the repair."), comment(2, "Please call before Friday morning.")];
  second.events = [comment(1, "PLEASE call before the inspection.")];

  // Three of five shared words is allowed. Four of five should be flagged.
  expect(checkLane([first, second])).toEqual([
    expect.objectContaining({ case: "BLK-E02", seq: 1, message: "comment repeats BLK-E01 seq 1" }),
  ]);
  first.events.push(comment(3, "Please call before the inspection."));
  expect(checkCase(first).filter(f => f.message.startsWith("comment repeats"))).toEqual([
    expect.objectContaining({ seq: 3, message: "comment repeats seq 1" }),
  ]);
});

it("recognizes a shared primary source across lanes despite a fragment or trailing slash", async () => {
  const first = await loadCase("BLK-E01");
  const second = await loadCase("CSW-E01");
  first.header.sources[0]!.url = "https://example.org/study/";
  second.header.sources[0]!.url = "https://example.org/study#results";
  expect(checkPrimarySources([first, second])).toEqual([
    { case: "CSW-E01", level: "warn", message: "primary source also used by BLK-E01" },
  ]);
  second.header.sources[0]!.url = "https://example.org/other";
  expect(checkPrimarySources([first, second])).toEqual([]);
});
