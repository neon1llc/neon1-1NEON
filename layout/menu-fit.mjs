// layout/menu-fit.mjs - The open menu holds its whole top row (mark, name, Sign out, Settings, light or dark) at every Controls size.
// The menu's width follows Controls and it clips what passes its edge, so a control there with a fixed size is cut off without any
// sideways scrolling for another check to see. Opens the menu in each window, steps Controls from 50 to 150, and measures the row,
// at rest and with Sign out opened to its name, and presses each control's middle. Usage: npm run layout:menu  (run npm run layout:build first)

import { parseArgs } from "node:util";
import { chromium } from "playwright";
import { CASES } from "./cases.mjs";
import { open, person, serve } from "./harness.mjs";

const { values: args } = parseArgs({ options: { verbose: { type: "boolean" } } });
const SIZES = [50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150];
// Width, height, touch: phones, a window zoomed to a tablet's width, and each step of the desktop size
const WINDOWS = [[320, 568, true], [360, 780, true], [390, 844, true], [820, 1100, true], [600, 800, false], [900, 700, false], [1100, 800, false], [1260, 760, false], [1440, 900, false], [1700, 950, false], [1920, 1080, false]];
const home = CASES.find((c) => c.name === "operator-home");

const site = await serve();
const browser = await chromium.launch();
const fails = [];
await Promise.all(WINDOWS.map(async ([width, height, touch]) => {
  const page = await person(browser, { opts: { viewport: { width, height }, isMobile: touch, hasTouch: touch }, touch }, "sentinel-light", home.as);
  // Sign out closes itself after four seconds; here it stays open while every size is measured
  await page.addInitScript(() => { const later = window.setTimeout; window.setTimeout = (fn, ms, ...rest) => (ms === 4000 ? 0 : later(fn, ms, ...rest)); });
  await open(page, site.base, home);
  await page.locator(".menu-btn:visible").first().click();
  await page.locator(".side.open .head-acts").waitFor();
  for (const armed of [false, true]) {
    for (const size of SIZES) {
      const row = await page.evaluate(async ([k, armed]) => {
        document.documentElement.style.setProperty("--ctl-user", String(k));
        document.documentElement.setAttribute("data-ctl-scale", String(Math.round(k * 100)));
        if (armed && !document.querySelector(".sign-out.armed")) document.querySelector(".side-head .sign-out").click();
        // Widths ease to their new size: finish every transition before measuring
        await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
        for (const a of document.getAnimations()) try { a.finish(); } catch { /* an endless one has no end */ }
        const side = document.querySelector(".side.open");
        const box = (e) => { const b = e.getBoundingClientRect(); return { x: b.left, right: b.right, w: b.width, h: b.height }; };
        const parts = [".brand .ico", ".brand .lbl", ".sign-out", ".head-settings", ".menu-theme-switch"].filter((s) => side.querySelector(`.side-head ${s}`).checkVisibility()).map((s) => ({ s, ...box(side.querySelector(`.side-head ${s}`)) }));
        // What a press in the middle of each control lands on
        const missed = [".sign-out", ".head-settings", ".menu-theme-switch"].filter((s) => { const e = side.querySelector(`.side-head ${s}`), b = box(e); return !e.contains(document.elementFromPoint((b.x + b.right) / 2, e.getBoundingClientRect().top + b.h / 2)); });
        return { missed, edge: Math.min(side.getBoundingClientRect().left + side.clientWidth, innerWidth), side: box(side).w, open: !!side.querySelector(".sign-out.armed"), parts };
      }, [size / 100, armed]);
      const at = `${width}px Controls ${size}${armed ? " Sign out open" : ""}`;
      if (row.open !== armed) fails.push(`${at}: Sign out is ${row.open ? "open" : "closed"}`);
      for (const s of row.missed) fails.push(`${at}: a press on ${s} lands on something else`);
      const over = row.parts.at(-1).right - row.edge;
      if (over > 0) fails.push(`${at}: the row runs ${over.toFixed(1)}px past the menu's edge`);
      row.parts.slice(1).forEach((p, i) => { const gap = p.x - row.parts[i].right; if (gap < 1) fails.push(`${at}: ${p.s} touches ${row.parts[i].s} (${gap.toFixed(1)}px)`); });
      if (args.verbose) console.log(at, `menu ${row.side.toFixed(0)}, room ${(-over).toFixed(1)}`, row.parts.map((p) => `${p.s} ${p.w.toFixed(1)}x${p.h.toFixed(1)}`).join(", "));
    }
  }
  await page.context().close();
}));
await browser.close(); site.close();
for (const f of fails) console.log(f);
console.log(`\n${fails.length ? "FAIL" : "PASS"}: ${fails.length} findings, ${WINDOWS.length} windows, ${SIZES.length} sizes`);
process.exit(fails.length ? 1 : 0);
