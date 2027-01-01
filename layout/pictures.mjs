// layout/pictures.mjs - Pictures the main screens and fails when one looks different from its baseline: color, weight, a
// part that moved or went missing. The measurements (check.mjs) say what is out of line; this says what changed at all.
// Baselines are quarter-size and made on CI's own machine, since fonts draw differently on others. After a change that is
// meant, take the new ones from the failed run's "layout-pictures" download into layout/baselines (layout/README.md).
// Usage: npm run layout:pictures -- [--only <regex>] [--update] [--out <folder>]


import { mkdir, readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { CASES, PICTURED } from "./cases.mjs";
import { open, person, SCREENS, serve, still } from "./harness.mjs";


const { values: args } = parseArgs({ options: { only: { type: "string" }, update: { type: "boolean" }, out: { type: "string" } } });
const BASE = fileURLToPath(new URL("./baselines", import.meta.url));
const OUT = args.out ?? fileURLToPath(new URL("../layout-pictures", import.meta.url));
// One phone in the default look, and a desktop in the two looks furthest apart
const VIEWS = [["desktop", "sentinel-light"], ["desktop", "matrix-dark"], ["iphone", "sentinel-light"]];
const SCALE = 4;
// A quarter-size pixel that moved by this much of 255 in any channel, and how many make a change
const STEP = 18;
const FEW = 6;
const cases = CASES.filter((c) => PICTURED.includes(c.name) && (!args.only || new RegExp(args.only).test(c.name)));

// Serve the built app; list the screens that changed
const site = await serve();
const changed = [];
let taken = 0;

// The whole page in one picture: the portal scrolls inside its window, so the window grows to hold it
async function picture(page, width, height) {
  // The sign-in rain draws random letters on every load, even still, so it is left out of the picture. So is the day WebKit
  // suggests in an empty date field: it comes from the machine's own clock, which the page's fixed one doesn't reach
  await page.addStyleTag({ content: ".av { background: #777 !important; } * { caret-color: transparent !important; } #rain, #lens { visibility: hidden !important; } input[type=datetime-local][value=\"\"]::-webkit-datetime-edit { visibility: hidden; }" });
  // An invoice's record number is made from its time, to the millisecond
  await page.evaluate(() => { const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); while (w.nextNode()) w.currentNode.data = w.currentNode.data.replace(/\b(?=[0-9a-f]*\d)[0-9a-f]{16}\b/g, "0".repeat(16)); });
  const tall = await page.evaluate(() => Math.max(...[...document.querySelectorAll("html, body, main, main *")].filter((e) => !e.closest("details:not([open]) > :not(summary)")).map((e) => e.scrollHeight)));
  // The search palette sits 12vh down, so a window grown to the page behind it would move it with every pixel the page gains
  const still_ = await page.evaluate(() => !!document.querySelector("dialog.palette[open]"));
  const grown = still_ ? height : Math.min(Math.max(tall + 160, height), 5000);
  // Cards are capped by the window's height, and a browser can announce the new one late or not at all, so it is asked again.
  // A case with the keyboard up holds its own visible height, so only the window's is waited for
  for (let tries = 1; ; tries++) {
    await page.setViewportSize({ width, height: grown });
    const told = await page.waitForFunction((h) => innerHeight === h && (!window.visualViewport || Object.hasOwn(visualViewport, "height") || Math.round(visualViewport.height) === h), grown, { timeout: 10_000 }).then(() => true, () => false);
    if (told) break;
    if (tries === 3) throw new Error(`its window never grew to ${grown}px`);
    await page.setViewportSize({ width, height });
  }
  await page.evaluate(() => { for (const t of [window, window.visualViewport]) t?.dispatchEvent(new Event("resize")); });
  await still(page);
  // Neo's launcher appears once the portal has loaded and fades in; the picture waits for it to arrive and for the fade to end
  await page.locator(".n1chat-launch").first().waitFor({ state: "visible", timeout: 3000 }).catch(() => {});
  // Growing the window can tuck it for a moment; it returns once its corner has been clear, so the picture gives it that long
  await page.waitForFunction(() => !document.querySelector(".n1chat-launch.n1chat-tucked"), null, { timeout: 1500 }).catch(() => {});
  await page.evaluate(() => Promise.race([Promise.all(document.getAnimations().filter((a) => a.effect?.target?.closest?.(".n1chat-launch") && a.effect.getComputedTiming().endTime !== Infinity).map((a) => a.finished.catch(() => {}))), new Promise((r) => setTimeout(r, 3000))]));
  const shot = await page.screenshot({ scale: "css" });
  await page.setViewportSize({ width, height });
  return shot;
}

// Shrinks a picture by averaging, and counts the pixels that differ from a baseline; a spare page does the drawing
const shrink = (page, shot, base) => page.evaluate(async ([a, b, scale, step]) => {
  const load = async (data) => createImageBitmap(await (await fetch(`data:;base64,${data}`)).blob());
  const full = await load(a), w = Math.ceil(full.width / scale), h = Math.ceil(full.height / scale);
  const big = new OffscreenCanvas(full.width, full.height).getContext("2d", { willReadFrequently: true });
  big.drawImage(full, 0, 0);
  const from = big.getImageData(0, 0, full.width, full.height).data;
  const small = new ImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const sum = [0, 0, 0]; let n = 0;
    for (let j = y * scale; j < Math.min((y + 1) * scale, full.height); j++) for (let i = x * scale; i < Math.min((x + 1) * scale, full.width); i++) { const p = (j * full.width + i) * 4; sum[0] += from[p]; sum[1] += from[p + 1]; sum[2] += from[p + 2]; n++; }
      // Rounded to steps of eight, which keeps the file small and stays under STEP
    const q = (y * w + x) * 4; for (let c = 0; c < 3; c++) small.data[q + c] = Math.min(255, Math.round(sum[c] / n / 8) * 8); small.data[q + 3] = 255;
  }
  const canvas = new OffscreenCanvas(w, h), at = canvas.getContext("2d");
  at.putImageData(small, 0, 0);
  const bytes = new Uint8Array(await (await canvas.convertToBlob({ type: "image/webp", quality: 1 })).arrayBuffer());
  let text = ""; for (let i = 0; i < bytes.length; i += 8192) text += String.fromCharCode(...bytes.subarray(i, i + 8192));
  let off = -1, where = null;
  if (b) {
    const old = await load(b);
    if (old.width === w && old.height === h) {
      const c = new OffscreenCanvas(w, h).getContext("2d"); c.drawImage(old, 0, 0);
      const was = c.getImageData(0, 0, w, h).data; off = 0;
      for (let i = 0; i < was.length; i += 4) if (Math.max(Math.abs(was[i] - small.data[i]), Math.abs(was[i + 1] - small.data[i + 1]), Math.abs(was[i + 2] - small.data[i + 2])) > step) { off++; const p = i / 4, x = (p % w) * scale, y = Math.floor(p / w) * scale; where = where ? [Math.min(where[0], x), Math.min(where[1], y), Math.max(where[2], x + scale), Math.max(where[3], y + scale)] : [x, y, x + scale, y + scale]; }
    }
  }
  return { small: btoa(text), off, where, size: `${full.width}x${full.height}` };
}, [shot.toString("base64"), base?.toString("base64"), SCALE, STEP]);

await mkdir(OUT, { recursive: true });
if (args.update) await mkdir(BASE, { recursive: true });
const artist = await SCREENS.desktop.engine.launch();
const desk = await artist.newPage();
for (const [screen, look] of VIEWS) {
  const browser = await SCREENS[screen].engine.launch();
  const { width, height } = SCREENS[screen].opts.viewport;
  for (const who of [...new Set(cases.map((c) => c.as))]) {
    const page = await person(browser, screen, look, who);
    for (const c of cases.filter((x) => x.as === who)) {
      const name = `${c.name}.${screen}.${look}.webp`;
      await open(page, site.base, c);
      // One screen that can't be drawn is a finding, and the rest are still pictured
      const shot = await picture(page, width, height).catch((e) => { changed.push(`${name}: ${e.message.split("\n")[0]}`); });
      if (!shot) continue;
      const base = await readFile(join(BASE, name)).catch(() => undefined);
      const { small, off, where, size } = await shrink(desk, shot, base);
      taken++;
      if (args.update) { await writeFile(join(BASE, name), Buffer.from(small, "base64")); continue; }
      if (off >= 0 && off <= FEW) continue;
      changed.push(`${name}: ${!base ? "has no baseline" : off < 0 ? `is now ${size}` : `differs between ${where.slice(0, 2).join(",")} and ${where.slice(2).join(",")}`}`);
      await mkdir(join(OUT, "baselines"), { recursive: true });
      await writeFile(join(OUT, "baselines", name), Buffer.from(small, "base64"));
      await writeFile(join(OUT, name.replace(".webp", ".png")), shot);
    }
    await page.context().close();
  }
  await browser.close();
}
await artist.close();
site.close();

for (const c of changed) console.log(c);
console.log(`\n${changed.length ? "FAIL" : "PASS"}: ${changed.length} of ${taken} pictures changed${changed.length ? `; see ${OUT}` : ""}`);
process.exitCode = changed.length ? 1 : 0;
