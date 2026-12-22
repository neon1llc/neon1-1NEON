// apps/web/src/lib/archives.test.ts - Test archives stay out of Clients unless Show test is on
import { describe, expect, it } from "vitest";
import { shownArchives } from "./archives";

describe("shownArchives", () => {
  const rows = [{ name: "Drill Two", test: true }, { name: "Acme Dental" }];
  it("hides test archives by default", () => expect(shownArchives(rows, false).map((r) => r.name)).toEqual(["Acme Dental"]));
  it("shows every archive with Show test", () => expect(shownArchives(rows, true)).toHaveLength(2));
});
