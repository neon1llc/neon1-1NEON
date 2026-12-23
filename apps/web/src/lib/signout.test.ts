// apps/web/src/lib/signout.test.ts - What signing out clears from this browser.


import { afterEach, expect, it, vi } from "vitest";


afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });


it("signing out forgets unsent chat drafts and keeps the reader's settings", async () => {
  vi.stubGlobal("location", { pathname: "/1NEON/" });
  const store: Record<string, string> = { "1neon.chat.draft.t1": "salary question", "1neon.chat.draft.t2": "x", "neon1.mode": "dark" };
  // Keys are the object's own, as in a browser's storage
  vi.stubGlobal("localStorage", Object.defineProperties(store, {
    getItem: { value: (k: string) => store[k] ?? null },
    setItem: { value: (k: string, v: string) => { store[k] = v; } },
    removeItem: { value: (k: string) => { delete store[k]; } },
  }));
  const { forgetDrafts } = await import("./signout.ts");
  forgetDrafts();
  expect(Object.keys(store)).toEqual(["neon1.mode"]);
});


it("a browser that refuses storage still signs out", async () => {
  vi.stubGlobal("location", { pathname: "/1NEON/" });
  vi.stubGlobal("localStorage", new Proxy({}, { ownKeys: () => { throw new DOMException("denied", "SecurityError"); } }));
  const { forgetDrafts } = await import("./signout.ts");
  expect(() => forgetDrafts()).not.toThrow();
});
