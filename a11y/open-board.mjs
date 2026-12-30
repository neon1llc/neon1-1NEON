// a11y/open-board.mjs - A board left open follows the work: one window keeps the organization's board, and other windows
// issue a proposal, approve an option, and accept the handover with the page's own buttons. The card has to change lane in
// the open window without a reload, and the board may only read its projects again when one has changed.
// Starts the local API (in memory, made-up data) and the web app itself; about two minutes.
// Usage: npm run a11y:board [-- --verbose]


import { spawn } from "node:child_process";
import { createServer } from "node:net";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { serve } from "./serve.mjs";


const ROOT = fileURLToPath(new URL("..", import.meta.url));
const ORG = "harborline-outfitters";
const NEON1 = "hello@neon1.tech";
const CLIENT = "priya@harborlineoutfitters.example";
// The bell checks every 20 seconds, so a move is on an open board within that and a slow machine's few seconds
const WITHIN = 30_000;
const verbose = process.argv.includes("--verbose");

const freePort = () => new Promise((done) => { const s = createServer().listen(0, "127.0.0.1", () => { const { port } = s.address(); s.close(() => done(port)); }); });
const until = async (url) => {
  for (let i = 0; i < 120; i++) {
    if (await fetch(url).then((r) => r.status < 500, () => false)) return;
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`nothing answered at ${url}`);
};

// The API, the web app's own dev server in front of it, and the site's shared files this build ships with
const site = await serve();
const [apiPort, webPort] = [await freePort(), await freePort()];
const start = (args, cwd, env) => {
  const child = spawn(process.execPath, args, { cwd, env: { ...process.env, ...env }, stdio: verbose ? "inherit" : "ignore", detached: true });
  return () => { try { process.kill(-child.pid); } catch { /* already gone */ } };
};
const stops = [
  start(["--import", "tsx", "src/dev.ts"], `${ROOT}/apps/api`, { DEV_AUTH: "1", PORT: String(apiPort) }),
  start([`${ROOT}/node_modules/vite/bin/vite.js`, "--port", String(webPort), "--strictPort", "--host", "127.0.0.1"], `${ROOT}/apps/web`, { API_PORT: String(apiPort), NEON1_SITE: site.base }),
];
const base = `http://127.0.0.1:${webPort}/1NEON`;
let browser;
const failures = [];

try {
  await Promise.all([until(`http://127.0.0.1:${apiPort}/1NEON/api/status`), until(`${base}/`)]);
  const call = async (as, method, path, body) => {
    const r = await fetch(`http://127.0.0.1:${apiPort}/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, body: body && JSON.stringify(body) });
    const text = await r.text();
    if (!r.ok) throw new Error(`${method} ${path}: ${r.status} ${text}`);
    return text ? JSON.parse(text) : undefined;
  };
  // A project with one option to approve and one step to accept
  const org = (await call(NEON1, "GET", "/me")).orgs.find((o) => o.slug === ORG);
  const project = await call(NEON1, "POST", `/t/${org.id}/projects`, { name: "Move the file server", template: "cloud_migration" });
  const path = `/t/${org.id}/projects/${project.id}`;
  await call(NEON1, "POST", `${path}/items`, { kind: "option", title: "Lift and shift", status: "proposed", fields: { pricing: "fixed", cost: "$2,000 fixed" } });

  browser = await chromium.launch();
  const person = async (email) => {
    const context = await browser.newContext({ viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    await context.addInitScript((e) => localStorage.setItem("1neon.devUser", e), email);
    const page = await context.newPage();
    // The first visit's offer of a tour arrives whenever it's ready, over whatever is open; anyone would skip it
    await page.addLocatorHandler(page.getByRole("button", { name: "Skip", exact: true }), (skip) => skip.click());
    page.on("pageerror", (e) => failures.push(`page error: ${e.message}`));
    return page;
  };
  const [board, neon1, client] = await Promise.all([person(CLIENT), person(NEON1), person(CLIENT)]);

  // The open board: which lane the card is in, and each time the page reads the projects
  let reads = 0;
  board.on("request", (r) => { if (r.method() === "GET" && new URL(r.url()).pathname.endsWith(`/t/${org.id}/projects`)) reads++; });
  await board.goto(`${base}/o/${ORG}/projects?view=board`);
  const card = board.locator(`.pcard[data-id="${project.id}"]`);
  await card.waitFor({ timeout: 60_000 });
  const lane = () => card.evaluate((el) => el.closest("[data-stage]").getAttribute("aria-label").replace(/, \d+ projects?$/, ""));
  await board.evaluate(() => { window.__sameWindow = true; });
  const first = await lane();
  const opened = reads;

  const follows = async (what, was) => {
    const from = Date.now();
    let now = was;
    while (now === was && Date.now() - from < WITHIN) { await board.waitForTimeout(250); now = await lane().catch(() => was); }
    const took = ((Date.now() - from) / 1000).toFixed(1);
    console.log(now === was ? `FAIL ${what}: still in ${was} after ${took}s` : `ok   ${what}: ${was} to ${now} in ${took}s`);
    if (now === was) throw new Error(`the open board didn't show the card move after ${what}`);
    return now;
  };
  const sign = async (page, button) => {
    await page.getByRole("textbox", { name: "Type your full name to sign" }).fill("Priya Raman");
    for (const box of await page.getByRole("checkbox", { name: /I agree/ }).all()) await box.check();
    await page.getByRole("button", { name: button }).click();
  };
  const at = `${base}/o/${ORG}/projects/${project.key}`;

  await neon1.goto(`${at}/needs`);
  await neon1.getByRole("button", { name: "Issue the proposal" }).click();
  await neon1.getByRole("dialog").getByRole("button", { name: "Issue", exact: true }).click();
  const decide = await follows("issuing the proposal", first);

  await client.goto(`${at}/needs`);
  await client.getByRole("button", { name: "Approve this option" }).click();
  await sign(client, /^Sign and approve/);
  const build = await follows("approving the option", decide);

  // neon1 finishes the steps; the client accepts them all
  const steps = (await call(NEON1, "GET", path)).items.filter((i) => i.kind === "handoff");
  if (!steps.length) steps.push(await call(NEON1, "POST", `${path}/items`, { kind: "handoff", title: "Shown working" }));
  for (const s of steps) await call(NEON1, "PATCH", `${path}/items/${s.id}`, { version: s.version, status: "done" });
  await client.goto(`${at}/normalize`);
  await client.getByRole("button", { name: "Accept the handover" }).click();
  await sign(client, "Sign and accept the handover");
  await follows("accepting the handover", build);

  // The same page all along. Nothing is read again while nothing changes: the bell checks once more here
  if (!(await board.evaluate(() => window.__sameWindow))) failures.push("the open board was reloaded");
  const settled = reads;
  await board.waitForResponse((r) => r.url().endsWith("/notifications"), { timeout: WITHIN });
  await board.waitForTimeout(1500);
  console.log(`board reads: ${opened} on opening, ${settled - opened} for three moves, ${reads - settled} while nothing changed`);
  if (reads !== settled) failures.push("the board read its projects again though none had changed");
} catch (e) {
  failures.push(e.message.split("\n").slice(0, 3).join(" "));
  if (process.env.SHOTS && browser) for (const [i, c] of browser.contexts().entries()) for (const p of c.pages()) await p.screenshot({ path: `${process.env.SHOTS}/open-board-${i}.png` }).catch(() => {});
} finally {
  await browser?.close();
  for (const stop of stops) stop();
  site.close();
}
for (const line of failures) console.log(line);
console.log(`\n${failures.length ? "FAIL" : "PASS"}: ${failures.length} findings`);
process.exit(failures.length ? 1 : 0);
