// apps/web/src/lib/project-rows.test.ts - Open work stays ahead of finished NEON rows.


import { Item } from "@1neon/domain";
import { describe, expect, it } from "vitest";
import { finishedLabel, partitionProjectItems } from "./project-rows.ts";


const stamp = { tenantId: "t", projectId: "p", version: 1, createdAt: "2026-12-01T00:00:00.000Z", updatedAt: "2026-12-01T00:00:00.000Z", updatedBy: "u" };
const item = (id: string, status: string) => Item.parse({ ...stamp, id, kind: "task", title: id, status, rank: id });


describe("NEON item rows", () => {
  it("keeps open work first and folds done and cancelled work", () => {
    const rows = [item("done", "done"), item("open", "open"), item("cancelled", "cancelled")];
    expect(partitionProjectItems(rows)).toEqual({ open: [rows[1]], done: [rows[0], rows[2]] });
  });

  it("holds a newly finished row in place until its settle ends", () => {
    const rows = [item("done", "done"), item("open", "open")];
    expect(partitionProjectItems(rows, new Set(["done"]))).toEqual({ open: rows, done: [] });
  });

  it("counts cancelled work as cancelled, not done", () => {
    expect(finishedLabel([item("a", "done"), item("b", "cancelled"), item("c", "cancelled")])).toBe("1 done, 2 cancelled");
    expect(finishedLabel([item("a", "done")])).toBe("1 done");
    expect(finishedLabel([item("b", "cancelled")])).toBe("1 cancelled");
  });
});
