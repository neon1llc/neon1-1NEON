// apps/web/src/work/past-items.ts - A past day's cards as the Work view's own items, so every layout draws them as it
// draws today's. Apart from the date line (playback.tsx), which loads only when it is opened.


import { boardOn, type Item, type Playback } from "@1neon/domain";
import type { MemberRow } from "../lib/types.ts";


/** The cards of one past day as the board's own items: today's item with that day's title, state, date, and holder */
export function pastItems(pb: Playback, day: string, now: ReadonlyMap<string, Item>, members: ReadonlyMap<string, MemberRow>): Item[] {
  const byName = new Map([...members.values()].map((m) => [m.name || m.email, m.userId]));
  return boardOn(pb, day).cards.flatMap((c) => {
    const item = now.get(c.id);
    if (!item) return [];
    // A start date isn't in the record, and today's would draw a past card where it never stood: a past card has its due date alone
    const { archivedAt: _a, completedAt: _c, assigneeId: _w, dueDate: _d, startDate: _s, ...rest } = item;
    const who = c.assignee ? byName.get(c.assignee) : undefined;
    return [{ ...rest, title: c.title, status: c.status, fields: { ...item.fields, waitingOn: c.waitingOn }, ...(c.dueDate ? { dueDate: c.dueDate } : {}), ...(who ? { assigneeId: who } : {}) } as Item];
  });
}
