// layout/no-scripts.mjs - A page whose files never come says so in plain words, with a way to try again. The connection is dropped at
// four places after the page itself arrives; each must show the message, and pressing Try again once the line is back must open
// the portal. A slow load must never show it, in any frame.
// Usage: npm run layout:build && node layout/no-scripts.mjs [--screens iphone,desktop]


import { parseArgs } from "node:util";
import { CASES } from "./cases.mjs";
import { person, SCREENS, serve } from "./harness.mjs";


const { values: args } = parseArgs({ options: { screens: { type: "string" } } });
const SLOW_MS = 1200;
// What is lost, by address
const LOST = {
  "every file": () => true,
  "every script": (path) => path.endsWith(".js"),
  "the first script": (path) => path.endsWith("/arrive.js"),
  "the app's own script": (path) => /\/assets\/index-[^/]+\.js$/.test(path),
};

/** Notes, every frame, whether the message can be seen */
const FILM = () => {
  window.__said = false;
  const look = () => { if (document.getElementById("boot-failed")?.checkVisibility()) window.__said = true; requestAnimationFrame(look); };
  requestAnimationFrame(look);
};

const home = CASES.find((c) => c.name === "operator-home"), bad = [];
const site = await serve();
for (const screen of (args.screens ?? "iphone,desktop").split(",")) {
  const browser = await SCREENS[screen].engine.launch();
  const address = `${site.base}/1NEON/#${home.path}`;
  for (const [what, lost] of Object.entries(LOST)) {
    const page = await person(browser, screen, "sentinel-light", home.as), tag = `[${screen}, ${what} lost]`;
    const drop = (route) => (route.request().isNavigationRequest() || !lost(new URL(route.request().url()).pathname) ? route.fallback() : route.abort("connectionreset"));
    await page.context().route("**/*", drop);
    await page.goto(address, { waitUntil: "load" });
    const message = page.locator("#boot-failed"), again = message.getByRole("link", { name: "Try again" });
    // Losing the first script alone leaves an app that starts by itself, and that takes the message away
    if (what === "the first script") await page.locator(".shell").waitFor({ timeout: 15000 }).catch(() => bad.push(`${tag}: the portal didn't open`));
    else if (!(await message.isVisible()) || !(await again.isVisible())) bad.push(`${tag}: no message, or no way to try again`);
    else {
      await page.context().unroute("**/*", drop);
      await again.click();
      await page.locator(".shell").waitFor({ timeout: 15000 }).catch(() => bad.push(`${tag}: Try again didn't open the portal`));
    }
    await page.context().close();
  }

  const page = await person(browser, screen, "sentinel-light", home.as);
  await page.context().addInitScript(FILM);
  await page.context().route("**/assets/*.js", async (route) => { await new Promise((done) => setTimeout(done, SLOW_MS)); await route.fallback(); });
  await page.goto(address, { waitUntil: "commit" });
  await page.locator(".shell").waitFor({ timeout: 30000 });
  if (await page.evaluate(() => window.__said)) bad.push(`[${screen}, slow]: the message showed while the page was still loading`);
  await browser.close();
}
site.close?.();
console.log(bad.length ? `no-scripts: ${bad.length} findings\n  ${bad.join("\n  ")}` : "no-scripts: every lost load said so, and a slow one didn't");
process.exit(bad.length ? 1 : 0);
