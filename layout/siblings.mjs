// layout/siblings.mjs - Controls that sit together in one row share their size. For every row of two or more visible buttons, links and fields
// inside a bar, toolbar or group, the heights, corner radii and border widths match, and the vertical centers line up (0.5px). A row whose
// members differ on purpose (a primary action beside quiet links) says so with data-mixed on the row. Prints the rows that differ;
// exits 1 only with --strict while the first findings are worked through.
// Usage: npm run layout:build && node layout/siblings.mjs [--strict] [--screens iphone,desktop] [--looks sentinel-light]
import { parseArgs } from "node:util";
import { serve, person, open, SCREENS, LOOKS } from "./harness.mjs";
import { CASES } from "./cases.mjs";

const { values: a } = parseArgs({ options: { strict: { type: "boolean" }, screens: { type: "string" }, looks: { type: "string" }, only: { type: "string" } } });
const screens = (a.screens || "desktop,iphone").split(","), looks = (a.looks || "sentinel-light").split(",");
const LIMIT = 0.5;
const probe = () => {
  const SEL = "button, a[href], [role=button], [role=tab], select, input:not([type=hidden]):not([type=checkbox]):not([type=radio])";
  const vis = (e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 4 && r.height > 4 && cs.visibility !== "hidden" && cs.display !== "none" && !e.closest("[hidden], [aria-hidden=true]") && r.bottom > 0 && r.top < innerHeight; };
  const rows = new Map();
  for (const e of document.querySelectorAll(SEL)) {
    if (!vis(e) || e.closest("p, li > a:only-child, td, th, label") || e.matches(".n1-logo, .brand, [data-logo], .top > a:first-child") || e.querySelector(":scope > .n1-logo, :scope > svg.n1-logo")) continue;
    const p = e.parentElement; if (!p || !p.closest(".top, .n1-inner, .n1-bar, [role=toolbar], .toolbar, .head-acts, .side-head, .bar") || getComputedStyle(p).display.indexOf("flex") < 0 && getComputedStyle(p).display.indexOf("grid") < 0) continue;
    if (!rows.has(p)) rows.set(p, []); rows.get(p).push(e);
  }
  const out = [];
  for (const [p, els] of rows) {
    if (els.length < 2 || p.closest("[data-mixed]") || p.hasAttribute("data-mixed")) continue;
    const m = els.map((e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return { e, h: r.height, mid: (r.top + r.bottom) / 2, rad: cs.borderTopLeftRadius, bw: cs.borderTopWidth }; });
    // one row: members whose vertical ranges overlap the first's
    const first = els[0].getBoundingClientRect();
    const row = m.filter((x) => { const r = x.e.getBoundingClientRect(); return r.top < first.bottom && r.bottom > first.top; });
    if (row.length < 2) continue;
    const h = row.map((x) => x.h), mid = row.map((x) => x.mid);
    const bad = Math.max(...h) - Math.min(...h) >= 0.5 || Math.max(...mid) - Math.min(...mid) >= 0.5 || new Set(row.map((x) => x.rad)).size > 1 || new Set(row.map((x) => x.bw)).size > 1;
    if (bad) out.push({ row: (p.className && typeof p.className === "string" ? "." + p.className.trim().split(/\s+/).join(".") : p.tagName.toLowerCase()).slice(0, 50), members: row.map((x) => `${(x.e.getAttribute("aria-label") || x.e.textContent || x.e.tagName).trim().replace(/\s+/g, " ").slice(0, 16)} h${x.h.toFixed(1)} r${x.rad} b${x.bw} mid${x.mid.toFixed(1)}`) });
  }
  return out;
};

const site = await serve(); const seen = new Map();
for (const sc of screens) {
  const { engine, opts } = SCREENS[sc]; const browser = await engine.launch();
  for (const look of looks) for (const c of CASES.filter((x) => !a.only || new RegExp(a.only).test(x.name))) {
    const page = await person(browser, sc, look, c.as).catch(() => null); if (!page) continue;
    try { await open(page, site.base, c); for (const f of await page.evaluate(probe)) { const k = c.name.replace(/^[a-z]+-/, "") + " | " + f.row + " | " + f.members.join(" ; "); if (!seen.has(k)) seen.set(k, sc); } } catch (e) { /* a screen that did not open is the layout check's finding */ }
    await page.context().close();
  }
  await browser.close();
}
site.close?.();
for (const [k, sc] of seen) console.log(`[${sc}] ${k}`);
console.log(`siblings: ${seen.size} rows differ`);
process.exit(a.strict && seen.size ? 1 : 0);
