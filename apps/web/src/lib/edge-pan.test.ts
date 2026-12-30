// apps/web/src/lib/edge-pan.test.ts - The edge pan's speed: still at the band's inner line, fastest at the edge.

import { describe, expect, it } from "vitest";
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
