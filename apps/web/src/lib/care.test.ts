// apps/web/src/lib/care.test.ts - Which plans show hours, and which hours count against them.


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

  it("counts only charged hours from the day the plan began", () => {
    const time = (id: string, date: string, hours: number, more: Record<string, unknown> = {}) => Item.parse({
      tenantId: "t", projectId: "p", id, kind: "time", title: id, fields: { date, hours, ...more },
      createdAt: "2026-12-01T00:00:00.000Z", updatedAt: "2026-12-01T00:00:00.000Z", updatedBy: "u", version: 1,
    });
    const logged = [time("before", "2026-12-04", 4), time("first-day", "2026-12-05", 1), time("after", "2026-12-08", 2), time("fix", "2026-12-09", 8, { noCharge: "defect" })];
    // Added on the evening of December 5 in New York, already the 6th in UTC
    const added = { ...plan("care", "open"), createdAt: "2026-12-06T01:00:00.000Z" };
    expect(careBurn([added, ...logged], "2026-12-10", "America/New_York")[0]?.used).toBe(3);
    // A Start date on the plan says when it began
    expect(careBurn([{ ...added, startDate: "2026-12-08" }, ...logged], "2026-12-10", "America/New_York")[0]?.used).toBe(2);
  });
});
