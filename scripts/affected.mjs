// scripts/affected.mjs - Picks the browser checks a change needs: the screens and walkthroughs that run its code or draw its styles, and the whole
// run when that can't be told, or when the change is to sign-in, payments, privacy, saved records, or code shared with other products.
// The idea is test impact analysis from coverage, as Ekstazi, Microsoft, and Datadog do it, kept to functions instead of files. What each case
// reaches is recorded nightly (scripts/reach). The unit tests, types, builds, secret scan, and Terraform checks always run and aren't picked here.
// Usage: node scripts/affected.mjs --map reach-map.json [--json plan.json] [--commit HEAD]


import { execFileSync } from "node:child_process";
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { differ, lasting, rulesOf } from "@neon1llc/tokens/tools/change-trace.mjs";
import { unpack } from "./reach/bits.mjs";
import { compare, readApp, readModule, ROOTS } from "./reach/code.mjs";
import { CAREFUL, CHECKS, UNFELT } from "./reach/rules.mjs";


/** Every browser check that holds up a release. `job` is the ci.yml job that runs it whole, and `map` the recorded check whose cases it shares.
 * `only` takes a list of cases, and a check without it runs whole. `each` is about how many seconds a case takes, and `flat` a whole run.
 * One that is `always` run goes with any change to code */
const all = (looks, screens) => `npm run layout -- --folds --looks ${looks} --screens ${screens}`;
export const SUITES = [
  { name: "desktop", job: "layout (desktop)", map: "check", only: true, each: 5, run: all("sentinel-light,matrix-dark", "desktop,short") },
  { name: "desktop Safari", job: "layout (desktop Safari, line)", map: "check", only: true, each: 4, run: all("sentinel-light,matrix-dark", "desktop-webkit") },
  { name: "line", job: "layout (desktop Safari, line)", map: "check", only: true, skip: /^(admin|arranged|editor|viewer)-/, each: 3, run: "npm run layout:line" },
  { name: "sideways", job: "layout (sideways)", map: "check", only: true, each: 7, run: all("sentinel-light", "side-667,side-740,side-844,side-932") },
  { name: "iPhone", job: "layout (phones)", map: "check", only: true, each: 4, run: all("sentinel-dark,matrix-light", "iphone") },
  { name: "phone", job: "layout (phones)", map: "check", only: true, each: 4, run: all("sentinel-dark,matrix-light", "phone") },
  { name: "siblings", job: "layout (siblings)", map: "check", only: true, each: 7, run: "node layout/siblings.mjs --strict --screens iphone,desktop --looks sentinel-light,matrix-dark" },
  { name: "press desktop", job: "layout (press desktop", map: "press", only: true, each: 24, run: "npm run layout:press -- --screens desktop" },
  { name: "press iPhone", job: "layout (press iPhone", map: "press", only: true, each: 40, run: "npm run layout:press -- --screens iphone" },
  { name: "pictures", job: "layout (pictures)", map: "check", only: true, pictured: true, each: 7, run: "npm run layout:pictures" },
  { name: "chaos", job: "layout (chaos)", flat: 1100, run: "npm run layout:chaos -- --core" },
  { name: "sweep zoom", job: "layout (sweeps)", map: "sweep", flat: 400, run: "npm run layout:sweep -- --part zoom" },
  { name: "sweep filters", job: "layout (sweeps)", map: "sweep", flat: 400, run: "npm run layout:sweep -- --part filters" },
  { name: "sweep controls", job: "layout (sweeps)", map: "sweep", flat: 600, run: "npm run layout:sweep -- --part controls --screens desktop" },
  { name: "sweep controls, iPhone", job: "layout (sweep iPhone", map: "sweep", flat: 600, run: "npm run layout:sweep -- --part controls --screens iphone" },
  { name: "roll", job: "layout (sweep iPhone", flat: 60, run: "npm run layout:roll" },
  { name: "first-load", job: "layout (sweep iPhone", flat: 60, run: "node layout/first-load.mjs" },
  { name: "no-scripts", job: "layout (sweep iPhone", flat: 90, run: "node layout/no-scripts.mjs" },
  { name: "motion", job: "layout (sweep iPhone", flat: 60, run: "node layout/motion.mjs" },
  { name: "print", job: "layout (sweep iPhone", only: true, each: 15, run: "npm run layout:print" },
  { name: "whole-load", job: "layout (whole load)", flat: 1400, run: "node layout/whole-load.mjs --only all" },
  { name: "scale", job: "layout (sizes)", flat: 120, run: "npm run layout:scale" },
  { name: "size-stress", job: "layout (sizes)", flat: 240, run: "npm run layout:size" },
  { name: "menu-fit", job: "layout (sizes)", flat: 240, run: "npm run layout:menu" },
  { name: "brand-still", job: "layout (sizes)", flat: 30, run: "npm run layout:brand" },
  // A case of this one is a role and an address: "priya /1NEON/demo/me"
  { name: "portal", job: "ci-a11y (", only: true, roles: true, each: 20, run: "node a11y/portal.mjs --themes sentinel-light,matrix-dark --viewports desktop,phone" },
  { name: "journeys", job: "ci-a11y-journeys", flat: 300, run: "node a11y/journeys.mjs" },
  // Plays against the API itself, outside the browser, where the recorder doesn't see
  { name: "open-board", job: "ci-a11y-journeys", always: true, flat: 120, run: "node a11y/open-board.mjs" },
  { name: "screens", job: "ci-a11y-screens", map: "check", only: true, each: 8, run: "npm run a11y:screens -- --looks sentinel-light,matrix-dark" },
  { name: "keys", job: "ci-a11y-screens", map: "press", only: true, each: 8, run: "npm run a11y:keys" },
  { name: "flows", job: "ci-a11y-screens", flat: 420, run: "npm run a11y:flows" },
];
// The parts of a check that record under another name than the one in the table
const suiteOf = (s) => s.map ?? s.name;
// The file that plays it, by name
const scriptOf = (s) => (s.run.startsWith("npm run layout ") ? "check" : s.map === "check" ? s.name : s.name.startsWith("press ") ? "press" : s.map === "press" ? s.name : suiteOf(s));
// One job's checks, in seconds, and the most jobs at a time: each spends about a minute setting up, and the organization runs 20 at once
const JOB = 600, MOST = 12;


const git = (...a) => execFileSync("git", a, { encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "pipe"] });
const show = (commit, f) => { try { return git("show", `${commit}:${f}`); } catch { return ""; } };
// What a file says to a machine: its code without comments and types, or null when it isn't code
const said = (f, text) => { try { const m = readModule(f, text), deep = (p) => p.hash + p.kids.map(deep).join(); return JSON.stringify([[...m.pieces].map(([k, p]) => [k, deep(p)]), [...m.imports], [...m.exports], m.stars, m.loads]); } catch { return null; } };


/** The style changes as lists of what must all be on a page for it to be felt, or a reason every page may feel them */
function stylesReach(sheets, old, now) {
  const needs = [], why = [], every = (side) => git("ls-tree", "-r", "--name-only", side, "--", ...ROOTS, "layout/site/shared").split("\n").filter((f) => f.endsWith(".css")).flatMap((f) => rulesOf(show(side, f)));
  let rules; const readBy = () => (rules ??= [...every(old), ...every(now)]);
  const add = (selector, from) => {
    let deep = 0, one = ""; const list = [];
    for (const c of selector) { if ("([".includes(c)) deep++; if (")]".includes(c)) deep--; if (c === "," && !deep) { list.push(one); one = ""; } else one += c; }
    for (const s of [...list, one].flatMap((x) => lasting(x.trim()))) {
      const words = [...new Set(s.split(/[\s>+~]+/).flatMap((p) => p.match(/[.#]?[\w-]+/g) ?? []).filter((w) => !/^(html|body|root)$/.test(w)))];
      if (words.length) needs.push({ words, from: `${from}: ${s}` }); else why.push(`${from}: ${s} is on every page`);
    }
  };
  const names = new Map();
  for (const [f, whole] of sheets) {
    const a = rulesOf(show(old, f)), b = rulesOf(show(now, f)), d = whole ? { rules: [...a, ...b].filter((r) => r.selector), vars: new Set(), whole: [] } : differ(a, b);
    for (const r of d.rules) add(r.selector, f);
    for (const v of d.vars) names.set(v, f);
    for (const w of d.whole) { const frames = /^@keyframes ([\w-]+)/.exec(w)?.[1]; if (frames) names.set(frames, f); else why.push(`${f}: ${w}`); }
  }
  // Variables and keyframes are felt where a rule names them, and a variable made from one has changed as well. A Map hands out what is added while it is read
  for (const [name, f] of names) for (const r of readBy()) {
    if (!new RegExp(`(^|[^\\w-])${name}(?![\\w-])`).test(r.body.replace(/(^|;)\s*--[\w-]+\s*:/g, "$1"))) continue;
    for (const [, mine, value] of r.body.matchAll(/(--[\w-]+)\s*:\s*([^;]*)/g)) if (value.includes(name) && !names.has(mine)) names.set(mine, f);
    if (r.selector && r.body.split(";").some((d) => !d.trim().startsWith("--") && d.includes(name))) add(r.selector, `${f} (${name})`);
  }
  return { needs, why };
}


/** The plan: { full, why, jobs, shows, screens, picked }. `why` gives a reason for everything in it */
export async function plan(map, commit = "HEAD") {
  const old = map.commit, now = git("rev-parse", commit).trim(), why = [], full = [], whole = new Set(), named = new Map(), sheets = new Map();
  const passed = map.proven && show(map.proven, "package.json") ? map.proven : old;
  // A file that reads as it did when the whole run last passed has had its full run, so it asks for no other
  const tested = (f) => passed !== old && show(passed, f) === show(now, f);
  if (map.lost?.length) full.push("the map has places it could not follow");
  const files = git("diff", "--name-only", "--no-renames", old, now).trim().split("\n").filter(Boolean);
  const a = readApp({ commit: old }), b = readApp({ commit: now });
  if (a.missing.length || b.missing.length) full.push(`a module could not be found: ${[...a.missing, ...b.missing][0]}`);
  const change = compare(a, b), inApp = (f) => a.modules.has(f) || b.modules.has(f), cases = Object.values(map.suites).flatMap(Object.keys);
  const name = (c, reason) => { if (!named.has(c)) named.set(c, reason); };

  for (const f of files) {
    const careful = CAREFUL.find(([p]) => p.test(f) && !/\.test\.\w+$/.test(f));
    // One that reads as it did when the whole run last passed has had its full run
    if (careful) { const x = said(f, show(passed, f)), y = said(f, show(now, f)); if (x === null || x !== y) { full.push(`${f}: ${careful[1]}`); continue; } }
    if (UNFELT.some((p) => p.test(f)) && !inApp(f)) continue;
    if (f === "package.json") { const plain = (t) => { const { version, scripts, ...rest } = JSON.parse(t || "{}"); return JSON.stringify(rest); }; if (!tested(f) && plain(show(old, f)) !== plain(show(now, f))) full.push("package.json: packages or settings changed"); continue; }
    if (f === "package-lock.json") { const plain = (t) => { const j = JSON.parse(t || "{}"); delete j.version; if (j.packages?.[""]) delete j.packages[""].version; return JSON.stringify(j); }; if (!tested(f) && plain(show(old, f)) !== plain(show(now, f))) full.push("package-lock.json: a package changed"); continue; }
    const picture = /^layout\/baselines\/([\w-]+)\./.exec(f);
    if (picture) { name(`pictures:${picture[1]}`, "its picture changed"); continue; }
    if (f === "layout/cases.mjs") {
      const read = (t) => import(`data:text/javascript;base64,${Buffer.from(t).toString("base64")}`), [x, y] = await Promise.all([read(show(old, f)), read(show(now, f))]);
      if (JSON.stringify(x.PEOPLE) !== JSON.stringify(y.PEOPLE)) { full.push(`${f}: the people changed`); continue; }
      const had = new Map(x.CASES.map((c) => [c.name, JSON.stringify(c)]));
      for (const c of y.CASES) if (had.get(c.name) !== JSON.stringify(c)) name(c.name, "a new or changed case");
      for (const c of y.PICTURED) if (!x.PICTURED.includes(c)) name(c, "newly pictured");
      continue;
    }
    const check = CHECKS.find(([p]) => p.test(f));
    if (check) { const x = said(f, show(old, f)); if (x === null || x !== said(f, show(now, f))) for (const s of (check[1] ?? /([\w-]+)\.mjs$/.exec(f)[1]).split(" ").filter(Boolean)) whole.add(s); continue; }
    if (f.endsWith(".css") && ROOTS.some((r) => f.startsWith(`${r}/`))) { sheets.set(f, false); continue; }
    if (inApp(f)) continue;
    // Code only the server runs. The unit tests cover it, and they always run
    if (/^(apps\/api\/src|packages\/[\w-]+\/src)\/.*\.(ts|json)$/.test(f)) { why.push(`${f}: no browser loads it`); continue; }
    if (!tested(f)) full.push(`${f}: no rule says what it touches`);
  }
  const since = passed === old ? change : compare(readApp({ commit: passed }), b);
  for (const [id, began] of change.effects) if (since.effects.has(id)) full.push(`${began}: runs as the app loads (${id})`);
  for (const [f] of change.styles) sheets.set(f, true);

  // The cases each check reaches
  const styles = stylesReach(sheets, old, now), word = new Map(map.words.map((w, i) => [w, i])), id = new Map(map.ids.map((w, i) => [w, i]));
  full.push(...stylesReach(new Map([...sheets].filter(([f]) => !tested(f))), old, now).why);
  const functions = [...change.functions].filter(([f]) => id.has(f)).map(([f, began]) => [id.get(f), began]), drawn = styles.needs.map((n) => ({ ...n, ids: n.words.map((w) => word.get(w) ?? -1) }));
  const picked = {};
  for (const [suite, list] of Object.entries(map.suites)) {
    picked[suite] = {};
    for (const [c, r] of Object.entries(list)) {
      const ran = unpack(r.ran), seen = unpack(r.drawn);
      const reason = named.get(c) ?? functions.find(([f]) => ran.has(f))?.[1] ?? drawn.find((n) => n.ids.every((i) => seen.has(i)))?.from;
      if (reason) picked[suite][c] = reason;
    }
    for (const [c, reason] of named) if (!c.includes(":") && !(c in list) && suite === "check") picked[suite][c] = reason;
  }
  // What the last full run failed is run again until it passes
  for (const s of map.failed ?? []) whole.add(s);
  // A style no recorded page draws, and that no changed script brings in, is either dead or unknown
  const unseen = drawn.filter((n) => !Object.values(map.suites).some((l) => Object.values(l).some((r) => { const seen = unpack(r.drawn); return n.ids.every((i) => seen.has(i)); })));
  for (const n of unseen) why.push(`${n.from}: no recorded screen draws it; the states check says so if none does now`);
  for (const [suite, list] of Object.entries(picked)) for (const [c, reason] of Object.entries(list)) why.push(`${suite} ${c}: ${reason}`);

  const { CASES, PICTURED } = await import("../layout/cases.mjs"), known = new Set(CASES.map((c) => c.name)), runs = [];
  const only = (s, list) => `${s.run}${s.run.startsWith("npm") && !s.run.includes(" -- ") ? " --" : ""} --only '^(${list.join("|")})$'`;
  const touched = why.length > 0 || change.files.size > 0 || sheets.size > 0;
  for (const s of SUITES) {
    if (s.always) { if (touched) runs.push({ name: s.name, run: s.run, secs: s.flat }); continue; }
    const of = suiteOf(s), recorded = map.suites[of];
    if (!recorded) { full.push(`${of} was not recorded`); continue; }
    const all = whole.has(scriptOf(s)) || whole.has(s.name), long = all && s.only && !s.roles && s.each * known.size > 2 * JOB && Object.keys(recorded).every((c) => known.has(c));
    // A long one played whole is every case by name, so it can be split over the jobs
    // So is the portal, by person and screen: whole, it is longer than a job may take
    if (all && s.roles) {
      for (const role of new Set(Object.keys(recorded).map((c) => c.split(" ")[0]).filter((r) => r !== "all"))) for (const screen of ["desktop", "phone"])
        runs.push({ name: s.name, run: `${s.run.replace("desktop,phone", screen)} --roles ${role}`, secs: (s.each / 2) * Object.keys(recorded).filter((c) => c.startsWith(`${role} `)).length });
      continue;
    }
    if (all && !long) { runs.push({ name: s.name, run: s.run, secs: s.flat ?? s.each * Object.keys(recorded).length }); continue; }
    let list = long ? [...known] : Object.keys(picked[of]);
    if (!list.length && !s.pictured) continue;
    if (!s.only) { runs.push({ name: s.name, run: s.run, secs: s.flat }); continue; }
    if (s.roles) {
      for (const role of new Set(list.map((c) => c.split(" ")[0]))) {
        const routes = list.filter((c) => c.startsWith(`${role} /`)).map((c) => c.slice(role.length + 1));
        runs.push({ name: s.name, run: `${s.run}${role === "all" ? "" : ` --roles ${role}`} --routes '${routes.join(",") || "/1NEON/demo/me"}'`, secs: s.each * Math.max(3, routes.length) });
      }
      continue;
    }
    if (s.pictured) list = [...new Set([...list.filter((c) => PICTURED.includes(c)), ...[...named.keys()].filter((c) => c.startsWith("pictures:")).map((c) => c.slice(9))])];
    if (s.skip) list = list.filter((c) => !s.skip.test(c));
    // A case that was taken out of layout/cases.mjs has nothing left to open
    list = list.filter((c) => known.has(c));
    for (let i = 0, step = Math.max(1, Math.floor(JOB / s.each)); i < list.length; i += step) { const some = list.slice(i, i + step); runs.push({ name: s.name, run: only(s, some), secs: s.each * some.length }); }
  }
  // Long ones first, each to the job with the least in it
  const count = Math.min(MOST, Math.max(1, Math.ceil(runs.reduce((n, r) => n + r.secs, 0) / JOB))), jobs = Array.from({ length: runs.length ? count : 0 }, () => ({ names: [], runs: [], secs: 0 }));
  for (const r of runs.sort((x, y) => y.secs - x.secs)) { const j = jobs.reduce((x, y) => (y.secs < x.secs ? y : x)); j.names.push(r.name); j.runs.push(r.run); j.secs += r.secs; }
  const shows = whole.has("walkthroughs") ? ["all"] : Object.keys(picked.walkthroughs ?? {});
  // The screens the walks in states.yml go over at every size and with motion on: the ones this change is drawn on or pressed on
  const walk = [...new Set([...Object.keys(picked.check ?? {}), ...Object.keys(picked.press ?? {})])].filter((c) => known.has(c) && !/^(editor(?!-neon$)|viewer(?!-passkey))-/.test(c));
  if (!map.suites.walkthroughs) full.push("walkthroughs were not recorded");
  return {
    full: full.length > 0, why: full.length ? full : why, since: old, files: files.length,
    jobs: jobs.filter((j) => j.runs.length).map((j) => ({ name: [...new Set(j.names)].join(", "), run: j.runs.join("\n"), secs: j.secs })),
    shows, walk: whole.has("states") ? [...known] : walk, picked, all: new Set(cases).size,
  };
}


if (import.meta.main) {
  const { values: v } = parseArgs({ options: { map: { type: "string" }, json: { type: "string" }, commit: { type: "string", default: "HEAD" } } });
  let p;
  // Whatever goes wrong here, the answer is the full run
  try { p = await plan(JSON.parse(readFileSync(v.map, "utf8")), v.commit); } catch (e) { p = { full: true, why: [`the picker stopped: ${e.message.split("\n")[0]}`], jobs: [], shows: [], walk: [], picked: {} }; }
  const screens = new Set(Object.values(p.picked).flatMap(Object.keys)), lines = [p.full ? `Full run${p.jobs.length ? `, and now the ${screens.size} of ${p.all} cases it is known to reach` : ""}` : `${screens.size} of ${p.all} cases, ${p.jobs.length} jobs, about ${Math.ceil(Math.max(0, ...p.jobs.map((j) => j.secs)) / 60) + (p.jobs.length ? 1 : 0)} minutes; walkthroughs: ${p.shows.join(", ") || "none"}`, ...p.why.map((w) => `- ${w}`)];
  console.log(lines.slice(0, 60).join("\n"));
  if (v.json) writeFileSync(v.json, JSON.stringify(p, null, 1));
  if (process.env.GITHUB_OUTPUT) appendFileSync(process.env.GITHUB_OUTPUT, `full=${p.full}\njobs=${JSON.stringify(p.jobs.map(({ name, run }) => ({ name, run })))}\nshows=${p.shows.join(",")}\nwalk=${p.full ? "all" : p.walk.length ? `^(${p.walk.join("|")})$` : "none"}\n`);
  if (process.env.GITHUB_STEP_SUMMARY) appendFileSync(process.env.GITHUB_STEP_SUMMARY, `### What this change is tested on\n${lines.slice(0, 400).join("\n")}\n`);
}
