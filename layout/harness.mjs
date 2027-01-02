// layout/harness.mjs - Serves the built portal on fixture data and opens one screen of it the same way every time.
// The build is the branch preview (VITE_PREVIEW=layout): the real API and the MATRIS fixture run in the browser, so a
// check needs no backend. Shared site files come from layout/site.mjs: a pinned copy, and the shared stylesheet from its package.


import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium, devices, webkit } from "playwright";
import { PEOPLE } from "./cases.mjs";
import { SITE, siteFile } from "./site.mjs";
import { scaleCss } from "@neon1llc/tokens/tools/desktop-scale.mjs";


// The repo root and the layout build the checks serve
const ROOT = fileURLToPath(new URL("..", import.meta.url));
const APP = process.env.LAYOUT_APP || join(ROOT, "apps/web/dist-layout/1NEON");
const SITE_COPY = process.env.LAYOUT_SITE || SITE;
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".json": "application/json", ".woff2": "font/woff2", ".webp": "image/webp" };

// Every screen is drawn at one moment, so "2 days late" and the calendar's month never move
const NOW = Date.parse("2026-12-16T15:00:00Z");

/** Engines and windows: wide and short desktops, an iPhone, and Chrome on a phone */
export const SCREENS = {
  desktop: { engine: chromium, opts: { viewport: { width: 1440, height: 900 } } },
  "desktop-webkit": { engine: webkit, opts: { viewport: { width: 1280, height: 800 } } },
  short: { engine: chromium, opts: { viewport: { width: 900, height: 548 } } },
  // A phone on its side, both engines, the sizes of common phones
  "side-667": { engine: webkit, opts: { viewport: { width: 667, height: 375 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, touch: true },
  "side-740": { engine: chromium, opts: { viewport: { width: 740, height: 360 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, touch: true },
  "side-844": { engine: webkit, opts: { viewport: { width: 844, height: 390 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, touch: true },
  "side-932": { engine: webkit, opts: { viewport: { width: 932, height: 430 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, touch: true },
  iphone: { engine: webkit, opts: { ...devices["iPhone 13"] }, touch: true },
  phone: { engine: chromium, opts: { viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }, touch: true },
};
export const LOOKS = ["sentinel-light", "sentinel-dark", "matrix-light", "matrix-dark"];

// Chrome on Linux rounds a font's height to whole pixels, so its text can sit half a pixel further from true than on a Mac
export const ROUNDING = process.platform === "linux" ? 0.5 : 0;

// A page of the same site that runs no portal
export const PLAIN = "/shared/neon1.css";


/** Serve the build under /1NEON/ and the pinned site files at the root */
export async function serve() {
  const isFile = async (p) => { try { return (await stat(p)).isFile(); } catch { return false; } };
  await stat(join(APP, "index.html")).catch(() => { throw new Error(`no build at ${APP}: run npm run layout:build`); });
  const server = createServer(async (req, res) => {
    const path = normalize(decodeURIComponent(new URL(req.url, "http://local").pathname));
    const app = path.startsWith("/1NEON");
    const file = app ? join(APP, path.slice(6)) : await siteFile(path, SITE_COPY);
    const found = file && (!app || (await isFile(file))) ? file : app && !extname(path) ? join(APP, "index.html") : undefined;
    if (!found) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { "content-type": TYPES[extname(found)] ?? "application/octet-stream", "cache-control": "max-age=600" });
    const body = await readFile(found);
    // The site's build scales its stylesheets for desktops (neon1-site scripts/bundle.mjs); the pinned copies are as written
    res.end(!app && found.endsWith(".css") ? scaleCss(body.toString(), { root: path.endsWith("/neon1.css") }) : body);
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  return { base: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}


// Runs before any page script: one clock, fixed random sequences, one look, one person
function fix([now, user, style, mode, once, skew]) {
  const Real = Date, from = Real.now();
  // The chaos test moves the clock by setting self.__skew (a tab left open for two hours)
  self.__skew = skew || 0;
  // It moves by the minute: an id carries the moment it was made, and a person's color comes from their id
  const at = () => now + self.__skew + Math.floor((Real.now() - from) / 60_000) * 60_000;
  // eslint-disable-next-line no-global-assign
  Date = class extends Real { constructor(...a) { if (a.length) super(...a); else super(at()); } static now() { return at(); } };
  const sequence = (seed) => () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  Math.random = sequence(7);
  // Ids draw from their own, so nothing else that asks for a number changes them
  const next = sequence(11);
  Crypto.prototype.getRandomValues = function (a) { const b = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); for (let i = 0; i < b.length; i++) b[i] = Math.floor(next() * 256); return a; };
  Crypto.prototype.randomUUID = function () { const h = Array.from({ length: 32 }, () => Math.floor(next() * 16).toString(16)); h[12] = "4"; h[16] = "a"; const s = h.join(""); return `${s.slice(0, 8)}-${s.slice(8, 12)}-${s.slice(12, 16)}-${s.slice(16, 20)}-${s.slice(20)}`; };
  try {
    // The chaos test keeps what a person saved across a reload: the choices are written only the first time
    // ("bare" is a device that has never chosen a look: the account's own theme and the device's setting decide)
    if (!once || !localStorage.getItem("chaos.seeded")) {
      localStorage.setItem("1neon.previewUser.layout", user);
      if (once !== "bare") { localStorage.setItem("neon1.style", style); localStorage.setItem("neon1.mode", mode); localStorage.setItem("neon1.theme.shared", "1"); }
      if (once) localStorage.setItem("chaos.seeded", "1");
    }
    // The welcome window offers itself a moment after the first screen, so it stays away except where it is the case
    if (localStorage.getItem("layout.welcome")) sessionStorage.setItem("1neon.tour-offered", "ask");
    else sessionStorage.setItem("1neon.tour-offered", "1");
    // What the preview can't hold is written into its answers here: a passkey 1NEON didn't add, a second check already set up, and a client with
    // no card saved
    const [passkey, confirm, unsaved] = ["passkey", "confirm", "unsaved"].map((name) => localStorage.getItem(`layout.${name}`));
    if (passkey || confirm || unsaved) {
      const parse = JSON.parse;
      JSON.parse = (text, revive) => {
        const v = parse(text, unsaved ? function (k, x) { return k === "payMethod" || k === "paySaved" ? undefined : revive ? revive.call(this, k, x) : x; } : revive);
        if (!v || typeof v !== "object" || !("factors" in v && "orgs" in v)) return v;
        return { ...v, ...(passkey && { unknownPasskey: true }), ...(confirm && { factors: { ...v.factors, totp: true, sms: true } }) };
      };
    }
  } catch { /* about:blank has no storage */ }
}

// Safari's engine learns its window's size, and whether it has a mouse, only after a page starts to load. On a slow machine
// the page begins as another window, and some of its text keeps that size. A window here never changes, so the answers are
// written into the styles before the browser reads them: a desktop has a mouse, a phone has a finger, and both know their width
// Each stylesheet is asked for once: a long walk opens hundreds of windows, and one answer lost in the crowd ended the whole run
const sheets = new Map();
const YES = "(min-width: 0px)", NO = "(max-width: 0px)";
async function pinWindow(ctx, { touch = false, opts: { viewport } }) {
  const pin = (css) => css.replace(/@media[^{]*/g, (query) => query
    .replace(/\((any-)?(hover: ?hover|pointer: ?fine)\)/g, touch ? NO : YES)
    .replace(/\((any-)?(hover: ?none|pointer: ?coarse)\)/g, touch ? YES : NO)
    .replace(/\((min|max)-width: ?([\d.]+)px\)/g, (_, side, at) => ((side === "min" ? viewport.width >= at : viewport.width <= at) ? YES : NO)));
  await ctx.route(/\.css(\?|$)/, async (route) => {
    if (!route.request().url().startsWith("http://127.0.0.1")) return route.abort();
    // A window that closes while a stylesheet is on its way takes the answer with it, and there is nothing left to style
    try {
      const url = route.request().url();
      if (!sheets.has(url)) { const res = await fetch(url); if (!res.ok) return await route.continue(); sheets.set(url, await res.text()); }
      await route.fulfill({ contentType: "text/css; charset=utf-8", body: pin(sheets.get(url)) });
    } catch (e) { if (!/disposed|has been closed/.test(e.message)) throw e; }
  });
  await ctx.addInitScript(([finger, yes, no]) => {
    const ask = window.matchMedia.bind(window);
    window.matchMedia = (q) => ask(q.replace(/\((any-)?(hover: ?hover|pointer: ?fine)\)/g, finger ? no : yes).replace(/\((any-)?(hover: ?none|pointer: ?coarse)\)/g, finger ? yes : no));
  }, [touch, YES, NO]);
}

/** A browser context as one person, in one window and look. `screen` is a name in SCREENS or a window of its own.
 * `live` is for the chaos test: motion on, real media queries, and what a person saved stays saved across a reload */
export async function person(browser, screen, look, who, live = null) {
  const [style, mode] = look.split("-");
  const spec = typeof screen === "string" ? SCREENS[screen] : screen;
  const ctx = await browser.newContext({ ...spec.opts, colorScheme: live?.scheme ?? mode, reducedMotion: live ? "no-preference" : "reduce", locale: "en-US", timezoneId: "America/New_York" });
  await ctx.addInitScript(fix, [NOW, PEOPLE[who], style, mode, live ? (live.bare ? "bare" : true) : false, live?.skew ?? 0]);
  // The preview's own banner is not part of the portal
  await ctx.addInitScript(() => addEventListener("DOMContentLoaded", () => { const s = document.createElement("style"); s.textContent = ".demo-bar { display: none !important; } body { --demo-h: 0px !important; }"; document.head.append(s); }));
  if (live) await ctx.route((u) => !/^(127\.0\.0\.1|localhost)$/.test(u.hostname), (r) => r.abort());
  else await pinWindow(ctx, spec);
  const page = await ctx.newPage();
  page.problems = [];
  page.on("pageerror", (e) => page.problems.push(`page error: ${e.message}`));
  page.on("console", (m) => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) page.problems.push(`console: ${m.text().slice(0, 200)}`); });
  return page;
}

/** Wait until the screen has its data, fonts, and final size */
export async function settle(page) {
  await page.waitForLoadState("networkidle", { timeout: 15000 }).catch(() => {});
  await page.evaluate(() => document.fonts.ready);
  // Neo's tabs and its count join a signed-in screen only once that screen is in (lib/settled.ts), so a
  // picture taken before then would catch the bare launcher
  if (await page.waitForFunction(() => !document.querySelector(".help-btn") || document.querySelector(".n1chat-only-mark"), null, { timeout: 10000 }).then(() => true, () => false)) await page.waitForTimeout(400);
  // Two equal readings of the page's text and height in a row
  await page.evaluate(async () => {
    let was = "";
    for (let i = 0; i < 40; i++) {
      const now = `${document.body.innerText.length} ${document.documentElement.scrollHeight} ${document.body.scrollHeight} ${document.querySelectorAll("[aria-busy=true]").length}`;
      if (now === was && !document.querySelector("[aria-busy=true], [data-held]")) return;
      was = now;
      await new Promise((r) => setTimeout(r, 120));
    }
  });
}

// Cards fit and place themselves after they are drawn, so this waits until no box has moved or changed size for three readings
export const still = (page) => page.evaluate(async () => {
  for (let was = "", same = 0, i = 0; same < 3 && i < 60; i++) {
    await new Promise((r) => setTimeout(r, 150));
    const now = [...document.querySelectorAll("main, main *")].map((e) => { const b = e.getBoundingClientRect(); return [b.x, b.y, b.width, b.height].join(); }).join();
    same = now === was ? same + 1 : 0;
    was = now;
  }
});

/** Open one case */
/** Mark the preview's saved person (by email) as having proved a second step. Answers "ok", or what was missing */
export const secondStep = (page, email) => page.evaluate(([db, who]) => new Promise((done) => {
  const r = indexedDB.open(db, 1);
  r.onerror = () => done("no database");
  r.onsuccess = () => {
    const store = r.result.transaction("state", "readwrite").objectStore("state"), got = store.get("v1");
    got.onsuccess = () => {
      const saved = got.result, row = saved?.rows?.find((x) => x.email === who && "strongAuth" in x);
      if (!row) return done("no person");
      row.strongAuth = true;
      store.put(saved, "v1").onsuccess = () => done("ok");
    };
  };
}), ["1neon-preview-layout", email]);


export async function open(page, base, c) {
  // Only while the reach of each case is being recorded (scripts/reach/record.mjs)
  await page.reach?.(c.name);
  page.problems.length = 0;
  // A fresh document each time: the preview keeps its address in the fragment
  // The seeded Math.random gives every load the same history key, so the app would restore the scroll an earlier case left,
  // and a field there tucks Neo's launcher away. The remembered spots are forgotten first
  await page.goto(base + PLAIN); await page.evaluate(() => sessionStorage.removeItem("1neon.entries"));
  if (c.welcome) { await page.goto(base + PLAIN); await page.evaluate(() => localStorage.setItem("layout.welcome", "1")); }
  if (c.passkey) { await page.goto(base + PLAIN); await page.evaluate(() => localStorage.setItem("layout.passkey", "1")); }
  for (const name of ["confirm", "unsaved"]) if (c[name]) { await page.goto(base + PLAIN); await page.evaluate((n) => localStorage.setItem(`layout.${n}`, "1"), name); }
  // Nothing remembered, as on a new device: no organization is open yet
  if (c.fresh) { await page.goto(base + PLAIN); await page.evaluate(() => localStorage.clear()); }
  await page.goto("about:blank");
  await page.goto(`${base}/1NEON/#${c.path}`);
  await settle(page);
  // An address the fixture doesn't know opens the demo's own door instead, and every check would then pass on that one page
  if (c.as && c.as !== "nobody" && await page.locator(".demo-pick").count()) throw new Error(`${c.name}: ${c.as} is not signed in; PEOPLE in layout/cases.mjs no longer matches the fixture`);
  // A person who has proved a second step: nobody in the sample has, so the preview's saved person is marked and loaded again
  if (c.strong) {
    const marked = await secondStep(page, c.strong);
    if (marked !== "ok") throw new Error(`${c.name}: could not stand in a second step: ${marked}`);
    await page.reload(); await settle(page);
  }
  if (c.welcome) {
    await page.locator("dialog[open]").waitFor();
    await page.evaluate(() => localStorage.removeItem("layout.welcome"));
    await settle(page);
  }
  if (c.passkey) { await page.locator(".passkey-note").waitFor(); await page.evaluate(() => localStorage.removeItem("layout.passkey")); }
  if (c.unsaved) await page.locator(".pay-method").waitFor();
  // The second check an approval asks for, as the API's answer opens it, with an emailed code on its way
  if (c.confirm) { await page.evaluate(() => dispatchEvent(new CustomEvent("1neon:confirm", { detail: { approve: true } }))); await page.getByRole("button", { name: "Email me a code" }).click(); await page.locator('input[name="email-code"]').waitFor(); }
  for (const name of ["confirm", "unsaved"]) if (c[name]) await page.evaluate((n) => localStorage.removeItem(`layout.${n}`), name);
  // A field the page focuses on its own (New project's name) is focused again here, so a picture never depends on whether
  // something drawn later took focus first
  if (c.focus) { await page.locator(c.focus).first().focus(); await page.waitForTimeout(200); }
  // A state that needs a press (an open panel, the bell, the search box with letters in it)
  if (c.follow) { const href = await page.locator(c.follow).first().getAttribute("href"); await page.goto("about:blank"); await page.goto(`${base}/1NEON/${href.replace(/^[^#]*/, "")}`); await settle(page); }
  if (c.click) {
    // On a sideways phone a field can sit under Neo's button as the page loads, and the button stays tucked until a little scroll
    if (c.click === ".n1chat-launch" && await page.locator(".n1chat-launch.n1chat-tucked").count()) {
      await page.evaluate(() => { for (const e of [document.scrollingElement, document.body]) e.scrollTop += 120; });
      await page.waitForTimeout(500);
    }
    // A press that never lands says what it found: the target's classes and what held focus (Neo's launcher tucks away while a field has it)
    await page.locator(c.click).first().click({ timeout: 8000 }).catch(async (e) => {
      // Found the way the press looks for it: a selector like :text-is() means nothing to the page itself
      const target = await page.locator(c.click).first().evaluate((t) => { const b = t.getBoundingClientRect(), over = document.elementFromPoint(b.x + b.width / 2, b.y + b.height / 2); return `target "${t.className}" at ${Math.round(b.x)},${Math.round(b.y)}, under ${over ? `${over.tagName.toLowerCase()}.${String(over.className.baseVal ?? over.className).split(" ")[0]}` : "nothing"}`; }, null, { timeout: 1000 }).catch(() => "no target");
      const seen = `${target}, focus on ${await page.evaluate(() => { const a = document.activeElement; return a ? `${a.tagName.toLowerCase()}.${String(a.className).split(" ")[0]}` : "nothing"; }).catch(() => "page gone")}`;
      throw new Error(`${e.message.split("\n")[0]} ${seen}`);
    });
    await page.waitForTimeout(500);
  }
  // A second press, on what the first one opened
  if (c.then) { await settle(page); await page.locator(c.then).first().click({ timeout: 8000 }); }
  if (c.type) {
    // The box's code comes on the press, so on a busy machine it can open after that half second, and letters typed before it are lost
    await page.waitForFunction(() => document.activeElement?.matches("input, textarea, [contenteditable]"), null, { timeout: 10_000 });
    await page.keyboard.type(c.type);
    await page.waitForTimeout(400);
    // A search reads every project before it lists: wait for it, so the picture holds the whole list
    await page.waitForFunction(() => !document.querySelector("[cmdk-loading]"), null, { timeout: 10_000 }).catch(() => {});
    // Results from each project join and re-rank as they arrive: wait until the list's rows and words hold still for three readings
    await page.evaluate(async () => {
      for (let was = "", same = 0, i = 0; same < 3 && i < 60; i++) {
        await new Promise((r) => setTimeout(r, 150));
        const list = document.querySelector("[cmdk-list]");
        const now = list ? [...list.querySelectorAll("[cmdk-item]")].map((e) => `${e.innerText}|${e.getAttribute("aria-selected")}|${e.innerHTML.length}`).join("\n") : "";
        same = now === was ? same + 1 : 0;
        was = now;
      }
    });
  }
  // A phone's keyboard takes the lower 300px of what shows; the page learns of it only through the visual viewport
  if (c.keyboard) {
    await page.locator(c.keyboard).first().click({ timeout: 8000 });
    await page.evaluate(() => { const height = innerHeight - 300; Object.defineProperty(visualViewport, "height", { configurable: true, get: () => height }); visualViewport.dispatchEvent(new Event("resize")); });
    await page.waitForTimeout(400);
  }
  if (c.click || c.type) await settle(page);
}
