// layout/roll.mjs - Sign out and Preferences say their name on the first press and act on the second, with a mouse and with a finger, in Chrome's engine
// and Safari's; a press left alone closes again. Press checks start each control from a fresh screen, so they never reach the second press.
// Usage: npm run layout:roll -- [--screens desktop,iphone]

import { parseArgs } from "node:util";
import { CASES } from "./cases.mjs";
import { open, person, SCREENS, serve } from "./harness.mjs";

const { values: args } = parseArgs({ options: { screens: { type: "string" } } });
const screens = args.screens?.split(",") ?? ["desktop", "desktop-webkit", "iphone", "phone"];
const home = CASES.find((c) => c.name === "operator-home");
const site = await serve();
const fails = [];
for (const screen of screens) {
  const browser = await SCREENS[screen].engine.launch();
  const page = await person(browser, screen, "sentinel-light", home.as);
  await open(page, site.base, home);
  const press = (at) => (SCREENS[screen].touch ? at.tap() : at.click());
  const expect = async (said, test) => { if (!(await test.then(() => true, () => false))) fails.push(`${screen}: ${said}`); };
  const armed = (name) => page.locator(`.roll-btn.${name}.armed`), wait = { timeout: 3000 };
  await press(page.locator(".menu-btn:visible").first());
  await page.locator(".side.open .foot-acts").waitFor();
  await press(page.locator(".roll-btn.sign-out"));
  await expect("the first press on Sign out does not show its name", armed("sign-out").waitFor(wait));
  await press(page.locator(".roll-btn.preferences"));
  await expect("the first press on Preferences does not show its name", armed("preferences").waitFor(wait));
  await expect("Sign out stays open when Preferences is pressed", armed("sign-out").waitFor({ ...wait, state: "detached" }));
  await expect("a button left alone does not close", armed("preferences").waitFor({ timeout: 6000, state: "detached" }));
  await press(page.locator(".roll-btn.preferences"));
  await armed("preferences").waitFor(wait).catch(() => {});
  await page.waitForTimeout(1000);
  await press(page.locator(".roll-btn.preferences"));
  await expect("the second press on Preferences does not open it", page.locator("dialog[open]").first().waitFor(wait));
  await browser.close();
}
for (const fail of fails) console.error(fail);
console.log(fails.length ? `roll: ${fails.length} to fix` : `roll: ok (${screens.length} screens)`);
process.exit(fails.length ? 1 : 0);
