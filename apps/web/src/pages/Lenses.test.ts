// apps/web/src/pages/Lenses.test.ts - The older Board and Timeline lenses, stored or remembered, open Work on that layout.


import { describe, expect, it, vi } from "vitest";


// The prefs module reads the page address when it loads
vi.stubGlobal("location", { pathname: "/1NEON/o/acme/projects/APP-1" });
const { lensName, LENSES } = await import("./Lenses.tsx");


describe("lens names", () => {
  it("keeps the lenses that still exist", () => {
    expect(lensName("page")).toEqual({ lens: "page" });
    expect(lensName("steps")).toEqual({ lens: "steps" });
  });

  it("opens Work on the layout an older Board or Timeline choice asked for", () => {
    expect(lensName("board")).toEqual({ lens: "work", layout: "board" });
    expect(lensName("timeline")).toEqual({ lens: "work", layout: "timeline" });
  });

  it("ignores a name it doesn't know, and no longer lists Board or Timeline in the switch", () => {
    expect(lensName("gantt")).toBeUndefined();
    expect(lensName(undefined)).toBeUndefined();
    expect(LENSES.map((l) => l.id)).toEqual(["overview", "page", "updates", "work", "steps"]);
  });
});
