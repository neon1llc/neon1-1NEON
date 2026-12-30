// apps/web/src/lib/lens-name.test.ts - The older Board and Timeline lenses, stored or remembered, open Work on that layout.


import { describe, expect, it } from "vitest";
import { LENS_IDS, lensName } from "./lens-name.ts";


describe("lens names", () => {
  it("keeps the lenses that still exist", () => {
    expect(lensName("page")).toEqual({ lens: "page" });
    expect(lensName("steps")).toEqual({ lens: "steps" });
    expect(lensName("work")).toEqual({ lens: "work" });
    expect(lensName("plan")).toEqual({ lens: "plan" });
  });

  it("opens Work on the layout an older Board or Timeline choice asked for", () => {
    expect(lensName("board")).toEqual({ lens: "work", layout: "board" });
    expect(lensName("timeline")).toEqual({ lens: "work", layout: "timeline" });
  });

  it("ignores a name it doesn't know, and no longer lists Board or Timeline as lenses", () => {
    expect(lensName("gantt")).toBeUndefined();
    expect(lensName(undefined)).toBeUndefined();
    expect(LENS_IDS).toEqual(["overview", "page", "updates", "work", "plan", "steps"]);
  });
});
