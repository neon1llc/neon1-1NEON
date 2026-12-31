// apps/web/src/lib/kept.ts - The last answer to each read that carried a mark (apps/api/src/lib/unchanged.ts). Sent back
// with the next one, the mark lets the server say "unchanged", and the page goes on with the answer it has.
// Held in memory only: a closed or reloaded page keeps nothing


const MARK = "x-1neon-mark";
// Enough for the pages somebody goes back and forth between
const MOST = 60;

const kept = new Map<string, { mark: string; data: unknown }>();


/** The x-1neon header for a read: who is there, and the mark of the answer already held */
export function asking(who: string, path: string) {
  const had = kept.get(path);
  return had ? `${who};${had.mark}` : who;
}


/** Whether `r` says "unchanged" instead of answering */
export const unchanged = (r: Response) => r.status === 204 && r.headers.has(MARK);

/** The answer held for `path`, if it's the one `r` was asked about. Another read may have replaced it meanwhile */
export function standing(path: string, r: Response): { data: unknown } | undefined {
  const had = kept.get(path);
  if (had?.mark === r.headers.get(MARK)) return had;
  kept.delete(path);
  return undefined;
}


/** Hold a fresh answer. A refusal drops what was held, so nobody goes on seeing what they may no longer open */
export function keep(path: string, r: Response, data: unknown) {
  if (r.status === 401) return kept.clear();
  kept.delete(path);
  const mark = r.headers.get(MARK);
  if (!mark || r.status !== 200) return;
  kept.set(path, { mark, data });
  // A map keeps its order, so the first is the one asked longest ago
  for (const oldest of kept.keys()) {
    if (kept.size <= MOST) break;
    kept.delete(oldest);
  }
}
