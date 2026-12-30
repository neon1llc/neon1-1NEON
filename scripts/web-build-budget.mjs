#!/usr/bin/env node
// scripts/web-build-budget.mjs - Check built JavaScript chunks against their recorded sizes with a small growth allowance.

import { readdir, readFile } from "node:fs/promises";
import { basename, dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";


// The repo root, found from this script
const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(SCRIPT_DIR, "..");
const OUT = join(ROOT, "apps/web/dist/1NEON/assets");
const config = JSON.parse(await readFile(join(SCRIPT_DIR, "web-build-budget.json"), "utf8"));
const names = (await readdir(OUT)).filter((name) => name.endsWith(".js") && !name.endsWith(".js.map"));
const groups = new Map();

for (const name of names) {
  // The name before the build hash: a chunk is named for its file, which may itself be hyphenated
  const key = basename(name).replace(/-[\w-]{8}\.js$/, "");
  const bytes = await readFile(join(OUT, name));
  const total = groups.get(key) ?? { bytes: 0, gzip: 0 };
  total.bytes += bytes.byteLength;
  total.gzip += gzipSync(bytes, { level: 9 }).byteLength;
  groups.set(key, total);
}

// Chunk groups with a recorded size, and the errors found
const expected = new Set(Object.keys(config.baselineBytes));
const errors = [];
const allowance = 1 + config.allowancePercent / 100;
console.log(`Web JavaScript chunk budget (${config.allowancePercent}% over the recorded ${names.length}-chunk build)`);
console.log("chunk group             raw bytes  gzip bytes  cap");

for (const [key, current] of [...groups].sort((a, b) => a[0].localeCompare(b[0]))) {
  const baseline = config.baselineBytes[key];
  if (baseline === undefined) {
    errors.push(`new chunk group ${key}: ${current.bytes} bytes; add a reviewed baseline`);
    console.log(`${key.padEnd(24)} ${String(current.bytes).padStart(10)} ${String(current.gzip).padStart(11)}  NEW`);
    continue;
  }
  expected.delete(key);
  const cap = Math.ceil(baseline * allowance);
  console.log(`${key.padEnd(24)} ${String(current.bytes).padStart(10)} ${String(current.gzip).padStart(11)}  ${cap}`);
  if (current.bytes > cap) errors.push(`${key}: ${current.bytes} bytes exceeds ${cap} (${config.allowancePercent}% over ${baseline})`);
}

for (const key of expected) errors.push(`missing chunk group ${key}; review the changed chunk inventory and baseline`);

// The whole build against the sum of its recorded sizes
const total = [...groups.values()].reduce((sum, group) => sum + group.bytes, 0);
const totalBaseline = Object.values(config.baselineBytes).reduce((sum, bytes) => sum + bytes, 0);
const totalCap = Math.ceil(totalBaseline * allowance);
console.log(`TOTAL                    ${String(total).padStart(10)}             ${totalCap}`);
if (total > totalCap) errors.push(`total: ${total} bytes exceeds ${totalCap} (${config.allowancePercent}% over ${totalBaseline})`);

// The one script every visit downloads before anything shows has its own cap
const entry = /src="[^"]*\/assets\/(index-[^"]+\.js)"/.exec(await readFile(join(OUT, "..", "index.html"), "utf8"))?.[1];
const entrySize = entry ? (await readFile(join(OUT, entry))).byteLength : 0;
const entryCap = Math.ceil(config.entryBytes * allowance);
console.log(`ENTRY                    ${String(entrySize).padStart(10)}             ${entryCap}`);
if (!entry) errors.push("no entry script found in index.html");
else if (entrySize > entryCap) errors.push(`entry: ${entrySize} bytes exceeds ${entryCap} (${config.allowancePercent}% over ${config.entryBytes})`);

// What a visit downloads before Home shows, gzipped: the entry, the scripts and styles named in index.html,
// and Home's page code (listed in the home-chunks tag, vite.config.ts). Counted apart from the per-group caps above
// so a script moving into the entry's imports, or a new preload, still shows as growth
const html = await readFile(join(OUT, "..", "index.html"), "utf8");
const first = new Set();
for (const m of html.matchAll(/(?:src|href)="\/1NEON\/(assets\/[^"]+\.(?:js|css))"/g)) first.add(m[1]);
for (const href of /name="home-chunks" content="([^"]*)"/.exec(html)?.[1].split(",").filter(Boolean) ?? []) first.add(href.replace(/^\/1NEON\//, ""));
let firstGzip = 0;
for (const file of first) firstGzip += gzipSync(await readFile(join(OUT, "..", file)), { level: 9 }).byteLength;
const firstAllowance = config.firstLoadAllowancePercent ?? config.allowancePercent;
const firstCap = Math.ceil(config.firstLoadGzipBytes * (1 + firstAllowance / 100));
console.log(`FIRST LOAD (gzip)        ${String(firstGzip).padStart(10)}             ${firstCap}  ${first.size} files`);
if (firstGzip > firstCap) errors.push(`first load: ${firstGzip} gzip bytes exceeds ${firstCap} (${firstAllowance}% over ${config.firstLoadGzipBytes}); the entry, its preloads, its styles, and Home's page code`);

if (errors.length) {
  console.error("\nWeb build budget exceeded:");
  for (const error of errors) console.error(`- ${error}`);
  process.exitCode = 1;
} else {
  console.log("All chunk groups are within budget.");
}
