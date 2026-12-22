// apps/web/src/lib/async-hooks-browser.ts - Stands in for node:async_hooks in the browser build. The demo engine
// bundles the API, whose request clock (apps/api/src/lib/time.ts) keeps its offset in an AsyncLocalStorage;
// a browser never runs a clocked request, so the store is always empty.

export class AsyncLocalStorage<T> {
  getStore(): T | undefined {
    return undefined;
  }
  run<R>(_store: T, fn: () => R): R {
    return fn();
  }
}
