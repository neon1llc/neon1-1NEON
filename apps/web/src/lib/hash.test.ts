// apps/web/src/lib/hash.test.ts - A malformed address hash reads as plain text instead of throwing.


import { describe, expect, it } from "vitest";

import { decodeHash } from "./hash.ts";


describe("decodeHash", () => {
  it("decodes an escaped hash and drops the #", () => {
    expect(decodeHash("#caf%C3%A9")).toBe("café");
  });

  it("returns a malformed hash as plain text", () => {
    expect(decodeHash("#%E0%A4")).toBe("%E0%A4");
    expect(decodeHash("#100%")).toBe("100%");
  });

  it("is empty when there's no hash", () => {
    expect(decodeHash("")).toBe("");
  });
});
