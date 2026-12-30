// apps/web/src/lib/home-grid.test.ts - Home grid packing, moves and size snapping.


import { describe, expect, it } from "vitest";
import { atLeast, compact, flow, levelRow, move, reconcile, settleCards, settleHeight, sizeAt, snap } from "@neon1llc/portal/card-grid";

const S = [{ key: "S", w: 3, h: 4 }, { key: "M", w: 6, h: 7 }, { key: "L", w: 6, h: 11 }];

describe("home grid", () => {
  it("packs cards upward with no gaps", () => {
    expect(compact([{ id: "a", x: 0, y: 5, w: 6, h: 2 }, { id: "b", x: 6, y: 9, w: 6, h: 2 }]).map((c) => c.y)).toEqual([0, 0]);
  });
  it("pushes the card a moved card lands on below it", () => {
    const cells = flow([{ id: "a", w: 12, h: 2 }, { id: "b", w: 12, h: 3 }], 12);
    const out = compact(move(cells, "b", { y: 0 }, 12));
    expect(out.find((c) => c.id === "b")!.y).toBe(0);
    expect(out.find((c) => c.id === "a")!.y).toBe(3);
  });
  it("keeps a moved card inside the grid", () => {
    expect(move([{ id: "a", x: 0, y: 0, w: 6, h: 2 }], "a", { x: 10 }, 12)[0]!.x).toBe(6);
  });
  it("widens one card to the width it needs, packing what it lands on below", () => {
    const cells = [{ id: "a", x: 0, y: 0, w: 8, h: 2 }, { id: "b", x: 8, y: 0, w: 4, h: 3 }];
    expect(atLeast(cells, "b", 382, 812, 16, 12)[1]).toEqual({ id: "b", x: 6, y: 2, w: 6, h: 3 });
    expect(atLeast(cells, "b", 382, 1200, 16, 12)).toBe(cells);
    expect(atLeast(cells, "b", 382, 0, 16, 12)).toBe(cells);
  });
  it("snaps a free size to the nearest preset", () => {
    expect(snap(4.2, 5, S).key).toBe("S");
    expect(snap(5.8, 8, S).key).toBe("M");
    expect(snap(6, 10, S).key).toBe("L");
  });
  it("maps presets to a phone's four columns", () => {
    expect(sizeAt(S[0]!, "narrow").w).toBe(2);
    expect(sizeAt(S[1]!, "narrow").w).toBe(4);
  });
  it("keeps saved places and adds new cards where they fit", () => {
    const out = reconcile([{ id: "a", x: 6, y: 0, w: 6, h: 2 }, { id: "gone", x: 0, y: 0, w: 6, h: 2 }], [{ id: "a", w: 6, h: 2 }, { id: "b", w: 6, h: 2 }], 12);
    expect(out).toEqual([{ id: "a", x: 6, y: 0, w: 6, h: 2 }, { id: "b", x: 0, y: 0, w: 6, h: 2 }]);
  });
  it("clamps a wide layout's cards to a narrower grid", () => {
    expect(reconcile([{ id: "a", x: 6, y: 0, w: 6, h: 2 }], [{ id: "a", w: 4, h: 2 }], 4)[0]).toEqual({ id: "a", x: 0, y: 0, w: 4, h: 2 });
  });
});

import { resizeTo, tidy, viewFor } from "@neon1llc/portal/card-grid";
describe("free sizing", () => {
  const P = [{ key: "S", w: 3, h: 4 }, { key: "M", w: 6, h: 7 }, { key: "L", w: 6, h: 11 }];
  it("lands on a preset within about a cell of it", () => {
    expect(resizeTo(5.5, 7.8, P, 12)).toEqual({ w: 6, h: 7, preset: "M" });
  });
  it("stays free between presets", () => {
    expect(resizeTo(4.2, 9.1, P, 12)).toEqual({ w: 4, h: 9 });
  });
  it("stays within the smallest and largest presets", () => {
    expect(resizeTo(11, 20, P, 12)).toEqual({ w: 6, h: 11 });
    expect(resizeTo(1, 1, P, 12)).toEqual({ w: 3, h: 4 });
  });
  it("shows the layout of the widest preset that fits, then the tallest", () => {
    expect(viewFor({ w: 8, h: 9 }, P)).toBe("M");
    expect(viewFor({ w: 2, h: 2 }, P)).toBe("S");
    // A card fitted shorter than its preset keeps that preset's layout
    expect(viewFor({ w: 6, h: 4 }, P)).toBe("M");
    expect(viewFor({ w: 6, h: 12 }, P)).toBe("L");
  });
  it("tidies urgent cards first, packed with no gaps", () => {
    const out = tidy([{ id: "a", x: 0, y: 9, w: 6, h: 2 }, { id: "b", x: 6, y: 0, w: 6, h: 2 }], (id) => (id === "a" ? 0 : 1), 12);
    expect(out.find((c) => c.id === "a")).toMatchObject({ x: 0, y: 0 });
  });
});

describe("settleHeight and levelRow", () => {
  it("ends a preset card where its content ends", () => expect(settleHeight(400, 180, false, 120)).toBe(180));
  it("grows a preset card for a sliver of overflow instead of scrolling", () => expect(settleHeight(200, 290, false, 120)).toBe(290));
  it("keeps the preset and scrolls when the content runs well past it", () => expect(settleHeight(200, 900, false, 120)).toBe(200));
  it("keeps a hand-dragged size exactly", () => expect(settleHeight(400, 180, true, 120)).toBe(400));
  it("keeps the cell until the content is measured", () => expect(settleHeight(400, undefined, false, 120)).toBe(400));
  it("levels cards that nearly end together and leaves the far ones", () => {
    const out = levelRow([{ id: "a", h: 200 }, { id: "b", h: 160 }, { id: "c", h: 600 }], 80);
    expect([out.get("a"), out.get("b"), out.get("c")]).toEqual([200, 200, 600]);
  });
});

describe("settleCards", () => {
  // Two columns whose first cards took a different number of grid rows but end at the same pixel
  const cells = [{ id: "a", x: 0, y: 0, w: 2, h: 5 }, { id: "b", x: 2, y: 0, w: 2, h: 4 }, { id: "c", x: 0, y: 5, w: 2, h: 5 }, { id: "d", x: 2, y: 4, w: 2, h: 4 }, { id: "e", x: 0, y: 10, w: 4, h: 4 }];
  const heights: Record<string, number> = { a: 137, b: 123, c: 143, d: 120, e: 300 };
  const out = settleCards(cells, 10, 40, (c) => c.y * 30, (c) => heights[c.id]!);
  it("ends cards together when they start level, whichever grid rows they came from", () => {
    expect([out.get("a")!.h, out.get("b")!.h]).toEqual([137, 137]);
    expect([out.get("c")!.y, out.get("d")!.y]).toEqual([147, 147]);
    expect([out.get("c")!.h, out.get("d")!.h]).toEqual([143, 143]);
    expect([out.get("c")!.even, out.get("d")!.even]).toEqual([false, true]);
  });
  it("keeps one gap under the lowest card above", () => expect(out.get("e")!.y).toBe(300));
});
