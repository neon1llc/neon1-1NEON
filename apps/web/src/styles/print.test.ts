// apps/web/src/styles/print.test.ts - What paper needs of the stylesheets: one page rule, no page hidden by the frame's removal, and white
// behind every sheet. layout/print.mjs prints the documents in a browser; these are the promises it relies on.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { portalCss } from "./portal-css.ts";

const src = join(__dirname, "..");
const files = (dir: string): string[] => readdirSync(dir).flatMap((n) => (statSync(join(dir, n)).isDirectory() ? files(join(dir, n)) : [join(dir, n)]));
const sources = files(src).filter((f) => /\.(css|tsx?)$/.test(f) && !/\.test\.tsx?$/.test(f));
const app = portalCss;

/** The text of every `@media print { ... }` block in a stylesheet */
function printBlocks(css: string) {
  const out: string[] = [];
  for (const m of css.matchAll(/@media print\s*\{/g)) {
    let depth = 1, i = m.index! + m[0].length;
    const from = i;
    while (depth && i < css.length) { if (css[i] === "{") depth++; else if (css[i] === "}") depth--; i++; }
    out.push(css.slice(from, i - 1));
  }
  return out;
}

describe("printing", () => {
  it("has one @page rule, in one place, so which page was opened first cannot change the margins", () => {
    const rules = sources.filter((f) => /@page\s*\{/.test(readFileSync(f, "utf8")));
    expect(rules.map((f) => f.slice(src.length))).toHaveLength(1);
    expect(readFileSync(rules[0]!, "utf8").match(/@page\s*\{/g)).toHaveLength(1);
  });
  it("removes the portal's frame from the paper and never hides the whole page", () => {
    for (const css of sources.filter((f) => f.endsWith(".css")).map((f) => readFileSync(f, "utf8"))) {
      for (const block of printBlocks(css)) expect(block).not.toMatch(/(^|[\s,])(body|html)\s+\*\s*[,{][^}]*visibility:\s*hidden/);
    }
    const frame = printBlocks(app).join("\n");
    for (const part of [".side", ".top", ".tabbar", ".n1chat", ".demo-bar"]) expect(frame).toContain(part);
  });
  it("prints on white: the portal's background stays off the paper", () => {
    const frame = printBlocks(app).join("\n");
    expect(frame).toMatch(/html, body[^{]*\{[^}]*background: #fff/);
  });
  it("prints in the light colors from a dark look, whose colors are for a screen", () => {
    const css = readFileSync(fileURLToPath(import.meta.resolve("@neon1llc/tokens/styles/pairs.css")), "utf8");
    const dark = [...css.matchAll(/\n(@media not print \{\n)?:root\[data-pair="[a-z]+"\]\[data-pair-mode="dark"\],\n\[data-pv/g)];
    expect(dark.length).toBeGreaterThan(5);
    for (const m of dark) expect(m[1], "a dark pair side outside @media not print").toBeTruthy();
  });
  it("gives the document sheet a class of its own, so opening a proposal never restyles another part", () => {
    const sheet = readFileSync(join(__dirname, "sheet.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
    const selectors = [...sheet.matchAll(/(?:^|[{}])\s*([^{}@]+)\{/g)].map((m) => m[1]!.trim()).filter(Boolean);
    expect(selectors.length).toBeGreaterThan(50);
    for (const list of selectors) for (const one of list.split(/,(?![^(]*\))/)) expect(one.trim()).toMatch(/^\.doc-sheet/);
    expect(app).not.toMatch(/\.doc-sheet\b/);
  });
});
