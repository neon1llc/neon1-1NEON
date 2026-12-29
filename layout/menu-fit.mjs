// layout/menu-fit.mjs - The open menu's parts line up, and all fit, at every Controls size.
// Every part takes its place from shared lines (app.css, "The menu's columns"). This opens the menu in each window, steps Controls
// from 50 to 150, and measures those lines: the picker and the rows share both edges, with the same space either side; the marks, icons,
// and avatar share one middle, the collapsed rail's; the names share one start; the picker's name and arrow sit as far in as an icon does; and the
// switch and the last row's buttons end as far from the right edge as the 1NEON mark starts from the left. It does so again with Sign out
// and with Preferences opened to its name, checks nothing is cut or covered and that a menu which scrolls ends in the middle of a row, and presses each control's middle.
// Usage: npm run layout:menu  (run npm run layout:build first)

import { parseArgs } from "node:util";
import { chromium } from "playwright";
import { CASES } from "./cases.mjs";
import { open, person, serve } from "./harness.mjs";

const { values: args } = parseArgs({ options: { verbose: { type: "boolean" } } });
const SIZES = [50, 60, 70, 80, 90, 100, 110, 120, 130, 140, 150];
// Width, height, touch: phones, a window zoomed to a tablet's width, a short window, and each step of the desktop size
const WINDOWS = [[320, 568, true], [360, 780, true], [390, 844, true], [820, 1100, true], [600, 800, false], [900, 700, false], [1100, 800, false], [1260, 760, false], [1440, 900, false], [1700, 950, false], [1920, 1080, false]];
const NEAR = 0.6; // a browser places a box on its own fraction of a pixel, and a drawn line on a whole one
const home = CASES.find((c) => c.name === "operator-home");

/** In the page: set one Controls size and which button is open, let every movement finish, and measure */
const measure = async ([k, armed]) => {
  const root = document.documentElement;
  root.style.setProperty("--ctl-user", String(k));
  root.setAttribute("data-ctl-scale", String(Math.round(k * 100)));
  const side = document.querySelector(".side.open"), $ = (s) => side.querySelector(s);
  for (const b of side.querySelectorAll(".roll-btn")) if (b.classList.contains("armed") !== b.matches(armed || "none")) b.classList.contains("armed") ? b.blur() : b.click();
  // Three times: the bars and rows ease to their size, then the rows are fitted to the room that leaves
  for (let i = 0; i < 3; i++) {
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
    for (const a of document.getAnimations()) try { a.finish(); } catch { /* an endless one has no end */ }
  }
  const box = (e) => { const b = (typeof e === "string" ? $(e) : e).getBoundingClientRect(); return { x: b.left, right: b.right, mid: (b.left + b.right) / 2, w: b.width, y: b.top, h: b.height }; };
  // Where a name's letters start, not its box
  const text = (e) => { const r = document.createRange(); r.selectNodeContents(typeof e === "string" ? $(e) : e); return r.getBoundingClientRect().left; };
  const left = side.getBoundingClientRect().left, right = Math.min(left + side.clientWidth, innerWidth);
  const rows = [...side.querySelectorAll(".nav :is(a, button):not(.nav .nav a)")].filter((e) => e.checkVisibility() && e.querySelector(".ico"));
  const probe = document.createElement("i"); probe.style.cssText = "position:absolute;width:var(--rail)"; side.append(probe);
  const rail = probe.getBoundingClientRect().width; probe.remove();
  // How much of a row's icon shows where the scrolling area's edge crosses it
  const sc = $(".side-scroll"), edge = sc.getBoundingClientRect().bottom;
  const cut = [...sc.querySelectorAll(".org-full .org, .nav .ico")].filter((e) => e.checkVisibility()).map((e) => box(e)).filter((b) => b.y < edge - 0.5 && b.y + b.h > edge + 0.5).map((b) => (edge - b.y) / b.h)[0];
  const act = [".menu-theme-switch", ".sign-out", ".preferences"];
  return {
    cut, scrolls: sc.scrollHeight > sc.clientHeight + 1, left, right, rail, k: rail / 60, armed: [...side.querySelectorAll(".roll-btn.armed")].length,
    picker: box(".org-full .org"), pickerText: text(".org-full .org .nm"), arrow: box(".org-full .org .arr"),
    rows: rows.map((e) => ({ name: e.textContent.trim(), ...box(e.closest(".who-row") ?? e), ico: box(e.querySelector(".ico")), text: text(e.querySelector(".lbl")), end: box(e.querySelector(".lbl")).right })),
    mark: box(".brand .ico"), brand: text(".brand .lbl"), brandEnd: box(".brand .lbl").right, site: box(".site-mark"), siteName: text(".site-end .lbl"), siteEnd: armed ? box(".site-mark").right : box(".site-end .lbl").right,
    act: act.map((s) => ({ s, ...box(s) })), icons: [".sign-out .roll-icon", ".preferences .roll-icon"].map((s) => box(s)), names: [...side.querySelectorAll(".roll-name")].map((e) => e.scrollWidth - e.clientWidth),
    missed: act.filter((s) => { const b = box(s); return !$(s).contains(document.elementFromPoint(b.mid, b.y + b.h / 2)); }),
  };
};

const site = await serve();
const browser = await chromium.launch();
const fails = [];
await Promise.all(WINDOWS.map(async ([width, height, touch]) => {
  const page = await person(browser, { opts: { viewport: { width, height }, isMobile: touch, hasTouch: touch }, touch }, "sentinel-light", home.as);
  // An opened button closes itself after four seconds; here it stays open while every size is measured
  await page.addInitScript(() => { const later = window.setTimeout; window.setTimeout = (fn, ms, ...rest) => (ms === 4000 ? 0 : later(fn, ms, ...rest)); });
  await open(page, site.base, home);
  await page.locator(".menu-btn:visible").first().click();
  await page.locator(".side.open .foot-acts").waitFor();
  const rest = {};
  for (const armed of ["", ".sign-out", ".preferences"]) {
    for (const size of SIZES) {
      const m = await page.evaluate(measure, [size / 100, armed]);
      const at = `${width}px Controls ${size}${armed ? ` ${armed.slice(1)} open` : ""}`;
      const say = (what) => fails.push(`${at}: ${what}`);
      const same = (what, a, b) => { if (Math.abs(a - b) > NEAR) say(`${what} (${a.toFixed(1)} and ${b.toFixed(1)})`); };
      if (m.armed !== (armed ? 1 : 0)) say(`${m.armed} buttons are open`);
      if (m.rows.length < 7) say(`only ${m.rows.length} rows found`);
      same("the picker's space at the left and right of the menu differs", m.picker.x - m.left, m.right - m.picker.right);
      const inset = m.rows[0].ico.x - m.rows[0].x;
      for (const r of m.rows) {
        same(`${r.name}'s left edge is not the picker's`, r.x, m.picker.x);
        same(`${r.name}'s right edge is not the picker's`, r.right, m.picker.right);
        same(`${r.name}'s icon is off the column`, r.ico.mid, m.mark.mid);
        same(`${r.name}'s name is off the column`, r.text, m.brand);
        if (r.end > m.picker.right) say(`${r.name} runs past its row`);
      }
      same("the marks are off the collapsed rail's middle", m.mark.mid - m.left, (m.rail - 1) / 2);
      same("the neon1 mark is off the column", m.site.mid, m.mark.mid);
      if (!armed) same("neon1 is off the names' column", m.siteName, m.brand);
      same("the picker's name is not as far in as an icon", m.pickerText - m.picker.x, inset);
      same("the picker's arrow is not as far in as its name", m.picker.right - m.arrow.right, inset);
      if (m.cut !== undefined && (m.cut < 0.3 || m.cut > 0.7)) say(`the scrolling edge shaves a row: ${Math.round(m.cut * 100)}% of its icon shows`);
      if (m.scrolls && m.cut === undefined) say("the menu scrolls, and no row is cut to show it");
      const [light, out, prefs] = m.act;
      same("the switch's space at the right is not the mark's at the left", m.right - light.right, m.mark.x - m.left);
      same("Preferences does not end where the switch does", prefs.right, light.right);
      if (light.x - m.brandEnd < 4) say("the switch touches 1NEON");
      if (out.x - m.siteEnd < 4) say(`Sign out touches neon1 (${(out.x - m.siteEnd).toFixed(1)}px)`);
      if (prefs.x - out.right < 7) say(`Sign out and Preferences are ${(prefs.x - out.right).toFixed(1)}px apart`);
      if (touch && m.icons[1].mid - m.icons[0].mid < 43.5) say("Sign out and Preferences are under a finger's width apart");
      if (m.names.some((over, i) => armed === act(i) && over > 0)) say("an opened name is cut off");
      for (const s of m.missed) say(`a press on ${s} lands on something else`);
      // Opening one keeps its icon where it was
      if (!armed) rest[size] = m;
      else { const i = armed === ".sign-out" ? 0 : 1; same("its icon moves as it opens", m.icons[i].mid, rest[size].icons[i].mid); same("the switch moves as it opens", light.x, rest[size].act[0].x); same("the rows change height from one visit to the next", m.rows[0].h, rest[size].rows[0].h); }
      if (args.verbose) console.log(at, `menu ${(m.right - m.left).toFixed(0)}, icon in ${inset.toFixed(1)}, mark in ${(m.mark.x - m.left).toFixed(1)}, names at ${m.brand.toFixed(1)}, before Sign out ${(out.x - m.siteEnd).toFixed(1)}`);
    }
  }
  await page.context().close();
}));
// The Mini rail: every icon keeps its place, side to side, when the menu opens, and the rail's edge cuts a row the same way
const rail = CASES.find((c) => c.name === "admin-home"); // keeps the Mini menu
await Promise.all([[900, 700], [1440, 900]].map(async ([width, height]) => {
  const page = await person(browser, { opts: { viewport: { width, height } } }, "sentinel-light", rail.as);
  await open(page, site.base, rail);
  const read = (size) => page.evaluate(async (size) => {
    document.documentElement.style.setProperty("--ctl-user", String(size / 100));
    document.documentElement.setAttribute("data-ctl-scale", String(size));
    for (let i = 0; i < 3; i++) {
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      for (const a of document.getAnimations()) try { a.finish(); } catch { /* an endless one has no end */ }
    }
    const side = document.querySelector(".side"), sc = side.querySelector(".side-scroll"), edge = sc.getBoundingClientRect().bottom;
    const icons = [...side.querySelectorAll(".brand .ico, .nav .ico, .site-mark")].map((e) => e.getBoundingClientRect()).map((b) => ({ mid: (b.left + b.right) / 2, w: b.width }));
    const cut = [...sc.querySelectorAll(".ico")].map((e) => e.getBoundingClientRect()).filter((b) => b.height && b.top < edge - 0.5 && b.bottom > edge + 0.5).map((b) => (edge - b.top) / b.height)[0];
    return { icons, cut, middle: (side.clientWidth) / 2, open: side.classList.contains("open"), scrolls: sc.scrollHeight > sc.clientHeight + 1 };
  }, size);
  const shut = {};
  for (const opened of [false, true]) {
    if (opened) { await page.locator(".org-mini:visible").click(); await page.locator(".side.open .foot-acts").waitFor(); }
    for (const size of SIZES) {
      const m = await read(size), at = `${width}px Mini Controls ${size}${opened ? " open" : ""}`;
      if (m.open !== opened) fails.push(`${at}: the menu is ${m.open ? "open" : "closed"}`);
      if (m.scrolls && !(m.cut >= 0.3 && m.cut <= 0.7)) fails.push(`${at}: the scrolling edge shows ${Math.round((m.cut ?? 1) * 100)}% of a row's icon`);
      if (!opened) { shut[size] = m; for (const i of m.icons) if (Math.abs(i.mid - m.middle) > NEAR) fails.push(`${at}: an icon is ${(i.mid - m.middle).toFixed(1)}px off the rail's middle`); }
      else m.icons.forEach((i, n) => { const was = shut[size].icons[n]; if (Math.abs(i.mid - was.mid) > 0.1 || Math.abs(i.w - was.w) > 0.1) fails.push(`${at}: icon ${n + 1} moves or changes size as the menu opens`); });
    }
  }
  await page.context().close();
}));
function act(i) { return [".sign-out", ".preferences"][i]; }
await browser.close(); site.close();
for (const f of fails) console.log(f);
console.log(`\n${fails.length ? "FAIL" : "PASS"}: ${fails.length} findings, ${WINDOWS.length + 2} windows, ${SIZES.length} sizes`);
process.exit(fails.length ? 1 : 0);
