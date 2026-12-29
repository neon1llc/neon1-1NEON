// scripts/trin-help.mjs - Refresh the how-to pieces Trin can find: the 1NEON guide, the 1NEON FAQ, and how accounts work, from the
// portal bundle of neon1-corpus at one pinned ref, cut at their headings and written to apps/api/src/trin/help.json, which the API bundles. Run it after the guide changes:
//
//   node scripts/trin-help.mjs v0.24.0      # a tag, a branch, or a commit of neon1-corpus
//
// All or nothing: the file is written only after every document checks out against its digest.


import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";


// The corpus ref to export from is required
const ref = process.argv[2];
if (!ref) {
  console.error("Name a neon1-corpus ref: node scripts/trin-help.mjs v0.24.0");
  process.exit(1);
}
const REPO = "https://github.com/neon1llc/neon1-corpus";
const out = join(dirname(fileURLToPath(import.meta.url)), "../apps/api/src/trin/help.json");

// A shallow copy of the corpus at that ref, exported with its own tools (Node, no dependencies)
const dir = mkdtempSync(join(tmpdir(), "corpus-"));
try {
  const git = (...args) => execFileSync("git", args, { cwd: dir, encoding: "utf8" }).trim();
  git("init", "-q");
  git("fetch", "-q", "--depth", "1", REPO, ref);
  git("checkout", "-q", "FETCH_HEAD");
  const commit = git("rev-parse", "HEAD");
  execFileSync("node", ["tools/export.mjs", "--target", "portal"], { cwd: dir, stdio: "ignore" });
  const bundle = JSON.parse(readFileSync(join(dir, "dist/portal/bundle.json"), "utf8"));

  // Every document must match its digest
  const HOWTO = ["1neon-guide-overview", "1neon-guide-projects", "1neon-guide-pages", "1neon-guide-account", "guides-free-accounts", "faq-1neon-help", "faq-working-with-neon1", "company-process"];
  const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const pieces = [];
  for (const f of bundle.files) {
    if (createHash("sha256").update(f.text).digest("hex") !== f.sha256) throw new Error(`${f.id}: digest mismatch`);
    if (!HOWTO.includes(f.id)) continue;
    const faq = f.type === "faq";
    // Where the document reads on the knowledge center: its folder and file name, as the site builds them
    const [, folder, file] = /^corpus\/([^/]+)\/([^/]+)\.md$/.exec(f.source) ?? [];
    // The 1NEON guide isn't published there, so its pieces point to the help page, which is
    const page = folder === "1neon" ? "/1NEON/faqs" : `https://neon1.tech/knowledge/${folder}/${file}/`;
    // One piece for each "## " part, and for the 1NEON FAQ each "### " question, which has its own page in 1NEON
    let topic = f.title;
    for (const part of f.text.split(/^(?=##+ )/m)) {
      const m = /^(##+) (.*)\n/.exec(part);
      if (!m) continue;
      const text = part.slice(m[0].length).trim();
      if (m[1] === "##" && !faq) topic = m[2];
      if (!text) continue;
      pieces.push(faq && m[1] === "###"
        ? { title: `1NEON help: ${m[2]}`, href: f.id === "faq-1neon-help" ? `/1NEON/faqs#${slug(m[2])}` : `${page}#${slug(m[2])}`, text: `${m[2]}\n${text}` }
        : faq ? { title: `1NEON help: ${m[2]}`, href: page, text: `${m[2]}\n${text}` }
        : { title: `${f.title.replace(/^1NEON guide: /, "1NEON guide: ")} — ${m[2]}`, href: folder === "1neon" ? page : `${page}#${slug(m[2])}`, text: `${m[2]}\n${text}` });
    }
  }
  if (!pieces.some((p) => p.href.startsWith("/1NEON/faqs#"))) throw new Error("no FAQ pieces");
  const chars = pieces.reduce((n, p) => n + p.text.length, 0);
  writeFileSync(out, `${JSON.stringify({ ref, commit, digest: bundle.digest, chars, pieces }, null, 1)}\n`);
  console.log(`trin help: ${pieces.length} pieces, ${chars} characters, neon1-corpus ${ref} (${commit.slice(0, 7)})`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
