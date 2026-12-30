// scripts/corpus.mjs - Reads neon1-corpus at one pinned ref, for the scripts that copy from it (legal.mjs and
// trin-help.mjs): a shallow copy of that ref, exported with the corpus's own tools (Node, no dependencies),
// and removed when the caller is done.

import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";


const REPO = "https://github.com/neon1llc/neon1-corpus";


/** The ref named on the command line; without one, says how to run `script` and stops */
export function namedRef(script, example) {
  const ref = process.argv[2];
  if (!ref) {
    console.error(`Name a neon1-corpus ref: node scripts/${script} ${example}`);
    process.exit(1);
  }
  return ref;
}


/** Export `target` at `ref` and hand `read` the commit and a reader of files under dist/<target> */
export function fromCorpus(ref, target, read) {
  const dir = mkdtempSync(join(tmpdir(), "corpus-"));
  try {
    const git = (...args) => execFileSync("git", args, { cwd: dir, encoding: "utf8" }).trim();
    git("init", "-q");
    git("fetch", "-q", "--depth", "1", REPO, ref);
    git("checkout", "-q", "FETCH_HEAD");
    const commit = git("rev-parse", "HEAD");
    execFileSync("node", ["tools/export.mjs", "--target", target], { cwd: dir, stdio: "ignore" });
    read(commit, (file) => readFileSync(join(dir, "dist", target, file), "utf8"));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
