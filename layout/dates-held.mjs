// layout/dates-held.mjs - Pictures and checks of Have the dates held? on the preview build. Usage: node layout/dates-held.mjs [folder]
import { mkdirSync } from "node:fs";
import { chromium } from "playwright";
import { open, person, serve } from "./harness.mjs";
const out = process.argv[2]; if (out) mkdirSync(out, { recursive: true });
const site = await serve(), browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
let bad = 0;
const win = (width, extra = {}) => ({ opts: { viewport: { width, height: 844 }, deviceScaleFactor: 2, ...extra }, touch: width < 700 });
for (const [name, width, look] of [["phone", 390, "sentinel-light"], ["small", 320, "matrix-dark"], ["wide", 1440, "sentinel-light"], ["dark", 1440, "matrix-dark"], ["tablet", 820, "sentinel-dark"]]) {
  const page = await person(browser, win(width), look, process.env.WHO ?? "editor");
  await open(page, site.base, { name, path: "/o/matris/projects/MORPH-1/overview" });
  const card = page.locator("#card-dates");
  if (!await card.count()) { console.log("no card", name, (await page.locator("main").innerText().catch(() => "?")).slice(0, 200)); bad++; continue; }
  const spill = await card.evaluate((el) => { const e = el.getBoundingClientRect(); return [...el.querySelectorAll("*")].filter((x) => { const r = x.getBoundingClientRect(); return r.width && (r.right > e.right + .5 || r.left < e.left - .5); }).map((x) => x.className || x.tagName); });
  if (spill.length || page.problems.length) { bad++; console.log("FAIL", name, spill, page.problems); }
  if (out) await card.screenshot({ path: `${out}/${name}.png` });
  if (name === "phone") console.log(await card.innerText());
  await page.context().close();
}
await browser.close(); site.close(); console.log(bad ? `${bad} failed` : "dates held: passed"); process.exit(bad ? 1 : 0);
