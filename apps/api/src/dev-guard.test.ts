// apps/api/src/dev-guard.test.ts - In dev (made-up sample data) mail and new accounts reach
// neon1 only; everywhere else the guards change nothing.
import { describe, expect, it } from "vitest";
import { guardDirectory, guardMailer, neon1Only } from "./dev-guard.ts";
import { MemoryDirectory, MemoryMailer } from "./services.ts";

const dev = { env: "dev" as const, operatorEmails: ["neon1llc@gmail.com"] };
const prod = { env: "prod" as const, operatorEmails: ["neon1llc@gmail.com"] };

describe("dev guard", () => {
  it("counts operators and neon1.tech addresses as neon1, and nobody else", () => {
    expect(neon1Only(dev, "NEON1LLC@gmail.com ")).toBe(true);
    expect(neon1Only(dev, "pradeep@neon1.tech")).toBe(true);
    expect(neon1Only(dev, "neon1llc+client@gmail.com")).toBe(true);
    expect(neon1Only(dev, "other+client@gmail.com")).toBe(false);
    expect(neon1Only(dev, "neon1llc.test+cedarrun.mellis@gmail.com")).toBe(true);
    expect(neon1Only(dev, "neon1.test+briar.jolson@gmail.com")).toBe(true);
    expect(neon1Only(dev, "NEON1.TEST@gmail.com ")).toBe(true);
    expect(neon1Only(dev, "neon1.test.evil@gmail.com")).toBe(false);
    expect(neon1Only(dev, "neon1.test+briar.jolson@gmail.com.evil.example")).toBe(false);
    expect(neon1Only(dev, "neon1llc.test.evil@gmail.com")).toBe(false);
    expect(neon1Only(dev, "client@example.com")).toBe(false);
    expect(neon1Only(dev, "x@neon1.tech.evil.example")).toBe(false);
  });

  it("drops dev mail to clients and sends it to neon1", async () => {
    const inner = new MemoryMailer();
    const m = guardMailer(dev, inner);
    await m.send("client@example.com", "s", "t", "h");
    await m.send("neon1llc@gmail.com", "s", "t", "h");
    await m.send("hello@neon1.tech", "s", "t", "h");
    await m.send("neon1.test+briar.jolson@gmail.com", "s", "t", "h");
    expect(inner.sent.map((x) => x.to)).toEqual(["neon1llc@gmail.com", "hello@neon1.tech", "neon1.test+briar.jolson@gmail.com"]);
  });

  it("creates dev accounts for neon1 only", async () => {
    const inner = new MemoryDirectory();
    const made: string[] = [];
    inner.ensureUser = async (e: string) => { made.push(e); return true; };
    const d = guardDirectory(dev, inner);
    await d.ensureUser("client@example.com");
    await d.ensureUser("pradeep@neon1.tech");
    await d.ensureUser("neon1.test+briar.jolson@gmail.com");
    await d.ensureUser("neon1.test.evil@gmail.com");
    expect(made).toEqual(["pradeep@neon1.tech", "neon1.test+briar.jolson@gmail.com"]);
  });

  it("leaves production alone", async () => {
    const inner = new MemoryMailer();
    const dir = new MemoryDirectory();
    expect(guardMailer(prod, inner)).toBe(inner);
    expect(guardDirectory(prod, dir)).toBe(dir);
  });
});
