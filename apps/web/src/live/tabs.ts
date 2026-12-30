// apps/web/src/live/tabs.ts - Open a project's Overview or one of its NEON layers in the walkthroughs.
// Overview is the first project view, and each layer opens from the NEON path above every view
// (components/neon-path.tsx), one tap from anywhere in the project.


import type { Stage } from "@neon1llc/portal/walkthrough";


/** Overview, or a layer by its name on the path (Needs, Execute, Observe, Normalize) */
export async function openTab(s: Stage, name: string, ms = 1000) {
  if (name === "Overview") return void (await s.click('.lens-bar a[href$="/overview"]', ms));
  await s.click({ sel: "nav.neon-path a", text: name }, ms);
}

/** Show a finished item: it sits in its group's "N done" fold, so a visitor opens the fold first */
export async function openDone(s: Stage, title: string, ms = 700) {
  if (await s.has({ sel: ".item", text: title })) return;
  await s.click(() => [...document.querySelectorAll<HTMLElement>("details.done-items:not([open])")].find((d) => d.textContent?.includes(title))?.querySelector("summary"), ms);
}
