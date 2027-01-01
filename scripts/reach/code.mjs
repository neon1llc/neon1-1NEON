// scripts/reach/code.mjs - Reads the app's source as the pieces a change can touch: each module's top-level functions, classes, and values, what
// each one names, and what each module takes from another. compare() says which pieces differ between two versions of the source, and follows a
// changed value to the functions that read it. Types and comments are gone before anything is compared, so changing them changes nothing.


import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { SourceMap } from "node:module";
import { join, posix } from "node:path";
import { transformSync } from "esbuild";
import { parseAst } from "rollup/parseAst";


const CODE = /\.(tsx?|jsx?|mjs)$/, LOADER = { ".ts": "ts", ".tsx": "tsx", ".js": "js", ".jsx": "jsx", ".mjs": "js" };
// The web app and everything a browser check can load from this repository
export const ROOTS = ["apps/web/src", "apps/api/src", "apps/api/vendor", "packages"];
export const ENTRY = "apps/web/src/main.tsx";
// A change met by something that runs as its module loads, and no function holds: every screen may feel it
export const EFFECT = "*";

const hash = (text) => createHash("sha256").update(text).digest("base64url").slice(0, 16);


const FUNCTION = /^(FunctionDeclaration|FunctionExpression|ArrowFunctionExpression)$/;
const PLACE = /^(type|start|end)$/;

/** One piece of code as a tree: { hash, reads, kids, from, to }. `hash` and `reads` are of its own code, with each function inside it left as a
 * blank; those functions are its `kids`, in order. Property names aren't reads; a shadowed name is, which finds more, never less */
function tree(node, code, at, outer = node) {
  const me = { reads: new Set(), kids: [], from: at(outer.start), to: at(outer.end - 1) };
  let text = "", here = node.start;
  const walk = (n, parent) => {
    if (!n || typeof n !== "object") return;
    if (Array.isArray(n)) { for (const x of n) walk(x, parent); return; }
    if (n !== node && FUNCTION.test(n.type)) {
      me.kids.push(tree(n, code, at, /^(Property|MethodDefinition)$/.test(parent?.type) && parent.value === n && (parent.method || parent.kind !== "init") ? parent : n));
      // What is between functions, each of them a blank
      text += `${code.slice(here, n.start)}\0`; here = n.end;
      return;
    }
    if (n.type === "Identifier") { me.reads.add(n.name); return; }
    for (const key in n) {
      if (PLACE.test(key) || (key === "value" && n.type === "Literal")) continue;
      if (!n.computed && ((n.type === "MemberExpression" && key === "property") || (/^(Property|MethodDefinition|PropertyDefinition)$/.test(n.type) && key === "key" && !n.shorthand))) continue;
      // `{ a }` holds one identifier twice
      if (key === "key" && n.shorthand) continue;
      walk(n[key], n);
    }
  };
  walk(node, null);
  me.hash = hash(text + code.slice(here, node.end));
  return me;
}

/** The names a statement fills in, when that is all it does (`ROUTES["/x"] = "y"`, `Object.assign(ROUTES, …)`); null when it may do more */
function writesOnly(node) {
  const names = new Set(); let more = false;
  const root = (n) => (n.type === "MemberExpression" ? root(n.object) : n.type === "Identifier" ? n.name : "");
  const walk = (n) => {
    if (!n || typeof n !== "object" || more) return;
    if (Array.isArray(n)) { n.forEach(walk); return; }
    if (n.type === "AssignmentExpression") { const name = n.left.type === "MemberExpression" ? root(n.left) : ""; if (name) names.add(name); else more = true; }
    if (/^(NewExpression|ImportExpression|AwaitExpression|TaggedTemplateExpression|UpdateExpression)$/.test(n.type)) more = true;
    if (n.type === "CallExpression") { const to = n.callee; if (to.type === "MemberExpression" && root(to) === "Object" && to.property.name === "assign" && root(n.arguments[0])) names.add(root(n.arguments[0])); else more = true; }
    for (const key in n) if (!PLACE.test(key)) walk(n[key]);
  };
  walk(node);
  return more || !names.size ? null : [...names];
}

const bound = (pattern) => (pattern.type === "Identifier" ? [pattern.name] : pattern.type === "ObjectPattern" ? pattern.properties.flatMap((p) => bound(p.value ?? p.argument)) : pattern.type === "ArrayPattern" ? pattern.elements.filter(Boolean).flatMap(bound) : pattern.type === "AssignmentPattern" ? bound(pattern.left) : pattern.type === "RestElement" ? bound(pattern.argument) : []);


/** One module as { pieces, imports, exports, stars, loads }. A piece is a tree (above) with a name and `runs`: a function, which only matters to
 * whoever runs it. Anything else is a value, which matters to whatever reads it */
export function readModule(path, text) {
  const ext = /\.\w+$/.exec(path)?.[0] ?? "";
  const out = { pieces: new Map(), imports: new Map(), exports: new Map(), stars: [], loads: [], bare: [] };
  if (!CODE.test(path)) {
    out.pieces.set("default", { runs: false, hash: hash(text), reads: new Set(), kids: [], from: [0, 0], to: [0, 0] });
    out.exports.set("default", { name: "default" });
    return out;
  }
  const { code, map } = transformSync(text, { loader: LOADER[ext], jsx: "automatic", sourcemap: "external", sourcefile: path, target: "esnext", legalComments: "none", tsconfigRaw: { compilerOptions: { verbatimModuleSyntax: true, jsx: "react-jsx" } } });
  const trace = new SourceMap(JSON.parse(map)), breaks = [0];
  for (let i = code.indexOf("\n"); i >= 0; i = code.indexOf("\n", i + 1)) breaks.push(i + 1);
  const at = (offset) => { let lo = 0, hi = breaks.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (breaks[mid] <= offset) lo = mid; else hi = mid - 1; } const e = trace.findEntry(lo, offset - breaks[lo]); return [e.originalLine ?? 0, e.originalColumn ?? 0]; };
  const add = (names, runs, node) => {
    const piece = { ...tree(node, code, at), runs, ...(names[0] === EFFECT && { writes: writesOnly(node) }) };
    for (const name of names) {
      // What runs by itself as the module loads has no name, so all of it is one piece
      const had = out.pieces.get(name);
      if (had) had.kids.push(piece); else out.pieces.set(name, name === EFFECT ? { runs: false, hash: "", reads: new Set(), kids: [piece], from: piece.from, to: piece.to } : piece);
    }
  };
  const declare = (n) => {
    if (n.type !== "VariableDeclaration") { const name = n.id?.name ?? "default"; add([name], n.type === "FunctionDeclaration", n); return [name]; }
    // `const go = () => {}` is the function itself
    return n.declarations.flatMap((d) => { const names = bound(d.id), runs = names.length === 1 && FUNCTION.test(d.init?.type); add(names, runs, runs ? d.init : d); return names; });
  };
  const load = (from) => { if (!out.loads.includes(from)) out.loads.push(from); };
  for (const n of parseAst(code).body) {
    if (n.type === "ImportDeclaration") {
      load(n.source.value);
      if (!n.specifiers.length) out.bare.push(n.source.value);
      for (const s of n.specifiers) out.imports.set(s.local.name, { from: n.source.value, name: s.type === "ImportSpecifier" ? (s.imported.name ?? s.imported.value) : s.type === "ImportDefaultSpecifier" ? "default" : "*" });
    } else if (n.type === "ExportAllDeclaration") { load(n.source.value); if (n.exported) out.exports.set(n.exported.name, { from: n.source.value, name: "*" }); else out.stars.push(n.source.value); }
    else if (n.type === "ExportNamedDeclaration") {
      if (n.source) load(n.source.value);
      if (n.declaration) for (const name of declare(n.declaration)) out.exports.set(name, { name });
      for (const s of n.specifiers) out.exports.set(s.exported.name ?? s.exported.value, { from: n.source?.value, name: s.local.name ?? s.local.value });
    } else if (n.type === "ExportDefaultDeclaration") {
      if (/^(Function|Class)Declaration$/.test(n.declaration.type)) out.exports.set("default", { name: declare(n.declaration)[0] });
      else { add(["default"], FUNCTION.test(n.declaration.type), n.declaration); out.exports.set("default", { name: "default" }); }
    } else if (/Declaration$/.test(n.type)) declare(n);
    else add([EFFECT], false, n);
  }
  // Files loaded later, by import()
  for (const [, from] of code.matchAll(/\bimport\(\s*["'`]([^"'`]+)["'`]\s*\)/g)) load(from);
  return out;
}


/** Every module the app can load, read from a folder or from a commit. `has` and `text` say where files come from */
export function readApp({ root = process.cwd(), commit } = {}) {
  const files = new Map();
  if (commit) {
    const rows = execFileSync("git", ["ls-tree", "-r", commit, "--", ...ROOTS], { cwd: root, encoding: "utf8", maxBuffer: 1 << 28 }).trim().split("\n").filter(Boolean).map((r) => { const [meta, path] = r.split("\t"); return [path, meta.split(" ")[2]]; });
    // One git process reads every file
    const all = execFileSync("git", ["cat-file", "--batch"], { cwd: root, input: rows.map((r) => r[1]).join("\n"), maxBuffer: 1 << 30 });
    let i = 0;
    for (const [path] of rows) { const end = all.indexOf(10, i), size = +all.toString("latin1", i, end).split(" ")[2]; files.set(path, () => all.toString("utf8", end + 1, end + 1 + size)); i = end + 1 + size + 1; }
  } else {
    const walk = (dir) => { for (const e of readdirSync(join(root, dir), { withFileTypes: true })) { if (/^(node_modules|dist.*)$/.test(e.name)) continue; const f = `${dir}/${e.name}`; if (e.isDirectory()) walk(f); else files.set(f, () => readFileSync(join(root, f), "utf8")); } };
    for (const r of ROOTS) if (existsSync(join(root, r)) && statSync(join(root, r)).isDirectory()) walk(r);
  }
  const has = (f) => files.has(f);
  const resolve = (from, spec) => {
    const plain = spec.replace(/\?.*$/, "");
    const base = plain.startsWith(".") ? posix.join(posix.dirname(from), plain) : plain.startsWith("@1neon/domain") ? `packages/domain/${plain === "@1neon/domain" ? "src/index.ts" : plain.slice("@1neon/domain/".length)}` : "";
    if (!base) return "";
    return [base, `${base}.ts`, `${base}.tsx`, base.replace(/\.js$/, ".ts"), `${base}/index.ts`, `${base}/index.tsx`].find(has) ?? "";
  };
  const modules = new Map(), missing = [];
  const queue = [ENTRY];
  while (queue.length) {
    const path = queue.pop();
    if (modules.has(path) || path.endsWith(".css")) continue;
    const m = readModule(path, files.get(path)());
    m.to = new Map(m.loads.map((s) => [s, resolve(path, s)]));
    for (const [spec, to] of m.to) { if (to) queue.push(to); else if (spec.startsWith(".") || spec.startsWith("@1neon/")) missing.push(`${path} loads ${spec}`); }
    modules.set(path, m);
  }
  return { modules, missing };
}


/** Where an exported name is really declared, through any files that pass it on: [[path, piece]] */
function declared(app, path, name, seen = new Set()) {
  const m = app.modules.get(path), key = `${path}#${name}`;
  if (!m || seen.has(key)) return [];
  seen.add(key);
  if (name === "*") return [...m.exports.keys()].flatMap((n) => declared(app, path, n, seen)).concat(m.stars.flatMap((s) => declared(app, m.to.get(s), "*", seen)));
  const e = m.exports.get(name);
  if (!e) return m.stars.flatMap((s) => declared(app, m.to.get(s), name, seen));
  if (e.from) return declared(app, m.to.get(e.from), e.name, seen);
  // A name imported here and exported again
  const i = m.imports.get(e.name);
  return i ? declared(app, m.to.get(i.from), i.name, seen) : [[path, e.name]];
}

/** Every function and piece of the app by id: `path#name` for a module's own pieces, then `/0`, `/1` for the functions inside, in order */
export function nodesOf(app) {
  const out = new Map();
  const walk = (id, piece, path, fn) => { out.set(id, { piece, path, fn }); piece.kids.forEach((k, i) => walk(`${id}/${i}`, k, path, k.runs ?? true)); };
  for (const [path, m] of app.modules) for (const [name, p] of m.pieces) walk(`${path}#${name}`, p, path, p.runs);
  return out;
}

/** For every piece, what reads it: Map "path#piece" -> Set of ids, each the innermost function that holds the name */
function readers(app, nodes) {
  const out = new Map(), known = new Map();
  for (const [id, { piece, path }] of nodes) {
    const m = app.modules.get(path), own = id.slice(0, id.indexOf("/") < 0 || id.indexOf("/", id.indexOf("#")) < 0 ? undefined : id.indexOf("/", id.indexOf("#")));
    for (const name of piece.reads) {
      const key = `${path}|${name}`;
      if (!known.has(key)) known.set(key, m.pieces.has(name) ? [`${path}#${name}`] : m.imports.has(name) ? declared(app, m.to.get(m.imports.get(name).from), m.imports.get(name).name).map(([p, n]) => `${p}#${n}`) : []);
      for (const to of known.get(key)) if (to !== own) { if (!out.has(to)) out.set(to, new Set()); out.get(to).add(id); }
    }
  }
  return out;
}


/** What differs between two versions of the app: { functions, effects, styles, files }. `functions` are the old version's functions whose running
 * means a screen can feel the change; `effects` are changes to code that runs by itself as its module loads, which any screen may feel; `styles`
 * are the style sheets a module began or stopped loading. Each maps to the piece the change began at. Only the old version's functions are
 * needed: something new is reached through something old that changed */
export function compare(old, now) {
  const functions = new Map(), effects = new Map(), styles = new Map(), files = new Set(), values = new Map(), nodes = nodesOf(old);
  // A change inside a function is its own; outside any function it changes the value its piece holds
  const mark = (id, began) => {
    const from = id.indexOf("#"), slash = id.indexOf("/", from), top = slash < 0 ? id : id.slice(0, slash), node = nodes.get(id), path = id.slice(0, from);
    files.add(path);
    if (node?.fn) { if (!functions.has(id)) functions.set(id, began); return; }
    if (!top.endsWith(`#${EFFECT}`)) { if (!values.has(top)) values.set(top, began); return; }
    if (node?.piece.writes) for (const name of node.piece.writes) filled(path, name, began); else effects.set(id, began);
  };
  const filled = (path, name, began) => { const m = old.modules.get(path); if (m?.pieces.has(name)) mark(`${path}#${name}`, began); else effects.set(`${path}#${EFFECT}`, began); };
  const differ = (id, a, b) => { if (a.hash !== b.hash) mark(id, id); else a.kids.forEach((k, i) => differ(`${id}/${i}`, k, b.kids[i])); };
  const whole = (p) => p.hash + p.kids.map(whole).join();
  for (const path of new Set([...old.modules.keys(), ...now.modules.keys()])) {
    const x = old.modules.get(path), y = now.modules.get(path);
    // A module on one side only matters through whoever loads it, whose own code differs too, and through what it runs by itself
    if (!x || !y) { files.add(path); for (const k of (x ?? y).pieces.get(EFFECT)?.kids ?? []) if (!k.writes) effects.set(`${path}#${EFFECT}`, path); for (const s of (x ?? y).bare) if (s.endsWith(".css")) styles.set((x ?? y).to.get(s), path); continue; }
    for (const [name, a] of x.pieces) {
      const b = y.pieces.get(name), id = `${path}#${name}`;
      if (name !== EFFECT) { if (b) differ(id, a, b); else mark(id, id); continue; }
      // Statements that run by themselves: the same number of them pair up in order, else each one without a match counts
      const kids = b?.kids ?? [];
      if (kids.length === a.kids.length) { a.kids.forEach((k, i) => { differ(`${id}/${i}`, k, kids[i]); if (k.hash !== kids[i].hash && !kids[i].writes) effects.set(id, id); }); continue; }
      const had = new Set(a.kids.map(whole)), has = new Set(kids.map(whole));
      a.kids.forEach((k, i) => { if (!has.has(whole(k))) mark(`${id}/${i}`, id); });
      for (const k of kids) if (!had.has(whole(k))) { files.add(path); if (k.writes) for (const n of k.writes) filled(path, n, id); else effects.set(id, id); }
    }
    if (!x.pieces.has(EFFECT) && y.pieces.has(EFFECT)) { files.add(path); for (const k of y.pieces.get(EFFECT).kids) if (k.writes) for (const n of k.writes) filled(path, n, path); else effects.set(`${path}#${EFFECT}`, path); }
    for (const name of y.pieces.keys()) if (!x.pieces.has(name)) files.add(path);
    // The same name now comes from somewhere else
    for (const [name, p] of x.imports) { const q = y.imports.get(name); if (!q || (p.from === q.from && p.name === q.name)) continue; for (const [id, n] of nodes) if (n.path === path && n.piece.reads.has(name)) mark(id, `${path}#${name}`); }
    // Files loaded only for what they do. The order of style sheets decides which rule wins
    if (x.bare.join() !== y.bare.join()) {
      files.add(path);
      const moved = [...x.bare.filter((s) => !y.bare.includes(s)).map((s) => x.to.get(s)), ...y.bare.filter((s) => !x.bare.includes(s)).map((s) => y.to.get(s))];
      if (moved.length && moved.every((s) => s?.endsWith(".css"))) for (const s of moved) styles.set(s, path); else effects.set(`${path}#loads`, path);
    }
  }
  // A changed value is felt wherever it is read, and a value made from it is changed as well. A Map hands out what is added while it is read
  const by = readers(old, nodes);
  for (const [id, began] of values) { for (const reader of by.get(id) ?? []) mark(reader, began); for (const n of nodes.keys()) if (n.startsWith(`${id}/`) && !functions.has(n)) functions.set(n, began); }
  return { functions, effects, styles, files };
}


/** Finds the function at a place in the source: (path, line, column) -> its id, "" in code outside any function (a class's own fields), or null */
export function finder(app) {
  const at = new Map();
  for (const [id, { piece, path, fn }] of nodesOf(app)) { if (!at.has(path)) at.set(path, []); at.get(path).push({ id: fn ? id : "", from: piece.from[0] * 1e5 + piece.from[1], to: piece.to[0] * 1e5 + piece.to[1], deep: id.split("/").length }); }
  for (const list of at.values()) list.sort((a, b) => a.from - b.from || a.deep - b.deep);
  return (path, line, column) => { const p = line * 1e5 + column; let best = null; for (const f of at.get(path) ?? []) { if (f.from > p) break; if (f.to >= p) best = f.id; } return best; };
}
