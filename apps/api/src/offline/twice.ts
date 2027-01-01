// apps/api/src/offline/twice.ts - `npm run offline:twice`: presses every control on every screen twice, as a client and as
// the operator, and lists each one whose second press lands on something else or saves twice. Each press starts from the
// same data. Screens are found by following links; what a press reveals (forms, dialogs, menus) is pressed in turn.
// Usage: npm run offline:twice -- [data file] [--mode mouse|touch|keys] [--who <regex>] [--only <regex>] [--depth 2] [--shard 0/3] [--out <file>]


import { writeFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import { chromium, type BrowserContext, type Page } from "playwright";
import { refuseDeployed } from "./closed.ts";
import { loadData } from "./data.ts";
import { serve } from "./serve.ts";
import { offlineSite, type Site } from "./site.ts";
import { must } from "./must.ts";


const { values: args, positionals } = parseArgs({ allowPositionals: true, options: {
  mode: { type: "string", default: "mouse" }, who: { type: "string" }, only: { type: "string" }, depth: { type: "string", default: "2" },
  shard: { type: "string", default: "0/1" }, gap: { type: "string", default: "220" }, workers: { type: "string", default: "4" }, out: { type: "string" },
} });
const DATA = positionals[0] ?? "busy", GAP = Number(args.gap), DEPTH = Number(args.depth), PHONE = args.mode === "touch";
const PEOPLE: [string, string][] = ([
  ["operator", "pradeep@neon1.tech"],
  ["client-admin", "neon1llc.test+marrowcreek.hvoss@gmail.com"],
  ["client-viewer", "neon1llc.test+penwick.tbeckwith@gmail.com"],
] as [string, string][]).filter(([who]) => !args.who || new RegExp(args.who).test(who));

const CONTROLS = "button, summary, a[href], [role=button], [role=menuitem], [role=option], [role=switch], [role=tab], input[type=checkbox], input[type=radio], input[type=submit]";

// In the page, before the app: what each real press landed on, and whether the app let it through
const RECORD = `(() => {
  const ids = new WeakMap(); let n = 0;
  window.__presses = [];
  const name = (e) => (e.getAttribute("aria-label") || e.textContent || e.value || "").trim().replace(/\\s+/g, " ").slice(0, 60);
  const overlays = () => [...document.querySelectorAll("dialog[open], [role=dialog], [role=menu], [role=listbox], [popover]:popover-open")].filter((e) => e.checkVisibility()).length;
  const seen = new WeakMap();
  addEventListener("click", (e) => {
    if (!e.isTrusted) return;
    const c = e.target.closest(${JSON.stringify(CONTROLS)} + ", label, select, input, textarea");
    const on = c || e.target;
    if (!ids.has(on)) ids.set(on, ++n);
    const rec = { id: ids.get(on), control: !!c, name: c ? name(c) : on.tagName.toLowerCase() + "." + [...on.classList].join("."), href: c?.getAttribute("href") || "", overlays: overlays(), reached: false };
    seen.set(e, rec); window.__presses.push(rec);
  }, true);
  document.addEventListener("click", (e) => { const r = seen.get(e); if (r) r.reached = true; }, true);
  window.__overlays = overlays;
  window.__mutated = performance.now();
  new MutationObserver(() => { window.__mutated = performance.now(); }).observe(document, { subtree: true, childList: true, characterData: true });
  window.open = () => null; window.print = () => {};
})()`;

// Every control that can be pressed now, named the same wherever the same control appears (layout/press.mjs)
const LIST = `(() => {
  const steps = (el) => { const out = []; for (let n = el, i = 0; n && n.nodeType === 1 && i < 4; n = n.parentElement, i++) out.unshift(n.tagName.toLowerCase() + [...n.classList].filter((c) => !/^(is-|on$|active|at-once$|current|open)/.test(c)).slice(0, 2).map((c) => "." + c).join("")); return out.join(" > "); };
  const words = (el) => (el.getAttribute("aria-label") || el.textContent || "").trim().replace(/\\s+/g, " ");
  const dialog = [...document.querySelectorAll("dialog:modal")].filter((e) => e.checkVisibility()).pop();
  const counts = {};
  return [...document.querySelectorAll(${JSON.stringify(CONTROLS)})]
    .filter((el) => !el.disabled && el.getAttribute("aria-disabled") !== "true" && el.checkVisibility({ visibilityProperty: true, opacityProperty: true }) && !(dialog && !dialog.contains(el)) && !el.closest("[inert], .demo-bar, .skip") && el.getBoundingClientRect().width > 1)
    .map((el) => {
      const href = el.getAttribute("href") || "";
      const kind = steps(el) + " " + (el.closest("li, tr, article, .item") ? "" : words(el).replace(/\\d+/g, "#"));
      const nth = counts[kind] = (counts[kind] ?? -1) + 1;
      el.dataset.twice = kind + "@" + nth;
      return { kind, nth, label: words(el).slice(0, 60), href, out: /^(https?:|mailto:|tel:|sms:|blob:)/.test(href) || el.target === "_blank" || el.hasAttribute("download") };
    });
})()`;

// A form that has to be filled before it sends
const FILL = `(() => {
  for (const el of document.querySelectorAll("textarea, input:not([type]), input[type=text], input[type=email], input[type=number], input[type=date]")) {
    if (el.value || el.disabled || el.readOnly || !el.checkVisibility() || el.closest("[inert]") || /search/i.test(el.type + el.className + (el.getAttribute("aria-label") || ""))) continue;
    const value = el.type === "email" ? "someone@example.com" : el.type === "number" ? "5" : el.type === "date" ? "2027-03-15" : "Twice check";
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value").set.call(el, value);
    el.dispatchEvent(new Event("input", { bubbles: true }));
  }
})()`;

interface Control { kind: string; nth: number; label: string; href: string; out: boolean }
interface Press { id: number; control: boolean; name: string; href: string; overlays: number; reached: boolean }
interface Job { who: string; email: string; screen: string; path: Control[]; target: Control }
interface Finding { what: string; who: string; screen: string; path: string; first: string; second: string; writes: string[] }

// One screen stands for all like it: ids and numbers left out
const shape = (path: string) => path.replace(/([?&](?!view=|kind=|tab=)[\w-]+)=[^&#]*/g, "$1").replace(/\/o\/[^/]+/, "/o/x").replace(/\/projects\/(?!new$)[^/?#]+/, "/projects/K").replace(/\/invoices\/[^/?#]+/, "/invoices/I");


async function main() {
  refuseDeployed();
  const browser = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {});
  const queue: Job[] = [], findings: Finding[] = [], known = new Set<string>(), screens = new Set<string>(), errors: string[] = [];
  let pressed = 0, active = 0;

  async function worker() {
    // Its own address and its own data, made new before each press
    let site!: Site, url = "";
    // Made again only after a press has saved something. Sign-ins are kept until then
    let dirty = true;
    const signed = new Map<string, Awaited<ReturnType<BrowserContext["storageState"]>>>();
    const fresh = async () => { if (!dirty) return; dirty = false; signed.clear(); site = await offlineSite(loadData(DATA), { publicUrl: url }); };
    const running = await serve(async (publicUrl) => {
      url = publicUrl; await fresh();
      return new Proxy({} as Site, { get: (_, key) => { const v = Reflect.get(site, key) as unknown; return typeof v === "function" ? v.bind(site) : v; } });
    });

    /** Signed in, on a screen, with nothing left to arrive */
    async function open(email: string, screen: string, welcome = false) {
      // The first-visit offer of a tour shows on untouched data only, so a test of it starts from that
      if (welcome) dirty = true;
      await fresh();
      const context = await browser.newContext({ serviceWorkers: "block", reducedMotion: "reduce", storageState: signed.get(email), ...(PHONE ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } : { viewport: { width: 1280, height: 900 } }) });
      await context.route((u) => u.origin !== url && !/^(data|blob):/.test(u.protocol), (route) => route.abort());
      await context.addInitScript(RECORD);
      const page = await context.newPage();
      let busy = 0;
      page.on("request", (r) => { busy++; if (!["GET", "HEAD", "OPTIONS"].includes(r.method()) && r.url().includes("/api/")) dirty = true; });
      page.on("requestfinished", () => busy--);
      page.on("requestfailed", () => busy--);
      page.on("dialog", (d) => void d.dismiss());
      const settle = async () => {
        for (let i = 0; i < 40; i++) {
          await page.waitForTimeout(100);
          if (busy <= 0 && await page.evaluate<boolean>(`performance.now() - window.__mutated > 250 && !!document.querySelector("main, #root *")`).catch(() => false)) break;
        }
      };
      if (email && !signed.has(email)) { await page.goto(`${url}/__offline/as?email=${encodeURIComponent(email)}`); await settle(); signed.set(email, await context.storageState()); }
      await page.goto(url + screen);
      await settle();
      // Out of the way for everything else, once for this copy of the data
      const skip = await page.$(".welcome-acts .btn:text-is('Skip')");
      if (skip && !welcome) { const was = dirty; await skip.click(); await settle(); dirty = was; }
      return { context, page, settle };
    }

    const find = async (page: Page, c: Control) => {
      const list = await page.evaluate<Control[]>(LIST);
      if (!list.some((x) => x.kind === c.kind && x.nth === c.nth)) return undefined;
      const el = await page.$(`[data-twice=${JSON.stringify(`${c.kind}@${c.nth}`)}]`);
      await el?.evaluate((e) => (e as unknown as { scrollIntoView(o: object): void }).scrollIntoView({ block: "center", behavior: "instant" }));
      return el ?? undefined;
    };

    /** Queue what is on the screen now and hasn't been pressed anywhere for this person */
    const offer = async (page: Page, job: { who: string; email: string; screen: string; path: Control[] }) => {
      for (const c of await page.evaluate<Control[]>(LIST)) {
        const key = `${job.who} ${job.path.length ? "" : shape(job.screen)} ${c.kind}`;
        if (c.out || known.has(key) || known.has(`${job.who} ${c.kind}`)) continue;
        known.add(key);
        if (job.path.length || /side|menu|topbar|frame/.test(c.kind)) known.add(`${job.who} ${c.kind}`);
        if (args.only && !new RegExp(args.only, "i").test(`${job.screen} ${c.label}`)) continue;
        queue.push({ ...job, target: c });
      }
    };

    async function scout(who: string, email: string, screen: string): Promise<void> {
      if (screens.has(`${who} ${shape(screen)}`)) return;
      screens.add(`${who} ${shape(screen)}`);
      const { context, page } = await open(email, screen);
      // Where it ended up, after any redirect
      const asked = screen;
      screen = new URL(page.url()).pathname + new URL(page.url()).search;
      if (shape(screen) !== shape(asked)) {
        if (screens.has(`${who} ${shape(screen)}`)) return void await context.close();
        screens.add(`${who} ${shape(screen)}`);
      }
      await offer(page, { who, email, screen, path: [] });
      const links = await page.evaluate<string[]>(`[...document.querySelectorAll("a[href]")].map((a) => new URL(a.href, location.href)).filter((u) => u.origin === location.origin && u.pathname.startsWith("/1NEON") && !u.pathname.includes("/api/")).map((u) => u.pathname + u.search)`);
      await context.close();
      for (const link of links) if (!/^\/1NEON\/(demo|live)\b/.test(link)) await scout(who, email, link);
    }

    const welcome = (job: Job) => [...job.path, job.target].some((c) => c.kind.includes("welcome"));

    async function run(job: Job, again = false): Promise<void> {
      let opened: Awaited<ReturnType<typeof open>>;
      try { opened = await open(job.email, job.screen, welcome(job)); }
      catch (e) {
        // A busy machine, once: made again from nothing
        dirty = true;
        return again ? void errors.push(`${job.who} ${job.screen} would not open: ${(e as Error).message.split("\n")[0]}`) : run(job, true);
      }
      const { context, page, settle } = opened;
      try {
        for (const step of job.path) {
          const el = await find(page, step);
          if (!el) return void errors.push(`lost ${job.who} ${job.screen}: ${step.label}`);
          await el.click({ timeout: 3000 });
          await settle();
          await page.evaluate(FILL);
          await page.waitForTimeout(100);
        }
        const el = await find(page, job.target);
        if (!el) return void errors.push(`lost ${job.who} ${job.screen}: ${job.target.label}`);
        const writes: string[] = [];
        page.on("request", (r) => { if (!["GET", "HEAD", "OPTIONS"].includes(r.method()) && r.url().includes("/api/")) writes.push(`${r.method()} ${new URL(r.url()).pathname} ${r.postData()?.slice(0, 200) ?? ""}`); });
        const box = await el.boundingBox();
        if (!box) return;
        const x = box.x + box.width / 2, y = box.y + box.height / 2;
        await page.evaluate("window.__presses = []");
        const before = await page.evaluate<number>("window.__overlays()");
        if (args.mode === "keys") { await el.focus(); await page.keyboard.press("Enter"); await page.waitForTimeout(GAP); await page.keyboard.press("Enter"); }
        else if (PHONE) { await page.touchscreen.tap(x, y); await page.waitForTimeout(GAP); await page.touchscreen.tap(x, y); }
        else {
          await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.up();
          await page.waitForTimeout(GAP);
          await page.mouse.down({ clickCount: 2 }); await page.mouse.up({ clickCount: 2 });
        }
        pressed++;
        await settle();
        const presses = await page.evaluate<Press[]>("window.__presses ?? []").catch(() => [] as Press[]);
        const [a, b] = presses;
        const path = [...job.path, job.target].map((c) => c.label || c.kind).join(" > ");
        const add = (what: string) => {
          findings.push({ what, who: job.who, screen: job.screen, path, first: a?.name ?? "", second: b?.name ?? "", writes });
          console.log(`FOUND ${what} | ${job.who} ${job.screen} | ${path} | ${a?.name ?? ""} -> ${b?.name ?? ""}${writes.length ? ` | ${writes.join(" ; ").slice(0, 200)}` : ""}`);
        };
        // A press that says "press again" asks for exactly that
        // The target was not what took the first press: the page moved under the test, which says nothing of a double press
        if (a && !a.control) errors.push(`${job.who} ${job.screen} ${path}: moved before the first press`);
        // Next and next of a month stepper, and "press again", are the same control asked twice
        else if (a && b && b.reached && !(b.id === a.id && /press again|^(Previous|Next) month,/.test(b.name))) {
          if (b.id !== a.id && (b.control || b.overlays > before)) add(b.control ? "lands on another control" : "lands beside what opened");
          else if (b.id === a.id && b.name !== a.name) add("same spot, new meaning");
        }
        // To look over: a press held back although the thing under it reads the same, as a Next drawn afresh would
        if (a && b && !b.reached && b.id !== a.id && b.name === a.name) add("held back, same name");
        if (new Set(writes).size < writes.length) add("saves twice");
        else if (writes.length > 1) add("two saves");
        // What the first press revealed is pressed too
        if (job.path.length + 1 < DEPTH && !writes.length) {
          const again = await open(job.email, job.screen, welcome(job));
          try {
            for (const step of [...job.path, job.target]) {
              const s = await find(again.page, step);
              if (!s) return;
              await s.click({ timeout: 3000 });
              await again.settle();
              await again.page.evaluate(FILL);
              await again.page.waitForTimeout(100);
            }
            if (new URL(again.page.url()).pathname + new URL(again.page.url()).search === job.screen) await offer(again.page, { ...job, path: [...job.path, job.target] });
          } finally { await again.context.close(); }
        }
      } catch (e) {
        errors.push(`${job.who} ${job.screen} ${job.target.label}: ${(e as Error).message.split("\n")[0]}`);
      } finally { await context.close(); }
    }

    return {
      scout,
      async drain() {
        for (;;) {
          const job = queue.shift();
          if (job) { active++; await run(job).finally(() => active--); if (pressed % 100 === 0) console.log(`${pressed} pressed, ${queue.length} waiting, ${findings.length} findings`); }
          else if (active) await new Promise((r) => setTimeout(r, 300));
          else break;
        }
        await running.close();
      },
    };
  }

  const workers = await Promise.all(Array.from({ length: Number(args.workers) }, worker));
  const first = must(workers[0]);
  for (const [who, email] of PEOPLE) await first.scout(who, email, "/1NEON/");
  if (!args.who || new RegExp(args.who).test("visitor")) for (const path of ["/1NEON/", "/1NEON/faqs", "/1NEON/example", "/1NEON/contact", "/1NEON/terms"]) await first.scout("visitor", "", path);
  // One run can be split over several processes: each takes every nth control found on the screens
  const [part, parts] = args.shard.split("/").map(Number);
  queue.splice(0, queue.length, ...queue.filter((_, i) => i % must(parts) === part));
  console.log([...screens].join("\n"));
  console.log(`${screens.size} screens, ${queue.length} controls to start with`);
  await Promise.all(workers.map((w) => w.drain()));
  await browser.close();

  console.log(`\n${pressed} controls pressed twice (${args.mode}) on ${screens.size} screens; ${findings.length} findings, ${errors.length} not reached`);
  for (const f of findings) console.log(`${f.what} | ${f.who} ${f.screen} | ${f.path} | ${f.first} -> ${f.second}${f.writes.length ? ` | ${f.writes.join(" ; ")}` : ""}`);
  if (args.out) await writeFile(args.out, JSON.stringify({ pressed, screens: [...screens], findings, errors }, null, 1));
  process.exit(findings.length ? 1 : 0);
}

await main();
