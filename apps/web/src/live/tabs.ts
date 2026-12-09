// apps/web/src/live/tabs.ts - Open a project's Overview or one of its NEON layers in the walkthroughs.
// Overview is the first project view, and each layer opens from the NEON path above every view
// (components/NeonPath.tsx), one tap from anywhere in the project.


import type { Stage } from "./player.ts";


/** Overview, or a layer by its name on the path (Needs, Execute, Observe, Normalize) */
export async function openTab(s: Stage, name: string, ms = 1000) {
  if (name === "Overview") return void (await s.click('.lens-bar a[href$="/overview"]', ms));
  await s.click({ sel: "nav.neon-path a", text: name }, ms);
}
