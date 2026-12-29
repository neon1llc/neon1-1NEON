#!/usr/bin/env node
// scripts/served-tokens.mjs - Every custom property the portal's CSS reads without a fallback is defined somewhere it will
// be at run time: in the portal's own source, in a package's stylesheet it imports, or in the shared stylesheets the site
// serves. Imported stylesheets are held to the same rule, so run this after `npm ci`. The portal loads those from the
// site, not from its pinned package, so a portal pinned ahead of the site reads tokens that are not there yet.
//
// Usage: node scripts/served-tokens.mjs [--site https://dev.neon1.tech]
// Exit: 0 all defined, 1 a token is read that nothing defines, 2 the site's stylesheets could not be read.


import { readdirSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { parseArgs } from "node:util";


const { values: A } = parseArgs({ options: { site: { type: "string", default: process.env.SITE_ORIGIN || "https://dev.neon1.tech" } } });
// Linked by apps/web/index.html, by the signed-out pages' frame (its sheet is inside the script), and by main.tsx with Neo
const SHARED = ["/shared/neon1.css", "/shared/site-frame.js", "/shared/chat.css"];
const ROOT = new URL("../apps/web/", import.meta.url).pathname;

const files = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.name === "node_modules" || /^dist/.test(e.name) ? [] : e.isDirectory() ? files(join(dir, e.name)) : [join(dir, e.name)]));
const own = files(ROOT).filter((f) => /\.(css|tsx?|jsx?|html)$/.test(f) && !/\.test\./.test(f));
// Package stylesheets the portal's code imports, such as the walkthrough player's
const resolve = createRequire(join(ROOT, "package.json")).resolve;
const imported = [...new Set(own.filter((f) => /\.[jt]sx?$/.test(f)).flatMap((f) => [...readFileSync(f, "utf8").matchAll(/^\s*import\s+["'](@?[a-z0-9][^"']*\.css)["']/gm)].map((m) => m[1])))];
for (const name of imported) {
  try { own.push(resolve(name)); } catch (e) { console.error(`served-tokens: ${name} is imported but can't be found (${e.code}). Run npm ci first`); process.exit(1); }
}

// Defined: "--name:" in any stylesheet, or a name the portal's code sets by hand (setProperty, a style object, @property)
const defined = new Set();
const define = (text) => { for (const m of text.matchAll(/(--[a-zA-Z0-9_-]+)\s*:/g)) defined.add(m[1]); for (const m of text.matchAll(/["'`](--[a-zA-Z0-9_-]+)["'`]/g)) defined.add(m[1]); for (const m of text.matchAll(/@property\s+(--[a-zA-Z0-9_-]+)/g)) defined.add(m[1]); };
for (const f of own) define(readFileSync(f, "utf8"));
// Defined by Neo's sheet (shared/chat.css), which dev serves only to a signed-in visitor
for (const name of ["--neo-fill"]) defined.add(name);
for (const path of SHARED) {
  const res = await fetch(A.site + path).catch((e) => ({ ok: false, status: e.message }));
  // The token sheet and the frame must be readable. Neo's sheet sits behind dev's sign-in, and the portal reads nothing from it without a fallback
  if (!res.ok && path === "/shared/chat.css") continue;
  if (!res.ok) { console.error(`served-tokens: could not read ${A.site}${path} (${res.status})`); process.exit(2); }
  define(await res.text());
}

// Read: var(--name) with no fallback, in the portal's stylesheets
const missing = new Map();
for (const f of own.filter((x) => x.endsWith(".css"))) {
  const text = readFileSync(f, "utf8").replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "));
  for (const m of text.matchAll(/var\(\s*(--[a-zA-Z0-9_-]+)\s*\)/g)) {
    if (defined.has(m[1])) continue;
    const line = text.slice(0, m.index).split("\n").length;
    if (!missing.has(m[1])) missing.set(m[1], []);
    missing.get(m[1]).push(`${f.startsWith(ROOT) ? f.slice(ROOT.length) : f.replace(/^.*node_modules\//, "")}:${line}`);
  }
}
if (!missing.size) { console.log(`served-tokens: every token the portal reads is defined (site ${A.site})`); process.exit(0); }
console.error(`served-tokens: the portal reads tokens that neither it nor ${A.site}/shared defines. If the pin in tokens/package.json is ahead of the site's, land the site's pin first:`);
for (const [name, at] of missing) console.error(`  ${name}  ${at.length} use${at.length > 1 ? "s" : ""}, first at ${at[0]}`);
process.exit(1);
