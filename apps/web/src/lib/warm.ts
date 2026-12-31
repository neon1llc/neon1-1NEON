// apps/web/src/lib/warm.ts - The sections' code, fetched once the first screen is in and the browser is idle, so a section's
// first opening waits for its data alone. Not for someone who asked their browser to save data.

export function warm() {
  if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return;
  const fetchAll = () => void Promise.all([
    import("../pages/workspace.tsx"), import("../pages/projects.tsx"), import("../pages/project.tsx"), import("../pages/documents.tsx"),
    import("../pages/people.tsx"), import("../pages/settings.tsx"), import("../pages/me.tsx"),
    // What a press on Home opens
    import("../components/day-panel.tsx"),
  ]).catch(() => undefined); // asked for again when the section opens
  if ("requestIdleCallback" in window) requestIdleCallback(fetchAll, { timeout: 8000 }); else setTimeout(fetchAll, 4000);
}
