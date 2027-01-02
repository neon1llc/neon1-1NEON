// scripts/reach/record.mjs - Notes which of the app's functions run, and which classes are drawn, in every case a browser check opens. Loaded ahead
// of a check, which needs no change: REACH=<folder> node --import ./scripts/reach/record.mjs layout/check.mjs
// Chrome alone can say which functions ran, so Safari's engine is stood in for by Chrome, with the same window and browser name.
// A page says its case by `page.reach(name)`, called where a check opens a screen. Whatever comes before is the case "all".


import { mkdirSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { chromium, firefox, webkit } from "playwright";


const OUT = process.env.REACH;
const suite = basename(process.argv[1] ?? "check", ".mjs");
// case -> { ran: Set "asset file:offset", drawn: Set of tags, classes, and ids }
const cases = new Map(), missed = [];
const noted = (name) => { if (!cases.has(name)) cases.set(name, { ran: new Set(), drawn: new Set() }); return cases.get(name); };

// In the page: every tag, class, and id that is ever in it, sent on as they first appear
function watchDrawn() {
  const sent = new Set(); let next = [];
  const say = (word) => { if (!word || sent.has(word)) return; sent.add(word); next.push(word); if (next.length === 1) queueMicrotask(() => { const list = next; next = []; window.__reachDrawn?.(list); }); };
  const read = (e) => { if (e.nodeType !== 1) return; say(e.localName); if (e.id) say(`#${e.id}`); for (const c of e.classList) say(`.${c}`); };
  const all = (e) => { read(e); if (e.querySelectorAll) for (const x of e.querySelectorAll("*")) read(x); };
  new MutationObserver((list) => { for (const m of list) { if (m.type === "attributes") read(m.target); else for (const n of m.addedNodes) all(n); } }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "id"] });
  all(document);
}

async function follow(page) {
  let name = "", queue = Promise.resolve();
  const cdp = await page.context().newCDPSession(page);
  const take = () => (queue = queue.then(async () => {
    const { result } = await cdp.send("Profiler.takePreciseCoverage").catch((e) => { missed.push(`${suite} ${name || "all"}: ${e.message.split("\n")[0]}`); return { result: [] }; });
    const into = noted(name || "all").ran;
    for (const s of result) {
      const file = /\/1NEON\/(assets\/[^?#]+\.js)/.exec(s.url)?.[1];
      // The first function of a script is the script itself
      if (file) for (const f of s.functions) if (f.ranges[0].count && !(f.ranges[0].startOffset === 0 && !f.functionName)) into.add(`${file}:${f.ranges[0].startOffset}`);
    }
  }));
  const start = () => cdp.send("Profiler.startPreciseCoverage", { callCount: true, detailed: false });
  // Begun anew for each case and each page opened: Chrome keeps every page it has counted, and a long run would fill the machine's memory
  const anew = async () => { await take(); await cdp.send("Profiler.stopPreciseCoverage").catch(() => {}); await cdp.send("HeapProfiler.collectGarbage").catch(() => {}); await start().catch(() => {}); };
  page.reach = async (is) => { await anew(); name = is; };
  const go = page.goto.bind(page);
  page.goto = async (...x) => { await anew(); return go(...x); };
  page.reachDone = take;
  page.reachDrawn = (words) => { const into = noted(name || "all").drawn; for (const w of words) into.add(w); };
  await cdp.send("Profiler.enable");
  await start();
}

function wrap(browser) {
  const make = browser.newContext.bind(browser), open = new Set();
  browser.newContext = async (...a) => {
    const ctx = await make(...a), newPage = ctx.newPage.bind(ctx), close = ctx.close.bind(ctx);
    open.add(ctx);
    await ctx.exposeBinding("__reachDrawn", ({ page }, words) => page.reachDrawn?.(words));
    await ctx.addInitScript(watchDrawn);
    ctx.newPage = async () => { const page = await newPage(), shut = page.close.bind(page); await follow(page); page.close = async (...x) => { await page.reachDone(); return shut(...x); }; return page; };
    ctx.close = async (...x) => { open.delete(ctx); await Promise.all(ctx.pages().map((p) => p.reachDone?.())); return close(...x); };
    return ctx;
  };
  browser.newPage = async (...a) => { const ctx = await browser.newContext(...a); return ctx.newPage(); };
  const end = browser.close.bind(browser);
  browser.close = async (...x) => { await Promise.all([...open].map((c) => Promise.all(c.pages().map((p) => p.reachDone?.())))); return end(...x); };
  return browser;
}

if (OUT) {
  const launch = chromium.launch.bind(chromium);
  const stand = async (options = {}) => wrap(await launch(options));
  for (const engine of [chromium, webkit, firefox]) engine.launch = stand;
  mkdirSync(OUT, { recursive: true });
  process.on("exit", () => writeFileSync(join(OUT, `${suite}-${process.pid}.json`), JSON.stringify({ suite, args: process.argv.slice(2), missed, cases: Object.fromEntries([...cases].map(([k, v]) => [k, { ran: [...v.ran], drawn: [...v.drawn] }])) })));
}
