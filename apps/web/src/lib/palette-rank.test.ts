// apps/web/src/lib/palette-rank.test.ts - Search lists what holds the words typed, and nothing else.


import { beforeAll, describe, expect, it, vi } from "vitest";

// The work reads the page address when it loads
vi.stubGlobal("location", { pathname: "/1NEON/o/acme/projects/APP-1/work" });
let rank: typeof import("./palette-rank.ts").rank;
beforeAll(async () => { ({ rank } = await import("./palette-rank.ts")); });

describe("search results", () => {
  it("leaves out a row whose letters only happen to be in order", () => {
    expect(rank("item i01 Billing server off the basement Task ZION-1", "inv")).toBe(0);
    expect(rank("item i01 Construct: a staging copy of provisioning Task MORPH-1", "invoi")).toBe(0);
  });
  it("keeps a row holding every word typed, in its title or its keywords", () => {
    expect(rank("item i01 Invoice INV-MORPH-1-02 Invoice MORPH-1", "inv")).toBeGreaterThan(0);
    expect(rank("Invite people", "inv peo")).toBeGreaterThan(0);
    expect(rank("Billing", "pay", ["payment", "card"])).toBeGreaterThan(0);
  });
  it("starts a word with fewer than four letters, and finds more letters inside one", () => {
    expect(rank("Billing", "ill")).toBe(0);
    expect(rank("item i01 Report an outage Task ZION-1", "age")).toBe(0);
    expect(rank("item i01 Sick leave, ill staff Task ZION-1", "ill")).toBeGreaterThan(0);
    expect(rank("item i01 Agenda for the outage call Task ZION-1", "age")).toBeGreaterThan(0);
    expect(rank("Open MORPH-112", "12")).toBe(0);
    expect(rank("Notify by email", "mail")).toBeGreaterThan(0);
    expect(rank("Connect QuickBooks", "books")).toBeGreaterThan(0);
  });
  it("never matches the id that keeps a row unique", () => { expect(rank("file 01abcz Photos.zip", "abcz")).toBe(0); });
});
