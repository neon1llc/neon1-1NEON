// apps/api/src/cases/cases.test.ts - Every case in docs/cases passes the quality gate and replays to the end.
// Gaps are expected (they are what the cases are for); a case that can't be read or run is not.


import { describe, expect, it } from "vitest";
import { MemoryTable } from "../store/memory.ts";
import { Repo } from "../store/repo.ts";
import { checkCase } from "./check.ts";
import { allCaseIds, loadCase } from "./load.ts";
import { replayCase } from "./replay.ts";


const ids = await allCaseIds();

describe.each(ids)("case %s", (id) => {
  it("passes the gate and replays every event", async () => {
    const c = await loadCase(id);
    expect(checkCase(c).filter((f) => f.level === "error")).toEqual([]);
    const report = await replayCase(c, { repo: new Repo(new MemoryTable()) });
    expect(report.totals.events).toBe(c.events.length);
  }, 120_000);
});
