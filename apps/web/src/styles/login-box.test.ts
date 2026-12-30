// apps/web/src/styles/login-box.test.ts - The sign-in uses neon1's one login box (neon1-site docs/DESIGN.md "The login box"): its parts in order, and no
// box styles of 1NEON's own. How it measures is neon1-site's `make login-check`

import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const src = new URL("../", import.meta.url);
const read = (file: string) => readFileSync(new URL(file, src), "utf8");
const sheets = readdirSync(new URL("styles", src), { recursive: true, encoding: "utf8" }).filter((f) => f.endsWith(".css"));

describe("the login box", () => {
  it("has its parts in the shared order: the logo, the name, one line on this step, an alert, the form, other ways in", () => {
    const signIn = read("components/shell.tsx").split("<section className={`n1-login")[1]!;
    const at = ["<Wordmark />", "n1-name", "n1-lead", 'role="alert"', "<form", "n1-more"].map((part) => signIn.indexOf(part));
    expect(Math.min(...at)).toBeGreaterThan(-1);
    expect(at).toEqual([...at].sort((a, b) => a - b));
  });
  it("says what every neon1 login says", () => {
    const signIn = read("components/shell.tsx");
    for (const words of ["Email address", "A code was sent", "A new code was sent", "Send a new code", "Use a different email"]) expect(signIn, words).toContain(words);
  });
  it("is styled by the shared sheet alone", () => {
    for (const file of sheets) expect(read(`styles/${file}`), file).not.toMatch(/\.n1-(login|lead|field|or|hint|aside|note|wide|links)\b/);
  });
});
