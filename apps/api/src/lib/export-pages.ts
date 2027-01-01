// apps/api/src/lib/export-pages.ts - The export's reads a page at a time, so no answer outgrows what Lambda can send.
// A cursor says only how far one organization's read has got: which of the partitions the server built for it, and the
// sort key in that partition. It never names a partition, so it can't point at anything else.

import { fail } from "./http.ts";


/** A page stops adding once its JSON comes to about this much, and always holds at least one row */
export const PAGE_BYTES = 2 * 1024 * 1024;

/** One stretch of a part: where the cursor's sort key applies, and how to read on from it. A row the reader
 * may not see has no value, and is passed over */
export type Segment = {
  id: string;
  // What every sort key here starts with
  prefix: string;
  read(after?: string): Promise<{ rows: { sk: string; value?: unknown }[]; next?: string }>;
};

type Cursor = { t: string; part: string; s: string; k?: string };

const encode = (c: Cursor) => btoa(JSON.stringify(c)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");

// Only what this organization's read of this part handed out
function decode(text: string, tid: string, part: string, segments: Segment[]): Cursor {
  let c: Partial<Cursor> | null = null;
  try {
    if (text.length <= 1024) c = JSON.parse(atob(text.replace(/-/g, "+").replace(/_/g, "/"))) as Partial<Cursor>;
  } catch {
    c = null;
  }
  const at = segments.find((x) => x.id === c?.s);
  if (c?.t !== tid || c.part !== part || typeof c.s !== "string" || (c.k !== undefined && (typeof c.k !== "string" || !c.k || (at && !c.k.startsWith(at.prefix))))) {
    fail(400, "bad_request", "That page of the download isn't valid. Start the download again.");
  }
  return c as Cursor;
}

/** One record whose lists may be too big to send together, cut into pieces: each keeps the `head` fields, and the lists'
 * entries are shared out in order, so that joining the pieces' lists gives the record back. The first piece holds `once` */
export function pieces<H extends object, O extends object, L extends Record<string, unknown[]>>(head: H, once: O, lists: L, most = PAGE_BYTES / 2) {
  type Piece = H & Partial<O> & { [K in keyof L]: L[K] };
  const empty = () => Object.fromEntries(Object.keys(lists).map((k) => [k, []])) as unknown as { [K in keyof L]: L[K] };
  const size = (x: unknown) => new TextEncoder().encode(JSON.stringify(x)).length;
  let now: Piece = { ...head, ...once, ...empty() }, bytes = size(now), held = 0;
  const out = [now];
  for (const [name, list] of Object.entries(lists)) for (const entry of list) {
    const add = size(entry) + 1;
    if (held && bytes + add > most) {
      now = { ...head, ...empty() } as Piece;
      bytes = size(now);
      held = 0;
      out.push(now);
    }
    (now[name] as unknown[]).push(entry);
    bytes += add;
    held++;
  }
  return out;
}

/** The next page: rows in segment order (segments come sorted by id), and a cursor while there are more. `most` bounds
 * the rows read, hidden ones included, so a page is answered well within the request's time */
export async function page(tid: string, part: string, segments: Segment[], cursor: string | undefined, most: number) {
  const from = cursor === undefined ? undefined : decode(cursor, tid, part, segments);
  const rows: unknown[] = [];
  let bytes = 0, read = 0;
  const more = (s: string, k?: string) => ({ rows, next: encode({ t: tid, part, s, ...(k === undefined ? {} : { k }) }) });
  for (const seg of segments) {
    // A segment that has gone since the last page is passed by
    if (from && seg.id < from.s) continue;
    let after = from && seg.id === from.s ? from.k : undefined;
    for (;;) {
      if (read >= most) return more(seg.id, after);
      const got = await seg.read(after);
      for (const row of got.rows) {
        if (row.value !== undefined) {
          const size = new TextEncoder().encode(JSON.stringify(row.value)).length;
          if (rows.length && bytes + size > PAGE_BYTES) return more(seg.id, after);
          rows.push(row.value);
          bytes += size;
        }
        after = row.sk;
        read++;
      }
      if (got.next === undefined) break;
      after = got.next;
    }
  }
  return { rows, next: undefined };
}
