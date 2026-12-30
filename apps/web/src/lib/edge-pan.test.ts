// apps/web/src/lib/edge-pan.test.ts - The edge pan's speed: still at the band's inner line, fastest at the edge. And a press that
// stays put never pans.

import { readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";
import { edgeSpeed } from "./edge-pan.ts";



describe("edge pan speed", () => {
  // A 1000px side has a 112px band at each end
  it("is still in the middle, at the inner line, and outside the box", () => {
    for (const at of [500, 112, 888, -1, 1001]) expect(edgeSpeed(at, 0, 1000)).toBeCloseTo(0);
  });
  it("rises toward each edge, faster the nearer it gets", () => {
    expect(edgeSpeed(0, 0, 1000)).toBe(-1100);
    expect(edgeSpeed(1000, 0, 1000)).toBe(1100);
    expect(edgeSpeed(1000 - 56, 0, 1000)).toBeCloseTo(275);
  });
  it("keeps a middle that is still on a small box", () => {
    expect(edgeSpeed(45, 0, 90)).toBe(0);
    expect(edgeSpeed(0, 0, 0)).toBe(0);
  });
});

// A press that stays put is a click. The chart may not move under it: a timeline bar follows the chart, so its dates would change
describe("edge pan under a pressed mouse", () => {
  /** A 1000px surface with 2000px more to its right, the mouse pressed 10px inside its right edge for `ms` */
  async function pressed(dragging: () => boolean, ms: number) {
    vi.resetModules();
    vi.doMock("./motion.ts", () => ({ lessMotion: () => false }));
    vi.doMock("@neon1llc/ui/browser-store", () => ({ device: { text: () => null, setText: () => undefined } }));
    const heard = new Map<string, (e: unknown) => void>();
    let frame: ((now: number) => void) | undefined, now = 0;
    const box = { left: 0, right: 1000, top: 0, bottom: 500 };
    const el = { scrollLeft: 0, scrollTop: 0, scrollWidth: 3000, clientWidth: 1000, scrollHeight: 500, clientHeight: 500, isConnected: true, getBoundingClientRect: () => box, contains: () => true };
    vi.stubGlobal("addEventListener", (name: string, fn: (e: unknown) => void) => heard.set(name, fn));
    vi.stubGlobal("removeEventListener", () => undefined);
    vi.stubGlobal("innerWidth", 1000);
    vi.stubGlobal("innerHeight", 500);
    vi.stubGlobal("performance", { now: () => now });
    vi.stubGlobal("requestAnimationFrame", (fn: (now: number) => void) => { frame = fn; return 1; });
    vi.stubGlobal("cancelAnimationFrame", () => { frame = undefined; });
    vi.stubGlobal("document", { addEventListener: () => undefined, removeEventListener: () => undefined, querySelector: () => null, querySelectorAll: () => [], activeElement: null, elementFromPoint: () => el, documentElement: { classList: { contains: () => false } }, scrollingElement: { scrollTop: 0 } });
    const { edgePan } = await import("./edge-pan.ts");
    const stop = edgePan(el as unknown as HTMLElement, { dragging });
    heard.get("pointerdown")!({});
    heard.get("pointermove")!({ pointerType: "mouse", buttons: 1, clientX: 990, clientY: 250 });
    for (; now <= ms && frame; now += 16) { const run = frame; frame = undefined; run(now); }
    stop();
    vi.unstubAllGlobals();
    return el.scrollLeft;
  }

  it("stays still until the press has become a drag, then pans at once", async () => {
    expect(await pressed(() => false, 600)).toBe(0);
    expect(await pressed(() => true, 600)).toBeGreaterThan(100);
  });

  it("counts a held timeline bar as dragged only once the pointer has moved it", () => {
    const timeline = readFileSync(new URL("../work/timeline-layout.tsx", import.meta.url), "utf8");
    expect(timeline).toContain("dragging: () => Boolean(carried.current) && press.current.moved,");
  });

  it("counts a held project card as dragged only once the pointer has carried it", () => {
    const board = readFileSync(new URL("../components/board.tsx", import.meta.url), "utf8");
    expect(board).toContain("dragging: () => Boolean(held.current?.mouse && held.current.moved && held.current.board === el)");
    expect(board).toContain("if (Math.hypot(e.clientX - h.x, e.clientY - h.y) > 8) h.moved = true;");
  });
});
