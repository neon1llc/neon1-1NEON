// apps/api/src/lib/limits.ts - How long the API waits on each service it calls. Without these a stalled connection holds a
// request until the function's own limit, and holds up the rest of a timed pass with it.

/** Client settings with a time to connect, a time for each try to be answered, and the same time of silence while the answer
 * arrives. The SDK still retries a failed try unless `maxAttempts` says one, so the longest wait is a few of these */
export function withLimits<T extends object>(settings?: T, request = 4000, connect = 1000) {
  // Without throwOnRequestTimeout this SDK only logs a warning when the time is up, and keeps waiting.
  // requestTimeout ends when the answer begins, so socketTimeout covers a body that stops arriving
  return { ...settings, requestHandler: { requestTimeout: request, connectionTimeout: connect, socketTimeout: request, throwOnRequestTimeout: true } } as T & { requestHandler: { requestTimeout: number; connectionTimeout: number; socketTimeout: number; throwOnRequestTimeout: true } };
}

/** For a plain fetch: gives up after this long */
export const within = (ms: number) => AbortSignal.timeout(ms);
