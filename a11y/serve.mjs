// a11y/serve.mjs - Serves the built app as neon1.tech does, with its content policy; the site's shared files come from the site.


import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";


const ROOT = fileURLToPath(new URL("..", import.meta.url));
const APP = join(ROOT, "apps/web/dist/1NEON");
const SITE = process.env.NEON1_SITE ?? "https://neon1.tech";
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".json": "application/json", ".woff2": "font/woff2", ".ico": "image/x-icon", ".webp": "image/webp" };
const POLICY = "default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data: https://neon1.tech; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'";
const isFile = async (p) => { try { return (await stat(p)).isFile(); } catch { return false; } };


export async function serve() {
  const fetched = new Map();
  const server = createServer(async (req, res) => {
    try {
      const path = decodeURIComponent(new URL(req.url, "http://x").pathname);
      const send = (body, type, status = 200) => { res.writeHead(status, { "content-type": type, "cache-control": "no-store", ...(type.startsWith("text/html") ? { "content-security-policy": POLICY } : {}) }); res.end(body); };
      if (path.startsWith("/1NEON")) {
        const rel = normalize(path.replace(/^\/1NEON\/?/, ""));
        const file = !rel.startsWith("..") && (await isFile(join(APP, rel))) ? join(APP, rel) : join(APP, "index.html");
        return send(await readFile(file), TYPES[extname(file)] ?? "application/octet-stream");
      }
      // The pinned copy of the site's shared files (layout/site) is what this build ships with; production may be a release behind
      const pinned = join(ROOT, "layout/site", normalize(path));
      if (!process.env.NEON1_SITE && !normalize(path).startsWith("..") && (await isFile(pinned))) return send(await readFile(pinned), TYPES[extname(pinned)] ?? "application/octet-stream");
      if (!fetched.has(path)) {
        const r = await fetch(SITE + path);
        fetched.set(path, { status: r.status, type: r.headers.get("content-type") ?? "application/octet-stream", body: Buffer.from(await r.arrayBuffer()) });
      }
      const f = fetched.get(path);
      send(f.body, f.type, f.status);
    } catch (e) {
      res.writeHead(500);
      res.end(String(e));
    }
  });
  await new Promise((done) => server.listen(0, "127.0.0.1", done));
  return { base: `http://127.0.0.1:${server.address().port}`, close: () => server.close() };
}
