// scripts/css-unused.mjs - Lists stylesheet classes that no web source names, as candidates to remove.
// A class is only listed when nothing can build it: a literal anywhere in apps/web/src, or a prefix that code
// joins to a value (`w-${g.when}`, "neo-" + state), keeps it off the list. Read each one before removing it.
// Usage: node scripts/css-unused.mjs [--json]   (exits 0; it reports, it doesn't fail)
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const STYLES = join(ROOT, "apps/web/src/styles");
const SOURCES = [join(ROOT, "apps/web/src"), join(ROOT, "apps/web/index.html"), join(ROOT, "packages")];

const walk = (p) => {
  const s = statSync(p, { throwIfNoEntry: false });
  if (!s) return [];
  if (s.isFile()) return [p];
  return readdirSync(p).filter((n) => n !== "node_modules" && n !== "dist").flatMap((n) => walk(join(p, n)));
};

const code = SOURCES.flatMap(walk).filter((f) => /\.(tsx?|mjs|js|html)$/.test(f) && !/\.test\./.test(f)).map((f) => readFileSync(f, "utf8")).join("\n");
const words = new Set(code.match(/[A-Za-z0-9_-]+/g));

// Prefixes code builds class names from: `x-${...}`, "x-" + ..., 'x-' + ...
export const dynamicPrefixes = (text) => {
  const found = new Set();
  for (const m of text.matchAll(/([A-Za-z][A-Za-z0-9_-]*-)\$\{/g)) found.add(m[1].replace(/^.*\s/, ""));
  for (const m of text.matchAll(/["'`]([A-Za-z][A-Za-z0-9_-]*-)["'`]\s*\+/g)) found.add(m[1]);
  return [...found];
};
const prefixes = dynamicPrefixes(code);
// Classes the libraries add themselves (tour, editor, icons): never in our source, still in use
const LIBRARY = /^(driver-|ProseMirror|lucide|tiptap|is-editor-)/;

export const classesIn = (css) => {
  const out = new Set();
  // Selectors only: drop comments and declaration blocks
  const selectors = css.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\{[^{}]*\}/g, "{}");
  for (const m of selectors.matchAll(/\.(-?[A-Za-z_][A-Za-z0-9_-]*)/g)) out.add(m[1]);
  return out;
};

const report = [];
for (const file of walk(STYLES).filter((f) => f.endsWith(".css"))) {
  for (const cls of classesIn(readFileSync(file, "utf8"))) {
    if (words.has(cls) || LIBRARY.test(cls)) continue;
    const built = prefixes.find((p) => cls.startsWith(p));
    report.push({ file: relative(ROOT, file), cls, built: built ?? null });
  }
}

const unused = report.filter((r) => !r.built), kept = report.filter((r) => r.built);
if (process.argv.includes("--json")) console.log(JSON.stringify({ unused, kept }, null, 2));
else {
  for (const r of unused) console.log(`${r.file}: .${r.cls}`);
  if (kept.length) console.log(`\nKept, built in code from a prefix: ${kept.map((r) => `.${r.cls} (${r.built})`).join(", ")}`);
  console.log(`\n${unused.length} classes nothing names; ${kept.length} kept because code builds them.`);
}
