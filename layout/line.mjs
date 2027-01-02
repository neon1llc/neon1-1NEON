// layout/line.mjs - Everything drawn beside words stands on the words' middle, on every screen in cases.mjs and in the open menu. The rule and the
// measuring are shared (line-check.mjs in @neon1llc/tokens); this opens the screens for it.
// Every email 1NEON sends is opened too, built by the real code on sample data (apps/api/src/scripts/mail-samples.ts).
// What a screen keeps closed (panels, menus, dialogs, folds, messages, a form's errors) is opened too: every button is pressed once (line-press.mjs).
// Usage: npm run layout:build && npm run layout:line -- [--only <regex>] [--screens desktop,phone] [--look matrix-dark] [--size 150] [--engine webkit]


import { execFileSync } from "node:child_process";
import { mkdtempSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";
import { chromium, webkit } from "playwright";
import { lineRun } from "@neon1llc/tokens/tools/line-check.mjs";
import { presses } from "@neon1llc/tokens/tools/line-press.mjs";
import { CASES } from "./cases.mjs";
import { open, person, serve } from "./harness.mjs";


const { values: args } = parseArgs({ options: { only: { type: "string" }, screens: { type: "string", default: "desktop,phone" }, look: { type: "string", default: "sentinel-light" }, size: { type: "string" }, engine: { type: "string", default: "chromium" } } });
// --size is the Controls size a person picks in Preferences, 50 to 150
const sized = (page) => args.size && page.context().addCookies([{ name: "n1_look", value: `${args.look.replace("-", ".")}.${args.size.padStart(3, "0")}.f`, url: site.base }]);
const LANES = 6;
// One person is enough for a screen that several people see the same way
const cases = CASES.filter((c) => (args.only ? new RegExp(args.only).test(c.name) : !/^(admin|arranged|editor|viewer)-/.test(c.name)));

const site = await serve();
// Safari's engine places words and boxes differently, so both are opened
const browser = await (args.engine === "webkit" ? webkit.launch() : chromium.launch({ args: ["--force-device-scale-factor=2"] }));
const jobs = args.screens.split(",").flatMap((screen) => cases.map((c) => [screen, c]));
const lanes = await Promise.all(Array.from({ length: LANES }, async (_, i) => {
  const pages = new Map();
  const as = async (screen, who) => { const key = `${screen} ${who}`; if (!pages.has(key)) { const page = await person(browser, screen, args.look, who); await sized(page); pages.set(key, page); } return pages.get(key); };
  return jobs.filter((_, n) => n % LANES === i).flatMap(([screen, c]) => {
    const shown = [`${screen} ${c.name}`, async () => { const page = await as(screen, c.as); await open(page, site.base, c); return page; }];
    // The menu is the same on every screen, so it's opened once for each person
    if (!/-home$/.test(c.name)) return [shown];
    return [shown, [`${screen} ${c.name}, menu`, async () => { const page = await as(screen, c.as), menu = page.getByRole("button", { name: "Menu", exact: true }).first(); if (await menu.isVisible()) { await menu.click(); await page.waitForTimeout(500); } return page; }]];
  });
}));
// Everyone presses in their own window, and a kind of button one person has pressed isn't pressed again for the next
const people = [...new Set(cases.map((c) => c.as))], PRESSERS = { operator: 5 }, missed = [], seen = {};
const closed = await Promise.all(args.screens.split(",").flatMap((screen) => people.flatMap((who) => { seen[screen] ??= new Set(); const own = cases.filter((c) => c.as === who), many = PRESSERS[who] ?? 1; return Array.from({ length: many }, async (_, i) => {
  const page = await person(browser, screen, args.look, who);
  await sized(page);
  return presses(page, own.filter((_, n) => n % many === i).map((c) => [`${screen} ${c.name}`, () => open(page, site.base, c)]), { seen: seen[screen], missed });
}); })));
const post = mkdtempSync(join(tmpdir(), "line-mail-"));
if (!args.only) execFileSync("npx", ["tsx", "apps/api/src/scripts/mail-samples.ts", "--out", post], { stdio: "ignore" });
const mail = await Promise.all(Object.entries({ desktop: 1280, phone: 390 }).filter(([screen]) => args.screens.split(",").includes(screen)).map(async ([screen, width]) => {
  const page = await (await browser.newContext({ viewport: { width, height: 800 } })).newPage();
  return readdirSync(post).filter((file) => file.endsWith(".html")).map((file) => [`${screen} email ${file}`, async () => { await page.goto(pathToFileURL(join(post, file)).href); return page; }]);
}));
const bad = await lineRun([...lanes, ...closed, ...mail], { least: args.only ? 1 : 500 * args.screens.split(",").length });
console.log(`pressed: ${Object.entries(seen).map(([screen, kinds]) => `${screen} ${kinds.size}`).join(", ")}${missed.length ? `; gone on a second visit:\n  ${missed.join("\n  ")}` : ""}`);
await browser.close();
site.close();
process.exit(bad ? 1 : 0);
