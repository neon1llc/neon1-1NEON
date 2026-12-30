// apps/web/src/components/row-menu.test.ts - Where a row's menu opens: under its dots, over them near the window's end, always inside the window.


import { describe, expect, it } from "vitest";
import { placeMenu } from "./row-menu.tsx";


const page = { width: 390, top: 50, bottom: 600 };
const menu = { width: 180, height: 200 };

describe("placeMenu", () => {
  it("opens under the dots, even with their right edge", () => {
    expect(placeMenu({ top: 100, bottom: 144, right: 380 }, menu, page)).toEqual({ left: 200, top: 148, height: 200 });
  });
  it("stays inside the window's sides", () => {
    expect(placeMenu({ top: 100, bottom: 144, right: 90 }, menu, page).left).toBe(8);
    expect(placeMenu({ top: 100, bottom: 144, right: 420 }, menu, page).left).toBe(202);
  });
  it("opens over the dots where there is no room under them", () => {
    expect(placeMenu({ top: 500, bottom: 544, right: 380 }, menu, page)).toEqual({ left: 200, top: 296, height: 200 });
  });
  it("covers the dots when neither side holds the whole list", () => {
    expect(placeMenu({ top: 300, bottom: 344, right: 380 }, { width: 180, height: 450 }, page)).toEqual({ left: 200, top: 142, height: 450 });
  });
  it("fills the window and scrolls when the list is taller than that", () => {
    expect(placeMenu({ top: 300, bottom: 344, right: 380 }, { width: 180, height: 900 }, page)).toEqual({ left: 200, top: 58, height: 534 });
  });
});
