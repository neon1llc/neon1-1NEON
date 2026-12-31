// apps/web/vite.config.ts - Vite build for the web app.


import react from "@vitejs/plugin-react";
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { defineConfig, transformWithEsbuild, type Plugin } from "vite";
import { desktopScale } from "@neon1llc/tokens/tools/desktop-scale.mjs";


// The neon1.tech site serves the shared design files; set NEON1_SITE to a local site server instead
const site = process.env.NEON1_SITE ?? "https://neon1.tech";


// Zod and the domain modules that declare schemas share one chunk that the first page needing them brings in,
// so the entry (sign-in and the frame) carries neither; plain values the entry needs live in schema-free modules
const SCHEMAS = /node_modules\/zod\/|packages\/domain\/src\/(api|archive|audit|billing|chat|clients|model|neo|notify-prefs|proposal|suspension|trin|work)\.ts$/;
// Named, so the schema chunk can't take them in as its dependencies: the schema-free modules the entry reads
const PLAIN = /packages\/domain\/src\/(plain|suspend-text|defaults|prospect|timing|forms|outline|requests|access|notify|withunit|shown|assigned)\.ts$/;
// React, the router, and the query library: a script of their own ahead of the entry's (vendorFirst, below)
const VENDOR = /node_modules\/(react|react-dom|scheduler|react-router|@tanstack\/(react-query|query-core))\//;
const chunkOf = (id: string) => (SCHEMAS.test(id) ? "schemas" : PLAIN.test(id) ? "plain" : VENDOR.test(id) ? "vendor" : undefined);


// Home's page code (the Workspace page and what it imports) is named in a meta tag, so the build budget can count it
// in what a visit to Home downloads (scripts/web-build-budget.mjs) and public/arrive.js can fetch it beside the bundle,
// once the session check says Home is where this visit goes
// Each other section's code, for public/arrive.js to start as soon as the session check answers: the section's name
// there to the source files it draws from
const SECTIONS: Record<string, string[]> = {
  projects: ["pages/projects"], project: ["pages/project"], work: ["pages/project", "work/work-view"], plan: ["pages/project", "plan/plan-lens"],
  updates: ["pages/project", "components/updates"], documents: ["pages/documents"], people: ["pages/people"], settings: ["pages/settings"],
  me: ["pages/me"], workflow: ["pages/all-workflow"], clients: ["pages/clients"], "all-settings": ["pages/all-settings"],
};
let sectionChunks: Record<string, string[]> = {};
const homeChunks = (): Plugin => ({
  name: "home-chunks",
  transformIndexHtml: {
    order: "post",
    handler(_html, ctx) {
      const bundle = ctx.bundle;
      if (!bundle) return;
      const chunks = Object.values(bundle).filter((o) => o.type === "chunk");
      const entry = chunks.find((c) => c.isEntry);
      const home = chunks.find((c) => c.facadeModuleId?.endsWith("/pages/workspace.tsx"));
      if (!entry || !home) return;
      // A page and its static imports, minus what the page already loads (the entry and its imports)
      const have = new Set<string>();
      const walk = (name: string, into: Set<string>) => {
        if (into.has(name)) return;
        into.add(name);
        const c = bundle[name];
        if (c?.type === "chunk") for (const i of c.imports) walk(i, into);
      };
      walk(entry.fileName, have);
      const filesOf = (pages: string[]) => {
        const want = new Set<string>();
        for (const page of pages) walk(page, want);
        const code = [...want].filter((f) => !have.has(f) && f.endsWith(".js"));
        const styles = new Set(code.flatMap((f) => { const c = bundle[f]; return c?.type === "chunk" ? [...(c.viteMetadata?.importedCss ?? [])] : []; }));
        return [...code, ...styles].map((f) => `/1NEON/${f}`);
      };
      sectionChunks = Object.fromEntries(Object.entries(SECTIONS).map(([name, sources]) => [name, filesOf(sources.map((source) => {
        // (by the files in it: a page others also import is no chunk's own front door)
        const found = chunks.find((c) => c.moduleIds.some((id) => id.endsWith(`/src/${source}.tsx`)));
        if (!found) throw new Error(`section-chunks: no chunk for ${source}`);
        return found.fileName;
      }))]));
      const files = filesOf([home.fileName]);
      return [{ tag: "meta", attrs: { name: "home-chunks", content: files.join(",") }, injectTo: "head-prepend" }];
    },
  },
});


// The libraries run as soon as they arrive, while the rest is still downloading, so on a slow phone that work is over
// before the app's own script lands. A module runs once, so the entry's import of them finds them ready
const vendorFirst = (): Plugin => ({
  name: "vendor-first",
  transformIndexHtml: {
    order: "post",
    handler(html, ctx) {
      const vendor = Object.values(ctx.bundle ?? {}).find((o) => o.type === "chunk" && o.name === "vendor");
      if (!vendor) return;
      const src = `/1NEON/${vendor.fileName}`;
      return html
        .replace(new RegExp(`\\s*<link rel="modulepreload"[^>]*href="${src}">`), "")
        .replace(/<script type="module"/, `<script type="module" crossorigin src="${src}"></script>\n    $&`);
    },
  },
});


// Chrome compiles a script marked this way while it downloads, off the main thread, instead of function by function as
// each is first called (https://v8.dev/blog/explicit-compile-hints); other browsers read a comment. Only for the files
// Home runs at once: elsewhere most functions are never called, and compiling them all would be waste
const compileEarly = (): Plugin => ({
  name: "compile-early",
  generateBundle: {
    // After Vite has added its own first line to the entry: the mark only counts at the very top
    order: "post",
    handler(_options, bundle) {
      for (const file of Object.values(bundle)) {
        if (file.type !== "chunk" || !(file.isEntry || file.name === "plain" || file.name === "vendor" || file.facadeModuleId?.endsWith("/pages/workspace.tsx"))) continue;
        file.code = `//# allFunctionsCalledOnLoad\n${file.code}`;
        // One line more at the top, so one empty line in its source map, which is a file of its own by now
        const map = bundle[`${file.fileName}.map`];
        if (map?.type === "asset") map.source = String(map.source).replace('"mappings":"', '"mappings":";');
      }
    },
  },
});


// public/arrive.js holds the page up while it loads, and Vite copies that folder as it is: this takes its comments out
const smallArrive = (): Plugin => ({
  name: "small-arrive",
  apply: "build",
  async writeBundle(options) {
    const file = join(options.dir ?? "", "arrive.js");
    // The section's files go in as one list and, for each section, the places in it
    const all = [...new Set(Object.values(sectionChunks).flat())];
    const map = { all: all.map((f) => f.slice("/1NEON/assets/".length)), of: Object.fromEntries(Object.entries(sectionChunks).map(([name, files]) => [name, files.map((f) => all.indexOf(f))])) };
    const source = (await readFile(file, "utf8")).replace("{ /* sections */ }", JSON.stringify(map));
    const { code } = await transformWithEsbuild(source, file, { minify: true, sourcemap: false });
    await writeFile(file, code);
  },
});


// The offline mode (docs/offline.md) serves this build and is never part of it. The API's own build has the same rule
// (apps/api/bundle.ts)
const neverOffline = (): Plugin => ({
  name: "never-offline",
  load(id) {
    if (id.includes("/apps/api/src/offline/")) throw new Error(`The offline mode can't be built into anything deployed: ${id}`);
  },
});


// Served from neon1.tech/1NEON/; locally the API runs on :8787 and is proxied
export default defineConfig({
  // Asset URLs and the router both live under /1NEON/ on neon1.tech
  base: "/1NEON/",
  plugins: [neverOffline(), react(), homeChunks(), vendorFirst(), compileEarly(), smallArrive(), desktopScale()],
  // The demo engine bundles the API's routes; dev machine sign-in (apps/api/src/machine.ts) never belongs in a browser
  define: { "process.env.MACHINE_SIGNIN": JSON.stringify("") },
  // Same-origin in dev too: the API proxy keeps cookies and paths identical to production
  // The site's shared files come from the site, as they do in production
  server: {
    port: 5173,
    proxy: {
      "/1NEON/api": `http://localhost:${process.env.API_PORT ?? 8787}`,
      "/shared": { target: site, changeOrigin: true },
      "/fonts": { target: site, changeOrigin: true },
      "/chat/api": { target: site, changeOrigin: true },
    },
  },
  // dist/1NEON mirrors the bucket's 1NEON/ prefix; source maps are built but never linked or uploaded
  build: { outDir: "dist/1NEON", emptyOutDir: true, sourcemap: "hidden", rollupOptions: { treeshake: { manualPureFunctions: ["z"] }, output: { manualChunks: chunkOf } } },
});
