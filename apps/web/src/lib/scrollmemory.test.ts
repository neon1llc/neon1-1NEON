// apps/web/src/lib/scrollmemory.test.ts - A page opened from a link saves its scroll while it loads; that must not pass for a
// place the reader left, or the link never lands on its #spot.
import { beforeEach, describe, expect, it, vi } from "vitest";

let state: { key?: string } | null;
let saved: Record<string, string>;

beforeEach(() => {
  vi.resetModules();
  state = null;
  saved = {};
  vi.stubGlobal("history", { get state() { return state; }, replaceState: (next: { key?: string }) => { state = next; } });
  const store = { getItem: (k: string) => saved[k] ?? null, setItem: (k: string, v: string) => { saved[k] = v; }, removeItem: (k: string) => { delete saved[k]; } };
  vi.stubGlobal("sessionStorage", store);
  vi.stubGlobal("window", { sessionStorage: store });
});

describe("hasSpot", () => {
  it("ignores what a new page saves before it has landed", async () => {
    const m = await import("./scrollmemory.ts");
    m.keyFirstEntry();
    const key = state!.key!;
    // The memory reads its record once, so this stands for a scroll noted during the load
    saved["1neon.entries"] = JSON.stringify({ [key]: 0 });
    expect(m.hasSpot(key)).toBe(false);
    m.landed();
    expect(m.hasSpot(key)).toBe(true);
  });
  it("keeps the spot of an entry reached by reload or Back", async () => {
    state = { key: "earlier" };
    saved["1neon.entries"] = JSON.stringify({ earlier: 640 });
    const m = await import("./scrollmemory.ts");
    m.keyFirstEntry();
    expect(m.hasSpot("earlier")).toBe(true);
  });
});
