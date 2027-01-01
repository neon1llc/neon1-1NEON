// layout/chaos.mjs - Any path to a state must look the same as a fresh load of that state.
// For each screen and sequence: run the sequence to a named end state, settle, take a picture; load that end state directly in a
// clean browser, settle, take a picture; list every difference. Also fails on page errors, sideways overflow, a page left locked,
// focus lost after an overlay closes, an aria state that disagrees with the page, and an animation that never ends.
// Usage: npm run layout:chaos -- [--screens desk,iphone] [--only <regex of screens>] [--seq <regex of sequences>] [--look matrix-dark]
//   [--core] [--no-repeat] [--out <folder>] [--list]
// Motion is on and the window is real (media queries are not pinned), so a slow or sudden change can show. Needs npm run layout:build.


import { mkdir, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { chromium, devices, webkit } from "playwright";
import { CASES } from "./cases.mjs";
import { open, person, serve, settle } from "./harness.mjs";
import { compare, lines, worst } from "./chaos/compare.mjs";
import { kit, SEQUENCES, Skip } from "./chaos/sequences.mjs";


const { values: args } = parseArgs({ options: { screens: { type: "string" }, only: { type: "string" }, seq: { type: "string" }, look: { type: "string" }, core: { type: "boolean" }, "no-repeat": { type: "boolean" }, out: { type: "string" }, list: { type: "boolean" } } });
const here = (f) => fileURLToPath(new URL(f, import.meta.url));

/** The windows: a desktop in each engine (1440x900), an iPhone, and Chrome on a phone (both 390x844) */
const phone = { width: 390, height: 844 }, desk = { width: 1440, height: 900 };
const WINDOWS = {
  desk: { id: "desk", engine: chromium, size: desk, opts: { viewport: desk } },
  "desk-webkit": { id: "desk-webkit", engine: webkit, size: desk, opts: { viewport: desk } },
  phone: { id: "phone", engine: chromium, size: phone, touch: true, opts: { viewport: phone, isMobile: true, hasTouch: true, deviceScaleFactor: 2 } },
  iphone: { id: "iphone", engine: webkit, size: phone, touch: true, opts: { ...devices["iPhone 13"], viewport: phone } },
};
// Every screen of the portal, as the operator and as a client admin, with one long list and one empty one
const SCREENS = /^(operator|admin)-(home|projects|projects-board|projects-timeline|overview|work-(list|board|sheet|calendar|timeline|list-long|empty)|plan|updates|neon|files|people|settings|me|new-project)$|^operator-all-projects$|^nobody-sign-in$/;
const CORE_SCREENS = /^(operator-home|operator-work-list|admin-me)$/;

// The windows and cases this run covers; --core keeps the short list
const windows = (args.core ? "desk,iphone" : args.screens ?? "desk,desk-webkit,phone,iphone").split(",").map((w) => WINDOWS[w] ?? (() => { throw new Error(`no window ${w}`); })());
const cases = CASES.filter((c) => (args.core ? CORE_SCREENS : args.only ? new RegExp(args.only) : SCREENS).test(c.name));
const sequences = SEQUENCES.filter((s) => (!args.core || s.core) && (!args.seq || new RegExp(args.seq).test(s.id)));
const out = args.out ?? here("./chaos-out");
if (args.list) { console.log(sequences.map((s) => s.id).join("\n")); process.exit(0); }

// Serve the built app and make the output folder
const site = await serve();
await mkdir(out, { recursive: true });
const SNAP = here("./chaos/snap.js"), FAULT = here("./chaos/fault.js");
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

/** Waits for the finite animations to end, or two seconds; what is still running is a loop that should have ended */
async function calm(page) {
  await settle(page);
  // The pointer and the focus leave first, since what they were on fades back
  await page.mouse.move(0, 0); await page.evaluate(() => document.activeElement?.blur?.()); await pause(250);
  for (let i = 0; i < 20 && (await page.evaluate(() => { window.__chaos.rest(); return window.__chaos.running(); })).length; i++) await pause(100);
  return page.evaluate(() => window.__chaos.running());
}

// Settle the page, then picture it and read its measurements
async function look(page, win) {
  const stuck = await calm(page);
  return { stuck, snap: await page.evaluate(() => window.__chaos.snap()), focus: await page.evaluate(() => window.__chaos.focused()), win };
}

/** One sequence on one screen once. Returns the findings, or null when the screen cannot do the sequence */
async function trial(browser, win, c, seq, start) {
  const page = await person(browser, win, start, c.as, { bare: seq.bare });
  const found = [];
  try {
    await page.addInitScript({ path: SNAP }); await page.addInitScript({ path: FAULT });
    page.setDefaultTimeout(6000); page.setDefaultNavigationTimeout(25000);
    const t = kit(page, site.base, c, win, start);
    if (seq.pre) await seq.pre(t);
    await open(page, site.base, c);
    page.problems.length = 0;
    const end = await seq.run(t);
    if (!end) return null;
    const got = await look(page, win);
    found.push(...t.notes.map((n) => ({ kind: n.kind, detail: n.detail })));
    for (const p of page.problems) found.push({ kind: "error", detail: p });
    if (got.stuck.length) found.push({ kind: "never-ends", detail: `still animating after two seconds: ${[...new Set(got.stuck)].join(", ")}` });
    if (got.snap.over) found.push({ kind: "sideways", detail: got.snap.over });
    for (const a of got.snap.aria) found.push({ kind: "aria", detail: a });

    if (end.compare === false) return found;
    // The same end state, loaded straight
    const size = end.viewport ?? win.size;
    const fwin = { ...win, size, opts: { ...win.opts, viewport: size } };
    const fresh = await person(browser, fwin, end.look ?? start, c.as, { skew: end.skew, scheme: end.scheme, bare: end.bare });
    try {
      await fresh.addInitScript({ path: SNAP }); await fresh.addInitScript({ path: FAULT });
      fresh.setDefaultTimeout(6000); fresh.setDefaultNavigationTimeout(25000);
      if (end.init) await fresh.addInitScript(end.init);
      if (end.block) await fresh.context().route(end.block, (r) => r.abort());
      await open(fresh, site.base, { ...c, path: end.path ?? c.path });
      if (end.after) await end.after(fresh);
      const want = await look(fresh, win);
      const d = worst(compare(got.snap, want.snap));
      if (d.total) found.push({ kind: "differs", detail: lines(d).join("\n    "), total: d.total });
      if (found.length) {
        const base = `${out}/${win.id}-${c.name}-${seq.id.replace(/[^\w.-]+/g, "_")}`;
        await Promise.all([page.screenshot({ path: `${base}-path.png` }), fresh.screenshot({ path: `${base}-fresh.png` })]).catch(() => {});
        found.forEach((f) => { f.shots = base; });
      }
    } finally { await fresh.context().close(); }
    return found;
  } finally { await page.context().close(); }
}

// Findings that repeated, those seen on only one run, and run counts
const real = [], noise = [];
let ran = 0, skipped = 0;
for (const win of windows) {
  let browser = await win.engine.launch();
  for (const c of cases) for (const seq of sequences) {
    if (seq.when && !seq.when(c, win)) continue;
    // A browser that was closed under the run (a busy machine) is started again, never counted against the page
    if (!browser.isConnected()) browser = await win.engine.launch();
    const start = seq.seed ?? args.look ?? "matrix-dark";
    const name = `${win.id} ${c.name} ${seq.id}`;
    let first;
    try { first = await trial(browser, win, c, seq, start); } catch (e) { first = e instanceof Skip ? null : [{ kind: "did-not-run", detail: e.message.split("\n")[0] }]; }
    if (!first) { skipped++; continue; }
    ran++;
    process.stderr.write(`${name}: ${first.length ? `${first.length} findings` : "same"}\n`);
    if (!first.length) continue;
    // A finding counts when the same one shows again on a second run
    let second = first;
    if (!args["no-repeat"]) { try { second = (await trial(browser, win, c, seq, start)) ?? []; } catch (e) { second = [{ kind: "did-not-run", detail: e.message.split("\n")[0] }]; } }
    for (const f of first) {
      const again = second.find((g) => g.kind === f.kind && g.detail.split("\n")[0] === f.detail.split("\n")[0]);
      (again ? real : noise).push({ ...f, name });
    }
  }
  await browser.close();
}
site.close();

for (const f of real) console.log(`${f.name}: ${f.kind}: ${f.detail}${f.shots ? `\n    pictures: ${f.shots}-{path,fresh}.png` : ""}`);
if (noise.length) console.log(`\n${noise.length} findings showed on one run and not the next (not counted): ${[...new Set(noise.map((f) => `${f.name} ${f.kind}`))].slice(0, 12).join("; ")}`);
await writeFile(`${out}/last.json`, JSON.stringify({ real, noise }, null, 1));
console.log(`\n${real.length ? "FAIL" : "PASS"}: ${real.length} findings in ${ran} runs (${skipped} had nothing to act on; ${cases.length} screens, ${windows.length} windows, ${sequences.length} sequences)`);
process.exitCode = real.length ? 1 : 0;
