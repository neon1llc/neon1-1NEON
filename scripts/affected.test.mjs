// scripts/affected.test.mjs - The picker on a small made-up app: what each kind of change is tested on, and that ci.yml and its list of checks agree.


import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { after, before, test } from "node:test";
import { CASES } from "../layout/cases.mjs";
import { plan, SUITES } from "./affected.mjs";
import { pack, unpack } from "./reach/bits.mjs";
import { nodesOf, readApp } from "./reach/code.mjs";
import { newest, proven } from "./reach/latest.mjs";
import { failedOf, gaps, together } from "./reach/map.mjs";


const home = process.cwd(), ci = readFileSync(new URL("../.github/workflows/ci.yml", import.meta.url), "utf8"), dir = mkdtempSync(join(tmpdir(), "affected-"));
const git = (...a) => execFileSync("git", ["-c", "user.name=test", "-c", "user.email=test@example.com", "-c", "commit.gpgsign=false", ...a], { cwd: dir, encoding: "utf8" }).trim();
const APP = {
  "apps/web/src/main.tsx": `import { Home } from "./home";\nimport { Bill } from "./components/billing";\nimport "./app.css";\nstart(Home, Bill);\n`,
  "apps/web/src/home.tsx": `import { gap, tone } from "./values";\nexport function Home() { return <p className="home" onClick={() => press(tone)}>{gap}</p>; }\nexport function Side() { return <i />; }\n`,
  "apps/web/src/values.ts": `export const gap = 4, tone = "low";\n`,
  "apps/web/src/components/billing.tsx": `export function Bill() { return <b className="bill" />; }\n`,
  "apps/web/src/app.css": `:root { --room: 4px; }\n.home { color: red; }\n.bill { color: blue; }\n.home > .wide { padding: var(--room); }\n`,
  "apps/api/src/worker.ts": "export const run = () => 1;\n",
  "docs/a.md": "a\n", "package.json": `{"version":"1.0.0","dependencies":{"x":"1"}}\n`, "layout/check.mjs": "1;\n",
};
const put = (files) => { for (const [f, text] of Object.entries(files)) { mkdirSync(dirname(join(dir, f)), { recursive: true }); writeFileSync(join(dir, f), text); } git("add", "-A"); git("commit", "-qm", "x", "--allow-empty"); return git("rev-parse", "HEAD"); };

// Every check has recorded the same three screens: the home page, its button pressed, and a bill
const real = ["operator-home", "operator-settings", "prospect-settings"];
let map, base;
before(() => {
  git("init", "-q"); base = put(APP); process.chdir(dir);
  const ids = [...nodesOf(readApp({ commit: base })).keys()], words = ["p", ".home", ".bill", ".wide", "b"];
  const ran = (...names) => pack(names.map((n) => { const i = ids.indexOf(n); assert.ok(i >= 0, `${n} is not in ${ids}`); return i; }), ids.length), drawn = (...w) => pack(w.map((x) => words.indexOf(x)), words.length);
  const list = {
    [real[0]]: { ran: ran("apps/web/src/home.tsx#Home"), drawn: drawn("p", ".home") },
    [real[1]]: { ran: ran("apps/web/src/home.tsx#Home", "apps/web/src/home.tsx#Home/0"), drawn: drawn("p", ".home", ".wide") },
    [real[2]]: { ran: ran("apps/web/src/components/billing.tsx#Bill"), drawn: drawn("b", ".bill") },
  };
  map = { commit: base, lost: [], ids, words, suites: Object.fromEntries([...new Set(SUITES.map((s) => s.map ?? s.name)), "walkthroughs"].map((s) => [s, list])) };
});
after(() => process.chdir(home));
const change = async (files, with_ = {}) => { git("checkout", "-q", base); const p = await plan({ ...map, ...with_ }, put(files)); return { full: p.full, check: Object.keys(p.picked.check ?? {}).sort(), why: p.why, p }; };


test("a changed function is tested where it runs, and nowhere else", async () => {
  const r = await change({ "apps/web/src/home.tsx": APP["apps/web/src/home.tsx"].replace("press(tone)", "press(tone, 1)") });
  assert.equal(r.full, false); assert.deepEqual(r.check, ["operator-settings"]);
  assert.ok(r.p.jobs.some((j) => j.run.includes("npm run layout:pictures -- --only '^(operator-settings)$'")), JSON.stringify(r.p.jobs));
  assert.deepEqual(r.p.walk, ["operator-settings"]); assert.deepEqual(r.p.shows, ["operator-settings"]);
});
test("a changed value is tested where a function that reads it runs", async () => {
  assert.deepEqual((await change({ "apps/web/src/values.ts": `export const gap = 5, tone = "low";\n` })).check, ["operator-home", "operator-settings"]);
  assert.deepEqual((await change({ "apps/web/src/values.ts": `export const gap = 4, tone = "high";\n` })).check, ["operator-settings"]);
});
test("a comment, a type, a document, a release number, and server-only code reach no screen", async () => {
  const r = await change({ "apps/web/src/values.ts": `// Room\nexport const gap: number = 4, tone = "low";\n`, "docs/a.md": "b\n", "package.json": APP["package.json"].replace("1.0.0", "1.0.1"), "apps/api/src/worker.ts": "export const run = () => 2;\n" });
  assert.equal(r.full, false); assert.deepEqual(r.check, []);
  // The one check that plays against the API outside the browser goes with any code
  assert.deepEqual(r.p.jobs.map((j) => j.run), ["node a11y/open-board.mjs"]);
  assert.deepEqual((await change({ "docs/a.md": "b\n" })).p.jobs, []);
});
test("a changed style is tested where all it names is drawn, and a changed variable where it is used", async () => {
  const css = APP["apps/web/src/app.css"];
  assert.deepEqual((await change({ "apps/web/src/app.css": css.replace("blue", "green") })).check, ["prospect-settings"]);
  assert.deepEqual((await change({ "apps/web/src/app.css": css.replace("--room: 4px", "--room: 6px") })).check, ["operator-settings"]);
});
test("payments, packages, code that runs as the app loads, and files no rule knows get the full run", async () => {
  for (const files of [
    { "apps/web/src/components/billing.tsx": APP["apps/web/src/components/billing.tsx"].replace("bill", "bills") }, { "package.json": APP["package.json"].replace(`"x":"1"`, `"x":"2"`) },
    { "apps/web/src/main.tsx": `${APP["apps/web/src/main.tsx"]}more();\n` }, { "vite.config.ts": "export default {};\n" },
  ]) assert.equal((await change(files)).full, true, Object.keys(files)[0]);
  assert.equal((await change({ "apps/web/src/components/billing.tsx": `// Bills\n${APP["apps/web/src/components/billing.tsx"]}` })).full, false);
});
test("a payments change that has had its full run is picked from then on", async () => {
  const bill = { "apps/web/src/components/billing.tsx": APP["apps/web/src/components/billing.tsx"].replace("bill", "bills") };
  git("checkout", "-q", base); const passed = put(bill), now = put({ "docs/a.md": "c\n" });
  assert.equal((await plan(map, now)).full, true);
  const p = await plan({ ...map, proven: passed }, now);
  assert.equal(p.full, false); assert.deepEqual(Object.keys(p.picked.check), ["prospect-settings"]);
});
test("packages, load-time code, and files no rule knows ask for one full run, not one on every push after it", async () => {
  git("checkout", "-q", base);
  const files = { "package.json": APP["package.json"].replace(`"x":"1"`, `"x":"2"`), "apps/web/src/main.tsx": `${APP["apps/web/src/main.tsx"]}more();\n`, "vite.config.ts": "export default {};\n" };
  const passed = put(files), now = put({ "docs/a.md": "d\n" }), later = put({ "vite.config.ts": "export default { a: 1 };\n" });
  assert.equal((await plan(map, now)).full, true);
  assert.equal((await plan({ ...map, proven: passed }, now)).full, false);
  assert.equal((await plan({ ...map, proven: passed }, later)).full, true);
});
test("a changed check, and one that failed in the last full run, run whole", async () => {
  const whole = (p) => p.jobs.flatMap((j) => j.run.split("\n")).filter((c) => !c.includes("--only '"));
  assert.ok(whole((await change({ "layout/check.mjs": "2;\n" })).p).includes("npm run layout -- --folds --looks sentinel-dark,matrix-light --screens phone"));
  // The presses are long, so all of them are split over the jobs by name
  const all = (await change({ "layout/exceptions.mjs": "3;\n" })).p, split = all.jobs.flatMap((j) => j.run.split("\n")).filter((c) => c.includes("layout:press -- --screens iphone --only"));
  assert.equal(whole(all).length, 5); assert.ok(split.length > 1);
  assert.deepEqual(split.flatMap((c) => /\^\((.*)\)\$/.exec(c)[1].split("|")).sort(), CASES.map((c) => c.name).sort());
  assert.deepEqual(whole((await change({ "layout/check.mjs": "// The same\n1;\n" })).p), []);
  assert.deepEqual(whole((await change({}, { failed: ["line"] })).p), ["npm run layout:line"]);
  assert.deepEqual((await change({}, { failed: ["walkthroughs"] })).p.shows, ["all"]);
  const portal = { ...map.suites, portal: Object.fromEntries(["priya /a", "priya /b", "tomas /a"].map((c) => [c, Object.values(map.suites.portal)[0]])) };
  assert.deepEqual(whole((await change({}, { suites: portal, failed: ["portal"] })).p).map((c) => /--viewports.*/.exec(c)[0]).sort(),
    ["priya", "tomas"].flatMap((who) => ["desktop", "phone"].map((on) => `--viewports ${on} --roles ${who}`)).sort());
});
test("a map with a hole in it is not trusted", async () => {
  const { check, ...rest } = map.suites;
  assert.ok(check); assert.equal((await change({}, { suites: rest })).full, true); assert.equal((await change({}, { lost: ["assets/a.js:1"] })).full, true);
  const all = { suites: { ...map.suites } };
  assert.deepEqual(gaps(all, SUITES, real.map((name) => ({ name }))), []);
  assert.deepEqual(gaps(all, SUITES, [{ name: "new" }]), ["check did not open new", "press did not open new"]);
});
test("parts recorded on several machines make one map, of one commit", () => {
  const a = { commit: "1", lost: [], ids: ["f", "g"], words: ["p"], suites: { check: { x: { ran: pack([1], 2), drawn: pack([0], 1) } } } }, b = { commit: "1", lost: [], ids: ["g", "h"], words: ["b"], suites: { check: { x: { ran: pack([1], 2), drawn: pack([0], 1) } } } };
  const m = together([a, b]), x = m.suites.check.x;
  assert.deepEqual([...unpack(x.ran)].map((i) => m.ids[i]).sort(), ["g", "h"]); assert.deepEqual([...unpack(x.drawn)].map((i) => m.words[i]).sort(), ["b", "p"]);
  assert.throws(() => together([a, { ...b, commit: "2" }]), /different commits/);
});
test("only this repository's own dev or main makes a map that counts, for a week", () => {
  const now = Date.parse("2027-01-08T00:00:00Z"), one = (more = {}, run = {}) => ({ name: "reach-map", expired: false, created_at: "2027-01-07T00:00:00Z", workflow_run: { head_branch: "dev", repository_id: 1, head_repository_id: 1, ...run }, ...more });
  assert.ok(newest([one()], now));
  for (const bad of [one({ expired: true }), one({ created_at: "2026-12-30T00:00:00Z" }), one({}, { head_branch: "fix/a" }), one({}, { head_repository_id: 2 })]) assert.equal(newest([bad], now), undefined);
  const proof = (name, id) => one({ name }, { id, head_sha: `of ${id}` });
  assert.equal(proven([proof("layout-proof", 1), proof("walkthrough-proof", 1), proof("layout-proof", 2)], now), "of 1");
  assert.equal(proven([proof("layout-proof", 2), proof("walkthrough-proof", 3)], now), undefined);
});

// Each job's commands as ci.yml has them, so a check added there and not in the list here is found out
test("ci.yml and the list of checks agree", () => {
  const body = (job) => new RegExp(`\n  ${job}:\n([\\s\\S]*?)(?=\n  [\\w-]+:\n|$)`).exec(ci)[1], part = body("layout-part");
  const rows = [...part.matchAll(/- \{ name: (?:"([^"]+)"|([^,]+)), run: "([^"]+)" \}|- name: ([^\n]+)\n\s+run: \|\n((?: {14}[^\n]+\n)+)/g)].map((m) => ({ name: `layout (${m[1] ?? m[2] ?? m[4]})`, runs: (m[3] ?? m[5]).trim().split("\n").map((l) => l.trim().replace(/ --only '[^']*'$/, "")) }));
  assert.equal(rows.length, 15);
  for (const row of rows) assert.deepEqual([...new Set(row.runs)].sort(), SUITES.filter((s) => row.name.startsWith(s.job)).map((s) => s.run).sort(), row.name);
  for (const s of SUITES.filter((x) => !x.job.startsWith("layout ("))) assert.ok(body(s.job.replace(/^ci-| \($/g, "")).includes(s.roles ? "node a11y/portal.mjs" : s.run), s.name);
  assert.deepEqual(failedOf([{ name: "layout (sizes)", conclusion: "failure" }, { name: "ci-app", conclusion: "failure" }, { name: "walkthroughs (shard 2 of 6)", conclusion: "cancelled" }, { name: "ci-a11y (priya, desktop,phone)", conclusion: "success" }], SUITES), ["scale", "size-stress", "menu-fit", "brand-still", "walkthroughs"]);
  assert.throws(() => failedOf([{ name: "layout (new)", conclusion: "failure" }], SUITES), /no check/);
});
test("the nightly run records every check the list takes cases from", () => {
  const record = readFileSync(new URL("./reach/record.sh", import.meta.url), "utf8"), parts = /part: \[([^\]]+)\]/.exec(ci)[1].split(", ");
  for (const s of new Set(SUITES.filter((x) => !x.always).map((x) => x.map ?? x.name))) assert.match(record, new RegExp(`(/|[ ])${s}(\\.mjs|[ ;])`), s);
  for (const p of parts) assert.ok(record.includes(p) || record.includes(`${p.replace(/\d+$/, "")}*)`), p);
});
test("the parts are joined from the command line, and a hole stops it", () => {
  const mapOf = (suites) => ({ commit: "1", lost: [], ids: ["f"], words: ["p"], suites }), c = { ran: pack([0], 1), drawn: pack([0], 1) }, joined = (suites) => {
    writeFileSync(join(dir, "part.json"), JSON.stringify(mapOf(suites))); writeFileSync(join(dir, "jobs.json"), JSON.stringify([{ name: "layout (sizes)", conclusion: "failure" }]));
    return spawnSync(process.execPath, [join(home, "scripts/reach/map.mjs"), "--join", "--jobs", "jobs.json", "--out", "joined.json", "part.json"], { cwd: dir, encoding: "utf8" });
  };
  const every = Object.fromEntries(CASES.map((x) => [x.name, c])), suites = Object.fromEntries([...new Set(SUITES.filter((s) => !s.always).map((s) => s.map ?? s.name)), "walkthroughs"].map((s) => [s, every]));
  const whole = joined(suites); assert.equal(whole.status, 0, whole.stdout + whole.stderr);
  assert.deepEqual(JSON.parse(readFileSync(join(dir, "joined.json"), "utf8")).failed, ["scale", "size-stress", "menu-fit", "brand-still"]);
  const { flows, ...rest } = suites; assert.ok(flows); const holed = joined(rest);
  assert.equal(holed.status, 1); assert.match(holed.stdout, /flows was not recorded/);
});
