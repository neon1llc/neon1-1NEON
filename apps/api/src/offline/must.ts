// apps/api/src/offline/must.ts - Stops with a clear message where offline mode expected a value (docs/offline.md).

/** The value, or a clear stop where one was expected and isn't there */
export function must<T>(value: T | null | undefined): T {
  if (value === undefined || value === null) throw new Error("Offline mode expected a value that isn't there");
  return value;
}
