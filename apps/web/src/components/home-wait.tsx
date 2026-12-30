// apps/web/src/components/home-wait.tsx - What Home shows while its reads answer: each card it will show, as the
// pending card used elsewhere (the card and its title, aria-busy, nothing else; Coming up's own wait), in the
// box the card takes once loaded. The boxes come from the last time Home settled in this browser at this width,
// kept in localStorage per organization; with none kept, the first row of cards at their typical heights. Nothing
// moves or shimmers.


import { displayStore } from "@neon1llc/ui/prefs";
import { levelRow, type Breakpoint, type Cell } from "@neon1llc/portal/card-grid";


// Where each card sat last time, with the breakpoint and width it was measured at
export interface Box { id: string; title: string; x: number; y: number; w: number; h: number }
export interface Boxes { bp: Breakpoint; width: number; height: number; tiles: Box[] }

// Saved in local storage, when the browser allows it
const KEY = (orgId: string) => `1neon.homeBoxes.${orgId}`;
type Store = Pick<Storage, "getItem" | "setItem">;
const local = (): Store | undefined => { try { return displayStore(); } catch { return undefined; } };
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

// Each card's typical settled height in pixels, the median over the MATRIS client editor, client admin and operator
// and a free account (2026-12-16, Chromium and WebKit agree) at 1440 (wide), 768 (narrow, tablet) and 390 (narrow, phone)
const TYPICAL: Record<"wide" | "tablet" | "phone", Record<string, number>> = {
  wide: { needs: 187, next: 440, coming: 558, updates: 161, health: 188, delivery: 188, links: 160, keep: 177, guide: 413 },
  tablet: { needs: 192, next: 466, coming: 544, updates: 175, health: 184, delivery: 184, links: 173, keep: 189, guide: 388 },
  phone: { needs: 228, next: 460, coming: 672, updates: 199, health: 159, delivery: 231, links: 185, keep: 201, guide: 508 },
};
export const typicalHeight = (id: string, bp: Breakpoint, width: number): number | undefined => TYPICAL[bp === "wide" ? "wide" : width < 600 ? "phone" : "tablet"][id];

/** With nothing kept: only the first row of cards, each at its preset column and width and its typical height.
 * A card's top is certain only in the first row (below it, the cards above decide where it starts, and their
 * content varies from a few lines to a full card), so later rows wait unseen rather than jump when they load */
export function firstRowBoxes(cells: Cell[], title: (id: string) => string, bp: Breakpoint, width: number, cols: number, gap: number, row = 24, fold = 0): Boxes {
  const colW = (width - gap * (cols - 1)) / cols, sx = colW + gap, sy = row + gap;
  const first = cells.filter((c) => c.y === 0);
  const heights = levelRow(first.map((c) => ({ id: c.id, h: typicalHeight(c.id, bp, width) ?? c.h * sy - gap })), sy * 2);
  const tiles = first.map((c) => ({ id: c.id, title: title(c.id), x: c.x * sx, y: 0, w: c.w * sx - gap, h: heights.get(c.id)! }));
  // The grid reaches at least the fold (the screen's bottom, `fold` pixels below the grid's top), so the room under
  // the page for Neo's button waits just out of sight: the cards that arrive push it further down, or bring it up
  // only as far as a short Home ends, never across the screen
  return { bp, width, height: Math.max(fold, ...tiles.map((t) => t.h)), tiles };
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
