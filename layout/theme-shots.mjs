// layout/theme-shots.mjs - Six themes x light/dark of five screens on the MATRIS fixture, one PNG each; --diff <a> <b> lists the pixels that differ.
// Usage: LAYOUT_APP=<build>/1NEON node layout/theme-shots.mjs <outDir> | node layout/theme-shots.mjs --diff <dirA> <dirB>
import { mkdirSync, readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { chromium } from "playwright";
import { PNG } from "pngjs";
import pixelmatch from "pixelmatch";
import { open, person, serve } from "./harness.mjs";

const THEMES = ["sentinel", "matrix", "harbor", "ember", "dusk", "ink"];
const SCREENS = [
  ["operator", "home", "/o/matris/workspace"],
  ["operator", "overview", "/o/matris/projects/TANK-1/overview"],
  ["operator", "settings", "/o/matris/settings"],
  ["operator", "bell", "/o/matris/workspace", { click: ".bell-btn" }],
  ["operator", "chat", "/o/matris/workspace", { click: ".n1chat-launch" }],
  ["nobody", "signin", "/"],
  ["nobody", "example", "/example"],
];
if (process.argv[2] === "--diff") {
  const [a, b] = process.argv.slice(3); let bad = 0;
  for (const f of readdirSync(a).filter((n) => n.endsWith(".png"))) {
    const A = PNG.sync.read(readFileSync(`${a}/${f}`)), B = PNG.sync.read(readFileSync(`${b}/${f}`));
    if (A.width !== B.width || A.height !== B.height) { console.log(`DIFF ${f} size`); bad++; continue; }
    const n = pixelmatch(A.data, B.data, null, A.width, A.height, { threshold: 0 });
    if (n) { console.log(`DIFF ${f} ${n} px`); bad++; }
  }
  console.log(bad ? `${bad} differ` : "identical"); process.exit(0);
}
const out = resolve(process.argv[2]); mkdirSync(out, { recursive: true });
const site = await serve(); const browser = await chromium.launch();
for (const theme of THEMES) for (const mode of ["light", "dark"]) {
  for (const [who, name, path, more] of SCREENS) {
    const page = await person(browser, "desktop", `${theme === "matrix" ? "matrix" : "sentinel"}-${mode}`, who);
    if (!["sentinel", "matrix"].includes(theme)) await page.context().addCookies([{ name: "n1_look", value: `${theme}.${mode}.100.f`, domain: "127.0.0.1", path: "/" }]);
    await open(page, site.base, { path, ...more });
    await page.screenshot({ path: `${out}/${theme}-${mode}-${name}.png` });
    await page.context().close();
  }
}
await browser.close(); site.close(); console.log("shots in", out);
