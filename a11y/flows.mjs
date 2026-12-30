// a11y/flows.mjs - Opens each window over the page from the keyboard: focus goes in, Escape closes it, focus comes back,
// and what changes is announced.
// Usage: npm run a11y:flows


import { open, person, SCREENS, serve, still } from "../layout/harness.mjs";


const O = "/o/matris";
const P = (key, rest) => `${O}/projects/${key}/${rest}`;
// Each opener is a control pressed with Enter; the window it opens is found by where focus lands
const OPENERS = [
  ["bell", `${O}/workspace`, ".bell-btn"],
  ["search", `${O}/workspace`, ".search-btn"],
  ["chat", `${O}/workspace`, ".n1chat-launch"],
  ["organizations", `${O}/workspace`, "button.org >> visible=true >> nth=0", ".menu-btn >> visible=true >> nth=0"],
  ["item-panel", P("TANK-1", "work?layout=list"), ".wk-title >> nth=2"],
  ["row-menu", P("TANK-1", "work?layout=list"), ".row-menu-btn >> visible=true >> nth=0"],
  ["dates-menu", P("TANK-1", "work?layout=timeline"), ".wk-tl-title .wk-dm > button >> nth=0"],
  ["people-row-menu", `${O}/people`, ".row-menu-btn >> visible=true >> nth=0"],
];
// Every button on these screens that asks for a window or a confirmation
const SWEEP = [P("SRC-1", "proposal"), P("MORPH-1", "execute"), `${O}/documents`, `${O}/settings`, `${O}/people`, P("ZION-1", "closeout"), P("SRC-1", "needs"), P("TANK-1", "overview"), `${O}/agreement`];

const site = await serve();
const browser = await SCREENS.desktop.engine.launch();
const bad = [];
let checked = 0;

const where = (page) => page.evaluate(() => { const a = document.activeElement; return a && a !== document.body ? `${a.tagName.toLowerCase()}.${[...a.classList].join(".")} "${(a.getAttribute("aria-label") || a.textContent || "").trim().slice(0, 30)}"` : "nothing"; });

async function run(page, name, path, opener, first) {
  await open(page, site.base, { path });
  await still(page);
  // A part inside the closed menu is reached by opening the menu first, as a person would
  if (first) {
    await page.locator(first).focus();
    await page.keyboard.press("Enter");
    await page.waitForTimeout(600);
  }
  const from = page.locator(opener).first();
  if (!(await from.count())) return bad.push(`${name}: no opener ${opener} on ${path}`);
  await page.keyboard.press("Tab");
  await from.focus();
  await from.evaluate((el) => { el.dataset.from = "1"; });
  await page.keyboard.press("Enter");
  await page.waitForTimeout(500);
  checked++;
  const inside = await page.evaluate(() => !!document.activeElement?.closest("dialog, [role=dialog], [role=menu], [popover], .menu, .n1chat, [cmdk-root], .wk-dm-form"));
  if (!inside) {
    // A plain disclosure keeps focus on its button, and the next Tab goes into what it showed
    await page.keyboard.press("Tab");
    const next = await page.evaluate(() => !!document.activeElement?.closest("dialog, [role=dialog], [role=menu], [popover], .menu, .n1chat"));
    if (!next) bad.push(`${name}: focus neither moved in nor is next, now on ${await where(page)}`);
  }
  await page.keyboard.press("Escape");
  await page.waitForTimeout(500);
  const back = await page.evaluate(() => document.activeElement?.dataset.from === "1");
  if (!back) bad.push(`${name}: after Escape focus is on ${await where(page)}, not the opener`);
}

const page = await person(browser, "desktop", "sentinel-light", "operator");
for (const [name, path, opener, first] of OPENERS) await run(page, name, path, opener, first).catch((e) => bad.push(`${name}: ${e.message.split("\n")[0]}`));

// Press every button that opens a modal window, and hold each to the same rule
for (const path of SWEEP) {
  await open(page, site.base, { path });
  await still(page);
  const count = await page.locator("main button:visible").count();
  for (let i = 0; i < count; i++) {
    await open(page, site.base, { path });
    await still(page);
    const b = page.locator("main button:visible").nth(i);
    if (!(await b.count()) || (await b.isDisabled())) continue;
    const label = ((await b.getAttribute("aria-label")) || (await b.textContent()) || "").trim().slice(0, 40);
    await page.keyboard.press("Tab");
    await b.focus();
    await b.evaluate((el) => { el.dataset.from = "1"; });
    await page.keyboard.press("Enter");
    await page.waitForTimeout(350);
    const state = await page.evaluate(() => {
      const modal = [...document.querySelectorAll("dialog[open], [role=dialog], [role=alertdialog]")].find((d) => d.checkVisibility());
      return { modal: !!modal, inside: !!modal?.contains(document.activeElement), named: !!(modal?.getAttribute("aria-label") || modal?.getAttribute("aria-labelledby")), lost: document.activeElement === document.body };
    });
    checked++;
    const at = `${path} "${label}"`;
    if (state.lost) bad.push(`${at}: focus is lost after the press`);
    if (!state.modal) continue;
    if (!state.inside) bad.push(`${at}: window opens, focus stays outside`);
    if (!state.named) bad.push(`${at}: window has no name`);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(350);
    if (!(await page.evaluate(() => document.activeElement?.dataset.from === "1"))) bad.push(`${at}: after Escape focus is on ${await where(page)}`);
  }
}
await browser.close();
site.close();
for (const line of bad) console.log(line);
console.log(`\n${bad.length ? "FAIL" : "PASS"}: ${bad.length} findings on ${checked} presses`);
process.exitCode = bad.length ? 1 : 0;
