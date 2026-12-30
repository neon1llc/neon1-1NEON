// layout/site.mjs - Finds the neon1.tech files that this build ships with: the pinned copy in layout/site, and the shared stylesheet from its package.

import { stat } from "node:fs/promises";
import { join, normalize } from "node:path";
import { fileURLToPath } from "node:url";


export const SITE = fileURLToPath(new URL("site", import.meta.url));
const isFile = async (path) => { try { return (await stat(path)).isFile(); } catch { return false; } };

/** The file behind a site path such as "/shared/chat.css", or undefined when this repo holds none. `root` is another copy of the site to read first */
export async function siteFile(path, root = SITE) {
  const inside = normalize(path);
  if (inside.startsWith("..")) return undefined;
  if (await isFile(join(root, inside))) return join(root, inside);
  return inside === "/shared/neon1.css" ? fileURLToPath(import.meta.resolve("@neon1llc/tokens/styles/neon1.css")) : undefined;
}
