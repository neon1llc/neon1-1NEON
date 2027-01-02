// apps/api/src/cases/load-failures.test.ts - Case file reads report unavailable and malformed input.


import { beforeEach, describe, expect, it, vi } from "vitest";


const { readFile, readdir } = vi.hoisted(() => ({ readFile: vi.fn(), readdir: vi.fn() }));
vi.mock("node:fs/promises", () => ({ readFile, readdir }));

import { allCaseIds, loadCase } from "./load.ts";


beforeEach(() => {
  readFile.mockReset();
  readdir.mockReset();
});


describe("case file read failures", () => {
  it("reports an unreadable lane instead of returning a partial inventory", async () => {
    readdir.mockResolvedValueOnce([]).mockRejectedValueOnce(new Error("directory unavailable"));
    await expect(allCaseIds()).rejects.toThrow("directory unavailable");
  });

  it("reports malformed JSON with its case ID and line number", async () => {
    readFile.mockResolvedValueOnce('{"case":');
    await expect(loadCase("BLK-E01")).rejects.toThrow(/BLK-E01 line 1:/);
  });
});
