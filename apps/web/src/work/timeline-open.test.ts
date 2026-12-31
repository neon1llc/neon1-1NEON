// apps/web/src/work/timeline-open.test.ts - Checks where a timeline opens: near today or the closest work, with no
// sliver of a bar beside the pinned titles.


import { describe, expect, it } from "vitest";
import { openAt } from "./layout-math.ts";


const ROOM = 240;
const mark = (l: number) => ({ l, r: l + 44 });


describe("where the timeline opens", () => {
  it("opens a third of the way before today when nothing is cut", () => {
    expect(openAt([], 1000, ROOM)).toBe(920);
    expect(openAt([mark(1000)], 1000, ROOM)).toBe(920);
    expect(openAt([mark(700), mark(990)], 1000, ROOM)).toBe(920);
  });

  it("moves to the closest spot that leaves no sliver of a marker", () => {
    expect(openAt([mark(888)], 1000, ROOM)).toBe(932);
    // Going back is closer than passing them all
    expect(openAt([mark(888), mark(910), mark(930), mark(950)], 1000, ROOM)).toBe(888);
  });

  it("keeps today in view when every spot near it cuts a marker", () => {
    const packed = Array.from({ length: 200 }, (_, i) => mark(i * 10));
    expect(openAt(packed, 1000, ROOM)).toBe(920);
  });

  it("leaves a long bar that runs on past the titles", () => {
    expect(openAt([{ l: 300, r: 1400 }], 1000, ROOM)).toBe(920);
    expect(openAt([{ l: 300, r: 930 }], 1000, ROOM)).toBe(930);
  });

  it("opens on the closest work when none is near today", () => {
    expect(openAt([mark(200)], 5000, ROOM)).toBe(170);
    expect(openAt([mark(9000)], 5000, ROOM)).toBe(8970);
    expect(openAt([mark(400), mark(200)], undefined, ROOM)).toBe(370);
    // Its neighbor would be cut there, and the closest work stays in view
    expect(openAt([mark(200), mark(140)], 5000, ROOM)).toBe(140);
  });

  it("has nowhere to open with no dates and no today", () => expect(openAt([], undefined, ROOM)).toBeUndefined());
});
