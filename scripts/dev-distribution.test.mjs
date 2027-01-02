// scripts/dev-distribution.test.mjs - The dev deploy requires a readable CloudFront distribution ID.
// Usage: node --test scripts/dev-distribution.test.mjs

import assert from "node:assert/strict";
import { chmodSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { test } from "node:test";


const script = new URL("./dev-distribution.sh", import.meta.url).pathname;

const run = (status, response) => {
  const dir = mkdtempSync(join(tmpdir(), "dev-distribution-"));
  try {
    const bin = join(dir, "bin");
    const output = join(dir, "github-env");
    const aws = join(bin, "aws");
    const env = { ...process.env, PATH: `${bin}:${process.env.PATH}`, AWS_STATUS: String(status), AWS_RESPONSE: response, GITHUB_ENV: output };
    mkdirSync(bin);
    writeFileSync(aws, "#!/usr/bin/env bash\nprintf '%s' \"$AWS_RESPONSE\"\nexit \"$AWS_STATUS\"\n");
    chmodSync(aws, 0o755);
    const result = spawnSync("bash", [script], { encoding: "utf8", env });
    return { ...result, output: existsSync(output) ? readFileSync(output, "utf8") : "" };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
};


test("a failed SSM lookup fails the deploy step", () => {
  const result = run(1, "");
  assert.notEqual(result.status, 0);
  assert.equal(result.output, "");
});

test("an empty SSM response fails the deploy step", () => {
  const result = run(0, "None");
  assert.notEqual(result.status, 0);
  assert.equal(result.output, "");
});

test("a distribution ID is written to the GitHub environment", () => {
  const result = run(0, "dev-distribution");
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.output, "DISTRIBUTION_ID=dev-distribution\n");
});
