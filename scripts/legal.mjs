// scripts/legal.mjs - Refresh the portal's legal pages from neon1-corpus, the one Markdown source for
// neon1's policies. The privacy and data policy, the cookie and storage notice, and the terms are
// exported by the corpus's own tools at one pinned ref into apps/web/src/legal, with blocks.json: the
// words of every block the page must show (legal.test.ts). Run it after a policy changes in the corpus,
// then commit the result:
//
//   node scripts/legal.mjs v0.42.0          # a tag, a branch, or a commit of neon1-corpus
//
// All or nothing: nothing is written unless every document is found.


import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";


// --- Inputs ---


// The corpus ref to copy from is required
const ref = process.argv[2];
if (!ref) {
  console.error("Name a neon1-corpus ref: node scripts/legal.mjs v0.42.0");
  process.exit(1);
}
const REPO = "https://github.com/neon1llc/neon1-corpus";
const out = join(dirname(fileURLToPath(import.meta.url)), "../apps/web/src/legal");

// Corpus document -> the portal's file for it
const DOCS = {
  "policy-privacy-1neon": "privacy-policy.md",
  "policy-cookies": "cookie-notice.md",
  "policy-terms": "terms-of-use.md",
};


// The export writes the summary box as a bold label and a list; the page draws it as a box under that label
const BOX = /^\*\*(.+)\*\*\n\n((?:- .*\n)+)/;


// The words of each block in the export's HTML, in reading order
const ENTITIES = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'", "&#x27;": "'", "&nbsp;": " " };
const BLOCK_TAGS = /<\/?(?:h[1-6]|p|ul|ol|li|table|thead|tbody|tr|th|td|pre|blockquote|div|aside|figure|figcaption|br|hr)\b[^>]*>/;
const blocksOf = (html) => html
  .replace(/<img [^>]*?alt="([^"]*)"[^>]*>/g, "<p>$1</p>")
  .split(BLOCK_TAGS)
  .map((part) => part.replace(/<[^>]+>/g, "").replace(/&#?x?\w+;/g, (e) => ENTITIES[e] ?? e).replace(/\s+/g, " ").trim())
  .filter(Boolean);


// --- Export: a shallow copy of the corpus at that ref, exported with its own tools (Node, no dependencies) ---


const dir = mkdtempSync(join(tmpdir(), "corpus-"));
try {
  const git = (...args) => execFileSync("git", args, { cwd: dir, encoding: "utf8" }).trim();
  git("init", "-q");
  git("fetch", "-q", "--depth", "1", REPO, ref);
  git("checkout", "-q", "FETCH_HEAD");
  const commit = git("rev-parse", "--short", "HEAD");
  execFileSync("node", ["tools/export.mjs", "--target", "knowledge"], { cwd: dir, stdio: "ignore" });
  const exported = (file) => readFileSync(join(dir, "dist/knowledge", file), "utf8");
  const manifest = JSON.parse(exported("manifest.json"));

  // --- Convert: the exported Markdown whole, with the corpus's own date under the summary ---
  const blocks = {};
  const pages = Object.entries(DOCS).map(([id, to]) => {
    const entry = manifest.files.find((f) => f.id === id);
    if (!entry) throw new Error(`${id} is not in the corpus export`);
    const text = exported(entry.file);
    if (createHash("sha256").update(text).digest("hex") !== entry.sha256) throw new Error(`${id}: digest mismatch`);
    const doc = JSON.parse(exported(entry.json));
    const { updated } = doc.data;
    if (!updated) throw new Error(`${id} has no updated date`);
    const said = new Date(`${updated}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
    const head = `# ${doc.title}\n\n${doc.summary}\n\n`;
    if (!text.startsWith(head)) throw new Error(`${id}: the export no longer starts with its title and summary`);
    let rest = text.slice(head.length);
    let box = null;
    if (doc.shortHtml?.length) {
      const found = BOX.exec(rest);
      if (!found) throw new Error(`${id}: the export no longer writes its summary box as a label and a list`);
      box = { label: found[1], items: doc.shortHtml.flatMap(blocksOf) };
      rest = `> [!summary] ${found[1]}\n${found[2].replace(/^/gm, "> ").replace(/> $/, "")}${rest.slice(found[0].length)}`;
    }
    blocks[to] = { box, text: [doc.title, doc.summary, ...(box ? [box.label, ...box.items] : []), ...blocksOf(doc.html)] };
    return [to, `${head}*Last updated ${said}.*\n\n${rest}`];
  });

  // --- Write, only once every page converted ---
  for (const [to, body] of pages) writeFileSync(join(out, to), body);
  writeFileSync(join(out, "blocks.json"), `${JSON.stringify(blocks, null, 1)}\n`);
  console.log(`legal pages from neon1-corpus ${ref} (${commit}): ${pages.map(([to]) => to).join(", ")}`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
