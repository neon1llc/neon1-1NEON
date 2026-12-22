// apps/web/src/lib/lazychunk.test.ts - Telling a failed screen-code download from other errors.


import { describe, expect, it } from "vitest";
import { chunkFailed } from "./lazychunk.ts";

describe("chunkFailed", () => {
  it("knows a screen's code failing to download, in each browser's words", () => {
    expect(chunkFailed(new TypeError("Importing a module script failed."))).toBe(true);
    expect(chunkFailed(new TypeError("Failed to fetch dynamically imported module: https://x/a.js"))).toBe(true);
    expect(chunkFailed(new Error("Unable to preload CSS for /1NEON/assets/WorkView-x.css"))).toBe(true);
    expect(chunkFailed(new Error("Cannot read properties of undefined"))).toBe(false);
  });
});
