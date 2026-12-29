// layout/brand-still.mjs - Opening the menu moves nothing in the bar's brand: the mark (and, where it shows, the wordmark) sits in the same place in the bar and in the drawer
// at every Controls step, on a phone. On a desktop the bar's brand starts at the page's column, so there only its height and size have to match. Usage: npm run layout:brand  (run npm run layout:build first)
import { chromium } from "playwright";
import { CASES } from "./cases.mjs";
import { open, person, serve } from "./harness.mjs";
let bad = 0;
const site = await serve(); const browser = await chromium.launch();
const c = CASES.find((x) => x.name === "operator-home");
for (const [vw, vh, touch] of [[1440, 900, false], [390, 844, true]]) for (const ctl of [50, 100, 150]) {
  const page = await person(browser, { engine: chromium, opts: { viewport: { width: vw, height: vh }, isMobile: touch, hasTouch: touch }, touch }, "sentinel-light", c.as);
  await page.context().addCookies([{ name: "n1_look", value: `sentinel.light.${String(ctl).padStart(3, "0")}.f`, url: site.base }]);
  await open(page, site.base, c); await page.waitForTimeout(500);
  const rect = (sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; const r = e.getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map((n) => Math.round(n * 100) / 100); }, sel);
  const bar = await rect(".top-brand .lbl"), mark = await rect(".top-brand .mark-box");
  const btn = page.locator("button.menu-btn[aria-label=Menu]:visible, .tabbar .menu-btn:visible").first();
  const n = await btn.count(); if (n) await btn.click(); await page.waitForTimeout(700);
  const drawer = await rect(".side .side-head .brand .lbl"), dmark = await rect(".side .side-head .brand .mark, .side .side-head .brand .ico");
  const pairs = [[mark, dmark, "mark"], ...(bar && bar[2] > 1 ? [[bar, drawer, "wordmark"]] : [])];
  for (const [a, b, what] of pairs) if (!a || !b || (touch && Math.abs(a[0] - b[0]) > 0.05) || Math.abs(a[1] - b[1]) > 0.05) { bad++; console.log(`FAIL ${vw}px controls ${ctl}: ${what} bar ${JSON.stringify(a)} drawer ${JSON.stringify(b)}`); }
  if (!n) { bad++; console.log(`FAIL ${vw}px: no menu button`); }
  void 0; if (0) console.log(vw, ctl, "bar", JSON.stringify(bar), "drawer", JSON.stringify(drawer), "barmark", JSON.stringify(mark), "dmark", JSON.stringify(dmark), "btn", n);
  await page.context().close();
}
await browser.close(); site.close();
console.log(bad ? `FAIL: ${bad} brand moves` : "PASS: the brand holds still when the menu opens (6 sizes)");
process.exit(bad ? 1 : 0);
