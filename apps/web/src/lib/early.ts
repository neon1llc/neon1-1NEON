// apps/web/src/lib/early.ts - Answers asked for ahead of the screen that reads them: by the page before the app's
// script arrived (public/arrive.js), or by the app as a section is opened (startEarly). The app's first read of each path takes its answer from here (lib/api.ts).


import { heldMark } from "./kept.ts";


declare global {
  interface Window {
    __n1early?: Record<string, { at: number; r: Promise<Response> }>;
    // The site's frame for public screens, once asked for (components/site-frame.tsx)
    __n1frame?: Promise<void>;
    // Set once the app has taken over the address, so the page stops starting things for it
    __n1app?: true;
  }
}

// An answer stands in for a fresh read only this long; later, the app asks again
const FRESH_MS = 10_000;


/** An early answer, once: a second read of the same path always goes to the server */
export function takeEarly(path: string): Promise<Response> | undefined {
  const early = window.__n1early?.[path];
  if (!early) return undefined;
  delete window.__n1early![path];
  return Date.now() - early.at < FRESH_MS ? early.r : undefined;
}


/** Ask for a read as its section is opened, for one the screen would otherwise ask for only once it has drawn.
 * The screen's own first read takes this answer (lib/api.ts) */
export function startEarly(path: string): void {
  // The page may have asked already, on a fresh load (public/arrive.js)
  const had = window.__n1early?.[path];
  if (had && Date.now() - had.at < FRESH_MS) return;
  const r = fetch(`/1NEON/api${path}`, { headers: { "x-1neon": "1" + heldMark(path) }, credentials: "same-origin" });
  r.catch(() => undefined);
  (window.__n1early ??= {})[path] = { at: Date.now(), r };
}
