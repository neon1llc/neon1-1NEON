// apps/web/vite.config.ts - Vite build for the web app.


import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";


// The neon1.tech site serves the shared design files; set NEON1_SITE to a local site server instead
const site = process.env.NEON1_SITE ?? "https://neon1.tech";


// Zod and the domain modules that declare schemas share one chunk that the first page needing them brings in,
// so the entry (sign-in and the frame) carries neither; plain values the entry needs live in schema-free modules
const SCHEMAS = /node_modules\/zod\/|packages\/domain\/src\/(api|archive|audit|billing|chat|clients|model|neo|notify-prefs|proposal|suspension|trin|work)\.ts$/;
// Named, so the schema chunk can't take them in as its dependencies: the schema-free modules the entry reads
const PLAIN = /packages\/domain\/src\/(plain|suspend-text|defaults|prospect|timing|forms|access|notify)\.ts$/;
const schemas = (id: string) => (SCHEMAS.test(id) ? "schemas" : PLAIN.test(id) ? "plain" : undefined);


// Served from neon1.tech/1NEON/; locally the API runs on :8787 and is proxied
export default defineConfig({
  // Asset URLs and the router both live under /1NEON/ on neon1.tech
  base: "/1NEON/",
  plugins: [react()],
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
  build: { outDir: "dist/1NEON", emptyOutDir: true, sourcemap: "hidden", rollupOptions: { treeshake: { manualPureFunctions: ["z"] }, output: { manualChunks: schemas } } },
});
