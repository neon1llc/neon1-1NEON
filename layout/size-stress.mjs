// layout/size-stress.mjs - Opens the main screens at the extreme Controls and Content sizes (50/150, 150/50, 50/50, 150/200, and 100/100 as the
// reference) on a phone and two desktops, under Sentinel and Matrix. Fails when a screen scrolls sideways or pushes a box past the right edge that
// the 100/100 look does not, when a script throws, or when the bar (search, bell, settings) moves between content 50 and 150.
// Usage: npm run layout:size -- [--only <regex>] [--looks sentinel,matrix]   (run npm run layout:build first)

import { parseArgs } from "node:util";
import { chromium } from "playwright";
import { CASES } from "./cases.mjs";
import { open, person, serve } from "./harness.mjs";

const { values: args } = parseArgs({ options: { only: { type: "string" }, themes: { type: "string" } } });
const SHOW = new Set(["operator-home", "operator-projects", "operator-work-list", "operator-work-board", "operator-overview", "operator-plan", "operator-settings", "operator-me", "operator-people", "operator-item-panel", "operator-bell", "operator-palette", "operator-new-project", "viewer-home", "prospect-home"]);
const cases = CASES.filter((c) => (args.only ? new RegExp(args.only).test(c.name) : SHOW.has(c.name)));
const combos = [[50, 150], [150, 50], [50, 50], [150, 150], [100, 100]];
const windows = [[375, 812, true], [1440, 900, false], [1920, 1080, false]];
const themes = (args.themes || "sentinel,matrix").split(",");
const BAR = ".search-btn, .bell-btn, [data-n1-settings-open], .n1-logo";

const site = await serve();
const browser = await chromium.launch();
const out = [];
for (const [w, h, touch] of windows) for (const [ctl, con] of combos) for (const theme of themes) {
  const look = `${theme}-dark`;
  const code = `${theme}.dark.${String(ctl).padStart(3, "0")}.f${con === 100 ? "" : ".c" + String(con).padStart(3, "0")}`;
  const people = [...new Set(cases.map((c) => c.as))];
  await Promise.all(people.map(async (who) => {
    const page = await person(browser, { engine: chromium, opts: { viewport: { width: w, height: h }, isMobile: touch, hasTouch: touch }, touch }, look, who);
    await page.context().addCookies([{ name: "n1_look", value: code, url: site.base }]);
    for (const c of cases.filter((x) => x.as === who)) {
      try {
        await open(page, site.base, c);
        const r = await page.evaluate((bar) => {
          const d = document.documentElement, vw = d.clientWidth, bad = [];
          const clipped = (e, vw) => { for (let a = e.parentElement; a && a !== document.documentElement; a = a.parentElement) { const o = getComputedStyle(a).overflowX; if (o !== "visible" && a.getBoundingClientRect().right <= vw + 1) return true; } return false; };
          for (const e of document.querySelectorAll("body *")) {
            const cs = getComputedStyle(e); if (cs.position === "fixed" || cs.display === "none" || cs.visibility === "hidden") continue;
            const b = e.getBoundingClientRect();
            if (b.width && b.right > vw + 1 && !clipped(e, vw) && !e.closest("[hidden],canvas,svg,.sr-only,[aria-hidden=true],.demo-bar")) bad.push(e.tagName + (typeof e.className === "string" && e.className ? "." + e.className.split(" ")[0].slice(0, 24) : ""));
            if (bad.length > 8) break;
          }
          const bars = [...document.querySelectorAll(bar)].map((e) => { const b = e.getBoundingClientRect(); return [e.className?.toString().slice(0, 12), Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)].join(":"); });
          return { over: d.scrollWidth - vw, bad: [...new Set(bad)].slice(0, 6), bars, cu: getComputedStyle(d).getPropertyValue("--content-user").trim(), ku: getComputedStyle(d).getPropertyValue("--ctl-user").trim() };
        }, BAR);
        out.push({ w, ctl, con, name: c.name, theme, ...r, errs: page.problems.splice(0) });
      } catch (e) { out.push({ w, ctl, con, name: c.name, theme, over: 0, bad: [], bars: [], errs: [`did-not-open: ${e.message.split("\n")[0]}`] }); }
    }
    await page.context().close();
  }));
}
await browser.close(); site.close();

const keyOf = (o) => [o.w, o.name, o.theme].join("|");
const ref = new Map(out.filter((o) => o.ctl === 100 && o.con === 100).map((o) => [keyOf(o), o]));
const fresh = out.filter((o) => { const r = ref.get(keyOf(o)); return o.over > (r?.over ?? 0) || o.errs.length || o.bad.some((x) => !(r?.bad ?? []).includes(x)); });
console.log(`size-stress: ${out.length} runs, ${fresh.length} new problems`);
for (const o of fresh.slice(0, 60)) console.log(" ", o.w, `${o.ctl}/${o.con}`, o.name, o.theme, "over", o.over, o.bad.join(","), o.errs.join(";"));
const m = new Map(); for (const o of out) { const k = [o.w, o.ctl, o.name, o.theme].join("|"); (m.get(k) ?? m.set(k, {}).get(k))[o.con] = o; }
let moved = 0;
for (const [k, v] of m) if (v[50] && v[150] && JSON.stringify(v[50].bars) !== JSON.stringify(v[150].bars)) { moved++; console.log("  bar moves", k, "\n    50 :", v[50].bars.join(" "), "\n    150:", v[150].bars.join(" ")); }
process.exit(fresh.length || moved ? 1 : 0);
