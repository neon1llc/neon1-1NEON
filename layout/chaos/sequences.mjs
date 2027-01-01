// layout/chaos/sequences.mjs - The ways a person can reach a state, each ending in a named state that a fresh load can also reach.
// A sequence is { id, core?, when?(c, win), pre?(t), run(t) }: `run` ends by returning what the fresh load is told to match
// ({ look, path, viewport, skew, scheme, bare, init, after, open: false to skip the fresh picture }), or null when the screen
// has nothing to do it with. `core` marks the small slice CI runs on every push.


import { PLAIN, settle } from "../harness.mjs";


// The control that opens each overlay
const TRIGGERS = {
  menu: "button.menu-btn:visible", search: ".search-btn:visible", help: ".help-btn:visible", pages: "button[aria-label=Pages]:visible",
  bell: ".bell-btn:visible", view: ".vm-btn:visible", display: "button.wk-add:has-text('Display'):visible", item: "button.item-open:visible", neo: ".n1chat-launch:visible",
};
// One page for each stylesheet that loads on its own: the printed sheet, Work's layouts, the plan, and the item panel
const SRC = "/o/matris/projects/SRC-1";
const TOUR = [`${SRC}/proposal`, `${SRC}/work?layout=board`, `${SRC}/work?layout=calendar`, `${SRC}/plan`];
const LOOKS = ["matrix-dark", "matrix-light", "sentinel-dark", "sentinel-light"];
const pause = (ms) => new Promise((r) => setTimeout(r, ms));
const style = (look) => look.split("-")[0], mode = (look) => look.split("-")[1];

/** Thrown when a screen has nothing this sequence can act on */
export class Skip extends Error {}

/** What a sequence can do with a page, the same on every screen */
export function kit(page, base, c, win, look) {
  const t = { page, base, c, win, look, notes: [] };
  const where = (name) => { const sel = TRIGGERS[name]; return page.locator(sel).first(); };
  t.has = async (name) => (await page.locator(TRIGGERS[name]).count()) > 0;
  t.need = async (name) => { if (!(await t.has(name))) throw new Skip(name); };
  t.press = async (name) => { await t.need(name); await where(name).click(); };
  t.center = async (name) => { await t.need(name); const b = await where(name).boundingBox(); return { x: b.x + b.width / 2, y: b.y + b.height / 2 }; };
  t.tap = (p) => page.mouse.click(p.x, p.y);
  t.open = () => page.evaluate(() => window.__chaos.openNow());
  t.isOpen = async () => { const o = await t.open(); return o.dialogs.length > 0 || o.side || o.expanded > 0 || await page.locator(".n1chat.n1chat-portal:visible").count() > 0; };
  t.note = (kind, detail) => t.notes.push({ kind, detail });
  /** Closes whatever is open the way a person would: Escape, as often as it takes (no more than four times) */
  t.reset = async () => {
    for (let i = 0; i < 4 && (await t.isOpen()); i++) { await page.keyboard.press("Escape"); await pause(450); }
    if (await t.isOpen()) t.note("stuck-open", `still open after four presses of Escape: ${JSON.stringify(await t.open())}`);
  };
  /** Shut by Escape: where the focus lands (it must not be lost to the page) */
  t.closeChecked = async (name) => {
    const was = await page.evaluate(() => window.__chaos.focused());
    await page.keyboard.press("Escape"); await pause(700);
    if (await t.isOpen()) return t.reset();
    const now = await page.evaluate(() => window.__chaos.focused());
    if (!now && (await where(name).count())) t.note("focus-lost", `focus fell to the page after ${name} closed (it was on ${was || "nothing"} before)`);
  };
  const lookOf = (on) => on.evaluate(() => `${document.documentElement.hasAttribute("data-effects") ? "matrix" : "sentinel"}-${document.documentElement.classList.contains("n1-dark") ? "dark" : "light"}`);
  t.lookNow = () => lookOf(page);
  /** One change of look, as a person makes it: light or dark on the menu's switch, the theme in Preferences (the sliders in the open menu) */
  t.flip = async (axis, on = page) => {
    const menuOpen = () => on.evaluate(() => !!document.querySelector("aside.side.open"));
    if (!(await menuOpen())) { await on.locator(TRIGGERS.menu).first().click(); await pause(700); }
    if (axis === "style") {
      const now = style(await lookOf(on)), to = LOOKS.map(style).find((x) => x !== now);
      // The first press names the button, the second opens Preferences
      const prefs = on.locator(".side.open .preferences"); await prefs.click(); await pause(500); await prefs.click();
      await on.locator("dialog.n1-settings[open]").waitFor();
      await on.locator(`dialog.n1-settings .n1-sw:has(input[value="${to}"])`).click(); await pause(250);
      await on.keyboard.press("Escape"); await on.locator("dialog.n1-settings[open]").waitFor({ state: "detached" }).catch(() => {}); await pause(400);
      if (await menuOpen()) { await on.keyboard.press("Escape"); await pause(600); }
      return;
    }
    await on.locator('[role=switch][aria-label="Dark mode"]').first().click(); await pause(250);
    await on.keyboard.press("Escape"); await pause(600);
  };
  /** From one look to another through the menu's two switches */
  t.goTo = async (to, on = page) => {
    const now = await on.evaluate(() => `${document.documentElement.hasAttribute("data-effects") ? "matrix" : "sentinel"}-${document.documentElement.classList.contains("n1-dark") ? "dark" : "light"}`);
    if (style(now) !== style(to)) await t.flip("style", on);
    if (mode(now) !== mode(to)) await t.flip("mode", on);
  };
  t.second = async () => { const p = await page.context().newPage(); await p.goto(page.url()); await settle(p); return p; };
  t.hash = () => page.evaluate(() => location.hash.slice(1));
  return t;
}

// Every ordered pair of looks, and the overlays a sequence can open
const pairs = LOOKS.flatMap((a) => LOOKS.filter((b) => b !== a).map((b) => [a, b]));
const OVERLAYS = ["search", "help", "pages", "bell", "view", "display", "item", "neo"];
const NEXT = { menu: "search", search: "help", help: "bell", bell: "menu", pages: "search", view: "bell" };

// Each sequence: the steps to its end state, which a fresh load must match
export const SEQUENCES = [
  // --- Looks ---
  ...pairs.map(([a, b]) => ({
    id: `look:${a}>${b}`, core: a === "matrix-dark" && b === "sentinel-light" || a === "sentinel-light" && b === "matrix-dark", seed: a,
    // The case the owner saw on the site: a saved look, a reload, then a switch to the other
    async run(t) { await t.page.reload(); await settle(t.page); await t.goTo(b); return { look: b }; },
  })),
  { id: "look:twice-fast", seed: "matrix-dark", async run(t) { await t.page.locator(TRIGGERS.menu).first().click(); await pause(700); const sw = t.page.locator("[role=switch][aria-label='Dark mode']").first(); await sw.click(); await sw.click(); await pause(300); await t.page.keyboard.press("Escape"); await pause(600); return { look: "matrix-dark" }; } },
  { id: "look:other-tab", seed: "matrix-dark", core: true,
    async run(t) { const p = await t.second(); await t.goTo("sentinel-light", p); await t.page.bringToFront(); for (let i = 0; i < 32 && (await t.lookNow()) !== "sentinel-light"; i++) await pause(250); await pause(500); await p.close(); return { look: "sentinel-light" }; } },
  { id: "look:device-flip", seed: "matrix-light", bare: true,
    async run(t) {
      // A device that never chose a look: the account's own setting and the device decide, and the device changes its mind
      await t.page.reload(); await settle(t.page);
      await t.page.emulateMedia({ colorScheme: "dark" }); await pause(900);
      return { look: "matrix-light", bare: true, scheme: "dark" };
    } },
  { id: "motion:device-flip", core: true,
    async run(t) { await t.page.emulateMedia({ reducedMotion: "reduce" }); await pause(500); await t.page.emulateMedia({ reducedMotion: "no-preference" }); await pause(500); return {}; } },
  { id: "motion:setting-flip", when: (c) => /-me$/.test(c.name),
    async run(t) { await t.page.getByText("Reduced", { exact: true }).click(); await pause(500); await t.page.getByText("Smooth", { exact: true }).click(); await pause(500); return {}; } },
  ...OVERLAYS.map((o) => ({
    id: `look-while-open:${o}`, seed: "matrix-dark",
    // The look changes in another tab while this one has a panel open, then the panel is closed
    async run(t) { await t.press(o); await pause(700); const p = await t.second(); await t.goTo("sentinel-light", p); await t.page.bringToFront(); await pause(700); await p.close(); await t.closeChecked(o); return { look: "sentinel-light" }; },
  })),
  { id: "look-while-open:menu", seed: "matrix-dark", async run(t) { await t.press("menu"); await pause(700); await t.page.evaluate(() => { localStorage.setItem("neon1.style", "sentinel"); localStorage.setItem("neon1.mode", "light"); dispatchEvent(new StorageEvent("storage", { key: "neon1.style" })); }); await pause(700); await t.closeChecked("menu"); return { look: "sentinel-light" }; } },

  // --- Hands ---
  ...["menu", ...OVERLAYS].flatMap((o) => [2, 3].map((n) => ({
    id: `press-${n}x:${o}`, core: o === "menu" && n === 2 || o === "search" && n === 3,
    // The same control pressed again before it has finished: wherever it ends, it closes with Escape and leaves nothing behind
    async run(t) { const at = await t.center(o); for (let i = 0; i < n; i++) await t.tap(at); await pause(900); await t.reset(); return {}; },
  }))),
  ...Object.entries(NEXT).map(([a, b]) => ({
    id: `open-then:${a}>${b}`, core: a === "menu",
    async run(t) { const A = await t.center(a), B = await t.center(b); await t.tap(A); await pause(80); await t.tap(B); await pause(900); await t.reset(); return {}; },
  })),
  ...["menu", "search", "help", "bell", "item"].map((o) => ({
    id: `press-esc:${o}`, core: o === "menu",
    async run(t) {
      const at = await t.center(o); await t.tap(at); await pause(40); await t.page.keyboard.press("Escape"); await pause(1000);
      if (await t.isOpen()) t.note("esc-ignored", `Escape 40ms after ${o} was pressed left it open: ${JSON.stringify(await t.open())}`);
      await t.reset(); return {};
    },
  })),

  // --- History ---
  { id: "history:views", core: true, when: (c) => /-(projects|home)$/.test(c.name),
    async run(t) {
      const go = (h) => t.page.evaluate((x) => { location.hash = x; }, h);
      await go("/o/matris/projects?view=board"); await pause(150); await go("/o/matris/documents"); await pause(150); await go("/o/matris/people"); await pause(150);
      await t.page.goBack(); await t.page.goBack(); await pause(80); await t.page.goForward(); await t.page.goBack(); await t.page.goBack(); await pause(900);
      return { path: await t.hash() };
    } },
  { id: "history:item", core: true, async run(t) {
    await t.press("item"); await pause(700);
    await t.page.goBack(); await pause(80); await t.page.goForward(); await pause(80); await t.page.goBack(); await pause(900);
    return { path: await t.hash() };
  } },
  { id: "history:layouts", when: (c) => /work-list$/.test(c.name),
    async run(t) {
      for (const l of ["Board", "Spreadsheet", "Calendar", "Timeline", "List"]) { await t.page.getByRole("button", { name: l, exact: true }).first().click(); await pause(250); }
      await t.page.goBack(); await t.page.goBack(); await pause(100); await t.page.goBack(); await t.page.goForward(); await pause(1000);
      return { path: await t.hash() };
    } },
  { id: "history:reload-item", async run(t) { await t.press("item"); await pause(800); const path = await t.hash(); await t.page.reload(); await settle(t.page); return { path }; } },
  { id: "history:bfcache",
    async run(t) { await t.page.goto(t.base + PLAIN); await t.page.goBack(); await settle(t.page); await pause(500); return { path: await t.hash() }; } },
  { id: "print", async run(t) { await t.page.emulateMedia({ media: "print" }); await pause(300); await t.page.emulateMedia({ media: "screen" }); await pause(500); return {}; } },

  // --- Styles ---
  // Pages bring their own stylesheets when first opened, and those stay for the rest of the visit. After one page of each kind,
  // this screen and what opens over it must still look as they do in a visit that never went there. Search is left out: it lists
  // the projects just seen, so it differs by design
  ...[null, "help", "item", "view", "display"].map((o) => ({
    id: `styles:tour${o ? `>${o}` : ""}`, core: o === null || o === "help" || o === "item",
    async run(t) {
      if (o) await t.need(o);
      const home = await t.hash();
      for (const stop of TOUR) { await t.page.evaluate((x) => { location.hash = x; }, stop); await settle(t.page); await pause(400); }
      await t.page.evaluate((x) => { location.hash = x; }, home); await settle(t.page); await pause(400);
      const show = async (p) => { if (o) { await p.locator(TRIGGERS[o]).first().click(); await pause(1000); } };
      await show(t.page);
      return { path: home, after: show };
    },
  })),

  // --- Size ---
  { id: "size:rotate", core: true,
    async run(t) { const v = t.win.size; await t.page.setViewportSize({ width: v.height, height: v.width }); await pause(600); await t.page.setViewportSize(v); await pause(800); return {}; } },
  { id: "size:rotate-menu-open",
    async run(t) { const v = t.win.size; await t.press("menu"); await pause(100); await t.page.setViewportSize({ width: v.height, height: v.width }); await pause(700); await t.page.setViewportSize(v); await pause(800); await t.reset(); return {}; } },
  { id: "size:rotate-mid-open",
    async run(t) { const v = t.win.size; await t.press("search"); await t.page.setViewportSize({ width: v.height, height: v.width }); await pause(60); await t.page.setViewportSize(v); await pause(800); await t.reset(); return {}; } },
  { id: "size:breakpoints", when: (c, win) => win.id.startsWith("desk"),
    async run(t) {
      const v = t.win.size;
      for (const w of [1201, 1199, 1101, 1099, 961, 959, 861, 859, 721, 719, 641, 639, 521, 519, 321]) { await t.page.setViewportSize({ width: w, height: v.height }); await pause(120); }
      await t.page.setViewportSize(v); await pause(900); return {};
    } },
  { id: "size:height", async run(t) { const v = t.win.size; await t.page.setViewportSize({ width: v.width, height: Math.round(v.height * 0.55) }); await pause(500); await t.page.setViewportSize(v); await pause(800); return {}; } },
  { id: "size:text-200", core: true,
    // Text at 200% is set after the load here and before it on the fresh side
    async run(t) { await t.page.evaluate(() => { document.documentElement.style.fontSize = "200%"; }); await pause(500); return { init: () => addEventListener("DOMContentLoaded", () => { document.documentElement.style.fontSize = "200%"; }) }; } },

  // --- Time ---
  ...[["2h", 2 * 3600e3], ["midnight", 14.2 * 3600e3]].map(([n, ms]) => ({
    id: `clock:${n}`, core: n === "midnight",
    // The tab is hidden, the clock moves on, and the tab is shown again
    async run(t) {
      // Marks what is drawn now: a screen drawn again for the new date no longer carries the mark
      await t.page.evaluate(() => document.querySelector("main")?.setAttribute("data-chaos", "old"));
      await t.page.evaluate((skew) => { self.__skew = skew; Object.defineProperty(document, "visibilityState", { value: "hidden", configurable: true }); document.dispatchEvent(new Event("visibilitychange")); }, ms);
      await pause(300);
      await t.page.evaluate(() => { Object.defineProperty(document, "visibilityState", { value: "visible", configurable: true }); document.dispatchEvent(new Event("visibilitychange")); dispatchEvent(new Event("focus")); });
      await pause(1500);
      // The preview's API makes its dates from the clock at boot, so neither its words nor a fresh load can be the reference; what must
      // hold is that the screens are drawn again once the date has changed
      if (n === "midnight" && await t.page.evaluate(() => !!document.querySelector("main[data-chaos=old]"))) t.note("stale-day", "after midnight the screen was not drawn again for the new date");
      return n === "midnight" ? { compare: false } : { skew: ms };
    },
  })),

  // --- Loading ---
  { id: "load:fonts-late",
    pre: (t) => t.page.context().route(/\.woff2?(\?|$)/, async (r) => { await pause(3000); await r.continue(); }),
    async run() { await pause(1200); return { }; } },
  { id: "load:fonts-blocked", pre: (t) => t.page.context().route(/\.woff2?(\?|$)/, (r) => r.abort()),
    async run() { return { block: /\.woff2?(\?|$)/ }; } },
  { id: "load:css-late", core: true,
    pre: (t) => t.page.context().route(/\.css(\?|$)/, async (r) => { await pause(3000); await r.continue(); }),
    async run() { await pause(1200); return {}; } },
  { id: "load:chunk-fails-once", when: (c) => /work-list$/.test(c.name), core: true,
    // A layout's code fails to download once; the person gets a way to try again and the second try works
    async run(t) {
      let failed = 0;
      await t.page.context().route(/Layout-[\w-]+\.js/, (r) => { if (!failed++) return r.abort(); return r.continue(); });
      await t.page.getByRole("button", { name: "Board", exact: true }).first().click(); await pause(1500);
      const blank = await t.page.evaluate(() => document.querySelector("main")?.innerText.trim().length ?? 0);
      if (!blank) t.note("blank", "the screen is blank after a layout's code failed to load");
      const again = t.page.getByRole("button", { name: /try again|retry|reload/i }).first();
      if (await again.count()) await again.click(); else { await t.page.getByRole("button", { name: "List", exact: true }).first().click(); await pause(300); await t.page.getByRole("button", { name: "Board", exact: true }).first().click(); }
      await pause(1500);
      if (!(await t.page.locator(".board, [class*=board]").count())) t.note("no-way-back", "after a failed layout, pressing Board again did not show the board");
      return { path: await t.hash() };
    } },
  { id: "data:read-fails", core: true,
    pre: (t) => t.page.addInitScript(() => { self.__fault = 1e9; }),
    // Every read fails, then answers: the screen must offer a way to try again, never stay blank
    async run(t) {
      // The page retries a few times first (about three seconds), so it gets eight before it must have a way to try again
      const retry = t.page.getByRole("button", { name: /try again|retry|sign in again/i }).first();
      await retry.waitFor({ timeout: 8000 }).catch(() => {});
      const text = await t.page.evaluate(() => document.body.innerText.trim().replace(/\s+/g, " "));
      if (!(await retry.count())) t.note("no-retry", `reads failed and, after eight seconds, the screen offers no way to try again; it says: "${text.slice(0, 80)}"`);
      await t.page.evaluate(() => { self.__fault = 0; });
      if (await retry.count()) await retry.click(); else await t.page.reload();
      await settle(t.page); return {};
    } },
  { id: "data:late-after-leaving", when: (c) => /home$/.test(c.name),
    // A read that answers after the person went to another screen must not draw over it
    async run(t) {
      await t.page.evaluate(() => { self.__lag = 2500; location.hash = "/o/matris/documents"; });
      await pause(300); await t.page.evaluate(() => { location.hash = "/o/matris/people"; self.__lag = 0; });
      await pause(3500); return { path: await t.hash() };
    } },
  { id: "session:other-tab-signs-out", when: (c) => /-home$/.test(c.name),
    async run(t) {
      const p = await t.second(); await p.evaluate(() => { location.hash = "/me"; }); await settle(p);
      await p.getByRole("button", { name: "Sign out" }).first().click(); await pause(800); await p.close();
      await t.page.evaluate(() => { location.hash = "/o/matris/people"; }); await pause(1500);
      const text = await t.page.evaluate(() => document.body.innerText.trim().length);
      if (text < 20) t.note("blank", "the screen is blank after the person signed out in another tab");
      return { open: false };
    } },
];
