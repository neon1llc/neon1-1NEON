// apps/api/src/lib/viewer.ts - Who is reading. The one rule for what a client may see lives in store/seen.ts, and Repo
// applies it to everything read while a client is the viewer, so a route can't forget it

import { AsyncLocalStorage } from "node:async_hooks";


export type Viewer = { userId: string; operators: string[]; seen: Map<string, unknown> };

const reading = new AsyncLocalStorage<Viewer>();

export const clientViewer = () => reading.getStore();

/** Run `work` as a client's read: drafts, what was said on them, and neon1's own records aren't there */
export const asClient = <T>(userId: string, operators: string[], work: () => T): T => reading.run({ userId, operators, seen: new Map() }, work);
