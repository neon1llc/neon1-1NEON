// a11y/screens.mjs - Runs axe's WCAG 2.2 AA rules on every layout case, in each window and look.
// Usage: npm run a11y:screens -- [--screens desktop,iphone] [--looks sentinel-light] [--only <regex>]


import { createRequire } from "node:module";
import { writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { CASES } from "../layout/cases.mjs";
import { LOOKS, open, person, SCREENS, serve, still } from "../layout/harness.mjs";


const { values: args } = parseArgs({ options: { screens: { type: "string" }, looks: { type: "string" }, only: { type: "string" }, out: { type: "string" } } });
const screens = args.screens?.split(",") ?? ["desktop", "iphone"];
const looks = args.looks?.split(",") ?? LOOKS;
const cases = CASES.filter((c) => !args.only || new RegExp(args.only).test(c.name));
const people = [...new Set(cases.map((c) => c.as))];
const AXE = createRequire(import.meta.url).resolve("axe-core/axe.min.js");

// The same fault on many screens is one finding with a count
const site = await serve();
const findings = new Map();
let opened = 0;

// Two dates a day apart are drawn where they fall (WCAG 2.5.8, essential place); the list layout holds the same items
const ALLOWED = [/^target-size \| .*\.wk-tl-ms/];

function add(rule, at, detail, where) {
  if (ALLOWED.some((a) => a.test(`${rule} | ${at}`))) return;
  const key = `${rule} | ${at} | ${detail}`;
  const was = findings.get(key) ?? { rule, at, detail, where: new Set() };
  was.where.add(where);
  findings.set(key, was);
}

for (const screen of screens) {
  const browser = await SCREENS[screen].engine.launch();
  for (const look of looks) {
    await Promise.all(people.map(async (who) => {
      const page = await person(browser, screen, look, who);
      for (const c of cases.filter((x) => x.as === who)) {
        const where = `${c.name} ${screen} ${look}`;
        try {
          await open(page, site.base, c);
          await still(page);
          // Run from the harness so the page's own content policy is left as it is
          await page.evaluate(await import("node:fs").then((fs) => fs.readFileSync(AXE, "utf8")));
          const found = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] } })).violations.flatMap((v) => v.nodes.map((n) => ({ rule: v.id, at: n.target.join(" ").replace(/#item-[\w-]+/g, "#item-*"), detail: n.failureSummary.split("\n").slice(1, 2).join(" ").trim().slice(0, 220) }))));
          // A day's button is named by its date; the "+2" drawn under it is not part of what someone would say
          for (const f of found) if (!(f.rule === "label-content-name-mismatch" && f.at.includes("data-day"))) add(f.rule, f.at, f.detail, where);
          // Asked to keep still, nothing may go on moving
          const moving = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && (a.effect?.getComputedTiming().activeDuration ?? 0) > 1000).map((a) => `${a.effect?.target?.className || a.effect?.target?.tagName} ${a.animationName ?? a.transitionProperty}`));
          for (const m of moving) add("reduced-motion", m, "still animating", where);
        } catch (e) { add("did-not-open", c.path, e.message.split("\n")[0], where); }
        opened++;
      }
      await page.context().close();
    }));
  }
  await browser.close();
}
site.close();

const list = [...findings.values()].map((f) => ({ ...f, where: [...f.where] })).sort((a, b) => a.rule.localeCompare(b.rule) || b.where.length - a.where.length);
if (args.out) await writeFile(args.out, JSON.stringify(list, null, 1));
for (const f of list) console.log(`${f.rule}: ${f.at}: ${f.detail} (${f.where.length}x, ${f.where[0]})`);
console.log(`\n${list.length ? "FAIL" : "PASS"}: ${list.length} findings on ${opened} screens`);
process.exitCode = list.length ? 1 : 0;
