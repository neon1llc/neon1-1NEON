// layout/check.mjs - Measures every case on every screen and look, and fails on any spacing, alignment, or overlap finding.
// Usage: npm run layout -- [--screens desktop,iphone] [--looks sentinel-light] [--only <regex>] [--folds] [--out <file>]


import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { CASES } from "./cases.mjs";
import { LOOKS, open, person, ROUNDING, SCREENS, serve, settle } from "./harness.mjs";
import { EXCEPTIONS, OFF_TOKEN } from "./exceptions.mjs";


const { values: args } = parseArgs({ options: { screens: { type: "string" }, looks: { type: "string" }, only: { type: "string" }, folds: { type: "boolean" }, out: { type: "string" } } });
const screens = args.screens?.split(",") ?? Object.keys(SCREENS);
const looks = args.looks?.split(",") ?? LOOKS;
const cases = CASES.filter((c) => !args.only || new RegExp(args.only).test(c.name));
const people = [...new Set(cases.map((c) => c.as))];

// Serve the built app; findings are keyed so a repeat on another screen adds a place
const site = await serve();
const findings = new Map();
let opened = 0;

// The same fault on many screens is one finding with a count
function add(f, where) {
  if (EXCEPTIONS.some((e) => e.rule === f.rule && f.at.includes(e.at) && (!e.detail || e.detail.test(f.detail)))) return;
  const key = `${f.rule} | ${f.at} | ${f.detail}`;
  const was = findings.get(key) ?? { ...f, where: new Set() };
  was.where.add(where);
  findings.set(key, was);
}

// Run the in-page layout rules on one screen and record what they find
async function measure(page, where, screen) {
  const { findings: list } = await page.evaluate((o) => window.__layout.run(o), { touchScreen: !!SCREENS[screen].touch, allow: OFF_TOKEN, rounding: ROUNDING });
  for (const f of list) add(f, where);
  for (const p of page.problems.splice(0)) add({ rule: "page-problem", at: "", label: "", detail: p }, where);
}

for (const screen of screens) {
  const browser = await SCREENS[screen].engine.launch();
  for (const look of looks) {
    await Promise.all(people.map(async (who) => {
      const page = await person(browser, screen, look, who);
      await page.addInitScript({ path: fileURLToPath(new URL("./measure.js", import.meta.url)) });
      for (const c of cases.filter((x) => x.as === who)) {
        // On a sideways phone Neo's button steps aside for any button under it (shared/chat.js), so there may be nothing to press
        if (screen.startsWith("side-") && c.click === ".n1chat-launch") continue;
        const where = `${c.name} ${screen} ${look}`;
        try {
          await open(page, site.base, c);
          await measure(page, where, screen);
          if (args.folds) {
            // Everything that folds, opened at once
            const any = await page.evaluate(() => { const shut = [...document.querySelectorAll("main details:not([open]) > summary, main button[aria-expanded=false]:not([aria-haspopup])")].filter((b) => b.checkVisibility()); shut.forEach((b) => b.click()); return shut.length; });
            if (any) { await settle(page); await measure(page, `${where} opened`, screen); }
          }
        } catch (e) { add({ rule: "did-not-open", at: c.path, label: "", detail: e.message.split("\n")[0] }, where); }
        opened++;
      }
      await page.context().close();
    }));
  }
  await browser.close();
}
site.close();

// Report the findings, sorted by rule, and save them with --out
const list = [...findings.values()].map((f) => ({ ...f, where: [...f.where] })).sort((a, b) => a.rule.localeCompare(b.rule) || b.where.length - a.where.length);
if (args.out) await writeFile(args.out, JSON.stringify(list, null, 1));
for (const f of list) console.log(`${f.rule}: ${f.at}${f.label ? ` "${f.label}"` : ""}: ${f.detail} (${f.where.length}x, ${f.where[0]})`);
console.log(`\n${list.length ? "FAIL" : "PASS"}: ${list.length} findings on ${opened} screens (${cases.length} cases, ${screens.length} windows, ${looks.length} looks)`);
process.exitCode = list.length ? 1 : 0;
