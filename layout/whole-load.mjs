// layout/whole-load.mjs - A page appears whole. Every read is held as on a slow line (lib/api.ts, layout build only) and each screen is
// opened from a fresh load and again from inside the app: nothing a person can see may move once shown, and no page shows before its data.
// Usage: npm run layout:build && node layout/whole-load.mjs [--screens iphone,desktop] [--only home,work] [--delay 1200]
import { parseArgs } from "node:util";
import { serve, person, SCREENS, PLAIN } from "./harness.mjs";
import { CASES } from "./cases.mjs";

const { values: a } = parseArgs({ options: { screens: { type: "string" }, only: { type: "string" }, delay: { type: "string" } } });
const screens = (a.screens || "iphone,desktop").split(","), DELAY = Number(a.delay || 1200);
const NAMES = (a.only || "operator-home,operator-projects,operator-projects-board,operator-projects-timeline,operator-overview,operator-work-list,operator-work-board,operator-plan,operator-updates,operator-neon,operator-files,operator-people,operator-settings,operator-me,arranged-home,viewer-home,prospect-home").split(",");

// Runs in the page: notes every move of something already on screen, and anything that says it is still loading
const FILM = () => {
  window.__moves = []; window.__wait = [];
  new PerformanceObserver((l) => { for (const e of l.getEntries()) {
    // A spacer with nothing in it, coming up from below the screen, is nothing anyone watched move
    if ((e.sources || []).every((s) => !s.node && !s.previousRect.width)) continue;
    const who = (e.sources || []).map((s) => { const n = s.node?.nodeType === 1 ? s.node : s.node?.parentElement; return n ? `${n.tagName.toLowerCase()}.${String(n.className).split(" ").slice(0, 2).join(".")} y${Math.round(s.previousRect.y)}>${Math.round(s.currentRect.y)}` : `text y${Math.round(s.previousRect.y)}>${Math.round(s.currentRect.y)} ${Math.round(s.previousRect.width)}x${Math.round(s.previousRect.height)}`; });
    window.__moves.push({ v: e.value, who: who.slice(0, 3) });
  } }).observe({ type: "layout-shift", buffered: true });
  const look = () => {
    for (const e of document.querySelectorAll('.main [aria-busy="true"]')) if (e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true }) && e.getBoundingClientRect().width > 1) window.__wait.push(String(e.className).split(" ").slice(0, 2).join("."));
    requestAnimationFrame(look);
  }; requestAnimationFrame(look);
};

const site = await serve(); const bad = []; let n = 0;
for (const sc of screens) {
  const browser = await SCREENS[sc].engine.launch();
  for (const name of NAMES) {
    const c = CASES.find((x) => x.name === name);
    if (!c) throw new Error(`whole-load: no case named ${name} in cases.mjs`);
    for (const how of ["load", "move"]) {
      const home = CASES.find((x) => x.name === `${c.as}-home`), from = c === home ? CASES.find((x) => x.name === `${c.as}-me`) : home;
      if (how === "move" && !from) continue;
      const page = await person(browser, sc, "sentinel-light", c.as, {});
      await page.context().addInitScript((ms) => { window.__slow = ms; }, DELAY);
      await page.context().addInitScript(FILM);
      const settle = async () => { await page.waitForTimeout(DELAY * 4); };
      await page.goto(site.base + PLAIN);
      if (how === "load") { await page.goto(`${site.base}/1NEON/#${c.path}`); await settle(); }
      else {
        await page.goto(`${site.base}/1NEON/#${from.path}`); await settle();
        await page.evaluate((to) => { window.__moves = []; window.__wait = []; location.hash = to; }, c.path); await settle();
      }
      const { moves, wait } = await page.evaluate(() => ({ moves: window.__moves, wait: [...new Set(window.__wait)] }));
      n++;
      const tag = `[${sc} ${name} ${how}]`, total = moves.reduce((s, m) => s + m.v, 0);
      if (total > 0.001) bad.push(`${tag}: moved ${total.toFixed(3)} (${[...new Set(moves.sort((x, y) => y.v - x.v).flatMap((m) => m.who))].slice(0, 3).join("; ")})`);
      if (wait.length) bad.push(`${tag}: shown before its data (${wait.join(", ")})`);
      if (page.problems.length) bad.push(`${tag}: ${page.problems[0]}`);
      if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${sc}-${name}-${how}.png` });
      await page.context().close();
    }
  }
  await browser.close();
}
site.close();
if (!n) bad.push("nothing was loaded");
console.log(bad.length ? `whole-load: ${bad.length} findings in ${n} views\n  ${bad.join("\n  ")}` : `whole-load: ${n} views appeared whole`);
process.exit(bad.length ? 1 : 0);
