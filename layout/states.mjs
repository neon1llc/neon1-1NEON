// layout/states.mjs - Every control on every screen in cases.mjs, and in what a press opens, in every state and theme. The measuring is shared
// (state-check.mjs in @neon1llc/tokens); this opens the screens for it.
// With --sizes: Controls and Content at 50% and 150% on a 320px phone and a computer, and the sizes between where an end fails.
// With --motion: every change of state eases, and switches at once with motion reduced (docs/DESIGN.md in neon1-site, "Motion").
// Usage: npm run layout:build && npm run layout:states -- [--only <regex>] [--screens desktop,phone] [--looks "ink light,ember dark"]
//   [--since <commit>] [--part 1/4] [--map <file>] [--report <file.html>], a page picturing everything the change reaches


import { writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { chromium } from "playwright";
import { LOOKS } from "@neon1llc/tokens/tools/state-check.mjs";
import { motionWalk } from "@neon1llc/tokens/tools/motion-walk.mjs";
import { sizeWalk } from "@neon1llc/tokens/tools/size-walk.mjs";
import { stateWalk } from "@neon1llc/tokens/tools/state-walk.mjs";
import { changeTrace } from "@neon1llc/tokens/tools/change-trace.mjs";
import { CASES } from "./cases.mjs";
import { open, person, SCREENS, serve } from "./harness.mjs";


const { values: args } = parseArgs({ options: { sizes: { type: "boolean" }, motion: { type: "boolean" }, depth: { type: "string", default: "2" }, minutes: { type: "string", default: "40" }, only: { type: "string" }, screens: { type: "string" }, looks: { type: "string" }, lanes: { type: "string", default: "6" }, map: { type: "string" }, part: { type: "string", default: "1/1" }, since: { type: "string" }, report: { type: "string" } } });
const cases = CASES.filter((c) => (args.only ? new RegExp(args.only).test(c.name) : !/^(editor(?!-neon$)|viewer(?!-passkey))-/.test(c.name)));
// The size walk's phone is the narrowest one. It isn't in the harness, whose every window has pictures to match
SCREENS.narrow = { engine: chromium, opts: { viewport: { width: 320, height: 640 }, isMobile: true, hasTouch: true }, touch: true };
const windows = (args.screens ?? (args.sizes ? "narrow,desktop" : "desktop,phone")).split(",");
const looks = args.looks ? LOOKS.filter((l) => args.looks.split(",").includes(l.name)) : LOOKS;

const site = await serve();
const browser = await chromium.launch();
// Some browser calls have no limit of their own, and one that never answers holds the walk until CI cuts it, naming
// nothing. Closing a page that has been open this long ends the call, and the walk tries the way in once more, then names it
const STEP_MS = 5 * 60_000;
const limited = (page) => { const timer = setTimeout(() => page.context().close().catch(() => {}), STEP_MS); page.context().once("close", () => clearTimeout(timer)); return page; };
// Each opening is a new visitor, so nothing a press saved carries to the next
const screens = windows.flatMap((screen) => cases.map((c) => ({ name: `${screen} ${c.name}`, touch: !!SCREENS[screen].touch, open: async (cookie, moving) => { const page = limited(await person(browser, screen, "sentinel-light", c.as)); if (moving) await page.emulateMedia({ reducedMotion: "no-preference" }); if (cookie) await page.context().addCookies([{ name: "n1_look", value: cookie, url: site.base }]); await open(page, site.base, c); return page; } })));
const [part, parts] = args.part.split("/").map(Number), mine = screens.filter((_, i) => i % parts === part - 1);
const trace = args.since ? changeTrace({ base: args.since, styles: ["apps/web/src", "layout/site/shared"], source: ["apps/web/src"] }) : null;
const exceptions = [
  { rule: "vanishes", at: "span.wk-choose > select.wk-cell", why: "on a phone its value is drawn by the line of words over it, which can end in dots" },
  { rule: "can't be pressed", at: "header.top.driver-active-element-parent", why: "the tour covers the page it points at until its card is answered" },
  { rule: "can't be pressed", at: "ul.checklist > li > span.act-slot", why: "starting the tour draws the checklist under it, out of reach until the tour ends" },
  { rule: "does nothing", at: "div.zoom > button.icon-act", why: "on a day before the board had a card, only the percent in the menu beside it changes, which the walk can't read" },
  { rule: "can't be pressed", at: "nav.tabbar.driver-active-element-parent", why: "the tour covers the page it points at until its card is answered" },
];
if (args.sizes) { const { bad } = await sizeWalk(mine, {
  lanes: +args.lanes, skip: ".demo-bar, .skip", whole: !args.only && !args.screens && parts === 1,
  exceptions: [{ rule: "off its middle", at: "> button.day", why: "a day's number stays at the top of its square, on one line with the days that have dots under it" }],
}); await browser.close(); site.close(); process.exit(bad ? 1 : 0); }
if (args.motion) { const { bad, rows } = await motionWalk(mine.map((s) => ({ ...s, open: (reduced) => s.open(undefined, !reduced) })), { depth: +args.depth, minutes: +args.minutes, hands: +args.lanes, skip: ".demo-bar, .skip", whole: !args.only && !args.screens && parts === 1 }); if (args.report) await writeFile(args.report, JSON.stringify(rows, null, 1)); await browser.close(); site.close(); process.exit(bad ? 1 : 0); }
const { bad, map, unseen } = await stateWalk(mine, { looks, exceptions, trace, whole: parts === 1, report: args.report, skip: ".demo-bar, .skip", hands: +args.lanes });
// The parts are compared at the end (states.yml): a changed rule none of them saw drawn was not checked
if (parts > 1) await writeFile(`states-unseen-${part}.json`, JSON.stringify(unseen));
if (args.map) await writeFile(args.map, JSON.stringify(map));
await browser.close();
site.close();
process.exit(bad ? 1 : 0);
