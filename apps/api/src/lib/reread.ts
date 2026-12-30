// apps/api/src/lib/reread.ts - A setting read once when the function starts, that may fail to read. Without a second try, one
// failed read lasts as long as that copy of the function does, which the per-minute schedule can keep alive for hours.

/** What a read answers when it couldn't reach the store. Not the same as "nothing is set", which is a value */
export const UNREAD: unique symbol = Symbol("unread");
export type Unread = typeof UNREAD;

/**
 * Reads again, at most once every `every` ms, while the last read failed, and hands the first good value to `got`.
 * Returns the function to call at the start of each run. After a good read it does nothing.
 * `still` is told every tenth failure in a row, so a fault that lasts is logged again without a line a minute.
 */
export function untilRead<T>(first: T | Unread, read: () => Promise<T | Unread>, got: (value: T) => void, opts: { every?: number; now?: () => number; still?: (failures: number) => void } = {}) {
  const every = opts.every ?? 60_000, now = opts.now ?? Date.now;
  let unread = first === UNREAD, last = now(), failures = unread ? 1 : 0, reading: Promise<void> | undefined;
  return async function again() {
    if (!unread || now() - last < every) return;
    // Requests that arrive together share one read
    reading ??= (async () => {
      last = now();
      const value: T | Unread = await read().catch((): Unread => UNREAD);
      if (value === UNREAD) {
        failures += 1;
        if (failures % 10 === 0) opts.still?.(failures);
        return;
      }
      unread = false;
      got(value as T);
    })().finally(() => { reading = undefined; });
    await reading;
  };
}
