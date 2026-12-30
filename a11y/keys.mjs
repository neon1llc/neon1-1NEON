// a11y/keys.mjs - Tabs through every layout case: each stop must show a ring and be in view, and nothing pressable is skipped.
// Usage: npm run a11y:keys -- [--looks sentinel-light] [--only <regex>]


import { writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { CASES } from "../layout/cases.mjs";
import { open, person, SCREENS, serve, still } from "../layout/harness.mjs";


const { values: args } = parseArgs({ options: { looks: { type: "string" }, only: { type: "string" }, out: { type: "string" } } });
const looks = args.looks?.split(",") ?? ["sentinel-light", "matrix-dark"];
const cases = CASES.filter((c) => !args.only || new RegExp(args.only).test(c.name));
const people = [...new Set(cases.map((c) => c.as))];

const site = await serve();
const findings = new Map();
let opened = 0;

function add(rule, at, detail, where) {
  const key = `${rule} | ${at} | ${detail}`;
  const was = findings.get(key) ?? { rule, at, detail, where: new Set() };
  was.where.add(where);
  findings.set(key, was);
}

// What has focus: its name, whether a ring shows, and whether something else covers it
function stop() {
  let el = document.activeElement;
  // Focus inside a part's own tree (the site's bar, inside n1-frame) is judged where it is
  while (el?.shadowRoot?.activeElement) el = el.shadowRoot.activeElement;
  if (!el || el === document.body) return null;
  const name = (e) => `${e.tagName.toLowerCase()}${[...e.classList].slice(0, 3).map((c) => `.${c}`).join("")}`;
  const at = `${el.parentElement ? `${name(el.parentElement)} > ` : ""}${name(el)}`;
  const shows = (s) => (s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0 && !/rgba\(.*, 0\)|transparent/.test(s.outlineColor)) || s.boxShadow !== "none";
  let ring = false;
  for (let n = el, i = 0; n && i < 4 && !ring; n = n.parentElement, i++) ring = shows(getComputedStyle(n)) || shows(getComputedStyle(n, "::after")) || shows(getComputedStyle(n, "::before"));
  const b = el.getBoundingClientRect();
  // WCAG 2.4.11 fails a control only when all of it is hidden: its middle and four corners are asked
  const clamp = (v, max) => Math.min(max - 1, Math.max(0, v));
  // Asked in the control's own tree, where a part's inside is seen
  const root = el.getRootNode();
  const shown = [[0.5, 0.5], [0.1, 0.2], [0.9, 0.2], [0.1, 0.8], [0.9, 0.8]].some(([fx, fy]) => {
    const top = root.elementFromPoint(clamp(b.x + b.width * fx, innerWidth), clamp(b.y + b.height * fy, innerHeight));
    return top && (el.contains(top) || top.contains(el) || top.closest("label")?.contains(el));
  });
  const covered = b.width > 0 && (b.bottom <= 0 || b.top >= innerHeight || !shown);
  const over = covered ? root.elementFromPoint(clamp(b.x + b.width / 2, innerWidth), clamp(b.y + b.height / 2, innerHeight)) : null;
  const by = over && b.bottom > 0 && b.top < innerHeight ? `under ${over.parentElement ? `${name(over.parentElement)} > ` : ""}${name(over)}` : covered ? "off screen" : "";
  if (!el.dataset.kbd) el.dataset.kbd = String(Math.random());
  return { at, id: el.dataset.kbd, ring, covered, by, words: (el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 40), typing: el.matches("input, textarea, [contenteditable=true]") };
}

// Things a mouse can press that no key reaches
function unreachable() {
  const can = "a[href], button, input, select, textarea, summary, label, [tabindex], [contenteditable=true]";
  const name = (e) => `${e.tagName.toLowerCase()}${[...e.classList].slice(0, 3).map((c) => `.${c}`).join("")}`;
  return [...document.querySelectorAll("body *")].filter((el) => getComputedStyle(el).cursor === "pointer" && getComputedStyle(el.parentElement).cursor !== "pointer"
    && !el.closest(can) && !el.querySelector(can) && el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && !el.closest("[inert], [aria-hidden=true]"))
    .map((el) => `${name(el.parentElement)} > ${name(el)}`);
}

const browser = await SCREENS.desktop.engine.launch();
for (const look of looks) {
  await Promise.all(people.map(async (who) => {
    const page = await person(browser, "desktop", look, who);
    for (const c of cases.filter((x) => x.as === who)) {
      const where = `${c.name} ${look}`;
      try {
        await open(page, site.base, c);
        await still(page);
        for (const at of await page.evaluate(unreachable)) add("no-key", at, "pressable by mouse only", where);
        const seen = new Set();
        for (let i = 0; i < 160; i++) {
          await page.keyboard.press("Tab");
          // A panel that gives way to the focused control closes on the next frame
          await page.waitForTimeout(40);
          const s = await page.evaluate(stop);
          if (!s) continue;
          if (seen.has(s.id)) break;
          seen.add(s.id);
          if (!s.ring && !s.typing) add("no-ring", s.at, "focus shows nothing", where);
          if (s.covered) add("covered", s.at, `focused control is out of view or covered, ${s.by}`, where);
        }
      } catch (e) { add("did-not-open", c.path, e.message.split("\n")[0], where); }
      opened++;
    }
    await page.context().close();
  }));
}
await browser.close();
site.close();

const list = [...findings.values()].map((f) => ({ ...f, where: [...f.where] })).sort((a, b) => a.rule.localeCompare(b.rule) || b.where.length - a.where.length);
if (args.out) await writeFile(args.out, JSON.stringify(list, null, 1));
for (const f of list) console.log(`${f.rule}: ${f.at}: ${f.detail} (${f.where.length}x, ${f.where[0]})`);
console.log(`\n${list.length ? "FAIL" : "PASS"}: ${list.length} findings on ${opened} screens`);
process.exitCode = list.length ? 1 : 0;
