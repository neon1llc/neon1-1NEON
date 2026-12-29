// apps/web/src/lib/barfit.test.ts - When the top bar has too little room for the page's name.


import { describe, expect, it } from "vitest";
import { NAME_EMS, SHOWN_EMS, tooNarrow } from "./barfit.ts";


describe("the name's room in the top bar", () => {
  it("is too little under six of the page's ems, for a longer name", () => {
    expect(tooNarrow(89, 200, 15, NAME_EMS)).toBe(true);
    expect(tooNarrow(90, 200, 15, NAME_EMS)).toBe(false);
  });

  it("is enough for a shorter name once the whole of it fits", () => {
    expect(tooNarrow(73, 73, 15, NAME_EMS)).toBe(false);
    expect(tooNarrow(70, 73, 15, NAME_EMS)).toBe(true);
    // Half a pixel of a browser's rounding is not a cut name
    expect(tooNarrow(72.6, 73, 15, NAME_EMS)).toBe(false);
  });

  it("is never too little for no name", () => {
    expect(tooNarrow(0, 0, 15, NAME_EMS)).toBe(false);
    expect(tooNarrow(0, 0, 15, SHOWN_EMS)).toBe(false);
  });
});
