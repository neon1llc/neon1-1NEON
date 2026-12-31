// apps/api/src/offline/serve.ts - `npm run offline -- <data file>`: all of 1NEON at one local address, with nothing
// outside this machine (docs/offline.md). The page is the production build; the rest is site.ts.
// Usage: npm run offline -- busy [--port 4173] [--file <copy to keep working on>] [--no-build]
//   --trouble seed=7,slow=0.2,fail=0.05  makes the outside services misbehave (trouble.ts)


import { spawnSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { createServer, type IncomingMessage, type ServerResponse } from "node:http";
import { tmpdir } from "node:os";
import { extname, join, normalize, resolve } from "node:path";
import { parseArgs } from "node:util";
import { pageClock } from "./clock.ts";
import { refuseDeployed } from "./closed.ts";
import { dataNames, loadData, saveData } from "./data.ts";
import { offlineSite, type Site } from "./site.ts";
import { readPlan } from "./trouble.ts";
import { must } from "./must.ts";


const ROOT = resolve(import.meta.dirname, "../../../..");
const APP = join(ROOT, "apps/web/dist/1NEON");
const TYPES: Record<string, string> = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".json": "application/json", ".woff2": "font/woff2", ".ico": "image/x-icon", ".webp": "image/webp" };
// The site's own policy (a11y/serve.mjs), without the one outside address it lets pictures come from
const POLICY = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";
const SAVE_MS = 500, MINUTE = 60_000;

const isFile = (path: string) => statSync(path, { throwIfNoEntry: false })?.isFile() ?? false;


/** Build the page when there is none, or when its source is newer than the build */
function buildPage() {
  const built = statSync(join(APP, "index.html"), { throwIfNoEntry: false })?.mtimeMs ?? 0;
  const newest = Math.max(...["apps/web/src", "apps/web/public", "packages/domain/src"].flatMap((dir) => readdirSync(join(ROOT, dir), { recursive: true, encoding: "utf8" }).map((f) => statSync(join(ROOT, dir, f)).mtimeMs)));
  if (built > newest) return;
  console.log("building the page");
  const r = spawnSync("npm", ["run", "build", "--workspace", "@1neon/web"], { cwd: ROOT, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`the page didn't build:\n${r.stdout}${r.stderr}`);
}


/** Put a site at a local address. Port 0 takes any free one */
export async function serve(start: (publicUrl: string) => Promise<Site>, port = 0): Promise<{ url: string; site: Site; close(): Promise<void> }> {
  const { siteFile } = await import(join(ROOT, "layout/site.mjs")) as { siteFile(path: string): Promise<string | undefined> };
  const live: { site?: Site } = {};

  /** The page and the site's shared files, as neon1.tech serves them; undefined for anything else */
  async function fileFor(path: string) {
    if (!/^\/1NEON(\/|$)/.test(path)) return siteFile(path);
    const inside = normalize(path.replace(/^\/1NEON\/?/, "") || "index.html");
    return !inside.startsWith("..") && isFile(join(APP, inside)) ? join(APP, inside) : join(APP, "index.html");
  }

  async function answer(req: IncomingMessage, res: ServerResponse) {
    const url = new URL(must(req.url), publicUrl);
    // Only a page opened at this address may use it, whatever name another page finds for this machine
    if (req.headers.host !== new URL(publicUrl).host) return void res.writeHead(421).end();
    if (url.pathname === "/__offline/clock.js") return void res.writeHead(200, { "content-type": "text/javascript", "cache-control": "no-store" }).end(pageClock());
    if (url.pathname === "/") return void res.writeHead(303, { location: "/__offline/" }).end();
    if (/^\/(__offline|1NEON\/api)(\/|$)/.test(url.pathname)) {
      const chunks: Buffer[] = [];
      for await (const c of req) chunks.push(c as Buffer);
      const headers = new Headers();
      for (const [k, v] of Object.entries(req.headers)) if (v !== undefined) headers.set(k, Array.isArray(v) ? v.join(", ") : v);
      const r = await must(live.site).fetch(url, { method: req.method, headers, ...(["GET", "HEAD"].includes(must(req.method)) ? {} : { body: Buffer.concat(chunks) }) });
      const out: Record<string, string | string[]> = Object.fromEntries(r.headers);
      if (r.headers.getSetCookie().length) out["set-cookie"] = r.headers.getSetCookie();
      return void res.writeHead(r.status, out).end(Buffer.from(await r.arrayBuffer()));
    }
    const file = await fileFor(decodeURIComponent(url.pathname));
    if (!file) return void res.writeHead(404, { "content-type": "text/plain" }).end("Not found");
    const type = TYPES[extname(file)] ?? "application/octet-stream";
    const html = extname(file) === ".html";
    const body = html ? readFileSync(file, "utf8").replace(/<head>/, `$&<script src="/__offline/clock.js"></script>`) : readFileSync(file);
    res.writeHead(200, { "content-type": type, "cache-control": "no-store", ...(html ? { "content-security-policy": POLICY } : {}) }).end(body);
  }

  const server = createServer((req, res) => void answer(req, res).catch((e: unknown) => { console.error(e); if (!res.headersSent) res.writeHead(500); res.end(); }));
  await new Promise<void>((done, fail) => server.once("error", fail).listen(port, "localhost", done));
  const publicUrl = `http://localhost:${(server.address() as { port: number }).port}`;
  const site = live.site = await start(publicUrl);
  return { url: publicUrl, site, close: () => new Promise((done) => { server.close(() => done()); server.closeAllConnections(); }) };
}


async function main() {
  refuseDeployed();
  const { values, positionals } = parseArgs({ allowPositionals: true, options: { port: { type: "string", default: "4173" }, file: { type: "string" }, "no-build": { type: "boolean" }, trouble: { type: "string" } } });
  const name = positionals[0];
  if (!name && !(values.file && existsSync(values.file))) {
    console.error(`Usage: npm run offline -- <data file> [--port 4173] [--file <copy to keep>] [--no-build]\nData files: ${dataNames().join(", ")}`);
    process.exit(1);
  }
  if (!values["no-build"]) buildPage();

  // The run's own copy. One named with --file is picked up again where it was left
  const copy = resolve(values.file ?? join(tmpdir(), "1neon-offline", `${must(name).replace(/[^\w-]+/g, "_")}-${process.pid}.json`));
  const data = loadData(values.file && existsSync(copy) ? copy : must(name));
  const live: { site?: Site } = {};
  let saving: NodeJS.Timeout | undefined, working: NodeJS.Timeout | undefined;
  const save = () => { saving = undefined; if (live.site) saveData(copy, live.site.snapshot()); };
  const report = (failed: { pass: string; error: string }[]) => { for (const f of failed) console.error(`${f.pass} failed: ${f.error}`); };
  // Each change is saved shortly after, and the scheduled work follows it instead of a minute later
  const changed = () => {
    saving ??= setTimeout(save, SAVE_MS);
    working ??= setTimeout(() => { working = undefined; void live.site?.queue().then(report); }, SAVE_MS / 2);
  };
  const running = await serve((publicUrl) => offlineSite(data, { publicUrl, changed }), Number(values.port));
  const site = live.site = running.site;
  if (values.trouble) site.trouble.set(readPlan(values.trouble));
  save();
  setInterval(() => void running.site.tick().then(report), MINUTE);
  for (const signal of ["SIGINT", "SIGTERM"] as const) process.on(signal, () => { save(); process.exit(0); });

  console.log(`1NEON offline: ${running.url}/1NEON/\n${data.about}\n\nSign in as:`);
  for (const p of data.people) console.log(`  ${p.name}, ${p.what}\n    ${running.url}/__offline/as?email=${encodeURIComponent(p.email)}`);
  console.log(`\nMail and codes: ${running.url}/__offline/mail\nClock and payments: ${running.url}/__offline/\nThis run's copy: ${copy}`);
}

if (process.argv[1] && import.meta.filename === resolve(process.argv[1])) await main();
