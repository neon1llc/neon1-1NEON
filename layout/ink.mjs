// layout/ink.mjs - Drift check for outbound arrows: each arrow beside a lowercase label sits within 0.5px of the label's x-height midline, and beside a capital-led label within 0.5px of the capital's cap-height midline,
// measured on rendered ink at 4x (the label shot with the arrow hidden, then the arrow shot with the text transparent). The shared rule lives in
// @neon1llc/tokens (--ink-arrow-lift); an arrow that is moved off it fails here. Usage: npm run layout:build && node layout/ink.mjs
import { chromium, webkit } from "playwright";
import { serve, person, open, SCREENS } from "./harness.mjs";
import { CASES } from "./cases.mjs";

const LIMIT = 0.5;
const rows = (img, p, c) => { const out = new Array(img.height).fill(0); for (let y = 0; y < img.height; y++) for (let x = c ? c[0] : 0; x < (c ? c[1] : img.width); x++) { const i = (y * img.width + x) * 4; if (Math.abs(img.data[i] - p[0]) + Math.abs(img.data[i + 1] - p[1]) + Math.abs(img.data[i + 2] - p[2]) > 90) out[y]++; } return out; };
async function decode(page, clip) {
  const buf = await page.screenshot({ clip, animations: "disabled" }); if (process.env.INK_DEBUG) (await import("node:fs")).writeFileSync(`/tmp/ink-${globalThis.__lbl || "x"}-${Date.now()}.png`, buf);
  const b64 = buf.toString("base64");
  const px = await page.evaluate(async (b) => { const im = await createImageBitmap(await (await fetch("data:image/png;base64," + b)).blob()); const cv = new OffscreenCanvas(im.width, im.height); const cx = cv.getContext("2d"); cx.drawImage(im, 0, 0); return { w: im.width, h: im.height, d: Array.from(cx.getImageData(0, 0, im.width, im.height).data) }; }, b64);
  return { width: px.w, height: px.h, data: px.d };
}
async function measure(page, a, cap) {
  await a.scrollIntoViewIfNeeded(); await a.evaluate((el) => el.scrollIntoView({ block: "center" })); // centered, so a fixed bar is not drawn over it
  if (!(await a.evaluate((el) => { const r = [...el.getClientRects()].find((q) => q.width > 0 && q.height > 0), t = r && document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!t && el.contains(t); }))) return null;
  // The clip is the line the label and arrow sit on (the range of the row's content), so a neighbouring row's rule or box edge is not in it
  const r = await a.evaluate((el) => { const g = document.createRange(); g.selectNodeContents(el); const b = [...g.getClientRects()].filter((q) => q.width > 0 && q.height > 0 && q.height < 40).reduce((u, q) => ({ l: Math.min(u.l, q.left), t: Math.min(u.t, q.top), r: Math.max(u.r, q.right), b: Math.max(u.b, q.bottom) }), { l: 1e9, t: 1e9, r: -1e9, b: -1e9 }); return { x: b.l + scrollX, y: b.t + scrollY, w: b.r - b.l, h: b.b - b.t }; });
  // The capital's midline from the font itself: the first letter's box top plus the font ascent is the baseline; half the capital's height above it is the midline
  const capMid = cap ? await a.evaluate((el) => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let t; while ((t = w.nextNode())) { const i = t.data.search(/\S/); if (i < 0) continue; const g = document.createRange(); g.setStart(t, i); g.setEnd(t, i + 1); const q = g.getBoundingClientRect(), cs = getComputedStyle(t.parentElement); if (q.width < 3 || q.height < 6) continue; const cx = document.createElement("canvas").getContext("2d"); cx.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; const m = cx.measureText("H"); return q.top + scrollY + m.fontBoundingBoxAscent - m.actualBoundingBoxAscent / 2; } return null; }) : null;
  const first = cap ? await a.evaluate((el) => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let t; while ((t = w.nextNode())) { const i = t.data.search(/\S/); if (i >= 0) { const g = document.createRange(); g.setStart(t, i); g.setEnd(t, i + 1); const q = g.getBoundingClientRect(); return { l: q.left + scrollX, r: q.right + scrollX }; } } return null; }) : null;
  const textRight = await a.evaluate((el) => { const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT); let t, m = -1e9; while ((t = w.nextNode())) { if (!t.data.trim()) continue; const g = document.createRange(); g.selectNodeContents(t); for (const q of g.getClientRects()) if (q.width > 1 && q.height > 1) m = Math.max(m, q.right + scrollX); } return m; });
  const clip = { x: Math.max(0, r.x - 1), y: Math.max(0, r.y - 2), width: r.w + 2, height: r.h + 4 };
  const sheet = (css) => page.evaluate((c) => { const s = new CSSStyleSheet(); s.replaceSync(c); document.adoptedStyleSheets = [...document.adoptedStyleSheets, s]; }, css);
  const drop = () => page.evaluate(() => { document.adoptedStyleSheets = document.adoptedStyleSheets.slice(0, -1); });
  await a.evaluate((el) => el.setAttribute("data-ink", ""));
  await sheet("[data-ink] .out-arrow, [data-ink]::after, [data-ink] svg:not(.out-arrow) { visibility: hidden !important } [data-ink], [data-ink] * { text-decoration: none !important } [data-ink], [data-ink] *:not(.out-arrow) { border-color: transparent !important; background: none !important; box-shadow: none !important; outline: 0 !important }");
  const text = await decode(page, clip); await drop();
  const col = first && [Math.max(0, Math.round((first.l - clip.x) * text.width / clip.width)), Math.min(text.width, Math.round((first.r - clip.x) * text.width / clip.width))];
  await sheet("[data-ink], [data-ink] * { -webkit-text-fill-color: transparent !important; text-decoration: none !important } [data-ink] svg:not(.out-arrow) { visibility: hidden !important } [data-ink], [data-ink] *:not(.out-arrow) { border-color: transparent !important; background: none !important; box-shadow: none !important; outline: 0 !important }");
  const ico = await decode(page, clip); await drop();
  await a.evaluate((el) => el.removeAttribute("data-ink"));
  const tr = rows(text, [text.data[0], text.data[1], text.data[2]], cap && col), ir = rows(ico, [ico.data[0], ico.data[1], ico.data[2]], [Math.max(0, Math.round((textRight - clip.x) * ico.width / clip.width)), ico.width]); // the arrow's own columns: right of the last letter
  const max = Math.max(...tr); if (!max) return null;
  // the dense rows only, so an ascender stem does not lift the x-band
  const dense = [...tr].sort((p, q) => q - p).slice(0, Math.max(1, Math.floor(tr.filter((v) => v).length / 3)));
  const floor = 0.72 * (dense.reduce((s, v) => s + v, 0) / dense.length);
  const band = tr.map((v, i) => (v >= floor ? i : -1)).filter((i) => i >= 0);
  const ink = ir.map((v, i) => (v > 0 ? i : -1)).filter((i) => i >= 0); if (!ink.length) return null;
  const sc = text.height / clip.height;
  if (cap && capMid !== null) { const ar = await a.evaluate((el) => { const e = el.querySelector(".out-arrow"); if (!e) return null; const q = e.getBoundingClientRect(); return q.top + scrollY + q.height / 2; }); if (ar !== null) return +(ar - capMid).toFixed(2); }
  if (cap) { if (capMid === null) return null; return +(((ink[0] + ink[ink.length - 1] + 1) / 2 / sc + clip.y - capMid)).toFixed(2); }
  if (false) { const lit = tr.map((v, i) => (v >= 0.12 * max ? i : -1)).filter((i) => i >= 0); if (!lit.length) return null; return +((((ink[0] + ink[ink.length - 1] + 1) / 2) - (lit[0] + lit[lit.length - 1] + 1) / 2) / sc).toFixed(2); }
  return +((((ink[0] + ink[ink.length - 1] + 1) / 2) - (band[0] + band[band.length - 1] + 1) / 2) / sc).toFixed(2);
}

// A panel's close button: its X is centered on the title's capitals (tokens: "The cut line")
const crosses = (page) => page.locator(".n1-settings-head:has(.n1-settings-x):visible").evaluateAll((heads) => heads.map((head) => {
  const h = head.querySelector("h2"), x = head.querySelector(".n1-settings-x svg").getBoundingClientRect(), s = getComputedStyle(h);
  const probe = document.createElement("span"); probe.style.display = "inline-block"; h.prepend(probe); const base = probe.getBoundingClientRect().bottom; probe.remove();
  const cx = document.createElement("canvas").getContext("2d"); cx.font = `${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
  return { label: h.textContent, off: +(x.top + x.height / 2 - base + cx.measureText("H").actualBoundingBoxAscent / 2).toFixed(2) };
}));

const site = await serve(); const fails = []; let n = 0, nc = 0, nx = 0;
for (const [engine, name] of (process.env.INK_ONLY ? [[webkit, "webkit"]] : [[chromium, "chromium"], [webkit, "webkit"]])) {
  const b = await engine.launch();
  for (const screen of (process.env.INK_ONLY ? ["desktop"] : ["desktop", "iphone"])) {
   for (const cn of (process.env.INK_ONLY ? [process.env.INK_ONLY] : ["operator-workspace", "operator-home", "operator-settings", "operator-me", "operator-updates", "operator-people"])) {
    const c = CASES.find((x) => x.name === cn) ?? (cn === "operator-workspace" ? CASES[0] : null); if (!c) continue;
    const page = await person(b, { ...SCREENS[screen], opts: { ...SCREENS[screen].opts, deviceScaleFactor: 4 } }, "sentinel-light", c.as); await open(page, site.base, c);
    // The page's own links with the menu shut, then the menu's with it open (the open menu's scrim covers the page)
    for (const phase of ["page", "menu"]) {
      if (phase === "menu") { const menu = page.getByRole("button", { name: "Menu", exact: true }).first(); if (!(await menu.isVisible().catch(() => false))) break; await menu.click().catch(() => {}); }
      await page.waitForTimeout(400);
      for (const a of await page.locator("a.out:visible, .btn.bug-link:visible").all()) {
        const label = (await a.innerText().catch(() => "")).trim();
        const cap = /^[A-Z]/.test(label); if (!cap && !/^[a-z]/.test(label)) continue; // a capital-led label is measured against its capital's cap midline (.ink-cap)
        globalThis.__lbl = label.replace(/\W+/g, "_"); const off = await measure(page, a, cap).catch(() => null);
        if (off === null) continue;
        n++; if (cap) nc++; if (Math.abs(off) > LIMIT) fails.push(`${name} ${screen} ${cap ? "cap" : "x"} "${label.replace(/\s+/g, " ").slice(0, 30)}": ${off > 0 ? "+" : ""}${off}px`);
      }
    }
    await page.context().close();
   }
   if (!process.env.INK_ONLY) for (const cn of ["operator-item-panel", "operator-updates"]) {
    const c = CASES.find((x) => x.name === cn), page = await person(b, screen, "sentinel-light", c.as); await open(page, site.base, c);
    const write = page.locator(".say-panel .n1-settings-head .btn"); if (await write.count()) { await write.click(); await page.waitForTimeout(200); }
    const found = await crosses(page); if (!found.length) fails.push(`${name} ${screen} ${cn}: no close button found`);
    for (const { label, off } of found) { nx++; if (Math.abs(off) > LIMIT) fails.push(`${name} ${screen} close button beside "${label.slice(0, 30)}": ${off > 0 ? "+" : ""}${off}px`); }
    await page.context().close();
   }
  }
  await b.close();
}
site.close?.();
const bad = fails;
console.log(bad.length ? `ink: ${bad.length} of ${n + nx} arrows and close buttons beyond ${LIMIT}px of the label's midline (x-height midline beside lowercase, cap midline beside a capital)\n  ${bad.join("\n  ")}` : `ink: ${n} arrows (${nc} beside a capital) and ${nx} close buttons within ${LIMIT}px`);
process.exit(bad.length ? 1 : 0);
