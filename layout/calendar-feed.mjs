// layout/calendar-feed.mjs - Walks Subscribe on Home's calendar in the preview build: without a second step it asks for one; with one it gives
// the address once, shows only when it was made after that, lists it in Account safety, replaces it, and turns it off. The preview's API runs
// in the page, so reading an address is the API tests' job (apps/api/src/calendar-feed.test.ts). Usage: node layout/calendar-feed.mjs [folder for pictures]
import { mkdirSync } from "node:fs";
import { chromium, webkit } from "playwright";
import { PEOPLE } from "./cases.mjs";
import { open, person, serve } from "./harness.mjs";
const out = process.argv[2]; if (out) mkdirSync(out, { recursive: true });
const site = await serve();
let bad = 0;
const fail = (...why) => { bad++; console.log("FAIL", ...why); };
const win = (width, extra = {}) => ({ opts: { viewport: { width, height: 844 }, deviceScaleFactor: 2, ...extra }, touch: width < 700 });
for (const [name, engine, width, look, who] of [["wide", chromium, 1440, "sentinel-light", process.env.WHO ?? "admin"], ["phone", chromium, 390, "matrix-dark", process.env.WHO ?? "admin"], ["safari", webkit, 1280, "sentinel-dark", process.env.WHO ?? "admin"], ["iphone", webkit, 390, "sentinel-light", process.env.WHO ?? "admin"]]) {
  const browser = await engine.launch(engine === chromium && process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const page = await person(browser, win(width), look, who);
  await open(page, site.base, { name, path: "/o/matris" });
  const card = page.locator("#coming-up"), panel = card.locator(".cal-sub");
  const shot = async (step) => { if (out) { await page.waitForTimeout(350); await card.screenshot({ path: `${out}/${name}-${step}.png` }); } };
  const spill = async (step) => { const n = await panel.evaluate((el) => { const e = el.getBoundingClientRect(); return [...el.querySelectorAll("*:not(.act-l):not(.act-l *)")].filter((x) => { const r = x.getBoundingClientRect(); return r.width && (r.right > e.right + .5 || r.left < e.left - .5); }).length; }); if (n) fail(name, step, "spills", n); };
  const sub = card.getByRole("button", { name: "Subscribe", exact: true });
  if (!await sub.count()) { fail(name, "no Subscribe button"); await browser.close(); continue; }
  await sub.click();
  await panel.getByRole("button", { name: "Get the address" }).waitFor({ timeout: 8000 }).catch(() => fail(name, "no way to get the address", page.problems));
  await shot("1-offer"); await spill("offer");
  // Nobody in the sample has proved a second step, so the first press asks for one and makes nothing
  await panel.getByRole("button", { name: "Get the address" }).click();
  const confirm = page.locator('dialog[open][aria-label="Confirm it\'s you"]');
  await confirm.waitFor({ timeout: 8000 }).catch(() => fail(name, "an address without a second step"));
  if (out && name === "wide") { await page.waitForTimeout(350); await page.screenshot({ path: `${out}/${name}-0-second-step.png` }); }
  await confirm.getByRole("button", { name: "Close" }).click();
  // Stand in a proved second step: mark the sample's person in the preview's saved data, and load again
  const marked = await page.evaluate(([db, email]) => new Promise((done) => {
    const r = indexedDB.open(db, 1);
    r.onerror = () => done("no database");
    r.onsuccess = () => {
      const store = r.result.transaction("state", "readwrite").objectStore("state"), got = store.get("v1");
      got.onsuccess = () => {
        const saved = got.result, row = saved?.rows?.find((x) => x.email === email && "strongAuth" in x);
        if (!row) return done("no person");
        row.strongAuth = true;
        store.put(saved, "v1").onsuccess = () => done("ok");
      };
    };
  }), ["1neon-preview-layout", PEOPLE[who]]);
  if (marked !== "ok") fail(name, "could not stand in a second step:", marked);
  await page.reload();
  await sub.waitFor({ timeout: 15000 });
  await sub.click();
  await panel.getByRole("button", { name: "Get the address" }).click();
  const field = panel.locator("input[readonly]");
  await field.waitFor({ timeout: 8000 }).catch(async () => fail(name, "no address", await panel.innerText().catch(() => "?")));
  const first = await field.inputValue().catch(() => "");
  if (!/\/1NEON\/api\/calendar\.ics\?key=[A-Za-z0-9_-]{43}$/.test(first)) fail(name, "address", first.replace(/key=.*/, "key=…"));
  await shot("2-address"); await spill("address");
  // Closed and opened again, the address is not shown: only when it was made and last read
  await panel.getByRole("button", { name: "Close Subscribe" }).click();
  await sub.click();
  await panel.getByText("On since").waitFor({ timeout: 8000 }).catch(() => fail(name, "no state after reopening"));
  if (await panel.locator("input").count()) fail(name, "the address is shown again");
  if (!await panel.getByText("Not read by a calendar yet").count()) fail(name, "nothing about being read");
  await shot("3-on"); await spill("on");
  // Account safety lists it beside the devices
  await open(page, site.base, { name, path: "/me" });
  const row = page.locator("#devices li[data-calendar]");
  await row.first().waitFor({ timeout: 8000 }).catch(() => fail(name, "not listed in Account safety"));
  if (out) { await page.locator("#devices").scrollIntoViewIfNeeded(); await page.waitForTimeout(350); await page.locator("#devices").screenshot({ path: `${out}/${name}-4-safety.png` }); }
  if (/key=|calendar\.ics/.test(await page.locator("#devices").innerText())) fail(name, "Account safety shows the address");
  // Replace: the old address answers with nothing, the new one works
  await open(page, site.base, { name, path: "/o/matris" });
  await sub.click();
  const replace = panel.locator(".act").first();
  await replace.waitFor(); await page.waitForTimeout(450);
  // The harness gives every load the same random numbers, so a key made after a reload would repeat the first: step past it
  await page.evaluate(() => void crypto.getRandomValues(new Uint8Array(97)));
  await replace.click(); await replace.click();
  await page.getByRole("button", { name: "Replace", exact: true }).last().click();
  await field.waitFor({ timeout: 8000 }).catch(() => fail(name, "no new address"));
  const second = await field.inputValue().catch(() => "");
  if (!second || second === first) fail(name, "replace gave no new address");
  // Turn off
  await panel.getByRole("button", { name: "Close Subscribe" }).click();
  await sub.click();
  const off = panel.locator(".act.danger");
  await off.waitFor(); await page.waitForTimeout(450);
  await off.click(); await off.click();
  await page.getByRole("button", { name: "Turn off", exact: true }).last().click();
  await panel.getByRole("button", { name: "Get the address" }).waitFor({ timeout: 8000 }).catch(() => fail(name, "still on after turning off"));
  if (page.problems.length) fail(name, page.problems);
  console.log(`${name}: asked for a second step, made, listed, replaced, turned off`);
  await browser.close();
}
site.close(); console.log(bad ? `${bad} failed` : "calendar feed: passed"); process.exit(bad ? 1 : 0);
