// apps/web/src/lib/lazychunk.ts - A screen's code that fails to download is asked for once more before it counts as failed:
// React keeps a rejected lazy import for good, so one dropped request would otherwise leave that screen broken until a reload.
// Opening a file in the same tab cuts off a download too, and the wait keeps that from flashing as a broken page. Used for every
// part that loads apart.


import { lazy, type ComponentType } from "react";


/** lazy(), with one more try after a short wait */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function lazyChunk<T extends ComponentType<any>>(load: () => Promise<{ default: T }>) {
  return lazy(() => load().catch(() => new Promise<void>((r) => setTimeout(r, 600)).then(load)));
}

/** Whether an error is a screen's code failing to download: only a reload asks for it again */
export const chunkFailed = (e: unknown) => /Importing a module script failed|dynamically imported module|Loading chunk|Failed to fetch dynamically|Unable to preload CSS/i.test(String((e as Error | undefined)?.message ?? e));
