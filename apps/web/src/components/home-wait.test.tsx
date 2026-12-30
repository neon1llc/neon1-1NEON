// apps/web/src/components/home-wait.test.tsx - Home's loading cards hold the boxes the real cards will take.


import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { HomeWait, firstRowBoxes, keepBoxes, keptBoxes, typicalHeight, type Boxes } from "./home-wait.tsx";

const boxes: Boxes = { bp: "wide", width: 1280, height: 926, tiles: [
  { id: "needs", title: "Needs you", x: 0, y: 0, w: 631.5, h: 599 },
  { id: "coming", title: "Coming up", x: 648.5, y: 457, w: 631.5, h: 722 },
] };
const memory = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v), m }; };

describe("HomeWait", () => {
  it("shows each card as a busy card with its title, in the box it will take", () => {
    const html = renderToStaticMarkup(<HomeWait boxes={boxes} />);
    expect(html).toContain('class="hg hg-wait"');
    expect(html).toContain("height:926px");
    expect(html.match(/aria-busy="true"/g)).toHaveLength(2);
    expect(html).toContain("<h2 class=\"section-h\">Needs you</h2>");
    expect(html).toContain("width:631.5px;height:722px;transform:translate(648.5px, 457px)");
    // No real content and no status line: the region is busy, the cards come in place of these
    expect(html).not.toMatch(/role="status"|Loading/);
  });

  it("keeps boxes per organization and offers them only at the same breakpoint and width", () => {
    const s = memory();
    keepBoxes("org1", boxes, s);
    expect(keptBoxes("org1", "wide", 1280, s)).toEqual(boxes);
    expect(keptBoxes("org1", "wide", 1100, s)).toBeUndefined();
    expect(keptBoxes("org1", "narrow", 1280, s)).toBeUndefined();
    expect(keptBoxes("org2", "wide", 1280, s)).toBeUndefined();
    s.setItem("1neon.homeBoxes.org1", "not json");
    expect(keptBoxes("org1", "wide", 1280, s)).toBeUndefined();
  });

  it("shows only the first row at its preset columns and typical heights", () => {
    const b = firstRowBoxes([
      { id: "needs", x: 2, y: 0, w: 3, h: 10 },
      { id: "coming", x: 7, y: 0, w: 5, h: 18 },
      { id: "updates", x: 0, y: 4, w: 6, h: 4 },
    ], (id) => id, "wide", 1280, 12, 16);

    expect(b.tiles).toEqual([
      { id: "needs", title: "needs", x: 216, y: 0, w: 308, h: 187 },
      { id: "coming", title: "coming", x: 756, y: 0, w: 524, h: 558 },
    ]);
    // With no fold given, the grid is as tall as its tallest first-row card
    expect(b.height).toBe(558);
  });

  it("levels first-row mates within 80 pixels to the tallest typical height", () => {
    const b = firstRowBoxes([
      { id: "next", x: 0, y: 0, w: 4, h: 12 },
      { id: "coming", x: 4, y: 0, w: 4, h: 12 },
      { id: "health", x: 8, y: 0, w: 4, h: 12 },
    ], (id) => id, "narrow", 768, 12, 16);

    // Coming (544px) and next (466px) are 78px apart; health is 360px shorter.
    expect(b.tiles.map(({ id, h }) => [id, h])).toEqual([
      ["next", 544], ["coming", 544], ["health", 184],
    ]);
  });

  it("uses the cell height for an unknown id", () => {
    const b = firstRowBoxes([{ id: "unknown", x: 1, y: 0, w: 2, h: 5 }], (id) => id, "narrow", 400, 4, 16);

    expect(b.tiles[0]).toEqual({ id: "unknown", title: "unknown", x: 104, y: 0, w: 192, h: 184 });
    expect(b.height).toBe(184);
  });

  it("reaches the fold, so Neo's room under the page waits out of sight", () => {
    const cells = [{ id: "needs", x: 0, y: 0, w: 6, h: 10 }, { id: "coming", x: 6, y: 0, w: 6, h: 18 }, { id: "guide", x: 0, y: 10, w: 6, h: 8 }];
    // A grid top 140px down an 844px screen: 704px to the fold, taller than the first row (558px)
    expect(firstRowBoxes(cells, (id) => id, "wide", 1280, 12, 16, 24, 704).height).toBe(704);
    // A first row taller than the fold keeps its own height
    expect(firstRowBoxes(cells, (id) => id, "wide", 1280, 12, 16, 24, 300).height).toBe(558);
    expect(firstRowBoxes(cells, (id) => id, "wide", 1280, 12, 16, 24, 704).tiles).toHaveLength(2);
  });

  it("chooses typical heights by breakpoint and the narrow width boundary", () => {
    expect(typicalHeight("needs", "wide", 390)).toBe(187);
    expect(typicalHeight("needs", "narrow", 599)).toBe(228);
    expect(typicalHeight("needs", "narrow", 600)).toBe(192);
  });
});
