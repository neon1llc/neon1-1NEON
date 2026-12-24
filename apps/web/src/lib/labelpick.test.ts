// apps/web/src/lib/labelpick.test.ts - What Enter does in the label picker's search.


import { describe, expect, it, vi } from "vitest";
import { enterChoice } from "./labelpick.ts";

// The label helpers sit beside the API client, which needs a browser
vi.mock("./api.ts", () => ({ HttpError: class extends Error {}, api: async () => ({}) }));

// Listed as: Bugfix, Billing page, Area, Area / Billing, Bug, Docs
const L = [
  { id: "fix", name: "Bugfix" },
  { id: "page", name: "Billing page" },
  { id: "area", name: "Area" },
  { id: "bug", name: "Bug" },
  { id: "docs", name: "Docs" },
  { id: "billing", name: "Billing", parentId: "area" },
];

describe("enterChoice", () => {
  it("does nothing with an empty search", () => {
    expect(enterChoice(L, "")).toBeNull();
    expect(enterChoice(L, "   ")).toBeNull();
    expect(enterChoice([], "")).toBeNull();
  });
  it("toggles the exact name over an earlier partial match, ignoring case", () => {
    expect(enterChoice(L, "bug")).toEqual({ toggle: "bug" });
    expect(enterChoice(L, " BUG ")).toEqual({ toggle: "bug" });
  });
  it("toggles the exact name of a nested label listed after a partial match", () => {
    expect(enterChoice(L, "billing")).toEqual({ toggle: "billing" });
  });
  it("toggles the only match", () => {
    expect(enterChoice(L, "doc")).toEqual({ toggle: "docs" });
  });
  it("toggles the first listed match when none is exact", () => {
    expect(enterChoice(L, "bil")).toEqual({ toggle: "page" });
  });
  it("creates a label when nothing matches", () => {
    expect(enterChoice(L, "Urgent")).toEqual({ create: true });
    expect(enterChoice([], "Urgent")).toEqual({ create: true });
  });
});
