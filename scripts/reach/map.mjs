// scripts/reach/map.mjs - Puts what record.mjs noted into one map: for every check and case, the app's functions that ran and the tags, classes, and
// ids that were drawn. Places in the built files are followed back to the source through their source maps.
// Usage: node scripts/reach/map.mjs --app <build with source maps, not minified> --out <map> <folder of notes> [<another>]
//        node scripts/reach/map.mjs --join --jobs <ci.yml's jobs as GitHub lists them> --out reach-map.json <map of a part> [<another>]


import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { SourceMap } from "node:module";
import { join, posix, relative, resolve } from "node:path";
import { parseArgs } from "node:util";
import { pack, unpack } from "./bits.mjs";
import { finder, readApp, ROOTS } from "./code.mjs";


/** Follows a place in a built file to a function of the source: "assets/x.js:120" -> id, "" when it is a package's, null when it can't be followed */
function follower(appDir, root) {
  const find = finder(readApp({ root })), files = new Map(), known = new Map();
  const read = (file) => {
    const text = readFileSync(join(appDir, file), "utf8"), map = `${join(appDir, file)}.map`;
    if (!existsSync(map)) return null;
    const json = JSON.parse(readFileSync(map, "utf8")), breaks = [0];
    for (let i = text.indexOf("\n"); i >= 0; i = text.indexOf("\n", i + 1)) breaks.push(i + 1);
    return { trace: new SourceMap(json), breaks };
  };
  return (place) => {
    if (known.has(place)) return known.get(place);
    const [file, offset] = place.split(":");
    if (!files.has(file)) files.set(file, read(file));
    const f = files.get(file);
    let id = null;
    if (f) {
      let lo = 0, hi = f.breaks.length - 1;
      while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (f.breaks[mid] <= +offset) lo = mid; else hi = mid - 1; }
      const e = f.trace.findEntry(lo, +offset - f.breaks[lo]), source = e.originalSource;
      // Sources are written from the map's own folder
      const path = source ? relative(resolve(root), resolve(appDir, posix.dirname(file), source)) : "";
      // A package's function, or a helper the bundler wrote
      id = !path || path.includes("node_modules") || !ROOTS.some((r) => path.startsWith(`${r}/`)) ? "" : find(path, e.originalLine, e.originalColumn);
    }
    known.set(place, id);
    return id;
  };
}


export function makeMap({ app, notes, root = process.cwd(), commit }) {
  const follow = follower(app, root), ids = new Map(), words = new Map(), suites = {}, lost = new Set();
  const number = (of, key) => { if (!of.has(key)) of.set(key, of.size); return of.get(key); };
  for (const dir of notes) for (const f of readdirSync(dir).filter((x) => x.endsWith(".json"))) {
    const note = JSON.parse(readFileSync(join(dir, f), "utf8"));
    for (const m of note.missed ?? []) lost.add(m);
    for (const [name, { ran, drawn }] of Object.entries(note.cases)) {
      if (!ran.length && !drawn.length) continue;
      const into = (suites[note.suite] ??= {})[name] ??= { ran: new Set(), drawn: new Set() };
      for (const place of ran) { const id = follow(place); if (id) into.ran.add(number(ids, id)); else if (id === null) lost.add(place); }
      for (const w of drawn) into.drawn.add(number(words, w));
    }
  }
  for (const s of Object.values(suites)) for (const c of Object.values(s)) { c.ran = pack(c.ran, ids.size); c.drawn = pack(c.drawn, words.size); }
  return { commit, lost: [...lost], ids: [...ids.keys()], words: [...words.keys()], suites };
}


/** One map from the parts a full run recorded on several machines */
export function together(maps) {
  const ids = new Map(), words = new Map(), suites = {}, number = (of, key) => { if (!of.has(key)) of.set(key, of.size); return of.get(key); };
  if (new Set(maps.map((m) => m.commit)).size !== 1) throw new Error("the parts are of different commits");
  for (const m of maps) for (const [suite, list] of Object.entries(m.suites)) for (const [name, c] of Object.entries(list)) {
    const into = (suites[suite] ??= {})[name] ??= { ran: new Set(), drawn: new Set() };
    for (const i of unpack(c.ran)) into.ran.add(number(ids, m.ids[i]));
    for (const i of unpack(c.drawn)) into.drawn.add(number(words, m.words[i]));
  }
  for (const s of Object.values(suites)) for (const c of Object.values(s)) { c.ran = pack(c.ran, ids.size); c.drawn = pack(c.drawn, words.size); }
  return { commit: maps[0].commit, lost: maps.flatMap((m) => m.lost), ids: [...ids.keys()], words: [...words.keys()], suites };
}

/** What a whole map lacks, so a check or a screen that wasn't recorded is never taken for one a change doesn't reach */
export function gaps(map, suites, cases) {
  const need = [...new Set(suites.filter((s) => !s.always).map((s) => s.map ?? s.name)), "walkthroughs"];
  const out = need.filter((s) => !Object.values(map.suites[s] ?? {}).some((c) => unpack(c.ran).size)).map((s) => `${s} was not recorded`);
  for (const s of ["check", "press"]) for (const c of cases) if (map.suites[s] && !(map.suites[s][c.name] && unpack(map.suites[s][c.name].ran).size)) out.push(`${s} did not open ${c.name}`);
  return out;
}

/** The checks whose jobs did not pass in the run that made the map: they run whole on every change until they do */
export const failedOf = (jobs, suites) => jobs.filter((j) => j.conclusion !== "success").flatMap(({ name }) => {
  if (name.startsWith("walkthroughs (")) return ["walkthroughs"];
  const mine = suites.filter((s) => name.startsWith(s.job)).map((s) => s.name);
  if (!mine.length && /^(layout \(|ci-a11y)/.test(name)) throw new Error(`no check in scripts/affected.mjs belongs to the job ${name}`);
  return mine;
});


if (import.meta.main) {
  const { values: a, positionals } = parseArgs({ allowPositionals: true, options: { app: { type: "string" }, out: { type: "string", default: "reach-map.json" }, join: { type: "boolean" }, jobs: { type: "string" } } });
  let map, missing = [];
  if (a.join) {
    const { SUITES } = await import("../affected.mjs"), { CASES } = await import("../../layout/cases.mjs");
    map = together(positionals.map((f) => JSON.parse(readFileSync(f, "utf8"))));
    map.failed = [...new Set(failedOf(a.jobs ? JSON.parse(readFileSync(a.jobs, "utf8")) : [], SUITES))];
    missing = gaps(map, SUITES, CASES);
  } else map = makeMap({ app: a.app, notes: positionals, commit: execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim() });
  const count = Object.entries(map.suites).map(([k, v]) => `${k} ${Object.keys(v).length}`).join(", ");
  console.log(`reach map: ${count}; ${map.ids.length} functions, ${map.words.length} classes, tags, and ids; ${map.lost.length} places not followed${map.failed?.length ? `; run whole until they pass: ${map.failed.join(", ")}` : ""}`);
  // A map with holes would leave a screen unchecked without saying so
  const holes = [...map.lost, ...missing, ...(map.ids.length ? [] : ["nothing was recorded"])];
  if (holes.length) { console.log(holes.slice(0, 20).join("\n")); process.exitCode = 1; } else writeFileSync(a.out, JSON.stringify(map));
}
