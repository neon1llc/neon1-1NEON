// apps/web/src/components/HomeWait.tsx - What Home shows while its reads answer: each card it will show, as the
// pending card used elsewhere (the card and its title, aria-busy, nothing else; Coming up's own wait), in the
// box the card takes once loaded. The boxes come from the last time Home settled in this browser at this width,
// kept in localStorage per organization; with none kept, from the cards' preset sizes. Nothing moves or shimmers.


import type { Breakpoint, Cell } from "../lib/homeGrid.ts";


export interface Box { id: string; title: string; x: number; y: number; w: number; h: number }
export interface Boxes { bp: Breakpoint; width: number; height: number; tiles: Box[] }

const KEY = (orgId: string) => `1neon.homeBoxes.${orgId}`;
type Store = Pick<Storage, "getItem" | "setItem">;
const local = (): Store | undefined => { try { return window.localStorage; } catch { return undefined; } };
const r1 = (n: number) => Math.round(n * 10) / 10;

/** The boxes kept for this organization, if they were taken at this breakpoint and width */
export function keptBoxes(orgId: string, bp: Breakpoint, width: number, store: Store | undefined = local()): Boxes | undefined {
  try {
    const b = JSON.parse(store?.getItem(KEY(orgId)) ?? "null") as Boxes | null;
    return b && b.bp === bp && Math.abs(b.width - width) < 1 && Array.isArray(b.tiles) && b.tiles.length ? b : undefined;
  } catch { return undefined; }
}

/** Keep where each card sits now; returns what was kept (unchanged boxes are not written again) */
export function keepBoxes(orgId: string, b: Boxes, store: Store | undefined = local()): string {
  const s = JSON.stringify(b);
  try { if (store?.getItem(KEY(orgId)) !== s) store?.setItem(KEY(orgId), s); } catch { /* storage blocked: the next visit uses the presets */ }
  return s;
}

/** Read the settled grid's card boxes, relative to the grid */
export function measureBoxes(grid: HTMLElement, bp: Breakpoint, width: number, title: (id: string) => string): Boxes {
  const g = grid.getBoundingClientRect();
  const tiles = [...grid.querySelectorAll<HTMLElement>(":scope > .tile[data-id]")].map((t) => {
    const r = t.getBoundingClientRect();
    return { id: t.dataset.id!, title: title(t.dataset.id!), x: r1(r.left - g.left), y: r1(r.top - g.top), w: r1(r.width), h: r1(r.height) };
  });
  return { bp, width, height: r1(g.height), tiles };
}

/** Boxes from the cards' preset cells, the way the grid places them (rows of 24px, columns across the width) */
export function presetBoxes(cells: Cell[], title: (id: string) => string, bp: Breakpoint, width: number, cols: number, gap: number, row = 24): Boxes {
  const colW = (width - gap * (cols - 1)) / cols, sx = colW + gap, sy = row + gap;
  const tiles = cells.map((c) => ({ id: c.id, title: title(c.id), x: c.x * sx, y: c.y * sy, w: c.w * sx - gap, h: c.h * sy - gap }));
  return { bp, width, height: tiles.length ? Math.max(...tiles.map((t) => t.y + t.h)) : 0, tiles };
}

/** The pending grid: one pending card per box, in the grid's own tile and body, so each sits where its card will */
export function HomeWait({ boxes }: { boxes: Boxes }) {
  return (
    <div className="hg hg-wait" data-bp={boxes.bp} style={{ height: boxes.height }}>
      {boxes.tiles.map((t) => (
        <div key={t.id} className="tile" data-id={t.id} style={{ width: t.w, height: t.h, transform: `translate(${t.x}px, ${t.y}px)` }}>
          <div className="tile-body"><section className="card" aria-busy="true"><h2 className="section-h">{t.title}</h2></section></div>
        </div>
      ))}
    </div>
  );
}
