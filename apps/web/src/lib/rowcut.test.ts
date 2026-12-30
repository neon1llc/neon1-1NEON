// apps/web/src/lib/rowcut.test.ts - The menu's edge never lands on a row's last few pixels.


import { describe, expect, it } from "vitest";
import { rowCut } from "@neon1llc/portal/rowcut";


// Ten rows with a rule after the fourth, sixth, and eighth
const tops = (row: number) => Array.from({ length: 10 }, (_, i) => 6 + i * row + (i > 3 ? 12 : 0) + (i > 5 ? 12 : 0) + (i > 7 ? 12 : 0));
const end = (row: number) => tops(row)[9]! + row;

describe("the menu's row height where it scrolls", () => {
  it("is left alone when every row fits", () => expect(rowCut(40, tops(40), end(40), 500)).toBeUndefined());
  it("shrinks a hair when that fits them all", () => {
    const row = rowCut(40, tops(40), end(40), end(40) - 8)!;
    expect(end(row)).toBeLessThanOrEqual(end(40) - 8);
    expect(rowCut(40, tops(40), end(40), end(40) - 8, false)).toBeGreaterThanOrEqual(40);
  });
  it("cuts a row through its middle at every other height", () => {
    for (let edge = 150; edge < end(40) - 21; edge++) {
      const row = rowCut(40, tops(40), end(40), edge)!;
      expect(row).toBeGreaterThanOrEqual(40);
      expect(tops(row).some((top) => Math.abs(top + row / 2 - edge) < 0.1)).toBe(true);
    }
  });
});
