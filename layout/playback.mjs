// layout/playback.mjs - Walks Play it back in the preview build, in Chrome, Safari's engine, and Firefox, wide and on a phone: it opens on
// today, steps back to a past day the board then shows, takes the keyboard, plays and stops on Escape, and comes back to today. Then Back and
// a reload with the date line open, and a second tab beside it. Usage: node layout/playback.mjs [folder for pictures]
import { mkdirSync } from "node:fs";
import { chromium, firefox, webkit } from "playwright";
import { open, person, serve } from "./harness.mjs";
const out = process.argv[2]; if (out) mkdirSync(out, { recursive: true });
const site = await serve();
let bad = 0;
const win = (width) => ({ opts: { viewport: { width, height: 844 }, deviceScaleFactor: 2 }, touch: width < 700 });
const BOARD = "/o/matris/projects/TANK-1/work?layout=board";

async function walk([name, engine, width, look]) {
  const fail = (...why) => { bad++; console.log("FAIL", name, ...why); };
  const browser = await engine.launch(engine === chromium && process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const page = await person(browser, win(width), look, "admin");
  await open(page, site.base, { name, path: BOARD });
  const parts = (p) => ({ line: p.locator(".pb"), work: p.locator(".wk"), now: p.locator(".pb-now strong"), press: p.locator(".wk-add[aria-pressed]").first(), slider: p.locator(".pb-range") });
  const { line, work, now, press, slider } = parts(page);
  const pastDay = () => work.getAttribute("data-past");
  const want = async (what, test) => { for (let i = 0; i < 40; i++) { if (await test()) return true; await page.waitForTimeout(100); } fail(what); return false; };

  await press.click();
  await line.waitFor({ timeout: 8000 }).catch(() => fail("no date line"));
  await want("opens on today", async () => /Showing today/.test(await now.innerText()) && !(await pastDay()));
  await line.getByRole("button", { name: "Earlier moment" }).click();
  await want("an earlier moment shows a past day", async () => Boolean(await pastDay()));
  const first = await pastDay();
  await slider.focus();
  await page.keyboard.press("PageDown");
  await want("Page Down goes back a week", async () => { const d = await pastDay(); return Boolean(d && first && d < first); });
  await page.keyboard.press("ArrowRight");
  if (out) await page.screenshot({ path: `${out}/${name}-past.png` });
  const spill = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
  if (spill > 0) fail("the page scrolls sideways by", spill);
  const before = await pastDay();
  // A phone's date line is the day, the slider, and one line, with no Play
  if (width >= 700) {
    await line.locator(".pb-play").click();
    await want("Play moves the day forward", async () => (await pastDay()) !== before);
    await page.keyboard.press("Escape");
    await want("Escape stops it", async () => !(await line.getAttribute("data-playing")));
  }
  if (!await line.count()) fail("Escape closed the date line too");

  // Away and Back: the board returns with its date line, and nothing is broken
  await page.evaluate(() => { location.hash = "#/o/matris/people"; });
  await page.locator(".ptable.people").waitFor({ timeout: 8000 });
  await page.goBack();
  await line.waitFor({ timeout: 8000 }).catch(() => fail("Back lost the date line"));
  await page.reload();
  await line.waitFor({ timeout: 15000 }).catch(() => fail("a reload lost the date line"));

  // A second tab plays back by itself: a past day in one leaves the other on today
  const other = await page.context().newPage();
  await other.goto(page.url());
  const two = parts(other);
  await two.line.waitFor({ timeout: 15000 }).catch(() => fail("no date line in a second tab"));
  await two.line.getByRole("button", { name: "Earlier moment" }).click();
  await other.waitForTimeout(400);
  if (!await two.work.getAttribute("data-past")) fail("the second tab didn't show a past day");
  if (await pastDay()) fail("the second tab's day moved the first");
  await two.line.getByRole("button", { name: "Back to today" }).click();
  await other.waitForTimeout(400);
  if (await two.work.getAttribute("data-past")) fail("Back to today left a past day");
  await two.line.getByRole("button", { name: "Close" }).click();
  await other.waitForTimeout(400);
  if (await two.line.count()) fail("Close left the date line");
  if (page.problems?.length) fail("errors:", page.problems);
  console.log(`${name}: opened, past ${first}, ${width < 700 ? "no Play on a phone" : "played"}, Back, reload, second tab`);
  await browser.close();
}
await Promise.all([["wide", chromium, 1440, "sentinel-light"], ["phone", chromium, 390, "matrix-dark"], ["safari", webkit, 1280, "sentinel-dark"], ["iphone", webkit, 390, "sentinel-light"], ["firefox", firefox, 1280, "matrix-light"]].map((one) => walk(one).catch((e) => { bad++; console.log("FAIL", one[0], String(e).slice(0, 400)); })));
site.close();
console.log(bad ? `play it back: ${bad} failed` : "play it back: passed");
process.exit(bad ? 1 : 0);
