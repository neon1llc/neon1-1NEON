// Measure the shared chat panel in phone and desktop browsers.

import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { chromium, webkit } from "playwright";

const base = process.env.LOCAL_1NEON_URL ?? "http://127.0.0.1:5183/1NEON/";
const evidence = process.env.L5_EVIDENCE ?? "/tmp/1neon-chat-fit-evidence";
const looks = [
  { style: "sentinel", mode: "light" },
  { style: "sentinel", mode: "dark" },
  { style: "matrix", mode: "light" },
  { style: "matrix", mode: "dark" },
];
const people = [
  { menu: "default", email: "neon1llc@gmail.com" },
  { menu: "mini", email: "neon1llc+ndojj@gmail.com" },
];
const sizes = [{ width: 390, height: 844 }, { width: 412, height: 915 }];

// Start from a clean local fixture identity and browser look for each geometry case.
async function openPortal(browser, viewport, email, look) {
  const context = await browser.newContext({ viewport, isMobile: viewport.width < 640, hasTouch: viewport.width < 640, deviceScaleFactor: viewport.width < 640 ? 2 : 1 });
  await context.addInitScript(({ email, look }) => {
    localStorage.setItem("1neon.devUser", email);
    localStorage.setItem("neon1.style", look.style);
    localStorage.setItem("neon1.mode", look.mode);
    localStorage.setItem("neon1.theme.shared", "1");
  }, { email, look });
  const page = await context.newPage();
  await page.goto(base, { waitUntil: "domcontentloaded" });
  await page.waitForSelector(".shell");
  await page.waitForFunction(() => document.querySelector(".n1chat-launch") && document.querySelector(".content"));
  await page.waitForTimeout(250);
  return { context, page };
}

// The open panel replaces the button, so compare against its saved closed-state rectangle.
async function openPanel(page) {
  const button = await page.locator(".n1chat-launch").boundingBox();
  assert.ok(button, "chat launcher has a rectangle before opening");
  await page.locator(".n1chat-launch").evaluate((element) => element.click());
  await page.waitForFunction(() => document.querySelector(".n1chat")?.getBoundingClientRect().width > 0);
  await page.waitForTimeout(700);
  return button;
}

// Compare the four edges against the visible window, the page column, and the closed launcher.
async function measureEdges(page, button) {
  return page.locator(".n1chat").evaluate((panel, button) => {
    const r = panel.getBoundingClientRect();
    const content = document.querySelector(".content");
    const cr = content.getBoundingClientRect();
    const cs = getComputedStyle(content);
    const safeProbe = document.createElement("div");
    safeProbe.style.cssText = "position:fixed;visibility:hidden;padding-top:env(safe-area-inset-top)";
    document.body.append(safeProbe);
    const safeTop = parseFloat(getComputedStyle(safeProbe).paddingTop) || 0;
    safeProbe.remove();
    return {
      top: r.top - Math.max(visualViewport?.offsetTop ?? 0, safeTop),
      bottom: r.bottom - (button.y + button.height),
      left: r.left - (cr.left + parseFloat(cs.paddingLeft)),
      right: r.right - (button.x + button.width),
      rect: { x: r.x, y: r.y, width: r.width, height: r.height },
    };
  }, button);
}

// Allow the shared panel's close animation to finish before changing the viewport or reopening it.
async function closePanel(page) {
  await page.getByRole("button", { name: "Close" }).click();
  await page.waitForTimeout(800);
}

// The keyboard is represented by a shortened visual viewport in headless phone emulation.
async function exercisePhone(browser, label) {
  const { context, page } = await openPortal(browser, { width: 390, height: 844 }, "neon1llc@gmail.com", looks[0]);
  const button = await openPanel(page);
  await page.locator(".n1chat").evaluate((panel) => {
    panel.classList.remove("n1chat-portal");
    panel.classList.add("n1neo");
  });
  const signedNeoEdges = await measureEdges(page, button);
  for (const [edge, delta] of Object.entries(signedNeoEdges)) {
    if (edge === "rect") continue;
    assert.ok(Math.abs(delta) <= 0.5, `${label}: signed-in Neo wrapper shares ${edge} alignment (${delta}px)`);
  }
  await page.locator(".n1chat").evaluate((panel) => {
    panel.classList.remove("n1neo");
    panel.classList.add("n1chat-portal");
  });
  assert.equal(await page.locator(".n1chat-tab").count(), 2, `${label}: Neo and owner chat share one panel`);
  await page.locator(".n1chat-tab").nth(1).click();
  const composer = page.locator(".n1chat-input:visible").last();
  await composer.tap();
  assert.equal(await composer.evaluate((el) => el === document.activeElement), true, `${label}: first tap focuses the chat composer`);

  await page.setViewportSize({ width: 390, height: 520 });
  await page.evaluate(() => {
    // Simulate the reduced visual viewport mobile browsers report while the keyboard is open.
    Object.defineProperty(visualViewport, "offsetTop", { configurable: true, value: 14 });
    Object.defineProperty(visualViewport, "height", { configurable: true, value: 280 });
    visualViewport.dispatchEvent(new Event("resize"));
  });
  await page.waitForTimeout(100);
  const keyboardRect = await page.locator(".n1chat").boundingBox();
  const composerRect = await composer.boundingBox();
  assert.ok(keyboardRect && composerRect, `${label}: panel and composer remain laid out with the keyboard`);
  assert.ok(composerRect.y >= keyboardRect.y && composerRect.y + composerRect.height <= keyboardRect.y + keyboardRect.height + 0.5, `${label}: composer stays inside the visual viewport panel`);
  assert.ok(keyboardRect.y >= 14 && keyboardRect.y + keyboardRect.height <= 294.5, `${label}: panel fits the simulated visual viewport (${keyboardRect.y}..${keyboardRect.y + keyboardRect.height})`);

  await page.evaluate(() => {
    (document.activeElement instanceof HTMLElement) && document.activeElement.blur();
    delete visualViewport.offsetTop;
    delete visualViewport.height;
    visualViewport.dispatchEvent(new Event("resize"));
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.waitForTimeout(100);
  await page.evaluate(() => window.scrollTo(0, 360));
  await page.waitForTimeout(200);
  const scrolled = await measureEdges(page, button);
  for (const [edge, delta] of Object.entries(scrolled)) {
    if (edge === "rect") continue;
    assert.ok(Math.abs(delta) <= 0.5, `${label}: ${edge} stays aligned after scrolling (${delta}px)`);
  }

  for (const height of [760, 844]) {
    await closePanel(page);
    await page.setViewportSize({ width: 390, height });
    const visibleAreaButton = await openPanel(page);
    const visibleAreaEdges = await measureEdges(page, visibleAreaButton);
    for (const [edge, delta] of Object.entries(visibleAreaEdges)) {
      if (edge === "rect") continue;
      assert.ok(Math.abs(delta) <= 0.5, `${label}: address-bar viewport ${height}px keeps ${edge} aligned (${delta}px)`);
    }
  }

  await page.setViewportSize({ width: 844, height: 390 });
  await page.waitForTimeout(250);
  await page.locator(".n1chat").evaluate((panel) => { panel.scrollTop = panel.scrollHeight; });
  await page.waitForTimeout(100);
  const landscape = await page.locator(".n1chat").boundingBox();
  const landscapeComposer = await page.locator(".n1chat-form:visible").boundingBox();
  assert.ok(landscape && landscape.y >= 0 && landscape.y + landscape.height <= 390.5, `${label}: panel fits after rotation`);
  assert.ok(landscapeComposer && landscapeComposer.y + landscapeComposer.height <= landscape.y + landscape.height + 0.5, `${label}: composer stays inside the rotated panel`);
  await page.screenshot({ path: `${evidence}/interactions/${label}-landscape.png` });

  await closePanel(page);
  assert.equal(await page.locator(".n1chat").evaluate((el) => el.getBoundingClientRect().width), 0, `${label}: close hides the panel`);
  await context.close();
}

await mkdir(`${evidence}/interactions`, { recursive: true });
const chromiumBrowser = await chromium.launch({ headless: true });
const measured = [];
for (const size of sizes) {
  for (const person of people) {
    for (const look of looks) {
      for (const scenario of ["top", "mid"]) {
        const { context, page } = await openPortal(chromiumBrowser, size, person.email, look);
        await page.evaluate((scenario) => window.scrollTo(0, scenario === "mid" ? 360 : 0), scenario);
        await page.waitForTimeout(100);
        const button = await openPanel(page);
        const edges = await measureEdges(page, button);
        for (const [edge, delta] of Object.entries(edges)) {
          if (edge === "rect") continue;
          assert.ok(Math.abs(delta) <= 0.5, `${size.width}x${size.height} ${person.menu} ${look.style}/${look.mode} ${scenario}: ${edge} is ${delta}px`);
        }
        measured.push({ ...size, menu: person.menu, ...look, scenario, ...edges });
        await context.close();
      }
    }
  }
}

// These are the captured origin/dev rectangles; the phone rules must leave tablet and desktop unchanged.
for (const baseline of [
  { viewport: { width: 768, height: 1024 }, expected: { x: 372, y: 468, width: 380, height: 540 } },
  { viewport: { width: 1280, height: 900 }, expected: { x: 884, y: 344, width: 380, height: 540 } },
]) {
  const { context, page } = await openPortal(chromiumBrowser, baseline.viewport, people[0].email, looks[0]);
  await openPanel(page);
  const rect = await page.locator(".n1chat").boundingBox();
  assert.ok(rect, "tablet or desktop panel has a rectangle");
  for (const [key, expected] of Object.entries(baseline.expected)) {
    assert.ok(Math.abs(rect[key] - expected) <= 0.5, `${baseline.viewport.width}px viewport ${key} remains ${expected}px (got ${rect[key]}px)`);
  }
  await context.close();
}

// Chromium exposes safe-area emulation, so notch and landscape insets can be measured without a device.
for (const safeArea of [
  { viewport: { width: 390, height: 844 }, person: people[0], insets: { top: 59, right: 24, bottom: 34, left: 12 }, tag: "notch-portrait" },
]) {
  const { context, page } = await openPortal(chromiumBrowser, safeArea.viewport, safeArea.person.email, looks[0]);
  const session = await context.newCDPSession(page);
  await session.send("Emulation.setSafeAreaInsetsOverride", { insets: safeArea.insets });
  const envInsets = await page.evaluate(() => {
    const probe = document.createElement("div");
    probe.style.cssText = "position:fixed;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)";
    document.body.append(probe);
    const styles = getComputedStyle(probe);
    const values = [styles.paddingTop, styles.paddingRight, styles.paddingBottom, styles.paddingLeft].map(parseFloat);
    probe.remove();
    return values;
  });
  assert.deepEqual(envInsets, [safeArea.insets.top, safeArea.insets.right, safeArea.insets.bottom, safeArea.insets.left], `${safeArea.tag}: browser applies the emulated safe area`);
  const button = await openPanel(page);
  const edges = await measureEdges(page, button);
  for (const [edge, delta] of Object.entries(edges)) {
    if (edge === "rect") continue;
    assert.ok(Math.abs(delta) <= 0.5, `${safeArea.tag}: ${edge} respects the emulated safe area (${delta}px)`);
  }
  await page.screenshot({ path: `${evidence}/interactions/${safeArea.tag}.png` });
  await context.close();
}

await exercisePhone(chromiumBrowser, "chromium");
await chromiumBrowser.close();

const webkitBrowser = await webkit.launch({ headless: true });
await exercisePhone(webkitBrowser, "webkit");
await webkitBrowser.close();
console.log(`PASS: ${measured.length} phone edge cases, desktop baseline, and Chromium/WebKit phone interactions.`);
