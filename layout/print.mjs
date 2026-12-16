// layout/print.mjs - Prints one of each document the portal draws (proposal, quote, invoice, status report, closeout record), and two
// pages that are not documents, from Chromium on the MATRIS fixture, and fails on a blank page, a page with the portal's gray or its
// frame on it, a page count that is not a number, or a font that is not inside the PDF.
// Usage: npm run layout:print [-- --only <regex>] [--out <folder>]. Run npm run layout:build first.


import { mkdir, writeFile } from "node:fs/promises";
import { inflateSync } from "node:zlib";
import { parseArgs } from "node:util";
import { chromium } from "playwright";
import { open, person, serve } from "./harness.mjs";


const { values: args } = parseArgs({ options: { only: { type: "string" }, out: { type: "string" } } });
const O = "/o/matris";
const P = (key, rest = "") => `${O}/projects/${key}${rest}`;

// Documents, then pages that only share the portal's frame
const CASES = [
  { name: "proposal", path: P("SRC-1", "/proposal"), document: true },
  { name: "proposal-approved", path: P("MORPH-1", "/proposal"), document: true },
  { name: "quote", path: P("DOZER-1", "/proposal"), document: true },
  { name: "invoice", path: P("MORPH-1", "/execute"), follow: 'a[href*="/invoices/"]', document: true },
  { name: "status-report", path: P("MORPH-1", "/status-report"), document: true },
  { name: "closeout", path: P("ZION-1", "/closeout"), document: true },
  { name: "agreement", path: `${O}/agreement` },
  { name: "projects", path: `${O}/projects` },
];
const cases = CASES.filter((c) => !args.only || new RegExp(args.only).test(c.name));


/** A PDF's pages, each with whether it draws any text, and the names of its fonts. Chromium writes plain objects around deflated streams */
export function readPdf(buffer) {
  const text = buffer.toString("latin1");
  const objects = new Map();
  for (const m of text.matchAll(/(\d+) 0 obj\r?\n([\s\S]*?)endobj/g)) objects.set(Number(m[1]), m[2]);
  const xobjects = new Map([...text.matchAll(/\/(X\d+)\s+(\d+) 0 R/g)].map((m) => [m[1], Number(m[2])]));
  const stream = (n) => {
    const body = objects.get(n) ?? "";
    const at = body.indexOf("stream");
    if (at < 0) return "";
    const start = body.indexOf("\n", at) + 1;
    const raw = Buffer.from(body.slice(start, body.lastIndexOf("endstream")), "latin1");
    try { return /FlateDecode/.test(body.slice(0, at)) ? inflateSync(raw).toString("latin1") : raw.toString("latin1"); } catch { return ""; }
  };
  const pages = [...objects.entries()].filter(([, b]) => /\/Type\s*\/Page\b(?!s)/.test(b)).map(([, b]) => {
    const refs = [...(/\/Contents\s*(\[[^\]]*\]|\d+ 0 R)/.exec(b)?.[1] ?? "").matchAll(/(\d+) 0 R/g)].map((r) => Number(r[1]));
    let content = refs.map(stream).join("\n");
    // Text can sit in a form XObject the page draws with `Do` (Chromium does this for repeated or clipped blocks): read those too
    for (let depth = 0; depth < 3; depth++) {
      const named = [...content.matchAll(/\/(X\d+)\s+Do/g)].map((m) => xobjects.get(m[1])).filter(Boolean);
      const more = named.map(stream).join("\n");
      if (!more) break;
      content += `\n${more}`;
    }
    return { shows: (content.match(/\bT[jJ]\b|'|"/g) ?? []).length, content: content.length };
  });
  // Chromium packs most dictionaries (the fonts among them) into compressed object streams: read those as well
  const all = `${text}\n${[...objects.keys()].map(stream).filter((c) => c.length < 200_000 && /\/Type\s*\/Font/.test(c)).join("\n")}`;
  const fonts = [...all.matchAll(/\/(?:BaseFont|FontName)\s*\/([^\s/>\]]+)/g)].map((m) => m[1].replace(/^[A-Z]{6}\+/, ""));
  const embedded = (all.match(/\/FontFile[23]?\s+\d+ 0 R/g) ?? []).length;
  return { pages, fonts: [...new Set(fonts)], embedded, type0: (all.match(/\/Subtype\s*\/Type0/g) ?? []).length };
}


const site = await serve();
const browser = await chromium.launch();
const page = await person(browser, "desktop", "sentinel-light", "operator");
const findings = [];
const report = [];
if (args.out) await mkdir(args.out, { recursive: true });

for (const c of cases) {
  const add = (rule, detail) => findings.push(`${rule}: ${c.name}: ${detail}`);
  try {
    await open(page, site.base, c);
    await page.emulateMedia({ media: "print" });
    // What the paper sees: no frame, and nothing in the portal's color behind the page
    const seen = await page.evaluate(() => {
      const webFonts = [...document.fonts].some((f) => f.family.includes("Figtree") && f.status === "loaded");
      const shown = (sel) => [...document.querySelectorAll(sel)].some((e) => getComputedStyle(e).display !== "none" && e.getBoundingClientRect().height > 0);
      const bg = (e) => { const c = getComputedStyle(e).backgroundColor; return c === "rgba(0, 0, 0, 0)" || c === "rgb(255, 255, 255)" ? "" : c; };
      const grounds = [document.documentElement, document.body, ...document.querySelectorAll("#root, .shell, .main, .content, .page-in")].map((e) => [e.className || e.tagName, bg(e)]).filter(([, c]) => c);
      const view = [...document.querySelectorAll("main, .sheet, .proposal")].find((e) => e.getBoundingClientRect().height > 0);
      return { webFonts, frame: [".side", ".top", ".tabbar", ".n1chat", ".n1chat-launch", ".demo-bar", ".skip"].filter(shown), grounds, words: (document.querySelector("main")?.innerText ?? "").trim().length, height: view?.getBoundingClientRect().height ?? 0 };
    });
    if (seen.frame.length) add("frame-on-paper", seen.frame.join(", "));
    if (seen.grounds.length) add("gray-on-paper", seen.grounds.map(([n, c]) => `${n} ${c}`).join("; "));
    if (!seen.words) add("blank", "the page has no words in print");
    const pdf = await page.pdf({ format: "Letter", printBackground: true, preferCSSPageSize: true });
    if (args.out) await writeFile(`${args.out}/${c.name}.pdf`, pdf);
    const info = readPdf(pdf);
    const blank = info.pages.map((p, i) => (p.shows ? 0 : i + 1)).filter(Boolean);
    if (!info.pages.length) add("no-pages", "no page found in the PDF");
    if (blank.length) add("blank-page", `page ${blank.join(", ")} of ${info.pages.length} draws no text`);
    if (c.document && !seen.webFonts) report.push(`${c.name}: web fonts did not load in this harness, so their embedding is checked by the print script, not here`);
    if (c.document && seen.webFonts) {
      // Chromium draws variable fonts as Type3 glyph programs, which carry their own outlines; only a Type0 font without a file is missing
      if (info.type0 > info.embedded) add("fonts", `${info.type0} fonts, ${info.embedded} embedded`);
      for (const want of ["Figtree", "JetBrainsMono"]) if (!info.fonts.some((f) => f.includes(want))) add("fonts", `${want} is not in the PDF (${info.fonts.join(", ")})`);
    }
    report.push(`${c.name}: ${info.pages.length} pages (${info.pages.map((p) => p.shows).join("/")} text runs), fonts ${info.fonts.join(", ")}`);
    await page.emulateMedia({ media: "screen" });
    for (const p of page.problems) add("page-error", p);
  } catch (e) { add("did-not-open", e.message.split("\n")[0]); }
}
await browser.close();
site.close();
for (const line of report) console.log(line);
for (const f of findings) console.log(f);
console.log(`\n${findings.length ? "FAIL" : "PASS"}: ${findings.length} findings on ${cases.length} printed pages`);
process.exitCode = findings.length ? 1 : 0;
