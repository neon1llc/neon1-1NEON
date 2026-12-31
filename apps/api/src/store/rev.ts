// apps/api/src/store/rev.ts - Each organization has one mark that changes whenever something in it is saved. Whoever kept
// a copy of what they read compares one small row instead of reading everything again.
// A version from before the marks changes none: after going back to one and forward again, run scripts/clear-marks.mjs


import { inChangesFeed } from "@1neon/domain";
import type { WriteOp } from "./types.ts";


// The mark sits outside the organization's own partitions, so exports, archives, and purges never meet it
export const revKey = (tid: string) => ({ PK: `REV#${tid}`, SK: "META" });
// An organization nobody saves in for this long gets a new mark when it's next read
export const REV_KEEP_S = 40 * 24 * 3600;

// Bookkeeping that no kept answer shows. Editing markers beat every 45 seconds, so what shows them reads them itself
const APART = /^T#[^#]+#(ACCESS|REFUSED)$/;
const QUIET = /^(ACTIVE$|MEMBERSHIP#REV$|(ACCESSSEEN|COUNTER|EDIT|IDEM|QUOTA|REMIND|REPLY|WORKDUE)#)/;


/** The organizations these writes change something in */
export function touched(ops: WriteOp[]): string[] {
  const tids = new Set<string>();
  for (const op of ops) {
    if ("check" in op) continue;
    const row = "put" in op ? op.put : op.delete, { PK, SK } = row;
    const tid = /^T#([^#]+)/.exec(PK)?.[1];
    if (!tid || APART.test(PK) || QUIET.test(SK)) continue;
    // That somebody looked, or took a copy, is on the record and changes nothing
    if (PK.endsWith("#AUDIT") && "action" in row && !inChangesFeed(String(row.action))) continue;
    tids.add(tid);
  }
  return [...tids];
}
