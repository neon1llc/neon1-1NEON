// layout/states.mjs - Every control on every screen in cases.mjs, and in what a press opens, in every state and theme. The measuring is shared
// (state-check.mjs in @neon1llc/tokens); this opens the screens for it.
// Usage: npm run layout:build && npm run layout:states -- [--only <regex>] [--screens desktop,phone] [--looks "ink light,ember dark"]
//   [--since <commit>] [--part 1/4] [--map <file>] [--report <file.html>], a page picturing everything the change reaches


import { writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { chromium } from "playwright";
import { LOOKS } from "@neon1llc/tokens/tools/state-check.mjs";
import { stateWalk } from "@neon1llc/tokens/tools/state-walk.mjs";
import { changeTrace } from "@neon1llc/tokens/tools/change-trace.mjs";
import { CASES } from "./cases.mjs";
import { open, person, SCREENS, serve } from "./harness.mjs";


const { values: args } = parseArgs({ options: { only: { type: "string" }, screens: { type: "string", default: "desktop,phone" }, looks: { type: "string" }, lanes: { type: "string", default: "6" }, map: { type: "string" }, part: { type: "string", default: "1/1" }, since: { type: "string" }, report: { type: "string" } } });
const cases = CASES.filter((c) => (args.only ? new RegExp(args.only).test(c.name) : !/^(admin|arranged|editor|viewer)-/.test(c.name)));
const looks = args.looks ? LOOKS.filter((l) => args.looks.split(",").includes(l.name)) : LOOKS;

const site = await serve();
const browser = await chromium.launch();
// Each opening is a new visitor, so nothing a press saved carries to the next
const screens = args.screens.split(",").flatMap((screen) => cases.map((c) => ({ name: `${screen} ${c.name}`, touch: !!SCREENS[screen].touch, open: async () => { const page = await person(browser, screen, "sentinel-light", c.as); await open(page, site.base, c); return page; } })));
const [part, parts] = args.part.split("/").map(Number), mine = screens.filter((_, i) => i % parts === part - 1);
const trace = args.since ? changeTrace({ base: args.since, styles: ["apps/web/src", "layout/site/shared"], source: ["apps/web/src"] }) : null;
const exceptions = [
  { rule: "vanishes", at: "span.wk-choose > select.wk-cell", why: "on a phone its value is drawn by the line of words over it, which can end in dots" },
  { rule: "can't be pressed", at: "header.top.driver-active-element-parent", why: "the tour covers the page it points at until its card is answered" },
  { rule: "can't be pressed", at: "ul.checklist > li > span.act-slot", why: "starting the tour draws the checklist under it, out of reach until the tour ends" },
  { rule: "can't be pressed", at: "nav.tabbar.driver-active-element-parent", why: "the tour covers the page it points at until its card is answered" },
];
const { bad, map, unseen } = await stateWalk(mine, { looks, exceptions, trace, whole: parts === 1, report: args.report, skip: ".demo-bar, .skip", hands: +args.lanes });
// The parts are compared at the end (states.yml): a changed rule none of them saw drawn was not checked
if (parts > 1) await writeFile(`states-unseen-${part}.json`, JSON.stringify(unseen));
if (args.map) await writeFile(args.map, JSON.stringify(map));
await browser.close();
site.close();
process.exit(bad ? 1 : 0);
