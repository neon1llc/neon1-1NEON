// layout/motion.mjs - Things that should hold still do, while something opens and closes. Per-frame boxes of the top bar, its controls, the tab bar
// and Neo's launcher through a phone menu open and close; none moves or resizes by 0.5px or more (the panel's own slide is the designed motion).
// Usage: npm run layout:build && node layout/motion.mjs [--screens iphone,phone] [--looks sentinel-light]
import { parseArgs } from "node:util";
import { serve, person, open, SCREENS } from "./harness.mjs";
import { CASES } from "./cases.mjs";
const { values: a } = parseArgs({ options: { screens: { type: "string" }, looks: { type: "string" } } });
const screens = (a.screens || "iphone,phone").split(","), looks = (a.looks || "sentinel-light,matrix-dark").split(",");
const WATCH = { side: ".side", topbar: ".top", logo: ".top a:first-child", tabbar: ".tabbar", launcher: ".n1chat-launch", "top-controls": ".top .head-acts, .top .top-acts" };
const site = await serve(); const bad = []; let n = 0;
for (const sc of screens) { const b = await SCREENS[sc].engine.launch();
  for (const look of looks) {
    const c = CASES.find((x) => x.name === "operator-clients");
    const page = await person(b, sc, look, c.as); await open(page, site.base, c);
    await page.evaluate((W) => { window.__f = []; const rec = () => { const o = {}; for (const k in W) { const e = document.querySelector(W[k]); if (e) { const r = e.getBoundingClientRect(); o[k] = [r.left, r.top, r.width, r.height]; } } window.__f.push(o); requestAnimationFrame(rec); }; rec(); }, WATCH);
    const menu = page.getByRole("link", { name: "Menu" }).or(page.getByRole("button", { name: "Menu" })).first();
    await menu.click(); await page.waitForTimeout(900);
    await page.keyboard.press("Escape"); await page.waitForTimeout(900);
    const f = await page.evaluate(() => window.__f);
    for (const k in WATCH) { if (k === "side") { const v = f.map((x) => x.side).filter(Boolean); const mv = v.length ? Math.max(...v.map((q) => q[0] + q[2])) - Math.min(...v.map((q) => q[0] + q[2])) + Math.max(...v.map((q) => q[1])) - Math.min(...v.map((q) => q[1])) : 0; n++; if (mv < 20) bad.push(`[${sc} ${look}] the menu did not open (the check proves nothing here)`); continue; } const v = f.map((x) => x[k]).filter(Boolean); if (!v.length) continue; n++;
      const sp = [0, 1, 2, 3].map((i) => Math.max(...v.map((q) => q[i])) - Math.min(...v.map((q) => q[i])));
      if (Math.max(...sp) >= 0.5) bad.push(`[${sc} ${look}] ${k} moved/resized ${sp.map((x) => x.toFixed(2)).join("/")} (x/y/w/h) through a menu open and close`); }
    await page.context().close(); }
  await b.close(); }
site.close?.();
console.log(bad.length ? `motion: ${bad.length} of ${n}\n  ${bad.join("\n  ")}` : `motion: ${n} held`);
process.exit(bad.length ? 1 : 0);
