// apps/api/src/cli-tools.test.ts - Checks local command line tools with valid and invalid arguments.


import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";


const ROOT = fileURLToPath(new URL("../../../", import.meta.url));
const run = (script: string, args: string[], cwd = ROOT) => spawnSync(process.execPath, [join(ROOT, "scripts", script), ...args], { cwd, encoding: "utf8" });


describe("local CLI arguments", () => {
  it("rejects an extra bump argument without changing the package", () => {
    const dir = mkdtempSync(join(tmpdir(), "bump-cli-"));
    const packageFile = join(dir, "package.json");
    const original = '{\n  "version": "1.2.2",\n  "name": "temporary"\n}\n';
    writeFileSync(packageFile, original);
    writeFileSync(join(dir, "CHANGELOG.md"), "## v1.2.3 - 2027-01-02\n");

    try {
      const result = run("bump.mjs", ["1.2.3", "unexpected"], dir);
      expect(result.status).toBe(1);
      expect(result.stderr).toContain("usage: npm run bump -- X.Y.Z");
      expect(readFileSync(packageFile, "utf8")).toBe(original);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it("prints a fingerprint for a local revision and rejects a missing revision", () => {
    const valid = run("walkthroughs-proof.mjs", ["fingerprint", "HEAD"]);
    expect(valid.status).toBe(0);
    expect(valid.stdout.trim()).toMatch(/^[a-f0-9]{64}$/);

    const invalid = run("walkthroughs-proof.mjs", ["fingerprint", "missing-local-revision"]);
    expect(invalid.status).not.toBe(0);
  });
});
