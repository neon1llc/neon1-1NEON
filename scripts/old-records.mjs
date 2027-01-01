// scripts/old-records.mjs - Saved records across versions (docs/old-records.md).
//   record <tag>  runs made-up clients through that version's own code and keeps what it saved
//   back <tag>    has that version open and change what this checkout saves, as after a rollback: once as released, and
//                 once saved with both of production's switches on

import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url)), folder = "apps/api/src/old-records";
const [what, tag, name = tag] = process.argv.slice(2);
if (!["record", "back"].includes(what) || !tag) throw new Error("Usage: node scripts/old-records.mjs record|back <tag or commit> [version]");

const run = (cwd, command, args, env = {}) => execFileSync(command, args, { cwd, stdio: "inherit", env: { ...process.env, ...env } });
const git = (...args) => execFileSync("git", args, { cwd: root, encoding: "utf8" }).trim();
const save = (at, version, day, out, ...how) => run(join(at, "apps/api"), "npx", ["tsx", "src/old-records/record.ts", version, `${day}T15:00:00Z`, out, ...how]);

const old = join(mkdtempSync(join(tmpdir(), "old-records-")), "1neon");
git("worktree", "add", "--detach", old, tag);
try {
  run(old, "npm", ["ci", "--ignore-scripts", "--prefer-offline", "--no-audit", "--no-fund"]);
  rmSync(join(old, folder), { recursive: true, force: true });
  cpSync(join(root, folder), join(old, folder), { recursive: true });
  // The clock starts on the day the version was made, so the same tag always gives the same dates
  if (what === "record") save(old, name, git("log", "-1", "--format=%cs", tag), join(root, folder, "saved", `${name}.json`));
  else {
    const version = `v${JSON.parse(readFileSync(join(root, "package.json"), "utf8")).version}`, day = git("log", "-1", "--format=%cs"), saved = join(old, folder, "saved");
    rmSync(saved, { recursive: true });
    mkdirSync(saved);
    save(root, version, day, join(saved, `${version}.json`));
    save(root, `${version}-switches`, day, join(saved, `${version}-switches.json`), "switches");
    run(join(old, "apps/api"), "npx", ["vitest", "run", "src/old-records"], { OLD_RECORDS_BACK: "1" });
  }
} finally {
  git("worktree", "remove", "--force", old);
}
