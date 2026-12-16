// apps/web/src/lib/projectRows.ts - The open and finished rows in one NEON item group.


import { isFinished, type Item } from "@1neon/domain";


/** Keep a newly finished row in place until its settle ends */
export function partitionProjectItems(items: readonly Item[], settling: ReadonlySet<string> = new Set()): { open: Item[]; done: Item[] } {
  return {
    open: items.filter((item) => !isFinished(item.status) || settling.has(item.id)),
    done: items.filter((item) => isFinished(item.status) && !settling.has(item.id)),
  };
}
