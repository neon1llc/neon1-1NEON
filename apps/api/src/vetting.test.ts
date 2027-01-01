// apps/api/src/vetting.test.ts - The production checks that need no network: the bundled places and
// throwaway-domain lists, how place names compare, and which addresses the website check refuses.
import { describe, expect, it } from "vitest";
import { Guard, memoryStore } from "@neon1llc/signup-guard";
import { signupGuard } from "./lib/guard.ts";
import { emailProblem, placeCheck } from "./lib/vet.ts";
import { placeKey, RealVetting } from "./vetting/real.ts";

const v = new RealVetting(signupGuard());

describe("places", () => {
  it("finds cities, towns, and neighborhoods in their state, in their proper spelling", async () => {
    expect(await v.place("albany", "NY")).toBe("Albany");
    expect(await v.place("Schenectady", "NY")).toBe("Schenectady");
    expect(await v.place("Clifton Park", "ny")).toBe("Clifton Park");
    expect(await v.place("Cumming", "GA")).toBe("Cumming");
    expect(await v.place("St. Louis", "MO")).toMatch(/Louis/);
    expect(await v.place("Saint Louis", "MO")).toMatch(/Louis/);
    expect(await v.place("Canon City", "CO")).toBeTruthy();
    expect(await v.place("Albany", "WY")).toBeTruthy();
  });
  it("keeps towns, townships, and names that begin with The or end in City", async () => {
    expect(await v.place("carson city", "NV")).toBe("Carson City");
    expect(await v.place("the woodlands", "TX")).toBe("The Woodlands");
    expect(await v.place("clinton township", "MI")).toBe("Clinton Township");
    expect(await v.place("canon city", "CO")).toBe("Cañon City");
    expect(await v.place("washington", "DC")).toBe("Washington");
  });
  it("refuses made-up places and cities in the wrong state", async () => {
    expect(await v.place("Gotham", "NY")).toBeUndefined();
    expect(await v.place("Asdfgh", "CA")).toBeUndefined();
    expect(await v.place("Brooklyn Heights Zzz", "NY")).toBeUndefined();
    expect(await v.place("Albany", "HI")).toBeUndefined();
  });
  it("stores a place as City, ST, the state alone, or a place outside the US as typed", async () => {
    expect(await placeCheck(v, "troy, NY")).toEqual({ place: "Troy, NY" });
    expect(await placeCheck(v, "New York, NY")).toEqual({ place: "New York, NY" });
    expect(await placeCheck(v, "NJ")).toEqual({ place: "New Jersey" });
    // Not a US state: a place outside the US, kept as typed; a US town the list misses is kept too
    expect(await placeCheck(v, "Toronto,  Canada")).toEqual({ place: "Toronto, Canada" });
    expect(await placeCheck(v, "x")).toEqual({ problem: expect.stringMatching(/at least 2/) });
    expect(await placeCheck(v, "Gotham, NY")).toEqual({ place: "Gotham, NY" });
  });
  it("compares names without case, accents, punctuation, or Saint/St", () => {
    expect(placeKey("Cañon City")).toBe(placeKey("canon city"));
    expect(placeKey("Saint Paul")).toBe(placeKey("St. Paul"));
    expect(placeKey("The Bronx")).toBe(placeKey("bronx"));
  });
});

describe("throwaway mailboxes", () => {
  it("knows the common services and their subdomains, and passes ordinary providers", async () => {
    expect(await v.disposable("a@mailinator.com")).toBe(true);
    expect(await v.disposable("a@mail.mailinator.com")).toBe(true);
    expect(await v.disposable("a@10minutemail.com")).toBe(true);
    for (const d of ["gmail.com", "outlook.com", "neon1.tech", "icloud.com", "yahoo.com", "proton.me"]) expect(await v.disposable(`a@${d}`)).toBe(false);
  });
});

describe("websites", () => {
  it("are never visited: the checks have no way to fetch an address someone typed", () => {
    expect("reachable" in v).toBe(false);
  });
});


describe("an address let in after a review", () => {
  it("passes the form's check too, and others at its domain still don't", async () => {
    const guard = new Guard(memoryStore(), { fallback: (kind) => (kind === "temporary" ? ["mailinator.com"] : []) });
    const v = new RealVetting(guard);
    v.mailDomain = async () => "ok";
    expect(await emailProblem(v, "a@mailinator.com")).toMatch(/Temporary/);
    await guard.appeal({ name: "A", email: "a@mailinator.com" }, "1NEON");
    await guard.closeAppeal((await guard.overview()).appeals[0].id, "allowed", "owner");
    expect(await emailProblem(v, "a@mailinator.com")).toBeUndefined();
    expect(await emailProblem(v, "b@mailinator.com")).toMatch(/Temporary/);
  });
});
