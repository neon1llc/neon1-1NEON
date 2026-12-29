// scripts/help.mjs - Refresh the portal's help from neon1-corpus, the one source for its words: the
// public FAQs (apps/web/src/help/faqs.md) and the help behind ? on every page
// (apps/web/src/help/guides.json). Run it after either changes in the corpus, then commit the result:
//
//   node scripts/help.mjs content-clean     # a tag, a branch, or a commit of neon1-corpus
//
// All or nothing: nothing is written unless both convert.

import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// The corpus ref to copy from is required
const ref = process.argv[2];
if (!ref) {
  console.error("Name a neon1-corpus ref: node scripts/help.mjs v0.55.0");
  process.exit(1);
}
const REPO = "https://github.com/neon1llc/neon1-corpus";
const out = join(dirname(fileURLToPath(import.meta.url)), "../apps/web/src/help");

// Corpus pages the FAQs link to by file, as the portal's own pages
const PAGES = { "../policies/terms.md": "/1NEON/terms", "../policies/privacy.md": "/1NEON/privacy", "../policies/cookies.md": "/1NEON/cookies" };

/** The FAQs: the export's title and body, links to neon1.tech made links within the site. The page has its own heading
 * and intro, so the export's summary and summary box, which would say it twice, are left out */
function faqs(text, { title, summary, shortHtml }) {
  const head = `# ${title}\n\n${summary}\n\n`;
  if (!text.startsWith(head)) throw new Error("the FAQs: the export no longer starts with its title and summary");
  let rest = text.slice(head.length);
  if (shortHtml?.length) {
    const box = /^\*\*.+\*\*\n\n(?:- .*\n)+\n/.exec(rest);
    if (!box) throw new Error("the FAQs: the export no longer writes its summary box as a label and a list");
    rest = rest.slice(box[0].length);
  }
  const md = `# ${title}\n\n${rest}`.replace(/\]\(https:\/\/neon1\.tech\//g, "](/").replace(/\]\((\.\.\/[^)#]+)(#[^)]*)?\)/g, (all, file, hash = "") => {
    if (!PAGES[file]) throw new Error(`the FAQs link to ${file}, which has no page in the portal`);
    return `](${PAGES[file]}${hash})`;
  });
  if (!/^## /m.test(md)) throw new Error("the FAQs have no sections");
  return md;
}

/** Page help: a section per page with its key, purpose, how-tos, tour, and what differs on a free account */
function guides(text) {
  const pages = {}, free = {};
  for (const part of text.split(/^## /m).slice(1)) {
    const [head, ...subs] = part.split(/^### /m);
    const lines = head.trim().split("\n");
    const title = lines[0].trim();
    const key = /^Page: `([a-z]+)`$/m.exec(head)?.[1];
    if (!key) throw new Error(`${title} names no page`);
    const bullets = (s) => s.split("\n").filter((l) => l.startsWith("- ")).map((l) => l.slice(2).trim());
    const prose = (s) => s.split("\n").slice(1).map((l) => l.trim()).filter((l) => l && !l.startsWith("- ") && !l.startsWith("Page: ")).join(" ");
    const purpose = prose(head);
    if (!purpose || !bullets(head).length) throw new Error(`${title} needs a purpose and at least one how-to`);
    const tour = [];
    for (const sub of subs) {
      const name = sub.split("\n")[0].trim();
      if (name === "Tour") {
        for (const b of bullets(sub)) {
          const m = /^\*\*(.+?)\*\* `([^`]+)`(?: `([^`]+)`)?: (.+)$/.exec(b);
          if (!m) throw new Error(`${title}: a tour line doesn't read as "**Title** \`part\`: text"`);
          tour.push({ at: m[2], title: m[1], text: m[4], ...(m[3] ? { also: m[3] } : {}) });
        }
      } else if (name === "On a free account") {
        const p = prose(sub);
        free[key] = { ...(p ? { purpose: p } : {}), howto: bullets(sub) };
      } else throw new Error(`${title}: no such part as ${name}`);
    }
    if (pages[key]) throw new Error(`two sections for ${key}`);
    pages[key] = { title, purpose, howto: bullets(head), tour };
  }
  if (!Object.keys(pages).length) throw new Error("page help has no pages");
  return { pages, free };
}

// Export the corpus at the ref in a temporary folder, then convert its help documents
const dir = mkdtempSync(join(tmpdir(), "corpus-"));
try {
  const git = (...args) => execFileSync("git", args, { cwd: dir, encoding: "utf8" }).trim();
  git("init", "-q");
  git("fetch", "-q", "--depth", "1", REPO, ref);
  git("checkout", "-q", "FETCH_HEAD");
  const commit = git("rev-parse", "--short", "HEAD");
  execFileSync("node", ["tools/export.mjs", "--target", "portal"], { cwd: dir, stdio: "ignore" });
  const exported = (file) => readFileSync(join(dir, "dist/portal", file), "utf8");
  const manifest = JSON.parse(exported("manifest.json"));
  const document = (id) => {
    const entry = manifest.files.find((f) => f.id === id);
    if (!entry) throw new Error(`${id} is not in the corpus export`);
    return { text: exported(entry.file), data: JSON.parse(exported(entry.json)) };
  };
  const faq = document("faq-1neon-help");
  const md = faqs(faq.text, { ...faq.data.data, shortHtml: faq.data.shortHtml });
  const help = guides(document("1neon-page-help").text);
  writeFileSync(join(out, "faqs.md"), md);
  writeFileSync(join(out, "guides.json"), `${JSON.stringify(help, null, 1)}\n`);
  console.log(`help from neon1-corpus ${ref} (${commit}): FAQs, and page help for ${Object.keys(help.pages).length} pages`);
} finally {
  rmSync(dir, { recursive: true, force: true });
}
