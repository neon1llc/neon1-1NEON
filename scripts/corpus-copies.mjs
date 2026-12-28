// scripts/corpus-copies.mjs - The words this repo copies from neon1-corpus (legal pages, FAQs, page help, and the help Neo's
// Project tab reads), refreshed or compared in one step:
//
//   node scripts/corpus-copies.mjs sync v0.55.0          # rewrite every copy from a tag, branch, or commit
//   node scripts/corpus-copies.mjs check content-clean   # exit 1 and name the copies whose words differ; writes nothing
//   node scripts/corpus-copies.mjs check-help content-clean # check only portal FAQ and page help
//
// The generators (legal.mjs, help.mjs, trin-help.mjs) stay the one place that converts each document.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const [mode, ref] = process.argv.slice(2);
if (!["sync", "check", "check-help"].includes(mode) || !ref) {
  console.error("Usage: node scripts/corpus-copies.mjs sync|check|check-help <neon1-corpus ref>");
  process.exit(2);
}

// Every file the generators write
const COPIES = [
  "apps/web/src/legal/privacy-policy.md",
  "apps/web/src/legal/cookie-notice.md",
  "apps/web/src/legal/terms-of-use.md",
  "apps/web/src/legal/blocks.json",
  "apps/web/src/help/faqs.md",
  "apps/web/src/help/guides.json",
  "apps/api/src/trin/help.json",
];
// A copy not written yet reads as empty
const read = () => new Map(COPIES.map((f) => [f, existsSync(join(root, f)) ? readFileSync(join(root, f), "utf8") : ""]));
// The same words read at another ref are not a difference
const words = (text) => text.replace(/^\s*"(ref|commit)": ".*",?\n/gm, "");

const helpOnly = mode === "check-help";
const checkedCopies = helpOnly ? COPIES.slice(4, 6) : COPIES;
const before = new Map(checkedCopies.map((f) => [f, read().get(f)]));
let behind = [];
try {
  const generators = helpOnly ? ["help"] : ["legal", "help", "trin-help"];
  for (const name of generators) execFileSync(process.execPath, [join(root, "scripts", `${name}.mjs`), ref], { stdio: ["ignore", "ignore", "pipe"] });
  behind = checkedCopies.filter((f) => words(readFileSync(join(root, f), "utf8")) !== words(before.get(f)));
} catch (error) {
  // The generator's own error line says which document or ref is missing
  const why = String(error.stderr ?? error).split("\n").find((line) => /^(\w*Error|fatal)\b/.test(line)) ?? String(error);
  console.error(`corpus copies: couldn't read ${ref}: ${why}`);
  process.exitCode = 2;
} finally {
  // A check leaves the working copies exactly as they were, a failed generator included
  if (mode !== "sync") for (const [f, text] of before) writeFileSync(join(root, f), text);
}
if (process.exitCode) process.exit();
if (mode === "sync") console.log(behind.length ? `corpus copies: refreshed from ${ref}: ${behind.join(", ")}` : `corpus copies: already match ${ref}`);
else if (behind.length) {
  console.error(`corpus copies: behind ${ref}: ${behind.join(", ")}\nRefresh them with: node scripts/corpus-copies.mjs sync ${ref}`);
  process.exit(1);
} else console.log(`corpus copies: match ${ref}`);
