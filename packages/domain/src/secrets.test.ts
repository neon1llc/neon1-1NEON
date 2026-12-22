// packages/domain/src/secrets.test.ts - Spotting a password or key typed into an item or a comment.


import { describe, expect, it } from "vitest";
import { looksSecret } from "./secrets.ts";


describe("looksSecret()", () => {
  it("spots labelled passwords and well-known key shapes", () => {
    // Built from pieces, so the repository's own secret scan doesn't read the samples as real keys
    const samples = ["router password: hunter22", `api_key=${"ab12".repeat(3)}`, ["AK", "IA", "ABCDEFGHIJKLMNOP"].join(""), ["sk", "live", "51Habcdefghijk"].join("_"), ["-----BEGIN RSA", "PRIVATE KEY-----"].join(" ")];
    for (const t of samples) expect(looksSecret(t)).toBe(true);
  });
  it("leaves ordinary words about passwords alone", () => {
    for (const t of ["Reset the front desk password on Monday", "Rotate the API key after go-live", "token ring network"]) expect(looksSecret(t)).toBe(false);
  });
});
