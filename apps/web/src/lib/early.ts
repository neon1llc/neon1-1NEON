// apps/web/src/lib/early.ts - Answers the page asked for before the app's script arrived (public/arrive.js): the
// session check and Home's reads. The app's first read of each path takes its answer from here (lib/api.ts).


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
