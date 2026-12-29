// layout/more-presses.mjs - Presses every row's More button on two long screens again and again in Safari's engine, three pages at
// once as the press check does, and prints the whole reason for any press that fails. A one-off, for this branch only
import { CASES } from "./cases.mjs";
import { open, person, SCREENS, serve } from "./harness.mjs";
const site = await serve(), browser = await SCREENS.iphone.engine.launch(), cases = CASES.filter((c) => /^operator-(files|work-board-long)$/.test(c.name));
const until = Date.now() + Number(process.env.MINUTES ?? 18) * 60e3, slow = [];
let n = 0, failed = 0;
await Promise.all([0, 1, 2].map(async (w) => {
  const page = await person(browser, "iphone", process.env.LOOK ?? "sentinel-light", cases[0].as);
  page.setDefaultTimeout(4000);
  for (let turn = w; Date.now() < until; turn++) {
    const c = cases[turn % cases.length];
    try { await open(page, site.base, c); } catch (e) { console.log("did not open", c.name, e.message.split("\n")[0]); continue; }
    const all = page.locator("button.row-menu-btn"), count = await all.count();
    if (!count) { console.log("no More button on", c.name); continue; }
    const el = all.nth((turn * 7) % count), label = await el.getAttribute("aria-label"), from = Date.now();
    n++;
    try {
      await el.evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
      await el.click({ timeout: 15000 });
      await page.locator(".row-menu-list").first().waitFor({ timeout: 4000 });
    } catch (e) {
      failed++;
      console.log(`FAILED ${c.name} "${label}" after ${Date.now() - from} ms\n${e.message.slice(0, 2500)}`);
      console.log(JSON.stringify(await Promise.race([el.evaluate((b) => { const r = b.getBoundingClientRect(), t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return { box: [r.x, r.y, r.width, r.height], over: t?.outerHTML.slice(0, 200), open: document.querySelectorAll(".row-menu-list").length }; }), new Promise((r) => setTimeout(() => r("the page did not answer in 10 s"), 10000))]).catch((x) => String(x).slice(0, 200))));
    }
    slow.push(Date.now() - from);
  }
}));
slow.sort((a, b) => a - b);
console.log(`${n} presses, ${failed} failed; press time middle ${slow[slow.length >> 1]} ms, slowest five ${slow.slice(-5).join(", ")} ms`);
process.exit(failed ? 1 : 0);
