// packages/domain/src/rank.test.ts - Fractional ranks stay ordered as items move.

import { describe, expect, it } from "vitest";
import { initialRanks, rankBetween } from "./rank.ts";


describe("fractional ranks", () => {
  it("chooses a rank strictly between either bounded or open ends", () => {
    for (const [a, b] of [["", ""], ["a", "b"], ["a", "a1"], ["z", ""]] as const) {
      const rank = rankBetween(a, b);
      expect(rank > a).toBe(true);
      expect(!b || rank < b).toBe(true);
      expect(rank.endsWith("0")).toBe(false);
    }
  });

  it("creates evenly ordered starting ranks and rejects reversed bounds", () => {
    const ranks = initialRanks(8);
    expect(ranks).toHaveLength(8);
    expect(ranks).toEqual([...ranks].sort());
    expect(new Set(ranks).size).toBe(8);
    expect(() => rankBetween("b", "a")).toThrow("rankBetween: b >= a");
  });
});
