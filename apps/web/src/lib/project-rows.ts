// apps/web/src/lib/project-rows.ts - The open and finished rows in one NEON item group.


import { isFinished, type Item } from "@1neon/domain";


/** Keep a newly finished row in place until its settle ends */
export function partitionProjectItems(items: readonly Item[], settling: ReadonlySet<string> = new Set()): { open: Item[]; done: Item[] } {
  return {
    open: items.filter((item) => !isFinished(item.status) || settling.has(item.id)),
    done: items.filter((item) => isFinished(item.status) && !settling.has(item.id)),
  };
}


/** What the finished fold holds: cancelled work was dropped, so it isn't counted as done */
export function finishedLabel(items: readonly Pick<Item, "status">[]): string {
  const cancelled = items.filter((i) => i.status === "cancelled").length;
  const done = items.length - cancelled;
  return [done ? `${done} done` : "", cancelled ? `${cancelled} cancelled` : ""].filter(Boolean).join(", ");
}
