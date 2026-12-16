import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { HomeWait, keepBoxes, keptBoxes, presetBoxes, type Boxes } from "./HomeWait.tsx";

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

  it("falls back to the presets, placed the way the grid places cells", () => {
    const b = presetBoxes([{ id: "needs", x: 0, y: 0, w: 6, h: 10 }, { id: "coming", x: 6, y: 0, w: 6, h: 18 }], (id) => id, "wide", 1280, 12, 16);
    expect(b.tiles[1]).toEqual({ id: "coming", title: "coming", x: 648, y: 0, w: 632, h: 704 });
    expect(b.height).toBe(704);
  });
});
