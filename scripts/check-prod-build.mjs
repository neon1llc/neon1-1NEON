#!/usr/bin/env node
// scripts/check-prod-build.mjs - Fails when a production build or the production stack carries dev machine sign-in or the offline mode.
// Usage: node scripts/check-prod-build.mjs


import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";


// Strings only machine sign-in and offline code contain (the AWS SDK itself names CUSTOM_AUTH, so that can't be one)
const MARKERS = ["/auth/machine", "machine_refused", "machine-signin", "/dev/mail", "DEVMAIL#", "MACHINE#", "/dev/clock", "CLOCK#", "/dev/pay-method", "lab/workflows",
  // The offline mode (docs/offline.md)
  "/__offline", "offline.invalid", "offline: refused"];
// What ships to production, and the production stack with every module it can reach
const BUILDS = ["apps/api/dist", "apps/web/dist"];
const PROD_STACK = ["infra/envs/prod"];
const PROD_STACK_MARKERS = ["machine_auth", "machine-auth", "ALLOW_CUSTOM_AUTH"];


/** Every file under a folder, skipping source maps (the deploy leaves them out) */
function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? files(path) : name.endsWith(".map") ? [] : [path];
  });
}

// Each hit is a file and the marker it holds
const hits = [];
for (const dir of BUILDS) {
  let list;
  try { list = files(dir); } catch { console.error(`missing build output: ${dir} (run npm run build first)`); process.exit(1); }
  if (!list.length) { console.error(`empty build output: ${dir} (run npm run build first)`); process.exit(1); }
  for (const f of list) {
    const text = readFileSync(f, "latin1");
    for (const m of MARKERS) if (text.includes(m)) hits.push(`${f}: ${m}`);
  }
}
for (const dir of PROD_STACK) {
  for (const f of files(dir).filter((p) => p.endsWith(".tf"))) {
    const text = readFileSync(f, "utf8");
    for (const m of PROD_STACK_MARKERS) if (text.includes(m)) hits.push(`${f}: ${m}`);
  }
}

if (hits.length) {
  console.error("dev machine sign-in or the offline mode found in what production would ship:\n  " + hits.join("\n  "));
  process.exit(1);
}
console.log("production build and stack carry no machine sign-in and no offline mode");
