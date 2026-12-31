// apps/api/src/offline/monkey.ts - `npm run offline:monkey`: monkey testing, which is people using 1NEON as erratically
// as they can, in a real browser. Faults are injected into the services under it meanwhile (faults.ts). A seed picks both the presses and the faults, so a finding can be run again.
// Usage: npm run offline:monkey -- [data file] [--seed 1] [--steps 60] [--seconds 60] [--faults slow=0.1,fail=0.03,...|none] [--phone] [--say]
//
// After every step the page must still answer, show something, have no script error, and not be left locked. The API must
// never say nothing was saved when something was. At the end the faults stop, and everyone's pages must open again.


import { parseArgs } from "node:util";
import { resolve } from "node:path";
import { chromium, type BrowserContext, type Page } from "playwright";
import { refuseDeployed } from "./closed.ts";
import { loadData } from "./data.ts";
import { serve } from "./serve.ts";
import { offlineSite } from "./site.ts";
import { CALM, readPlan } from "./faults.ts";
import { watchAnswers } from "./watch.ts";
import { must } from "./must.ts";


const FAULTS = "slow=0.08,fail=0.03,refuse=0.04,lost=0.02,hang=0.004,slowMs=900,hangMs=4000";
const JUNK = ["", " ", "0", "-1", "999999999999", "<b>x</b>", "😀 ünïcode ‮rtl", "a".repeat(5000), "2027-02-31", "'; --", "nobody@nowhere"];
interface Finding { what: string; where: string }


/** What a page must never be, whatever was done to it. Text, because it runs in the page and not here */
const WRONG = `(() => {
  const out = [];
  const shown = (e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== "hidden" && s.display !== "none" && Number(s.opacity) > 0.01; };
  if (![...document.querySelectorAll("#root *")].some(shown)) out.push("the page is blank");
  if (![...document.querySelectorAll("dialog[open], [role=dialog], [aria-modal=true], [aria-expanded=true]")].some(shown)) {
    for (const e of [document.documentElement, document.body]) if (/hidden|clip/.test(getComputedStyle(e).overflowY)) out.push("the page can't scroll, with nothing open");
    if (document.querySelector("main")?.inert) out.push("the page can't be pressed, with nothing open");
  }
  if (document.documentElement.scrollWidth - innerWidth > 1) out.push("the page scrolls sideways");
  return out;
})()`;
/** A function made of text, for the same reason */
const inPage = (says: string) => new Function("all", `return ${says}`) as (all: unknown) => string[];
const wrongWith = (page: Page) => page.evaluate<string[]>(WRONG);


async function main() {
  refuseDeployed();
  const { values, positionals } = parseArgs({ allowPositionals: true, options: { seed: { type: "string", default: "1" }, steps: { type: "string", default: "60" }, seconds: { type: "string", default: "60" }, faults: { type: "string", default: FAULTS }, phone: { type: "boolean" }, say: { type: "boolean" } } });
  let state = Number(values.seed) * 7919 + 1;
  const next = () => { state = (state * 48_271) % 2_147_483_647; return state / 2_147_483_647; };
  const one = <T>(xs: readonly T[]) => must(xs[Math.floor(next() * xs.length)]);

  const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const { url, site, close } = await serve((publicUrl) => offlineSite(loadData(positionals[0] ?? "several-members"), { publicUrl }));
  const findings: Finding[] = [], done: string[] = [];
  const found = (what: string) => { findings.push({ what, where: done.slice(-3).join(" > ") }); };

  const count = watchAnswers(site, found, values.faults === "none");

  const people = site.data.people.slice(0, 5);
  const open = async (email: string): Promise<{ context: BrowserContext; page: Page }> => {
    const context = await browser.newContext(values.phone ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 850 } });
    await context.route((u) => u.origin !== url && !/^(data|blob):/.test(u.protocol), (route) => { found(`the page asked ${route.request().url().slice(0, 100)}`); return route.abort(); });
    const page = await context.newPage();
    page.setDefaultTimeout(1500);
    page.setDefaultNavigationTimeout(15_000);
    page.on("pageerror", (e) => found(`script error: ${e.message.slice(0, 200)}`));
    page.on("dialog", (d) => void d.accept().catch(() => undefined));
    await page.goto(`${url}/__offline/as?email=${encodeURIComponent(email)}`);
    return { context, page };
  };

  // Things a person in a hurry, or in a temper, does
  const CONTROLS = ["a[href]", "button", "summary", "[role=button]", "[role=tab]", "input[type=checkbox]", "input[type=radio]"].map((c) => `${c}:visible`).join(", ");
  // What is open is what can be pressed. A calendar's days are thirty of the same button, so they count as one
  const DAY = /^(Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day, /;
  const someControl = async (page: Page) => {
    const open = page.locator("dialog[open]"), within = await open.count() ? open.last() : page.locator("body");
    const names = await within.locator(CONTROLS).evaluateAll(inPage("all.map((e) => e.getAttribute('aria-label') || '')"));
    const places = names.flatMap((n, i) => (DAY.test(n) && next() < 0.97 ? [] : [i]));
    return places.length ? within.locator(CONTROLS).nth(one(places)) : undefined;
  };
  const nameOf = async (l: Awaited<ReturnType<typeof someControl>>) => (l ? ((await l.getAttribute("aria-label", { timeout: 300 }).catch(() => "gone")) || (await l.textContent({ timeout: 300 }).catch(() => "gone")) || "unnamed").trim().replace(/\s+/g, " ").slice(0, 40) : "nothing");
  const ACTIONS: Record<string, (page: Page, context: BrowserContext) => Promise<string>> = {
    async press(page) { const c = await someControl(page), name = await nameOf(c); await c?.click(); return name; },
    async "press five times"(page) { const c = await someControl(page), name = await nameOf(c); await c?.click({ clickCount: 5, delay: 10 }); return name; },
    async "press and go back"(page) { const c = await someControl(page), name = await nameOf(c); await c?.click(); await page.goBack({ waitUntil: "commit" }); return name; },
    async "fill in and send"(page) {
      const fields = page.locator("input:visible:not([type=checkbox]):not([type=radio]):not([type=file]), textarea:visible"), n = await fields.count();
      if (!n) return must(ACTIONS.press)(page, page.context());
      const f = fields.nth(Math.floor(next() * n)), text = next() < 0.5 ? "A plain sentence, long enough to be taken as an answer." : one(JUNK);
      await f.fill(text).catch(() => undefined);
      const send = page.locator("form button[type=submit]:visible, dialog button:visible");
      if (next() < 0.7 && await send.count()) await send.nth(Math.floor(next() * await send.count())).dblclick().catch(() => undefined);
      else await f.press("Enter").catch(() => undefined);
      return text.slice(0, 20);
    },
    async "mash the keyboard"(page) { const keys = Array.from({ length: 8 }, () => one(["Escape", "Tab", "Enter", "Space", "ArrowDown", "Backspace", "Control+k", "?", "/"])); for (const k of keys) await page.keyboard.press(k); return keys.join(" "); },
    async "go somewhere else"(page) { const links = await page.locator("main a[href^='/1NEON/o/'], nav a[href^='/1NEON/']").evaluateAll(inPage("all.map((a) => a.getAttribute('href'))")); if (!links.length) return "nowhere"; const to = one(links); await page.goto(`${url}${to}`, { waitUntil: "commit" }); return to; },
    async reload(page) { await page.reload({ waitUntil: "commit" }); return ""; },
    async "reload halfway"(page) { const c = await someControl(page), name = await nameOf(c); await c?.click({ noWaitAfter: true }); await page.reload({ waitUntil: "commit" }); return name; },
    async "lose the connection"(page, context) { await context.setOffline(true); const c = await someControl(page), name = await nameOf(c); await c?.click().catch(() => undefined); await page.waitForTimeout(400); await context.setOffline(false); return name; },
    async "same page in a second tab"(page, context) { const other = await context.newPage(); await other.goto(page.url(), { waitUntil: "commit" }); const c = await someControl(page), name = await nameOf(c); await c?.click().catch(() => undefined); await other.waitForTimeout(400); await other.close(); return name; },
    async "wait an hour"() { await site.advance("1h"); return ""; },
  };

  const plan = values.faults === "none" ? CALM : readPlan(`${values.faults},seed=${values.seed}`);
  const seats = [];
  for (const p of people) seats.push({ who: p.name, email: p.email, ...await open(p.email) });
  // The welcome tour would take every press of the first minutes
  for (const { page } of seats) { await page.waitForTimeout(700); await page.getByRole("button", { name: "Skip", exact: true }).click().catch(() => undefined); }
  site.faults.set(plan);
  const names = Object.keys(ACTIONS), weights = names.flatMap((n) => Array.from({ length: n === "press" ? 6 : n === "fill in and send" ? 4 : n === "go somewhere else" ? 3 : 1 }, () => n));
  const until = performance.now() + Number(values.seconds) * 1000;
  for (let i = 0; i < Number(values.steps) && performance.now() < until; i++) {
    const seat = one(seats), action = one(weights);
    // Off 1NEON, or signed out: back in as themselves
    if (!seat.page.url().startsWith(`${url}/1NEON/`) || await seat.page.getByLabel("Email address").count().catch(() => 0)) await seat.page.goto(`${url}/__offline/as?email=${encodeURIComponent(seat.email)}`, { waitUntil: "commit" }).catch(() => undefined);
    const on = await must(ACTIONS[action])(seat.page, seat.context).catch((e: Error) => `(${must(e.message.split("\n")[0]).slice(0, 60)})`);
    done.push(`${seat.who}: ${action}${on ? ` "${on}"` : ""} on ${new URL(seat.page.url()).pathname}`);
    await seat.page.waitForTimeout(250);
    if (!seat.page.url().startsWith(`${url}/1NEON/`)) continue;
    const look = () => Promise.race([wrongWith(seat.page), new Promise<string[]>((r) => setTimeout(() => r(["the page stopped answering"]), 5000))]).catch(() => [] as string[]);
    // A page on its way somewhere may be empty for a moment. What is still wrong six seconds later is wrong
    if ((await look()).length) { await seat.page.waitForTimeout(6000); for (const w of await look()) found(w); }
  }

  // The services are well again: everyone's pages open, the scheduled work runs clean, and no invoice is paid twice over
  const faults = site.faults.injected.length;
  site.faults.set(CALM);
  await site.advance("3h");
  for (const f of (await site.advance("1h")).failed) found(`${f.pass} still fails: ${f.error.slice(0, 200)}`);
  for (const seat of seats) {
    done.push(`${seat.who}: after it all`);
    await seat.page.goto(`${url}/__offline/as?email=${encodeURIComponent(seat.email)}`).catch(() => undefined);
    await seat.page.waitForTimeout(1500);
    if ((await wrongWith(seat.page)).length) { await seat.page.waitForTimeout(6000); for (const w of await wrongWith(seat.page)) found(w); }
  }
  await browser.close();
  await close();

  console.log(`seed ${values.seed}: ${done.length} steps by ${seats.length} people, ${count.requests} requests, ${count.saves} changes made, ${faults} faults, ${count.unwell} answered with an error`);
  if (values.say) for (const step of done) console.log(`  ${step}`);
  for (const [route, n] of count.partly) console.log(`  kept part of a request that failed: ${route} (${n})`);
  const grouped = new Map<string, Finding[]>();
  for (const f of findings) grouped.set(f.what, [...(grouped.get(f.what) ?? []), f]);
  for (const [what, at] of grouped) console.log(`  FOUND ${what} (${at.length})\n    after ${must(at[0]).where}`);
  process.exit(grouped.size ? 1 : 0);
}

if (process.argv[1] && import.meta.filename === resolve(process.argv[1])) await main();
