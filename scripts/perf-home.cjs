// scripts/perf-home.cjs - Signed-in Home (and sign-in) of the production build on an emulated slow phone: Pixel 7,
// Slow 4G (150 ms, 1.6/0.75 Mbps), CPU 4x slower, cache off. Serves apps/web/dist gzipped with the local API
// (npm run dev --workspace @1neon/api, SEED_MATRIS=1) behind it, so every request crosses the throttled network.
// Prints per-run and median LCP (and its element), request count, waterfall depth and first-load gzip bytes.
// Usage: node scripts/perf-home.cjs [home|signin] [runs] [--json] [--waterfall] [--first] [--whole]
// --whole also times the first frame that shows Home's cards at half strength or more (it asks for every frame, so it nudges LCP).
// PERF_USER picks the person (default a client member; hello@neon1.tech lands on the operator view).
// PERF_DIST measures another build (an earlier commit's, for a before and after).
// Needs: npm run build --workspace @1neon/web; API on :8787; Playwright with Chromium.
const { chromium, devices } = require("playwright");
const { server, site, throttle } = require("./perf-serve.cjs");

const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const flags = new Set(process.argv.slice(2).filter((a) => a.startsWith("--")));
const mode = args[0] === "signin" ? "signin" : "home";
const runs = +args[1] || 3;
(async () => {
  await new Promise((ok) => server.listen(0, "127.0.0.1", ok));
  const base = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch();
  const out = [];
  // Warm the site files and the API once, outside the measured runs
  for (const p of ["/shared/neon1.css", "/shared/chat.css", "/fonts/figtree-latin-wght-normal.woff2"]) await site(p);
  for (let i = 0; i < runs; i++) {
    const ctx = await browser.newContext({ ...devices["Pixel 7"] });
    // Sign-in mode: the API answers 401 with no session
    if (mode === "signin") await ctx.route("**/1NEON/api/me", (r) => r.fulfill({ status: 401, contentType: "application/json", body: '{"error":"unauthorized"}' }));
    const page = await ctx.newPage();
    const cdp = await ctx.newCDPSession(page);
    await cdp.send("Performance.enable");
    await throttle(cdp, { cache: false });
    const reqs = new Map();
    cdp.on("Network.requestWillBeSent", (e) => {
      const frames = e.initiator.stack?.callFrames ?? [];
      const parent = e.initiator.url ?? frames[0]?.url ?? frames[frames.length - 1]?.url ?? "";
      reqs.set(e.requestId, { url: e.request.url.replace(base, ""), parent: parent.replace(base, ""), start: e.timestamp, type: e.type });
    });
    cdp.on("Network.loadingFinished", (e) => { const r = reqs.get(e.requestId); if (r) { r.end = e.timestamp; r.bytes = e.encodedDataLength; } });
    // A returning visitor was last seen signed in; --first leaves that out
    if (mode === "home" && !flags.has("--first")) await page.addInitScript(() => { try { localStorage.setItem("1neon.last", "in"); } catch { /* blocked */ } });
    await page.addInitScript((WHOLE) => {
      window.__lcp = { t: 0, el: "" };
      window.__tasks = [];
      // Home as a person sees it: the first frame in which a card's own content stands at half strength or more. The browser's
      // LCP can come later than that: text that starts at opacity 0 counts only at the next frame the page itself draws
      window.__whole = 0;
      const look = () => {
        let el = document.querySelector(".tile .todo-t, .tile li, .signin form"), o = el ? 1 : 0;
        for (; el && el.nodeType === 1; el = el.parentElement) o *= +getComputedStyle(el).opacity;
        if (o >= 0.5) window.__whole = performance.now(); else requestAnimationFrame(look);
      };
      if (WHOLE) requestAnimationFrame(look);
      new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__tasks.push([Math.round(e.startTime), Math.round(e.duration)]))).observe({ type: "longtask", buffered: true });
      new PerformanceObserver((l) => l.getEntries().forEach((e) => { window.__lcp = { t: e.startTime, el: e.element ? `${e.element.tagName.toLowerCase()}${e.element.className && typeof e.element.className === "string" ? "." + e.element.className.split(" ")[0] : ""} "${(e.element.textContent || "").trim().slice(0, 30)}"` : e.url || "" }; })).observe({ type: "largest-contentful-paint", buffered: true });
    }, flags.has("--whole"));
    // PERF_TRACE=file keeps the last run's browser trace, for the DevTools performance panel
    if (process.env.PERF_TRACE && i === runs - 1) await browser.startTracing(page, { path: process.env.PERF_TRACE, screenshots: true, ...(process.env.PERF_CATEGORIES ? { categories: process.env.PERF_CATEGORIES.split(",") } : {}) });
    await page.goto(`${base}/1NEON/`, { waitUntil: "load", timeout: 120000 });
    // Settled: nothing in flight for a moment, then take the paints
    await page.waitForLoadState("networkidle", { timeout: 120000 }).catch(() => undefined);
    await page.waitForTimeout(1000);
    // Layout and style passes the page ran: steady under a busy machine, unlike times
    const counts = Object.fromEntries((await cdp.send("Performance.getMetrics")).metrics.filter((x) => /^(LayoutCount|RecalcStyleCount)$/.test(x.name)).map((x) => [x.name, x.value]));
    const m = await page.evaluate(() => ({ lcp: window.__lcp.t, whole: window.__whole, lcpEl: window.__lcp.el, fcp: performance.getEntriesByName("first-contentful-paint")[0]?.startTime ?? 0, tasks: window.__tasks, title: document.title, path: location.pathname }));
    // A request's depth: how many requests had to finish before it could start (its initiator's chain)
    const byUrl = new Map([...reqs.values()].map((r) => [r.url.split("?")[0], r]));
    const depth = (r, seen = 0) => (r.parent && seen < 12 && byUrl.get(r.parent.split("?")[0]) && byUrl.get(r.parent.split("?")[0]) !== r ? 1 + depth(byUrl.get(r.parent.split("?")[0]), seen + 1) : 1);
    const list = [...reqs.values()].filter((r) => r.end && r.url !== "about:blank" && !r.url.startsWith("data:"));
    const t0 = Math.min(...list.map((r) => r.start));
    // First-load bytes: scripts and styles, which the budget counts (data and fonts are listed apart)
    const sum = (f) => list.filter(f).reduce((a, r) => a + r.bytes, 0);
    out.push({
      ...m,
      layouts: counts.LayoutCount,
      styles: counts.RecalcStyleCount,
      requests: list.length,
      depth: Math.max(...list.map((r) => depth(r))),
      scriptKB: +(sum((r) => r.type === "Script") / 1024).toFixed(1),
      styleKB: +(sum((r) => r.type === "Stylesheet") / 1024).toFixed(1),
      totalKB: +(sum(() => true) / 1024).toFixed(1),
      api: list.filter((r) => r.url.includes("/api/")).length,
      waterfall: list.sort((a, b) => a.start - b.start).map((r) => `${String(Math.round((r.start - t0) * 1000)).padStart(5)}-${String(Math.round((r.end - t0) * 1000)).padStart(5)} d${depth(r)} ${r.type.padEnd(10)} ${(r.bytes / 1024).toFixed(1).padStart(6)}KB ${r.url}`),
    });
    if (process.env.PERF_TRACE && i === runs - 1) await browser.stopTracing();
    await ctx.close();
  }
  await browser.close();
  server.close();
  const med = (k) => { const v = out.map((o) => o[k]).sort((a, b) => a - b); return v[Math.floor(v.length / 2)]; };
  const summary = { mode, runs, median: Object.fromEntries(["fcp", "lcp", "whole", "layouts", "styles", "requests", "depth", "scriptKB", "styleKB", "totalKB", "api"].map((k) => [k, Math.round(med(k) * 10) / 10])), lcpElements: out.map((o) => `${Math.round(o.lcp)}ms ${o.lcpEl}`), landed: out[0].path, longTasks: out[Math.floor(out.length / 2)].tasks.map((t) => t.join("+")).join(" ") };
  if (flags.has("--waterfall")) console.log(out[Math.floor(out.length / 2)].waterfall.join("\n"));
  console.log(flags.has("--json") ? JSON.stringify(summary) : JSON.stringify(summary, null, 1));
})().catch((e) => { console.error(e); process.exit(1); });
