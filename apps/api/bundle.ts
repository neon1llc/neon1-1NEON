// apps/api/bundle.ts - How each Lambda handler is bundled (build.mjs), and the rule that the offline mode is never in one.


import { join, sep } from "node:path";
import type { BuildOptions, Plugin } from "esbuild";


const OFFLINE = join(import.meta.dirname, "src/offline") + sep;

/** Stops the build when anything it reaches is part of the offline mode (docs/offline.md) */
export const neverOffline: Plugin = {
  name: "never-offline",
  setup(build) {
    build.onLoad({ filter: /\.[cm]?[jt]s$/ }, ({ path }) => (path.startsWith(OFFLINE) ? { errors: [{ text: `The offline mode can't be built into anything deployed: ${path}` }] } : undefined));
  },
};

/** esbuild's settings for one handler: Node 24 ESM for arm64, minified, with linked source maps the deploy leaves out of the zip */
export const handlerBuild = (name: string, { version = "dev", machine = "" } = {}): BuildOptions => ({
  absWorkingDir: import.meta.dirname,
  entryPoints: [`src/handlers/${name}.ts`],
  outfile: `dist/${name}/index.mjs`,
  bundle: true,
  platform: "node",
  target: "node24",
  format: "esm",
  minify: true,
  sourcemap: "linked",
  legalComments: "none",
  plugins: [neverOffline],
  define: { "process.env.APP_VERSION": JSON.stringify(version), "process.env.MACHINE_SIGNIN": JSON.stringify(machine) },
  // Bundle the AWS SDK too: the runtime's copy lags and lacks the presign helpers.
  // ESM bundles still meet CommonJS `require` inside some dependencies; give them one
  banner: { js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);" },
});
