// layout/ink.mjs - Drift check for outbound arrows: each arrow beside a lowercase label sits within 0.5px of the label's x-height midline,
// measured on rendered ink at 4x (the label shot with the arrow hidden, then the arrow shot with the text transparent). The shared rule lives in
// @neon1llc/tokens (--ink-arrow-lift); an arrow that is moved off it fails here. Usage: npm run layout:build && node layout/ink.mjs
import { chromium, webkit } from "playwright";
import { serve, person, open } from "./harness.mjs";
import { CASES } from "./cases.mjs";

const LIMIT = 0.5;
const rows = (img, p) => { const out = new Array(img.height).fill(0); for (let y = 0; y < img.height; y++) for (let x = 0; x < img.width; x++) { const i = (y * img.width + x) * 4; if (Math.abs(img.data[i] - p[0]) + Math.abs(img.data[i + 1] - p[1]) + Math.abs(img.data[i + 2] - p[2]) > 90) out[y]++; } return out; };
async function decode(page, clip) {
  const buf = await page.screenshot({ clip, animations: "disabled" }); if (process.env.INK_DEBUG) (await import("node:fs")).writeFileSync(`/tmp/ink-${Date.now()}.png`, buf);
  const b64 = buf.toString("base64");
  const px = await page.evaluate(async (b) => { const im = await createImageBitmap(await (await fetch("data:image/png;base64," + b)).blob()); const cv = new OffscreenCanvas(im.width, im.height); const cx = cv.getContext("2d"); cx.drawImage(im, 0, 0); return { w: im.width, h: im.height, d: Array.from(cx.getImageData(0, 0, im.width, im.height).data) }; }, b64);
  return { width: px.w, height: px.h, data: px.d };
}
async function measure(page, a) {
  await a.scrollIntoViewIfNeeded();
  // The clip is the line the label and arrow sit on (the range of the row's content), so a neighbouring row's rule or box edge is not in it
  const r = await a.evaluate((el) => { const g = document.createRange(); g.selectNodeContents(el); const b = [...g.getClientRects()].filter((q) => q.width > 0 && q.height > 0 && q.height < 40).reduce((u, q) => ({ l: Math.min(u.l, q.left), t: Math.min(u.t, q.top), r: Math.max(u.r, q.right), b: Math.max(u.b, q.bottom) }), { l: 1e9, t: 1e9, r: -1e9, b: -1e9 }); return { x: b.l + scrollX, y: b.t + scrollY, w: b.r - b.l, h: b.b - b.t }; });
  const clip = { x: Math.max(0, r.x - 1), y: Math.max(0, r.y - 2), width: r.w + 2, height: r.h + 4 };
  const sheet = (css) => page.evaluate((c) => { const s = new CSSStyleSheet(); s.replaceSync(c); document.adoptedStyleSheets = [...document.adoptedStyleSheets, s]; }, css);
  const drop = () => page.evaluate(() => { document.adoptedStyleSheets = document.adoptedStyleSheets.slice(0, -1); });
  await a.evaluate((el) => el.setAttribute("data-ink", ""));
  await sheet("[data-ink] .out-arrow, [data-ink]::after, [data-ink] svg:not(.out-arrow) { visibility: hidden !important } [data-ink], [data-ink] * { text-decoration: none !important } [data-ink], [data-ink] *:not(.out-arrow) { border-color: transparent !important; background: none !important; box-shadow: none !important; outline: 0 !important }");
  const text = await decode(page, clip); await drop();
  await sheet("[data-ink], [data-ink] * { -webkit-text-fill-color: transparent !important; text-decoration: none !important } [data-ink] svg:not(.out-arrow) { visibility: hidden !important } [data-ink], [data-ink] *:not(.out-arrow) { border-color: transparent !important; background: none !important; box-shadow: none !important; outline: 0 !important }");
  const ico = await decode(page, clip); await drop();
  await a.evaluate((el) => el.removeAttribute("data-ink"));
  const tr = rows(text, [text.data[0], text.data[1], text.data[2]]), ir = rows(ico, [ico.data[0], ico.data[1], ico.data[2]]);
  const max = Math.max(...tr); if (!max) return null;
  // the dense rows only, so an ascender stem does not lift the x-band
  const dense = [...tr].sort((p, q) => q - p).slice(0, Math.max(1, Math.floor(tr.filter((v) => v).length / 3)));
  const floor = 0.72 * (dense.reduce((s, v) => s + v, 0) / dense.length);
  const band = tr.map((v, i) => (v >= floor ? i : -1)).filter((i) => i >= 0);
  const ink = ir.map((v, i) => (v > 0 ? i : -1)).filter((i) => i >= 0); if (!ink.length) return null;
  const sc = text.height / clip.height;
  return +((((ink[0] + ink[ink.length - 1] + 1) / 2) - (band[0] + band[band.length - 1] + 1) / 2) / sc).toFixed(2);
}

const site = await serve(); const fails = []; let n = 0;
for (const [engine, name] of [[chromium, "chromium"], [webkit, "webkit"]]) {
  const b = await engine.launch();
  for (const screen of ["desktop", "iphone"]) {
    const c = CASES.find((x) => x.name === "operator-workspace") ?? CASES[0];
    const page = await person(b, screen, "sentinel-light", c.as); await open(page, site.base, c);
    const menu = page.getByRole("button", { name: "Menu", exact: true }).first();
    if (await menu.isVisible().catch(() => false)) await menu.click().catch(() => {});
    await page.waitForTimeout(400);
    for (const a of await page.locator("a.out:visible, .btn.bug-link:visible").all()) {
      const label = (await a.innerText().catch(() => "")).trim();
      if (!/^[a-z]/.test(label)) continue; // capital-led labels use the cap midline (.ink-cap)
      const off = await measure(page, a).catch(() => null);
      if (off === null) continue;
      n++; if (Math.abs(off) > LIMIT) fails.push(`${name} ${screen} "${label.replace(/\s+/g, " ").slice(0, 30)}": ${off > 0 ? "+" : ""}${off}px`);
    }
    await page.context().close();
  }
  await b.close();
}
site.close?.();
console.log(fails.length ? `ink: ${fails.length} of ${n} arrows beyond ${LIMIT}px of the label's midline\n  ${fails.join("\n  ")}` : `ink: ${n} arrows within ${LIMIT}px`);
process.exit(fails.length ? 1 : 0);
