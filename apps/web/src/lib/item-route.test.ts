// apps/web/src/lib/item-route.test.ts - Which row on the page opens a given item.


import { describe, expect, it, vi } from "vitest";
import { join, opener } from "./item-route.ts";

vi.mock("./api.ts", () => ({ LIVE: false }));

describe("which row opens an item", () => {
  it("is nobody's until a row is on the page", () => {
    expect(opener("a")).toBeUndefined();
  });
  it("is the first row, then the next once that one leaves", () => {
    const leaveList = join("b", "list"), leaveSummary = join("b", "summary");
    expect(opener("b")).toBe("list");
    leaveList();
    expect(opener("b")).toBe("summary");
    leaveSummary();
    expect(opener("b")).toBeUndefined();
  });
  it("is each item's own", () => {
    const leave = join("c", "row");
    expect(opener("d")).toBeUndefined();
    leave();
  });
});
