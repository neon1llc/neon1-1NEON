// layout/scale.mjs - The size rules on every kind of screen (app-core docs/DESIGN.md, "Size, margins, and text roles"): the side margins hold, a title is
// larger than the text under it, and the Controls and Content sizes each move what they should, icons included. The rules are the shared
// scale-audit.mjs in @neon1llc/tokens; this opens the screens for it, on a laptop and a large desktop. Usage: npm run layout:build, then npm run layout:scale -- [--only <regex>] [--widths 1440,1920] [--shots <dir>]

import { parseArgs } from "node:util";
import { chromium } from "playwright";
import { auditPage } from "@neon1llc/tokens/tools/scale-audit.mjs";
import { CASES } from "./cases.mjs";
import { open, person, SCREENS, serve } from "./harness.mjs";

const { values: args } = parseArgs({ options: { only: { type: "string" }, widths: { type: "string" }, shots: { type: "string" } } });
// One of each kind of screen, as the operator, a client, and a visitor
const NAMES = ["operator-home", "client-home", "operator-projects", "operator-all-projects", "operator-all-projects-board", "operator-work-list", "operator-plan", "operator-overview", "operator-people", "operator-settings", "operator-files", "operator-item-panel", "operator-bell", "operator-palette", "operator-new-project", "nobody-sign-in"];
const cases = CASES.filter((c) => (args.only ? new RegExp(args.only).test(c.name) : NAMES.includes(c.name)));
const widths = (args.widths || "1440,1920").split(",").map(Number);
// Figures are drawings with a size of their own, and the sign-in card's wordmark is sized to its card
const DRAWN = "figure svg, .signin .word";

const site = await serve();
const browser = await chromium.launch();
const found = new Map();
const LANES = 2;
await Promise.all(widths.flatMap((width) => Array.from({ length: LANES }, async (_, lane) => {
  SCREENS[`scale${width}`] = { engine: chromium, opts: { viewport: { width, height: Math.round(width * .65) } }, touch: false };
  const pages = {};
  for (const c of cases.filter((_, i) => i % LANES === lane)) {
    const page = pages[c.as] ??= await person(browser, `scale${width}`, "sentinel-light", c.as);
    try {
      await open(page, site.base, c);
      if (args.shots) await page.screenshot({ path: `${args.shots}/${c.name}-${width}.png` });
      for (const line of await auditPage(page, { ignore: DRAWN })) found.set(line, [...(found.get(line) || []), `${c.name}@${width}`]);
    } catch (e) { found.set(`did not open: ${e.message.split("\n")[0]}`, [`${c.name}@${width}`]); }
  }
})));
await browser.close(); site.close();
for (const [line, where] of found) console.log(`${line}  (${where.slice(0, 4).join(", ")}${where.length > 4 ? `, +${where.length - 4}` : ""})`);
console.log(`\n${found.size ? "FAIL" : "PASS"}: ${found.size} findings on ${cases.length} screens at ${widths.join(" and ")}px`);
process.exitCode = found.size ? 1 : 0;
