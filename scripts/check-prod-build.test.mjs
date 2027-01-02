// scripts/check-prod-build.test.mjs - Production build checks fail when there is nothing to scan.

import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("./check-prod-build.mjs", import.meta.url));


function fixture() {
  const root = mkdtempSync(join(tmpdir(), "check-prod-build-"));
  for (const path of ["apps/api/dist", "apps/web/dist", "infra/envs/prod"]) mkdirSync(join(root, path), { recursive: true });
  writeFileSync(join(root, "infra/envs/prod/main.tf"), "# Safe production stack\n");
  return root;
}


function run(root) {
  return spawnSync(process.execPath, [script], { cwd: root, encoding: "utf8" });
}


test("an empty production build cannot pass the scan", () => {
  const root = fixture();
  try {
    const result = run(root);
    assert.notEqual(result.status, 0, result.stdout + result.stderr);
    assert.match(result.stderr, /empty build output: apps\/api\/dist/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});


test("nonempty production builds without forbidden markers pass the scan", () => {
  const root = fixture();
  try {
    writeFileSync(join(root, "apps/api/dist/server.js"), "export const ready = true;\n");
    writeFileSync(join(root, "apps/web/dist/index.js"), "export const ready = true;\n");
    const result = run(root);
    assert.equal(result.status, 0, result.stdout + result.stderr);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
