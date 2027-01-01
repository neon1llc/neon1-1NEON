// apps/web/src/components/tour.test.ts - Every spotlight step in lib/tour.ts points at a data-tour name
// that some page or component puts on an element, so a renamed or removed target can't leave a step
// that silently never shows.


import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";


const SRC = new URL("..", import.meta.url).pathname;

/** Every source file under a folder, tests left out */
function sources(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sources(path);
    return /\.(tsx?|jsx?)$/.test(name) && !/\.test\./.test(name) ? [path] : [];
  });
}


describe("tour targets", () => {
  // lib/tour.ts is read as text: importing it needs a browser
  const help = readFileSync(join(SRC, "lib/tour.ts"), "utf8");
  const code = sources(SRC).filter((f) => !f.endsWith("lib/tour.ts")).map((f) => readFileSync(f, "utf8")).join("\n");
  // The page tours come from the corpus as help/guides.json; the frame's steps are in lib/tour.ts itself
  const guides = JSON.parse(readFileSync(join(SRC, "help/guides.json"), "utf8")) as { pages: Record<string, { tour: { at: string }[] }> };
  const names = [...new Set([...[...help.matchAll(/\bat: "([\w-]+)"/g)].map((m) => m[1]!), ...Object.values(guides.pages).flatMap((g) => g.tour.map((t) => t.at))])];

  it("has steps to check", () => {
    expect(names.length).toBeGreaterThan(10);
  });

  it("finds every step's element in the source", () => {
    const missing = names.filter((at) => !new RegExp(`(data-)?tour="${at}"`).test(code));
    expect(missing).toEqual([]);
  });
});
