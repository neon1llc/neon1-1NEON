// apps/web/src/lib/spots.test.ts - Each person gets only the places they can open, one address apiece.

import { describe, expect, it } from "vitest";
import { SPOTS, spotsFor, shortLink } from "./spots.ts";

const client = { operator: false, admin: true, canWrite: true, prospect: false, own: false };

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
  it("offers the billing details only to those who can open them", () => {
    const has = (who: Partial<typeof client>) => spotsFor({ ...client, ...who }, "/o/acme").some((s) => s.title === "Billing details");
    expect(has({})).toBe(true);
    expect(has({ admin: false, operator: true })).toBe(true);
    expect(has({ admin: false })).toBe(false);
  });
  it("offers only the profile without an organization", () => {
    expect(spotsFor(undefined, "").every((s) => s.to.startsWith("/me#"))).toBe(true);
  });
});

describe("shortLink", () => {
  it("opens a named card or page in the reader's own organization", () => {
    expect(shortLink("#billing-details", "acme")).toBe("/o/acme/settings#billing-details");
    expect(shortLink("#delivery", "acme")).toBe("/o/acme/workspace#card-delivery");
    expect(shortLink("#board", "acme")).toBe("/o/acme/projects?view=board");
    expect(shortLink("#security")).toBe("/me#security");
    expect(shortLink("#devices", "acme")).toBe("/me#devices");
  });
  it("leaves anything else alone", () => {
    expect(shortLink("#no-such-card", "acme")).toBeUndefined();
    expect(shortLink("", "acme")).toBeUndefined();
    expect(shortLink("#delivery")).toBeUndefined();
  });
});
