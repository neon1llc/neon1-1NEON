// layout/press.mjs - Presses every control on every case, each from a fresh screen, and fails on one that does nothing,
// one that raises an error, or one that opens something out of line.
// Usage: npm run layout:press -- [--screens desktop,iphone] [--look sentinel-light] [--only <regex>] [--out <file>]


import { writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { CASES } from "./cases.mjs";
import { open, person, PLAIN, ROUNDING, SCREENS, serve } from "./harness.mjs";
import { EXCEPTIONS, OFF_TOKEN, QUIET } from "./exceptions.mjs";


const { values: args } = parseArgs({ options: { screens: { type: "string" }, look: { type: "string" }, only: { type: "string" }, out: { type: "string" } } });
const screens = args.screens?.split(",") ?? ["desktop", "iphone"];
const look = args.look ?? "sentinel-light";
const cases = CASES.filter((c) => !args.only || new RegExp(args.only).test(c.name));
const PAGES = 3;

// Serve the built app; findings are keyed so a repeat adds a place
const site = await serve();
const findings = new Map();
let pressed = 0;

// Record a finding unless a listed exception covers it
function add(rule, at, detail, where) {
  if (EXCEPTIONS.some((e) => e.rule === rule && at.includes(e.at) && (!e.detail || e.detail.test(detail)))) return;
  const key = `${rule} | ${at} | ${detail}`;
  if (!findings.has(key)) findings.set(key, { rule, at, detail, where });
}

// Every control that can be pressed, with a name that is the same wherever the same control appears
function controls() {
  // How a page arrived (at-once, on a slow machine) is no part of a control's address
  const steps = (el) => { const out = []; for (let n = el, i = 0; n && n.nodeType === 1 && i < 4; n = n.parentElement, i++) out.unshift(n.tagName.toLowerCase() + [...n.classList].filter((c) => !/^(is-|on$|active|at-once$)/.test(c)).slice(0, 2).map((c) => `.${c}`).join("")); return out.join(" > "); };
  const words = (el) => (el.getAttribute("aria-label") ?? el.textContent).trim().replace(/\s+/g, " ");
  // A window over the page, Neo's on a phone included, keeps what is under it out of reach
  const dialog = [...document.querySelectorAll("dialog:modal, .n1chat[aria-modal=true]")].filter((e) => e.checkVisibility()).pop();
  const set = [...document.querySelectorAll("button, summary, a[href], [role=button], [role=menuitem], [role=option], [role=switch], input[type=checkbox], input[type=radio]")];
  return set.map((el, i) => ({ el, i })).filter(({ el }) => !el.disabled && el.getAttribute("aria-disabled") !== "true" && el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && !(dialog && !dialog.contains(el)) && !el.closest("[inert], .demo-bar, .n1chat, .n1chat-launch, .skip") && el.getBoundingClientRect().width > 1)
    .map(({ el, i }) => {
      const href = el.getAttribute("href") ?? "";
      // One of a list of like rows stands for them all: numbers, names, and ids are left out of its name
      const kind = `${steps(el)} ${el.closest("li, tr, article, .item") ? "" : words(el).replace(/\d+/g, "#")}`;
      return { i, kind, label: words(el).slice(0, 60), at: steps(el), href, out: /^(https?:|mailto:|tel:|sms:)/.test(href) || el.target === "_blank", picked: el.matches("[aria-pressed=true], [aria-current], [aria-selected=true], input[type=radio]:checked") || (el.matches("a.brand") && el.href === location.href) };
    });
}

// Counts what a press changes: the page, its address, its focus, or a message on it. What a round button changes on
// itself is counted apart
function watch() {
  window.__changes = window.__own = 0;
  new MutationObserver((l) => { window.__changes += l.length; window.__own += l.filter(({ target: t }) => (t.closest ? t : t.parentElement)?.closest(".act-slot")).length; }).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true });
  for (const f of ["showModal", "showPopover"]) { const was = HTMLElement.prototype[f] ?? HTMLDialogElement.prototype[f]; if (was) (f === "showModal" ? HTMLDialogElement : HTMLElement).prototype[f] = function (...a) { window.__changes++; return was.apply(this, a); }; }
  const opened = window.open; window.open = () => { window.__changes++; return opened ? null : undefined; };
  const click = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { window.__changes++; if (!this.download && !/^blob:/.test(this.href)) click.call(this); };
  const choose = HTMLInputElement.prototype.click; HTMLInputElement.prototype.click = function () { window.__changes++; if (this.type !== "file") choose.call(this); };
  window.print = () => { window.__changes++; };
  try { Object.defineProperty(navigator, "clipboard", { value: { writeText: async () => { window.__changes++; } } }); } catch { /* already fixed */ }
}

// What the page's lists have chosen. A list that says something new changes no part of the page, so watch() can't see it
const picks = () => [...document.querySelectorAll("select")].map((s) => s.value).join("\n");

// What a press saved is put back, so no press decides what the next one finds. It is put back from a page of the same site
// that runs no portal, which would save its own state again on the way out
// Cookies count as well: the look lives in one (n1_look), and a press that turned the page dark left the next visit dark
const saved = async (page) => { page.wasCookies = await page.context().cookies(); return page.evaluate(() => JSON.stringify([{ ...localStorage }, { ...sessionStorage }])); };
const restore = (page, was) => page.context().clearCookies().then(() => page.context().addCookies(page.wasCookies ?? [])).then(() => page.goto(site.base + PLAIN)).then(() => page.evaluate(async (w) => { for (const d of await indexedDB.databases()) await new Promise((done) => { const r = indexedDB.deleteDatabase(d.name); r.onsuccess = r.onerror = done; r.onblocked = () => setTimeout(done, 300); }); const [l, s] = JSON.parse(w); localStorage.clear(); sessionStorage.clear(); for (const k in l) localStorage.setItem(k, l[k]); for (const k in s) sessionStorage.setItem(k, s[k]); }, was)).catch(() => {});

// Press through every case on each screen in its own browser
const seen = new Set();
for (const screen of screens) {
  const browser = await SCREENS[screen].engine.launch();
  const queue = [...cases];
  seen.clear();
  // Several screens at once, each person's page its own
  await Promise.all(Array.from({ length: PAGES }, async () => {
    const pages = new Map();
    for (let c = queue.shift(); c; c = queue.shift()) {
      const fresh = async () => {
        const page = await person(browser, screen, look, c.as);
        await page.addInitScript({ path: fileURLToPath(import.meta.resolve("@neon1llc/tokens/tools/measure.js")) });
        page.setDefaultTimeout(4000);
        pages.set(c.as, page);
        return page;
      };
      let page = pages.get(c.as) ?? await fresh();
      if (page.was) await restore(page, page.was);
      const start = async () => { await open(page, site.base, c); page.was ??= await saved(page); };
      // After 80 or more screens WebKit's page stops answering a press that did land, so a used page that fails gets one new page
      try { await start().catch(async (e) => { if (!page.was) throw e; await page.context().close(); page = await fresh(); await start(); }); } catch (e) { add("did-not-open", c.path, e.message.split("\n")[0], c.name); continue; }
      const list = await page.evaluate(controls);
      process.stderr.write(`${screen} ${c.name}, ${queue.length} to go, ${pressed} presses\n`);
      let stale = false;
      for (const k of list) {
        // The same control can do something else for another person
        const once = `${c.as} ${k.kind}`;
        if (seen.has(once) || k.out) continue;
        seen.add(once);
        const where = `${c.name} ${screen} "${k.label}"`;
        try {
          if (stale) { await restore(page, page.was); await open(page, site.base, c); }
          stale = true;
          // A long list can still be drawing on a slow machine, so the control gets a few seconds to come back
          let same;
          for (let tries = 0; !same && tries < 20; tries++) {
            if (tries) await page.waitForTimeout(250);
            const now = await page.evaluate(controls);
            same = now.find((x) => x.i === k.i && x.kind === k.kind) ?? now.find((x) => x.kind === k.kind);
          }
          if (!same) { add("control-went", k.at, "was not there on a second visit", where); continue; }
          await page.evaluate(watch);
          page.problems.length = 0;
          const el = page.locator("button, summary, a[href], [role=button], [role=menuitem], [role=option], [role=switch], input[type=checkbox], input[type=radio]").nth(same.i);
          const from = page.url(), chosen = await page.evaluate(picks);
          pressed++;
          // A hidden box is pressed through the label drawn for it, as a person would
          const label = await el.evaluate((n) => n.matches("input") && !!n.closest("label"));
          // A closed menu that is cut down to its icons is pressed on the icon
          const clipped = await el.evaluate((n) => { for (let p = n; p; p = p.parentElement) if (getComputedStyle(p).clipPath.startsWith("inset(") && p.matches("aside")) return true; return false; });
          // Clear of the fixed bars at the window's edges, where a person would scroll it; what is covered there is a fault
          // The first press in a new browser can wait on three pages drawing at once, so it gets longer than a step that only reads
          await el.evaluate((n) => n.scrollIntoView({ block: "center", behavior: "instant" }));
          // What lies under an open panel (Neo, the notifications) waits for a case where it is closed, as a person would close it first
          if (await el.evaluate((n) => { const r = (n.closest("label") ?? n).getBoundingClientRect(); const over = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2)?.closest("[role=dialog]"); return !!over && !over.contains(n); })) { seen.delete(once); continue; }
          await (label ? el.locator("xpath=ancestor::label[1]") : el).click({ timeout: 15000, ...(clipped ? { position: { x: 20, y: 10 } } : {}) }).catch(async (e) => { if (/intercepts pointer/.test(e.message)) add("covered", k.at, `something sits over it: ${(e.message.match(/<.{0,300}(?= intercepts)/) ?? [""])[0]}`, where); else throw e; });
          // A slow machine gets longer to answer, and what opened gets time to finish
          const answered = () => page.waitForFunction((was) => window.__changes > 0 || location.href !== was, from, { timeout: 3000, polling: 50 }).catch(() => {});
          await answered();
          await page.waitForTimeout(450);
          // A round button names itself on the first press and acts on the second
          if (await page.locator("button.act.open").count()) {
            await page.evaluate(() => { window.__changes = window.__own = 0; });
            await page.locator("button.act.open").first().click();
            await page.waitForFunction((was) => window.__changes > window.__own || location.href !== was, from, { timeout: 3000, polling: 50 }).catch(() => add("dead-control", k.at, `"${k.label}" does nothing on its second press`, where));
            await page.waitForTimeout(450);
          }
          const did = { changes: await page.evaluate(() => window.__changes) || (await page.evaluate(picks)) !== chosen, moved: page.url() !== from };
          if (!did.changes && !did.moved && !same.picked && !QUIET.some((q) => k.at.includes(q))) add("dead-control", k.at, `"${k.label}" does nothing`, where);
          if (!did.changes && !did.moved) stale = false;
          if (await page.locator("main").getByText(/^(page not found|not found)/i).count()) add("dead-link", k.at, `"${k.label}" opens a missing page`, where);
          for (const p of page.problems.splice(0)) add("page-problem", k.at, p, where);
          if (!await page.locator("#root").count()) continue; // a file, shown by the browser itself
          if (!SCREENS[screen].touch) { await page.mouse.move(0, 0); await page.waitForTimeout(250); } // a card under the pointer is lifted
          const { findings: out } = await page.evaluate((o) => window.__layout.run(o), { touchScreen: !!SCREENS[screen].touch, allow: OFF_TOKEN, rounding: ROUNDING });
          for (const f of out) add(f.rule, f.at, f.detail, `${where} pressed`);
        } catch (e) {
          stale = true;
          // In a run of 800 presses, Safari's engine on a busy machine now and then stops answering for one. A press that
          // times out is tried once more on a fresh page, and is a finding only if it fails there too
          if (/Timeout \d+ms exceeded/.test(e.message) && !k.again) {
            console.log(`press-again: ${where}: ${e.message.split("\n").slice(0, 12).join(" | ").slice(0, 900)}`);
            k.again = true; seen.delete(once); list.push(k); continue;
          }
          add("press-failed", k.at, e.message.split("\n")[0], where);
        }
      }
    }
    for (const p of pages.values()) await p.context().close();
  }));
  await browser.close();
}
site.close();

// Report the findings, sorted by rule, and save them with --out
const list = [...findings.values()].sort((a, b) => a.rule.localeCompare(b.rule));
if (args.out) await writeFile(args.out, JSON.stringify(list, null, 1));
for (const f of list) console.log(`${f.rule}: ${f.at}: ${f.detail} (${f.where})`);
console.log(`\n${list.length ? "FAIL" : "PASS"}: ${list.length} findings from ${pressed} presses (${cases.length} cases, ${screens.length} windows)`);
process.exitCode = list.length ? 1 : 0;
