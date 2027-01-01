// a11y/screens.mjs - Runs axe's WCAG 2.2 AA rules on every layout case, in each window and look.
// Usage: npm run a11y:screens -- [--screens desktop,iphone] [--looks sentinel-light] [--only <regex>]


import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { parseArgs } from "node:util";
import { CASES } from "../layout/cases.mjs";
import { findingList } from "../layout/findings.mjs";
import { LOOKS, open, person, SCREENS, serve, still } from "../layout/harness.mjs";


const { values: args } = parseArgs({ options: { screens: { type: "string" }, looks: { type: "string" }, only: { type: "string" }, out: { type: "string" } } });
const screens = args.screens?.split(",") ?? ["desktop", "iphone"];
const looks = args.looks?.split(",") ?? LOOKS;
const cases = CASES.filter((c) => !args.only || new RegExp(args.only).test(c.name));
const people = [...new Set(cases.map((c) => c.as))];
const AXE = readFileSync(createRequire(import.meta.url).resolve("axe-core/axe.min.js"), "utf8");

const site = await serve();
const findings = findingList();
let opened = 0;

// Two dates a day apart are drawn where they fall (WCAG 2.5.8, essential place); the list layout holds the same items
const ALLOWED = [/^target-size \| .*\.wk-tl-ms/];
// A bar that starts before the days on screen shows its end beside the pinned names; the chart scrolls to the rest
const PINNED = /^target-size \| button\[data-item=.*partially obscured.*work-timeline/;

function add(rule, at, detail, where) {
  if (ALLOWED.some((a) => a.test(`${rule} | ${at}`)) || PINNED.test(`${rule} | ${at} ${detail} ${where}`)) return;
  findings.add({ rule, at, detail }, where);
}

/** axe's findings on the screen as it stands, and anything still moving */
async function check(page, where) {
  const found = await page.evaluate(async () => (await window.axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"] } })).violations.flatMap((v) => v.nodes.map((n) => ({ rule: v.id, at: n.target.join(" ").replace(/#item-[\w-]+/g, "#item-*"), detail: n.failureSummary.split("\n").slice(1, 2).join(" ").trim().slice(0, 220) }))));
  // A day's button is named by its date; the "+2" drawn under it is not part of what someone would say
  for (const f of found) if (!(f.rule === "label-content-name-mismatch" && f.at.includes("data-day"))) add(f.rule, f.at, f.detail, where);
  // Asked to keep still, nothing may go on moving
  const moving = await page.evaluate(() => document.getAnimations().filter((a) => a.playState === "running" && (a.effect?.getComputedTiming().activeDuration ?? 0) > 1000).map((a) => `${a.effect?.target?.className || a.effect?.target?.tagName} ${a.animationName ?? a.transitionProperty}`));
  for (const m of moving) add("reduced-motion", m, "still animating", where);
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
          await page.evaluate(AXE);
          await check(page, where);
          // The open chat window has more than the tab it opens on: each of the others is shown and checked too
          if (c.click === ".n1chat-launch" && !c.keyboard) {
            const tabs = page.locator(".n1chat-tab:visible");
            for (let i = 1; i < await tabs.count(); i++) {
              await tabs.nth(i).click();
              await still(page);
              await check(page, `${c.name}, tab ${i + 1} ${screen} ${look}`);
              opened++;
            }
          }
        } catch (e) { add("did-not-open", c.path, e.message.split("\n")[0], where); }
        opened++;
      }
      await page.context().close();
    }));
  }
  await browser.close();
}
site.close();

await findings.report(args.out, `${opened} screens`);
