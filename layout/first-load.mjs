// layout/first-load.mjs - The first seconds of a load hold together. A screen is filmed (every frame) from navigation, with nothing drawn yet, and
// fails on: a bar, rail, tab bar or Neo's launcher that appears in one frame (a blink, not a fade) or moves or resizes by 0.5px after its first
// frame; a page background or text color that changes after the first paint (a theme flash); a layout shift above 0.001; a spinner or skeleton that
// shows for under 150ms. Starting states: nothing saved, a saved Controls 150 / Content 50, and the reverse; two screens, two looks, each in the
// engine a person uses. Usage: npm run layout:build && node layout/first-load.mjs [--screens iphone,desktop] [--looks sentinel-light,matrix-dark]
import { parseArgs } from "node:util";
import { serve, person, SCREENS } from "./harness.mjs";
import { CASES } from "./cases.mjs";
const { values: a } = parseArgs({ options: { screens: { type: "string" }, looks: { type: "string" }, cases: { type: "string" } } });
const screens = (a.screens || "iphone,desktop").split(","), looks = (a.looks || "sentinel-light,matrix-dark").split(","), names = (a.cases || "operator-home,operator-clients").split(",");
const STATES = [{ id: "cleared" }, { id: "scaled 150/50", prefs: { scale: 150, content: 50 } }, { id: "scaled 50/150", prefs: { scale: 50, content: 150 } }];
const WATCH = { top: ".top", side: ".side", tabbar: ".tabbar", launcher: ".n1chat-launch" };
const FILM = (W) => {
  window.__f = []; window.__cls = 0; const t0 = performance.now();
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch {}
  const rec = () => {
    const o = { t: performance.now() - t0, bg: getComputedStyle(document.documentElement).backgroundColor, bbg: document.body ? getComputedStyle(document.body).backgroundColor : "", col: document.body ? getComputedStyle(document.body).color : "", k: {} };
    for (const k in W) { const e = document.querySelector(W[k]); if (e) { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); o.k[k] = [+cs.opacity, r.x, r.y, r.width, r.height, cs.visibility !== "hidden" && r.width > 0]; } }
    // A body that covers the window hides the root's color (body-scrolls on a phone), so what is seen is the body's
    const bb = document.body?.getBoundingClientRect();
    if (bb && bb.width >= innerWidth - 1 && bb.height >= innerHeight - 1 && o.bbg !== "rgba(0, 0, 0, 0)") o.bg = o.bbg;
    o.spin = [...document.querySelectorAll('[class*="spinner"],[class*="skeleton"],[aria-busy="true"]')].some((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden" && +getComputedStyle(e).opacity > 0.05; });
    window.__f.push(o); requestAnimationFrame(rec);
  }; requestAnimationFrame(rec);
};
const site = await serve(); const bad = []; let n = 0;
for (const sc of screens) { const b = await SCREENS[sc].engine.launch();
  for (const look of looks) for (const st of STATES) for (const name of names) {
    const c = CASES.find((x) => x.name === name); if (!c) throw new Error(`first-load: no case named ${name} in cases.mjs`);
    const page = await person(b, sc, look, c.as, { scheme: look.split("-")[1] });
    if (st.prefs) await page.context().addInitScript((v) => { try { localStorage.setItem("neon1.prefs", JSON.stringify({ theme: "sentinel", mode: "light", scale: 100, content: 100, motion: "full", ...v })); } catch {} }, st.prefs);
    await page.context().addInitScript(FILM, WATCH);
    await page.goto("about:blank"); await page.goto(`${site.base}/1NEON/#${c.path}`, { waitUntil: "commit" }); await page.waitForTimeout(3500);
    const f = await page.evaluate(() => window.__f), cls = await page.evaluate(() => window.__cls);
    n++; const tag = `[${sc} ${look} ${st.id} ${name}]`;
    if (cls > 0.001) bad.push(`${tag}: layout shift ${cls.toFixed(4)}`);
    const painted = f.filter((x) => x.bbg && x.bbg !== "rgba(0, 0, 0, 0)");
    const flips = painted.filter((x, i) => i && (x.bg !== painted[i - 1].bg || x.bbg !== painted[i - 1].bbg || x.col !== painted[i - 1].col)).length;
    if (flips) bad.push(`${tag}: page colors changed ${flips}x after first paint (theme flash)`);
    for (const k in WATCH) {
      const v = f.filter((x) => x.k[k] && x.k[k][5]).map((x) => ({ t: x.t, q: x.k[k] }));
      if (v.length < 2) continue;
      // after it first shows: it fades (no jump in opacity larger than a frame's share of a .5s fade) and then holds its box
      const stalled = (i) => v.some((y, j) => j && j <= i && y.t > v[i].t - 1000 && y.t - v[j - 1].t >= 120); // an animation runs on while the page is stalled
      const jump = v.filter((x, i) => i && x.t - v[i - 1].t < 120 && !stalled(i) && x.q[0] - v[i - 1].q[0] > 0.25 + 2.5 * (x.t - v[i - 1].t) / 1000).length;
      if (jump) bad.push(`${tag}: ${k} blinked in (${jump} frames jumped in opacity)`);
      const settled = v.filter((x) => x.q[0] >= 0.99); if (!settled.length) continue;
      const s0 = settled[0].q, mv = settled.map((x) => Math.max(Math.abs(x.q[1] - s0[1]), Math.abs(x.q[2] - s0[2]), Math.abs(x.q[3] - s0[3]), Math.abs(x.q[4] - s0[4])));
      const m = Math.max(...mv); if (m >= 0.5) bad.push(`${tag}: ${k} moved or resized ${m.toFixed(1)}px after it showed in full`);
    }
    let run = null; for (const x of f) { if (x.spin) run = run ?? x.t; else if (run !== null) { if (x.t - run < 150) bad.push(`${tag}: a spinner or skeleton flashed for ${Math.round(x.t - run)}ms`); run = null; } }
    await page.context().close(); }
  await b.close(); }
site.close?.();
if (!n) throw new Error("first-load: no cases loaded");
console.log(bad.length ? `first-load: ${bad.length} findings in ${n} loads\n  ` + [...new Set(bad)].slice(0, 40).join("\n  ") : `first-load: ${n} loads held`);
process.exit(bad.length ? 1 : 0);
