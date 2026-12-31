// scripts/walkthroughs-proof.test.mjs - When the walkthroughs may be skipped: only on a pass of the same inputs, never on a failed or cancelled one.
// Usage: node --test scripts/walkthroughs-proof.test.mjs

import assert from "node:assert/strict";
import { execFile, spawnSync } from "node:child_process";
import { chmodSync, cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, "..");


// --- The line that writes a proof, as each workflow has it ---

/** The summary job's script from a workflow, with the shards' result and the proof's answer filled in as GitHub would */
function summary(workflow, shards, skip) {
  const text = readFileSync(join(root, ".github/workflows", workflow), "utf8");
  const line = text.split("\n").find((one) => one.includes('test "${{ needs.walkthrough-shard.result }}" = success'));
  assert.ok(line, `${workflow} has the line`);
  return `${line.replaceAll("${{ needs.walkthrough-shard.result }}", shards).replaceAll("${{ needs.proof.outputs.skip }}", skip)}\necho proof-written\n`;
}

test("a proof is written only after the shards passed, or were skipped on an earlier proof", () => {
  // As GitHub runs a step
  const wrote = (workflow, shards, skip) => spawnSync("bash", ["--noprofile", "--norc", "-e", "-o", "pipefail", "-c", summary(workflow, shards, skip)], { encoding: "utf8" }).stdout.includes("proof-written");
  for (const workflow of ["deploy.yml", "ci.yml"]) {
    assert.equal(wrote(workflow, "success", "false"), true, workflow);
    assert.equal(wrote(workflow, "skipped", "true"), true, workflow);
    for (const [shards, skip] of [["failure", "false"], ["cancelled", "false"], ["failure", "true"], ["cancelled", "true"], ["skipped", "false"], ["skipped", ""]]) {
      assert.equal(wrote(workflow, shards, skip), false, `${workflow}: shards ${shards}, skip ${skip || "empty"}`);
    }
  }
});


// --- Whole runs, in a small repository, with a stand-in for gh and for the live site ---

function repository() {
  const dir = mkdtempSync(join(tmpdir(), "proof-test-"));
  const git = (...args) => spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "core.hooksPath=/dev/null", "-c", "commit.gpgsign=false", ...args], { cwd: dir, encoding: "utf8" }).stdout.trim();
  const write = (path, text) => { mkdirSync(dirname(join(dir, path)), { recursive: true }); writeFileSync(join(dir, path), text); };
  write("package.json", JSON.stringify({ name: "x", version: "1.0.0" }));
  write("apps/web/src/page.tsx", "one");
  write("apps/web/src/page.test.tsx", "one");
  write("apps/api/src/handler.ts", "one");
  write("CHANGELOG.md", "one");
  mkdirSync(join(dir, "scripts"));
  cpSync(join(here, "walkthroughs-proof.mjs"), join(dir, "scripts/walkthroughs-proof.mjs"));
  git("init", "-q"); git("add", "."); git("commit", "-qm", "one");
  // gh answers from hub.json: the runs each listing shows, each commit's tree, and each run's proof
  write("bin/gh", `#!${process.execPath}
const { readFileSync, writeFileSync } = require("node:fs");
const hub = JSON.parse(readFileSync("${dir}/hub.json", "utf8"));
const args = process.argv.slice(2);
const after = (flag) => args[args.indexOf(flag) + 1];
if (args[0] === "api") { console.log(hub.trees[args[1].split("/").pop()] ?? "unknown"); process.exit(); }
if (args[1] === "list") { console.log(JSON.stringify(hub.lists[[after("--workflow"), after("--status"), after("--event") ?? after("--branch")].join(" ")] ?? [])); process.exit(); }
const proof = hub.proofs[args[2]];
if (!proof) process.exit(1);
writeFileSync(after("-D") + "/walkthrough-proof.json", JSON.stringify(proof));
`);
  chmodSync(join(dir, "bin/gh"), 0o755);
  const fingerprint = () => spawnSync(process.execPath, ["scripts/walkthroughs-proof.mjs", "fingerprint"], { cwd: dir, encoding: "utf8" }).stdout.trim();
  return { dir, git, write, fingerprint, done: () => rmSync(dir, { recursive: true, force: true }) };
}

test("a change to what the walkthroughs play gives another fingerprint, and a change to anything else doesn't", () => {
  const repo = repository();
  try {
    const first = repo.fingerprint();
    assert.match(first, /^[0-9a-f]{64}$/);
    for (const [path, text] of [["CHANGELOG.md", "two"], ["apps/api/src/handler.ts", "two"], ["apps/web/src/page.test.tsx", "two"], ["package.json", JSON.stringify({ name: "x", version: "1.0.1" })]]) {
      repo.write(path, text); repo.git("commit", "-qam", path);
      assert.equal(repo.fingerprint(), first, `${path} isn't played`);
    }
    repo.write("apps/web/src/page.tsx", "two"); repo.git("commit", "-qam", "page");
    const second = repo.fingerprint();
    assert.notEqual(second, first, "a changed page runs again");
    repo.write(".github/workflows/ci.yml", "two"); repo.git("add", "."); repo.git("commit", "-qm", "workflow");
    assert.notEqual(repo.fingerprint(), second, "a changed workflow runs again");
  } finally { repo.done(); }
});

test("only a pass of the same inputs on the same live site skips, and a run that failed counts only for this very commit", async () => {
  const repo = repository();
  const site = createServer((_, answer) => answer.end(JSON.stringify({ version: "9.9.9" }))).listen(0);
  try {
    const fingerprint = repo.fingerprint();
    const tree = repo.git("rev-parse", "HEAD^{tree}");
    const good = { fingerprint, site: "9.9.9" };
    const asks = async (hub) => {
      repo.write("hub.json", JSON.stringify({ lists: {}, trees: {}, proofs: {}, ...hub }));
      const env = { ...process.env, PATH: `${repo.dir}/bin:${process.env.PATH}`, NEON1_SITE: `http://127.0.0.1:${site.address().port}` };
      const { stdout } = await promisify(execFile)(process.execPath, ["scripts/walkthroughs-proof.mjs"], { cwd: repo.dir, env });
      return stdout.trim().split("\n").at(-1);
    };
    const byHand = { "ci.yml completed workflow_dispatch": [{ databaseId: 1, headSha: "a" }] };
    const onDev = { "ci.yml success push": [{ databaseId: 2, headSha: "b" }] };

    assert.equal(await asks({}), "skip=false", "nothing passed yet");
    assert.equal(await asks({ lists: onDev, proofs: { 2: good } }), "skip=true", "dev's pass of the same inputs");
    assert.equal(await asks({ lists: onDev, proofs: { 2: { ...good, fingerprint: "other" } } }), "skip=false", "other inputs");
    assert.equal(await asks({ lists: onDev, proofs: { 2: { ...good, site: "9.9.8" } } }), "skip=false", "the live site changed");
    assert.equal(await asks({ lists: onDev }), "skip=false", "a run that wrote no proof: its shards failed, or it was cancelled");
    assert.equal(await asks({ lists: byHand, trees: { a: tree }, proofs: { 1: good } }), "skip=true", "a run of this very commit whose other check failed");
    assert.equal(await asks({ lists: byHand, trees: { a: "another-tree" }, proofs: { 1: good } }), "skip=false", "a failed run of another commit");
    assert.equal(await asks({ lists: byHand, trees: { a: tree } }), "skip=false", "this commit, but its walkthroughs never passed");
  } finally { site.close(); repo.done(); }
});
