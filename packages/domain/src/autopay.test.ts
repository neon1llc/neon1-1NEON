// packages/domain/src/autopay.test.ts - When an invoice is due once its automatic charge is off


import { describe, expect, it } from "vitest";
import { dueUncharged } from "./autopay.ts";


describe("An invoice whose automatic charge is turned off", () => {
  const zone = "America/New_York";

  it("is due on the agreement's terms from its issue day", () => {
    expect(dueUncharged({ issuedAt: "2026-12-01T15:00:00.000Z", termsDays: 15, dueDate: "2026-12-04" }, zone)).toBe("2026-12-16");
  });

  it("counts from the issue day where the client is", () => {
    // 03:00 UTC on the 2nd is still the 1st in New York
    expect(dueUncharged({ issuedAt: "2026-12-02T03:00:00.000Z", termsDays: 15, dueDate: "2026-12-04" }, zone)).toBe("2026-12-16");
  });

  it("never moves an invoice's date earlier", () => {
    expect(dueUncharged({ issuedAt: "2026-12-01T15:00:00.000Z", termsDays: 0, dueDate: "2026-12-04" }, zone)).toBe("2026-12-04");
  });

  it("leaves a draft as it is", () => {
    expect(dueUncharged({ termsDays: 15 }, zone)).toBeUndefined();
  });
});
