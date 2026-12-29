import { describe, expect, it } from "vitest";
import { SPOTS, spotsFor } from "./spots.ts";

const client = { operator: false, canWrite: true, prospect: false, own: false };

describe("spotsFor", () => {
  it("gives each place one address", () => {
    expect(new Set(SPOTS.map((s) => s.to)).size).toBe(SPOTS.length);
  });
  it("leaves out places a person doesn't have", () => {
    const titles = (who: typeof client) => spotsFor(who, "/o/acme").map((s) => s.title);
    expect(titles({ ...client, prospect: true })).not.toContain("Card or bank account");
    expect(titles(client)).not.toContain("Next step");
    expect(titles({ ...client, prospect: true })).toContain("Next step");
    expect(titles({ ...client, operator: true })).not.toContain("Get to know 1NEON");
  });
  it("offers only the profile without an organization", () => {
    expect(spotsFor(undefined, "").every((s) => s.to.startsWith("/me#"))).toBe(true);
  });
});
