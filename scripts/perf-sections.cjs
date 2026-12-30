// scripts/perf-sections.cjs - How long each section of the signed-in portal takes to show whole, on the same emulated slow
// phone and data every time, over HTTP/2 (scripts/perf-serve.cjs). Two ways in: "tap" opens Home, waits until it is idle, then moves to
// the section as the menu does (the app's code cached as a browser keeps it); "load" opens the section's address from
// nothing. Whole = the last moment the section's own content changed or was let in; the bars are not counted.
// Usage: node scripts/perf-sections.cjs [runs] [--only name,name] [--load | --tap] [--waterfall] [--json]
// Needs: npm run build --workspace @1neon/web; API on :8787 with SEED_MATRIS=1; Playwright with Chromium.
const { chromium, devices } = require("playwright");
const { secure, throttle, as } = require("./perf-serve.cjs");

as("hello@neon1.tech");
const argv = process.argv.slice(2);
const runs = Number(argv.find((a) => /^\d+$/.test(a)) ?? 3);
const only = argv.includes("--only") ? argv[argv.indexOf("--only") + 1].split(",") : null;
const O = "/o/matris", P = `${O}/projects/TANK-1`;
const SECTIONS = [
  ["home", `${O}/workspace`], ["projects", `${O}/projects`], ["board", `${O}/projects?view=board`],
  ["overview", `${P}/overview`], ["work", `${P}/work`], ["plan", `${P}/plan`], ["updates", `${P}/updates`], ["files", `${O}/documents`],
  ["people", `${O}/people`], ["settings", `${O}/settings`], ["me", "/me"],
  ["all-projects", "/all/workflow"], ["all-clients", "/all/clients"], ["all-settings", "/all/settings"],
].filter(([n]) => !only || only.includes(n));

// Runs in the page: the time of the last change inside the content, and of the last moment it was let in
const WATCH = () => {
  window.__at = 0;
  let held = true;
  const mark = () => { window.__at = performance.now(); };
  new MutationObserver((l) => { if (l.some((m) => (m.target.nodeType === 1 ? m.target : m.target.parentElement)?.closest(".page-in"))) mark(); })
    .observe(document, { subtree: true, childList: true, characterData: true });
  const look = () => {
    const now = !!document.querySelector(".main .page-in[data-held], .main [aria-busy=true]");
    if (held && !now && document.querySelector(".main .page-in")) mark();
    held = now;
    requestAnimationFrame(look);
  };
  requestAnimationFrame(look);
};

(async () => {
  const server = secure();
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const base = `https://127.0.0.1:${server.address().port}/1NEON`;
  const browser = await chromium.launch();
  const result = [];
  for (const how of argv.includes("--load") ? ["load"] : argv.includes("--tap") ? ["tap"] : ["tap", "load"]) {
    for (const [name, path] of SECTIONS) {
      const out = [];
      for (let i = 0; i < runs; i++) {
        const ctx = await browser.newContext({ ...devices["Pixel 7"], ignoreHTTPSErrors: true });
        const page = await ctx.newPage();
        await page.addInitScript(() => { try { localStorage.setItem("1neon.last", "in"); sessionStorage.setItem("1neon.tour-offered", "1"); } catch { /* blocked */ } });
        await page.addInitScript(WATCH);
        const cdp = await ctx.newCDPSession(page);
        await throttle(cdp, { cache: how === "tap" });
        let busy = 0, last = Date.now();
        const reqs = [];
        // A section that breaks is no timing at all
        page.on("pageerror", (e) => { console.error(`${how} ${name}: page error: ${e.message}`); process.exitCode = 1; });
        page.on("request", (r) => { busy++; last = Date.now(); reqs.push({ r, url: r.url().replace(base, ""), start: Date.now() }); });
        const ended = (r) => { busy--; last = Date.now(); const q = reqs.find((x) => x.r === r); if (q) q.end = Date.now(); };
        page.on("requestfinished", ended);
        page.on("requestfailed", ended);
        const quiet = async (ms) => { while (busy > 0 || Date.now() - last < ms) await page.waitForTimeout(100); await page.waitForTimeout(300); };
        let from = 0, began = Date.now();
        if (how === "tap") {
          // Home, then the idle time in which the sections' code is fetched (lib/warm.ts); from Home, "home" is reached from Me
          await page.goto(`${base}${name === "home" ? "/me" : `${O}/workspace`}`);
          await quiet(9000);
          reqs.length = 0;
          began = Date.now();
          from = await page.evaluate((to) => { const t = performance.now(); history.pushState(null, "", to); dispatchEvent(new PopStateEvent("popstate")); return t; }, `/1NEON${path}`);
          last = Date.now();
        } else {
          await page.goto(`${base}${path}`, { waitUntil: "commit" });
        }
        await quiet(2000);
        const at = await page.evaluate(() => window.__at);
        const api = reqs.filter((r) => r.url.startsWith("/api/"));
        out.push({ ms: Math.round(at - from), api: api.length, requests: reqs.length, waterfall: reqs.map((r) => `${String(r.start - began).padStart(5)}-${String((r.end ?? 0) - began).padStart(5)} ${r.url}`) });
        await ctx.close();
      }
      out.sort((a, b) => a.ms - b.ms);
      const mid = out[Math.floor(out.length / 2)];
      result.push({ how, name, ms: mid.ms, min: out[0].ms, max: out.at(-1).ms, api: mid.api, requests: mid.requests });
      if (!argv.includes("--json")) console.log(`${how.padEnd(4)} ${name.padEnd(13)} ${String(mid.ms).padStart(5)} ms  (${out[0].ms}-${out.at(-1).ms})  ${mid.api} API, ${mid.requests} requests`);
      if (argv.includes("--waterfall")) console.log(mid.waterfall.join("\n"));
    }
  }
  if (argv.includes("--json")) console.log(JSON.stringify(result));
  await browser.close();
  process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
