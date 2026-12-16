import { describe, expect, it } from "vitest";
import { chooseMenuStyle, menuSwitchAllowed } from "./menustyle.ts";

describe("menu style switch", () => {
  it("is off on production hosts", () => {
    for (const h of ["neon1.tech", "www.neon1.tech", "admin.neon1.tech", "app.neon1.tech", "dev.neon1.tech.evil.com"]) expect(menuSwitchAllowed(h)).toBe(false);
  });
  it("is on for the dev host and local runs", () => {
    for (const h of ["dev.neon1.tech", "localhost", "127.0.0.1", "x.localhost"]) expect(menuSwitchAllowed(h)).toBe(true);
    expect(menuSwitchAllowed("neon1.tech", true)).toBe(true);
  });
  it("always draws where the switch is off, whatever the address says", () => {
    expect(chooseMenuStyle(false, "?menu=curtain", "plain")).toBe("draw");
  });
  it("takes the address first, then the tab's choice, then draws", () => {
    expect(chooseMenuStyle(true, "?menu=plain", "curtain")).toBe("plain");
    expect(chooseMenuStyle(true, "", "curtain")).toBe("curtain");
    expect(chooseMenuStyle(true, "?menu=nope", "bad")).toBe("draw");
  });
});
