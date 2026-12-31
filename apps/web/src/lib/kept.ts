// apps/web/src/lib/kept.ts - The last answer to each read that carried a mark (apps/api/src/lib/unchanged.ts). Sent back
// with the next one, the mark lets the server say "unchanged", and the page goes on with the answer it has.
// Held in memory only: a closed or reloaded page keeps nothing


const MARK = "x-1neon-mark";
// Enough for the pages somebody goes back and forth between
const MOST = 60;

const kept = new Map<string, { mark: string | null; data: unknown }>();


/** Goes after who is there in a read's x-1neon header: the mark of the answer already held, if any */
export const heldMark = (path: string) => `;${kept.get(path)?.mark ?? ""}`;


/** What to show for `path`: the fresh answer, or the one held when `r` says "unchanged". Nothing when that one was replaced
 * meanwhile, so the page has to ask again. A refusal drops what was held, so nobody goes on seeing what they may no longer open */
export function settle(path: string, r: Response, data: unknown): { data: unknown } | undefined {
  const mark = r.headers.get(MARK), had = kept.get(path);
  if (mark && r.status === 204) return had?.mark === mark ? had : void kept.delete(path);
  // Signed out, or full: start over. Each page then asks once more in full
  if (r.status === 401 || kept.size > MOST) kept.clear();
  const now = { mark, data };
  // The server marks only whole answers (apps/api/src/lib/unchanged.ts)
  if (mark) kept.set(path, now);
  else kept.delete(path);
  return now;
}
