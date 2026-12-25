// apps/api/src/lib/viewer.ts - Who is reading. The one rule for what a client may see lives in store/seen.ts, and Repo
// applies it to everything read while a client is the viewer, so a route can't forget it


export type Viewer = { userId: string; operators: string[]; seen: Map<string, unknown> };

type Store = { getStore(): Viewer | undefined; run<T>(viewer: Viewer, work: () => T): T };

// Taken from Node at run time, not imported, because the browser demo bundles the API too
function store(): Store {
  if (typeof process !== "undefined" && process.versions?.node) {
    const hooks = process.getBuiltinModule?.("node:async_hooks");
    if (!hooks) throw new Error("Node 22.3 or newer is needed: without it, clients' reads can't be told apart");
    return new hooks.AsyncLocalStorage<Viewer>();
  }
  // The demo: one browser, and its engine answers one request at a time (apps/web/src/demo/engine.ts)
  let current: Viewer | undefined;
  return {
    getStore: () => current,
    run<T>(viewer: Viewer, work: () => T): T {
      const before = current;
      current = viewer;
      const done = () => { current = before; };
      const result = work();
      if (result instanceof Promise) return result.finally(done) as T;
      done();
      return result;
    },
  };
}

const reading = store();

export const clientViewer = () => reading.getStore();

/** Run `work` as a client's read: drafts, what was said on them, and neon1's own records aren't there */
export const asClient = <T>(userId: string, operators: string[], work: () => T): T => reading.run({ userId, operators, seen: new Map() }, work);
