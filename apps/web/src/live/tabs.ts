// apps/web/src/live/tabs.ts - Open a project's Overview or one of its NEON layers in the walkthroughs.
// Overview is the first project view, and the layer tabs live inside the NEON view (pages/Lenses.tsx),
// so a layer is two taps away from any other view and one from inside NEON.


import type { Stage } from "./player.ts";


/** Overview, or a layer by its tab name (Needs, Execute, Observe, Normalize) */
export async function openTab(s: Stage, name: string, ms = 1000) {
  if (name === "Overview") return void (await s.click('.lens-bar a[href$="/overview"]', ms));
  const tab = { sel: "nav.tabs a", text: name };
  if (!(await s.has(tab))) await s.click(".lens-bar a:last-child", 700);
  await s.click(tab, ms);
}
