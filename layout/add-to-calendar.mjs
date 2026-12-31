// layout/add-to-calendar.mjs - Presses Add to calendar on Home's calendar and in a card's panel in the preview build and reads the file the browser is handed:
// one event, a whole day or a time in the organization's time zone, a link back, and no amount. Usage: node layout/add-to-calendar.mjs [folder for pictures]
import { mkdirSync, readFileSync } from "node:fs";
import { chromium, webkit } from "playwright";
import { open, person, serve } from "./harness.mjs";
const out = process.argv[2]; if (out) mkdirSync(out, { recursive: true });
const site = await serve();
let bad = 0;
const fail = (...why) => { bad++; console.log("FAIL", ...why); };
const win = (width, extra = {}) => ({ opts: { viewport: { width, height: 844 }, deviceScaleFactor: 2, acceptDownloads: true, ...extra }, touch: width < 700 });
for (const [name, engine, width, look, who] of [["wide", chromium, 1440, "sentinel-light", "editor"], ["phone", chromium, 390, "matrix-dark", "viewer"], ["safari", webkit, 1280, "sentinel-dark", "editor"], ["iphone", webkit, 390, "sentinel-light", "editor"]]) {
  const browser = await engine.launch(engine === chromium && process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const page = await person(browser, win(width), look, who);
  await open(page, site.base, { name, path: "/o/matris" });
  const card = page.locator("#coming-up");
  // Every day this month that holds something, first to last
  const days = await card.locator(".day:not(.blank)").evaluateAll((all) => all.filter((d) => d.querySelector(".mark")).map((d) => d.dataset.day));
  if (!days.length) { fail(name, "no dated day this month"); await browser.close(); continue; }
  let files = 0, timed = 0, whole = 0;
  for (const day of days) {
    await card.locator(`[data-day="${day}"]`).click();
    // The day eases into view; a press while it moves can land beside the button
    await page.waitForTimeout(450);
    const rows = card.locator(".cal-day-list li");
    for (let i = 0; i < await rows.count(); i++) {
      const row = rows.nth(i), act = row.locator(".act").first(), title = (await row.locator(".t").evaluate((t) => t.firstChild.textContent)).trim();
      // The first press only names the action; the second makes the file
      await act.click();
      if (out && !files) await page.locator(".cal-day").screenshot({ path: `${out}/${name}-armed.png` });
      const [download] = await Promise.all([page.waitForEvent("download", { timeout: 8000 }).catch(() => null), act.click()]);
      if (!download) { fail(name, day, title, "no file"); continue; }
      const text = readFileSync(await download.path(), "utf8"), lines = text.replace(/\r\n /g, "").split("\r\n");
      const get = (k) => lines.find((l) => l.startsWith(k))?.slice(k.length);
      files++;
      if (!/\.ics$/.test(download.suggestedFilename())) fail(name, title, "name", download.suggestedFilename());
      if (lines.filter((l) => l === "BEGIN:VEVENT").length !== 1 || lines[0] !== "BEGIN:VCALENDAR" || lines.at(-2) !== "END:VCALENDAR") fail(name, title, "shape");
      if (text.split("\r\n").some((l) => Buffer.byteLength(l) > 75) || /[^\r]\n/.test(text)) fail(name, title, "line length or endings");
      if (/\$|\d\.\d\d\b/.test(text)) fail(name, title, "an amount is in the file");
      const allDay = get("DTSTART;VALUE=DATE:"), at = get("DTSTART:");
      if (allDay) { whole++; if (allDay !== day.replace(/-/g, "") && !(allDay < day.replace(/-/g, ""))) fail(name, title, "day", allDay, day); }
      else if (/^\d{8}T\d{6}Z$/.test(at ?? "")) timed++;
      else fail(name, title, "no start");
      const url = get("URL:");
      if (!url?.includes("/o/matris")) fail(name, title, "link", url);
      if (files === 1) console.log(`${name}: "${title}" on ${day} reads "${get("SUMMARY:")}", ${allDay ? `all day ${allDay}` : at}, ${url}`);
      // The toast says the file is a copy
      const said = await page.getByText("It's a copy, so later changes here won't reach it").first().isVisible().catch(() => false);
      if (!said) fail(name, title, "nothing said about staying current");
      if (out && files === 1) await page.screenshot({ path: `${out}/${name}-made.png` });
    }
    // Nothing in the day panel reaches past it
    const spill = await page.locator(".cal-day").evaluate((el) => { const e = el.getBoundingClientRect(); return [...el.querySelectorAll(".cal-day-list *:not(.act-l):not(.act-l *)")].filter((x) => { const r = x.getBoundingClientRect(); return r.width && (r.right > e.right + .5 || r.left < e.left - .5); }).length; });
    if (spill) fail(name, day, "spills", spill);
  }
  // The same file from a card's own panel, under its Due date: one press, and the words show above the open panel
  const link = card.locator('.cal-day-list .t a[href*="#item-"]').first();
  if (!(await link.count())) fail(name, "no card on the last dated day");
  else {
    // Opened from the project's list by its title: the preview's addresses carry no second # for the card
    const title = (await link.textContent()).trim(), key = (await link.getAttribute("href")).match(/projects\/([^/]+)\//)[1];
    await open(page, site.base, { name, path: `/o/matris/projects/${key}/work?layout=list` });
    await page.locator(".wk .item-open").filter({ hasText: title }).first().click();
    const add = page.locator(".panel-facts .pfact-cal");
    await add.waitFor({ timeout: 8000 }).catch(() => fail(name, "no Add to calendar under the card's Due date"));
    const [download] = await Promise.all([page.waitForEvent("download", { timeout: 8000 }).catch(() => null), add.click().catch(() => null)]);
    const text = download ? readFileSync(await download.path(), "utf8") : "";
    if (!/\r\nSUMMARY:.* \(due\)\r\n/.test(text) || !/\r\nURL:.*\/o\/matris\/projects\//.test(text.replace(/\r\n /g, ""))) fail(name, "card", "file", text.slice(0, 200));
    // Seen means in the top layer, over the open panel (the page under a panel answers no pointer, so a point test can't tell)
    const seen = await page.locator(".toast").evaluate((t) => t.matches(":popover-open") && /Subscribe, on Home,|won't reach it\.$/.test(t.textContent)).catch(() => false);
    if (!seen) fail(name, "card", "the words are hidden or missing");
    if (out) await page.screenshot({ path: `${out}/${name}-card.png` });
  }
  if (page.problems.length) fail(name, page.problems);
  console.log(`${name}: ${files} files from ${days.length} days (${whole} whole days, ${timed} timed)`);
  await browser.close();
}
site.close(); console.log(bad ? `${bad} failed` : "add to calendar: passed"); process.exit(bad ? 1 : 0);
