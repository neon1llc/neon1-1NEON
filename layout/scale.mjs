// layout/scale.mjs - The Controls and Content sizes each move only what they should. Every screen opens at controls 50/100/150 and content 50/100/150, and the
// elements of each kind are measured: a control (bar, rail, menu row, tab, button, field) changes height and text size with Controls and holds still with
// Content; a piece of content (heading, text under it, a card, an opened card, a table cell, a list) changes text size with Content and holds still with Controls.
// docs/DESIGN.md "Controls and content: one classification" is the list. Usage: npm run layout:scale -- [--only <regex>]  (run npm run layout:build first)

import { parseArgs } from "node:util";
import { chromium } from "playwright";
import { CASES } from "./cases.mjs";
import { open, person, serve } from "./harness.mjs";

const { values: args } = parseArgs({ options: { only: { type: "string" } } });
const NAMES = ["operator-home", "operator-projects", "operator-work-list", "operator-plan", "operator-overview", "operator-people", "operator-settings", "operator-files", "operator-item-panel", "operator-bell", "operator-palette", "operator-new-project"];
const cases = CASES.filter((c) => (args.only ? new RegExp(args.only).test(c.name) : NAMES.includes(c.name)));
// kind -> selectors (first visible match each); "box" is height, "text" is font-size
const CONTROLS = { ".top": "box", ".side .nav a": "box+text", ".top .search-btn": "box", ".top .bell-btn": "box", ".side .nav a": "box+text", "main .btn": "box+text", "main input[type=text], main input[type=search], main input:not([type])": "box+text", "main select": "box+text", ".tabs a": "text", ".menu a, .menu button, [role=menuitem]": "box+text", ".palette input": "box+text", ".bell-list button, .item-panel .btn, dialog .btn": "box+text" };
const CONTENT = ["main h1", "main h2", "main h3", "main p", "main .helper", "main .card", "main .card p", "main td", "main li", ".item-panel h2", ".item-panel p", ".item-panel .helper", ".item-panel li", ".bell-list li", ".bell-list p", ".palette [cmdk-item]", "dialog p", "dialog li"];
const STATES = [[100, 100], [50, 100], [150, 100], [100, 50], [100, 150]];

const site = await serve();
const browser = await chromium.launch();
const fails = [];
const seenKinds = new Set();
for (const c of cases) {
  const read = {}; let picks = {};
  for (const [ctl, con] of STATES) {
    const page = await person(browser, { engine: chromium, opts: { viewport: { width: 1440, height: 900 } }, touch: false }, "sentinel-light", c.as);
    await page.context().addCookies([{ name: "n1_look", value: `sentinel.light.${String(ctl).padStart(3, "0")}.f${con === 100 ? "" : ".c" + String(con).padStart(3, "0")}`, url: site.base }]);
    try { await open(page, site.base, c); } catch (e) { fails.push(`${c.name}: did not open (${e.message.split("\n")[0]})`); await page.context().close(); continue; }
    // Keep measuring the same match; a hidden match is absent from that state's comparison
    if (ctl === 100 && con === 100) picks = await page.evaluate(([controls, content]) => {
      const vis = (e) => { const b = e.getBoundingClientRect(); return b.width > 4 && b.height > 4 && e.checkVisibility(); };
      const out = {};
      for (const sel of [...Object.keys(controls), ...content]) { const all = [...document.querySelectorAll(sel)]; const i = all.findIndex(vis); if (i >= 0) out[sel] = i; }
      return out;
    }, [CONTROLS, CONTENT]);
    read[`${ctl}/${con}`] = await page.evaluate(([controls, content, picks]) => {
      const out = {};
      const pick = (sel) => { const e = sel in picks ? document.querySelectorAll(sel)[picks[sel]] : null; if (!e) return null; const b = e.getBoundingClientRect(); return b.width > 4 && b.height > 4 && e.checkVisibility() ? e : null; };
      for (const sel of Object.keys(controls)) { const e = pick(sel); if (e) { const b = e.getBoundingClientRect(); out[`C ${sel}`] = { h: Math.round(b.height * 10) / 10, fs: parseFloat(getComputedStyle(e).fontSize) }; } }
      for (const sel of content) { const e = pick(sel); if (e) out[`T ${sel}`] = { fs: parseFloat(getComputedStyle(e).fontSize) }; }
      return out;
    }, [CONTROLS, CONTENT, picks]);
    await page.context().close();
  }
  const base = read["100/100"]; if (!base) continue;
  for (const key of Object.keys(base)) {
    const at = (s) => read[s]?.[key]; seenKinds.add(key);
    const [kind, sel] = [key[0], key.slice(2)];
    const dir = (a, b, f) => (at(a) && at(b) ? at(b)[f] - at(a)[f] : null);
    if (kind === "C") {
      const how = CONTROLS[sel], dBox = dir("50/100", "150/100", "h"), dTxt = dir("50/100", "150/100", "fs");
      if (how.includes("box") && dBox !== null && dBox < 2) fails.push(`${c.name}: control ${sel} does not grow with Controls (50 -> 150 height ${at("50/100").h} -> ${at("150/100").h})`);
      if (how.includes("text") && dTxt !== null && dTxt < 0.5) fails.push(`${c.name}: control text ${sel} does not grow with Controls (${at("50/100").fs} -> ${at("150/100").fs}px)`);
      for (const f of ["h", "fs"]) { const d = dir("100/50", "100/150", f); if (d !== null && Math.abs(d) > 0.5 && !(how === "text" && f === "h") ) fails.push(`${c.name}: control ${sel} changes with Content (${f} ${at("100/50")[f]} -> ${at("100/150")[f]})`); }
    } else {
      const d = dir("100/50", "100/150", "fs"); if (d !== null && d < 1) fails.push(`${c.name}: content ${sel} does not grow with Content (${at("100/50").fs} -> ${at("100/150").fs}px)`);
      const k = dir("50/100", "150/100", "fs"); if (k !== null && Math.abs(k) > 0.5) fails.push(`${c.name}: content ${sel} changes with Controls (${at("50/100").fs} -> ${at("150/100").fs}px)`);
    }
  }
}
await browser.close(); site.close();
const all = [...new Set(fails)];
for (const f of all) console.log(f);
console.log(`\n${all.length ? "FAIL" : "PASS"}: ${all.length} findings on ${cases.length} screens, ${seenKinds.size} element kinds`);
process.exit(all.length ? 1 : 0);
