// packages/domain/src/notify-money.test.ts - Money sent back is billing news, so it emails by default.

import { describe, expect, it } from "vitest";
import { NOTIFY_GROUPS, emailDefault } from "./notify.ts";


describe("invoice.money_sent", () => {
  it("belongs to billing, which emails", () => {
    const group = NOTIFY_GROUPS.find((g) => g.match("invoice.money_sent"));
    expect(group?.id).toBe("billing");
    expect(emailDefault(group!, false)).toBe(true);
  });
});
