// apps/api/src/old-records/compare.ts - What a newer answer or row no longer says. Anything new in it is fine.

/** Each value `was` holds that `now` leaves out or says differently, by its place */
export function lost(was: unknown, now: unknown, at = ""): string[] {
  if (Object.is(was, now)) return [];
  if (typeof was !== "object" || was === null || typeof now !== "object" || now === null) return [`${at}: ${show(was)} became ${show(now)}`];
  if (Array.isArray(was)) {
    if (!Array.isArray(now)) return [`${at}: a list became ${show(now)}`];
    // Each row is held against the one most like it, so an added or moved row isn't taken for a change to the others.
    // Rows that share an id are the same record, whatever changed in it
    const id = (x: unknown) => (x as { id?: unknown } | null)?.id;
    return was.flatMap((x, i) => {
      const same = id(x) === undefined ? now : now.filter((y) => id(y) === id(x));
      const place = `${at}[${id(x) ?? i}]`;
      return same.map((y) => lost(x, y, place)).sort((a, b) => a.length - b.length)[0] ?? [`${place}: ${show(x)} is gone`];
    });
  }
  return Object.entries(was).flatMap(([name, x]) => lost(x, (now as Record<string, unknown>)[name], `${at}.${name}`));
}
const show = (x: unknown) => { const s = JSON.stringify(x) ?? "nothing"; return s.length > 240 ? `${s.slice(0, 240)}…` : s; };
