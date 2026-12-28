// apps/web/src/lib/approver.test.ts - An approval waits on someone who exists, named to the reader.

import { describe, expect, it } from "vitest";
import { adminFix, adminWords } from "./approver.ts";

const admin = { access: "admin" as const, status: "joined" as const };
const base = { name: "Acme", own: false, operator: false };

describe("who an approval waits on", () => {
  it("speaks to the reader, and names the organization only for neon1", () => {
    expect(adminWords({ ...base, members: [admin] })).toBe("an admin of your organization");
    expect(adminWords({ ...base, operator: true, members: [admin] })).toBe("an admin of Acme");
    expect(adminWords({ ...base, members: undefined })).toBe("an admin of your organization");
  });

  it("points to no admin where there is none", () => {
    expect(adminWords({ ...base, members: [{ access: "editor", status: "joined" }, { ...admin, neon1: true }, { ...admin, status: "deactivated" }] })).toBeUndefined();
    expect(adminWords({ ...base, own: true, members: [{ ...admin, neon1: true }] })).toBe("an admin of your organization");
    expect(adminFix("Acme", false)).toBe("Ask neon1 to make someone an admin.");
    expect(adminFix("Acme", true)).toBe("Make someone at Acme an admin.");
  });
});
