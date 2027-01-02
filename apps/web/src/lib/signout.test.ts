// apps/web/src/lib/signout.test.ts - What signing out clears from this browser.


import { afterEach, expect, it, vi } from "vitest";


afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); });


it("signing out forgets unsent words and keeps the reader's settings", async () => {
  vi.stubGlobal("location", { pathname: "/1NEON/" });
  const store: Record<string, string> = { "1neon.chat.draft.t1.u1": "salary question", "1neon.chat.draft.t2": "x", "neon1.mode": "dark" };
  // Keys are the object's own, as in a browser's storage
  vi.stubGlobal("localStorage", Object.defineProperties(store, {
    getItem: { value: (k: string) => store[k] ?? null },
    setItem: { value: (k: string, v: string) => { store[k] = v; } },
    removeItem: { value: (k: string) => { delete store[k]; } },
  }));
  const tab: Record<string, string> = { "1neon.assessment.t1.u1": "about our budget", "1neon.request./t/t1/projects/p1.u1": "{}", "1neon.agree.t1.u1": "{}", "1neon.step": "x" };
  vi.stubGlobal("sessionStorage", Object.defineProperties(tab, { removeItem: { value: (k: string) => { delete tab[k]; } } }));
  const { forgetDrafts } = await import("./signout.ts");
  forgetDrafts();
  expect(Object.keys(store)).toEqual(["neon1.mode"]);
  expect(Object.keys(tab)).toEqual(["1neon.step"]);
});


it("a browser that refuses storage still signs out", async () => {
  vi.stubGlobal("location", { pathname: "/1NEON/" });
  vi.stubGlobal("localStorage", new Proxy({}, { ownKeys: () => { throw new DOMException("denied", "SecurityError"); } }));
  const { forgetDrafts } = await import("./signout.ts");
  expect(() => forgetDrafts()).not.toThrow();
});
