// scripts/walkthroughs-proof.mjs - Says whether this commit's walkthroughs (or, with SUITE=layout, its layout and
// accessibility checks) already passed in CI on identical inputs.
// Prints key=value lines for $GITHUB_OUTPUT: fingerprint, site, skip (true or false).
//
// The layout checks open a preview build on the MATRIS fixture with the site's styles copied into layout/site, so
// their fingerprint covers the whole app (the web app imports API code), the packages, layout, a11y and tokens, and
// no live site.
//
// The walkthroughs play the built web app (apps/web, packages) against the site's shared styles, which they fetch
// from the live neon1.tech. So the fingerprint is the hash of every tracked file those depend on (the web app, the
// packages, the scripts, the lockfile and root config, the workflows) with the root package.json's "version" taken
// out, plus the version of the site that is live now. A release commit that only moves the changelog, the API, the
// docs, the infra or the release number keeps the fingerprint of the dev commit it came from. Any other difference
// gives another fingerprint, and the whole suite runs.
//
// A run counts as proof only if it uploaded the suite's proof artifact: the artifact is written after the suite
// passed (or after it was skipped on this same proof), in a successful push run on any branch of this repo (a fork
// can't push here, so it can't plant one), or on main. A manual run counts only when its whole tree is this commit's,
// so a merge that brings in anyone else's change is still tested. A run of this very tree, by hand or a release's
// plan, counts even when another of its checks failed: its workflows are this commit's, and they write the artifact
// only after the suite itself passed. Any error, here or in the gh calls, means skip=false: the suite runs.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

// Everything the walkthroughs depend on; a change to any of it needs a fresh run
const SUITE = process.env.SUITE === "layout" ? "layout" : "walkthrough";
const INPUTS = SUITE === "layout"
  ? ["apps", "packages", "layout", "a11y", "tokens", "scripts", "package-lock.json", "tsconfig.base.json", ".nvmrc", ".github"]
  : ["apps/web", "packages", "scripts", "package-lock.json", "tsconfig.base.json", ".nvmrc", ".github"];
const run = (cmd, args, opts = {}) => execFileSync(cmd, args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"], ...opts });

// Unit tests: the app job runs them and no browser check loads them
const UNIT_TEST = /\.test\.(ts|tsx|mjs)$/;

// A hash of the inputs at a revision, ignoring the package version and the unit tests
export function fingerprint(rev) {
  const files = run("git", ["ls-tree", "-r", rev, "--", ...INPUTS]).split("\n").filter((line) => !UNIT_TEST.test(line)).join("\n");
  const pkg = JSON.parse(run("git", ["show", `${rev}:package.json`]));
  delete pkg.version;
  return createHash("sha256").update(files).update(JSON.stringify(pkg)).digest("hex");
}

// The version of neon1.tech now live, which the walkthroughs load
async function liveSite() {
  const res = await fetch(`${process.env.NEON1_SITE ?? "https://neon1.tech"}/version.json`, { signal: AbortSignal.timeout(15000) });
  if (!res.ok) throw new Error(`site version: ${res.status}`);
  return String((await res.json()).version);
}

// Recent CI and deploy runs that could vouch for these inputs
function proofs() {
  const found = [];
  // A branch checked by hand (gh workflow run ci.yml --ref <branch>) and landed as it stood, or an earlier plan of this release.
  // Finished is enough here: with the same tree the run's workflows are this commit's, and the artifact says the suite passed
  const tree = run("git", ["rev-parse", "HEAD^{tree}"]).trim();
  for (const [workflow, filter] of [["ci.yml", ["--event", "workflow_dispatch"]], ["deploy.yml", ["--branch", "main"]]]) {
    const same = JSON.parse(run("gh", ["run", "list", "--workflow", workflow, ...filter, "--status", "completed", "--limit", "15", "--json", "databaseId,headSha"]));
    for (const r of same) if (run("gh", ["api", `repos/{owner}/{repo}/git/commits/${r.headSha}`, "--jq", ".tree.sha"]).trim() === tree) found.push(r);
  }
  const sources = [["ci.yml", ["--event", "push"], 30], ["ci.yml", ["--branch", "main"], 12], ["deploy.yml", ["--branch", "main"], 12]];
  for (const [workflow, filter, limit] of sources) {
    const list = JSON.parse(run("gh", ["run", "list", "--workflow", workflow, ...filter, "--status", "success", "--limit", String(limit), "--json", "databaseId,headSha"]));
    for (const r of list) if (!found.some((f) => f.databaseId === r.databaseId)) found.push(r);
  }
  return found;
}

// Skip when a passing run matches the fingerprint and site; print the outputs either way
async function main() {
  let fp = "", site = "", skip = false;
  try {
    fp = fingerprint("HEAD");
    site = SUITE === "layout" ? "none" : await liveSite();
    for (const r of proofs()) {
      const dir = mkdtempSync(join(tmpdir(), "proof-"));
      try { run("gh", ["run", "download", String(r.databaseId), "-n", `${SUITE}-proof`, "-D", dir]); } catch { continue; }
      const file = readdirSync(dir).find((f) => f.endsWith(".json"));
      if (!file) continue;
      const proof = JSON.parse(readFileSync(join(dir, file), "utf8"));
      if (proof.fingerprint === fp && proof.site === site) { skip = true; console.error(`proof: run ${r.databaseId} (${r.headSha.slice(0, 7)}) passed ${SUITE} checks on these inputs (site ${site})`); break; }
    }
    if (!skip) console.error(`proof: no earlier passing run has these ${SUITE} inputs; the checks run`);
  } catch (e) {
    skip = false;
    console.error(`proof: ${String(e.message ?? e).split("\n")[0]}; the ${SUITE} checks run`);
  }
  console.log(`fingerprint=${fp}\nsite=${site}\nskip=${skip}`);
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split("/").pop())) {
  if (process.argv[2] === "fingerprint") console.log(fingerprint(process.argv[3] ?? "HEAD"));
  else await main();
}
