// apps/web/src/lib/oneunit.test.ts - One of a unit reads in the singular, spelled right.
import { describe, expect, it } from "vitest";
import { withUnit } from "./withunit.ts";

describe("one of a unit", () => {
  it.each([
    ["boxes", "box"],
    ["entries", "entry"],
    ["classes", "class"],
    ["days", "day"],
    ["hours", "hour"],
    ["searches", "search"],
    ["statuses", "status"],
    // These end like "aches" and "tranches" but lose the whole "es"
    ["coaches", "coach"],
    ["breaches", "breach"],
    ["branches", "branch"],
  ])("reads %s as %s", (unit, one) => {
    expect(withUnit(1, unit)).toBe(`1 ${one}`);
  });

  // Regular -es and -ies plurals drop only the "s"
  it.each([
    ["pages", "page"],
    ["devices", "device"],
    ["movies", "movie"],
    ["calories", "calorie"],
    ["caches", "cache"],
    ["cases", "case"],
    ["series", "series"],
    ["kilocalories", "kilocalorie"],
    ["selfies", "selfie"],
    ["zombies", "zombie"],
    ["smoothies", "smoothie"],
    ["brownies", "brownie"],
    ["rookies", "rookie"],
    ["hoodies", "hoodie"],
    ["tranches", "tranche"],
    ["avalanches", "avalanche"],
    ["toothaches", "toothache"],
    ["backaches", "backache"],
    ["mustaches", "mustache"],
  ])("reads %s as %s", (unit, one) => {
    expect(withUnit(1, unit)).toBe(`1 ${one}`);
  });

  it("keeps what already worked", () => {
    expect(withUnit(1, "dollars a year")).toBe("1 dollar a year");
    expect(withUnit(1, "status")).toBe("1 status");
    expect(withUnit(1, "min")).toBe("1 min");
    expect(withUnit(-1, "days")).toBe("-1 day");
    expect(withUnit(2, "boxes")).toBe("2 boxes");
    expect(withUnit(2, "entries")).toBe("2 entries");
  });
});
