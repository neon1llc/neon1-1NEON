// packages/domain/src/agreement.test.ts - A wording-only edition never sends an earlier signer back to sign, and
// the text each edition was signed with stays readable
import { describe, expect, it } from "vitest";
import { AGREEMENT_EDITION, AGREEMENT_TEXT, agreementCovers } from "./agreement.ts";
import { EARLIER_AGREEMENTS } from "./agreement-history.ts";


const sha256 = async (text: string) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)))].map((b) => b.toString(16).padStart(2, "0")).join("");


describe("service agreement editions", () => {
  it.each([AGREEMENT_EDITION, "2.8", "2.7", "2.6", "2.5"])("an edition %s signature covers new approvals", (ref) => {
    expect(agreementCovers([{ ref }])).toBe(true);
  });

  it("an older edition, or none, doesn't", () => {
    expect(agreementCovers([{ ref: "2.4" }])).toBe(false);
    expect(agreementCovers(undefined)).toBe(false);
  });

  it.each(["2.8", "2.7", "2.6"])("keeps %s as it was signed", async (edition) => {
    const old = EARLIER_AGREEMENTS.find((a) => a.edition === edition)!;
    expect(old.text).toContain(`Edition ${edition}`);
    expect(await sha256(old.text)).toBe(old.hash);
  });

  it("speaks as neon1", () => {
    expect(AGREEMENT_TEXT).not.toMatch(/\bI\b|\bI['’]|\b(me|my|mine)\b/);
  });
});
