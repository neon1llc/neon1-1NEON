// apps/web/src/lib/statuswords.test.ts - Status labels for work and purchases.

import { describe, expect, it } from "vitest";
import { statusWord } from "./statuswords.ts";

describe("status words", () => {
  it("uses purchase language and keeps known and unknown statuses readable", () => {
    expect(statusWord("purchase", "open")).toBe("To buy");
    expect(statusWord("purchase", "done")).toBe("Installed");
    expect(statusWord("task", "done")).toBe("Done");
    expect(statusWord("task", "custom_state")).toBe("custom_state");
  });
});
