// apps/web/src/lib/ui/settings.test.ts - Tests signed-in site visit settings.


import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const source = readFileSync(new URL("./settings.js", import.meta.url), "utf8");
const monitoring = readFileSync(new URL("./settingsMonitoring.js", import.meta.url), "utf8");


describe("signed-in site visit settings", () => {
  it("keeps the account identity and actions inside the recording-private block", () => {
    expect(source).toContain('data-amplify-ui hidden><legend>Site visits</legend>');
    expect(source).toContain("You're signed in to 1NEON, so neon1 knows these visits are yours.");
    expect(source).toContain("Ends when you sign out, or when you turn it off.");
    expect(monitoring).toContain("connected as ${state.email}");
    expect(monitoring).toContain('action.textContent = connected ? "Turn off" : "connect"');
    expect(monitoring).toContain('"/1NEON/api/me/monitoring"');
    expect(monitoring).toContain('"/amplify/v1/device"');
    expect(monitoring).toContain('localStorage.setItem("neon1.device", crypto.randomUUID())');
    expect(source).not.toMatch(/<input[^>]+type="email"/);
  });
});
