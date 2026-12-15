// apps/web/src/lib/care.test.ts - A cancelled care plan is closed, so it burns no hours.


import { Item } from "@1neon/domain";
import { describe, expect, it } from "vitest";
import { careBurn } from "./care.ts";


/** A care plan item with hours included */
const plan = (id: string, status: string) => Item.parse({
  tenantId: "t", projectId: "p", id, kind: "care", title: id, status, fields: { hours: 4, renews: "2026-12-31" },
  createdAt: "2026-12-01T00:00:00.000Z", updatedAt: "2026-12-01T00:00:00.000Z", updatedBy: "u", version: 1,
});


describe("care burn", () => {
  it("lists open plans and leaves out done and cancelled ones", () => {
    const rows = careBurn([plan("open-plan", "open"), plan("done-plan", "done"), plan("dropped-plan", "cancelled")], "2026-12-10");
    expect(rows.map((r) => r.id)).toEqual(["open-plan"]);
  });
});
