// scripts/perf-serve.cjs - The server the performance scripts measure against: a production build served gzipped, with
// the local API (npm run dev --workspace @1neon/api, SEED_MATRIS=1) behind it, so every request crosses the throttled
// network. PERF_DIST serves another build (an earlier commit's, for a before and after). PERF_USER picks the person.
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const zlib = require("node:zlib");
const os = require("node:os");
const http2 = require("node:http2");
const { execFileSync } = require("node:child_process");

let fallbackUser = "priya@harborlineoutfitters.example";
const DIST = path.resolve(process.env.PERF_DIST ?? path.join(__dirname, "../apps/web/dist"));
const API = { host: "127.0.0.1", port: 8787 };
const TYPES = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html; charset=utf-8", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".json": "application/json", ".txt": "text/plain" };
const sitePulls = new Map();

// The site's shared files come from neon1.tech once, then from memory, so they cross the throttled link like the app's own
async function site(url) {
  if (!sitePulls.has(url)) sitePulls.set(url, fetch("https://neon1.tech" + url).then(async (r) => ({ type: r.headers.get("content-type") ?? "application/octet-stream", body: Buffer.from(await r.arrayBuffer()), ok: r.ok })));
  return sitePulls.get(url);
}

function send(res, req, status, type, body, extra = {}) {
  const compress = /^(text|application\/(json|javascript)|image\/svg)/.test(type) && /gzip/.test(req.headers["accept-encoding"] ?? "");
  const out = compress ? zlib.gzipSync(body, { level: 6 }) : body;
  res.writeHead(status, { "content-type": type, ...(compress ? { "content-encoding": "gzip" } : {}), ...extra });
  res.end(out);
}

async function handle(req, res) {
  const url = new URL(req.url, "http://x");
  if (url.pathname.startsWith("/1NEON/api/")) {
    const proxied = http.request({ ...API, path: req.url, method: req.method, headers: { ...Object.fromEntries(Object.entries(req.headers).filter(([k]) => !k.startsWith(":"))), host: "localhost", "x-dev-user": process.env.PERF_USER ?? fallbackUser, "accept-encoding": "identity" } }, (r) => {
      const chunks = [];
      r.on("data", (c) => chunks.push(c));
      r.on("end", () => send(res, req, r.statusCode, r.headers["content-type"] ?? "application/json", Buffer.concat(chunks)));
    });
    req.pipe(proxied);
    return;
  }
  if (/^\/(shared|fonts|chat)\//.test(url.pathname)) {
    const r = await site(req.url).catch(() => null);
    if (!r?.ok) return send(res, req, 404, "text/plain", Buffer.from("missing"));
    return send(res, req, 200, r.type, r.body, { "cache-control": "max-age=3600" });
  }
  if (url.pathname === "/arrive.js") return send(res, req, 200, "text/javascript", Buffer.from(""));
  let file = path.join(DIST, url.pathname);
  if (!file.startsWith(DIST) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(DIST, "1NEON/index.html");
  const ext = path.extname(file);
  send(res, req, 200, TYPES[ext] ?? "application/octet-stream", fs.readFileSync(file), { "cache-control": ext === ".html" ? "no-cache" : "public, max-age=31536000, immutable" });
}
const server = http.createServer(handle);

// The same over HTTP/2, as CloudFront serves the portal: one connection carries every file, so their number costs what it
// costs a visitor. The certificate is made for the run
function secure() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "perf-"));
  execFileSync("openssl", ["req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "1", "-subj", "/CN=127.0.0.1", "-keyout", `${dir}/key.pem`, "-out", `${dir}/cert.pem`], { stdio: "ignore" });
  const made = http2.createSecureServer({ allowHTTP1: true, key: fs.readFileSync(`${dir}/key.pem`), cert: fs.readFileSync(`${dir}/cert.pem`) }, handle);
  fs.rmSync(dir, { recursive: true });
  return made;
}

// The network and processor every run is held to: Slow 4G and a CPU four times slower
async function throttle(cdp, { cache }) {
  await cdp.send("Network.enable");
  await cdp.send("Network.setCacheDisabled", { cacheDisabled: !cache });
  await cdp.send("Network.emulateNetworkConditions", { offline: false, latency: 150, downloadThroughput: 1.6e6 / 8, uploadThroughput: 750e3 / 8 });
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
}

module.exports = { server, secure, site, throttle, as: (user) => { fallbackUser = user; } };
