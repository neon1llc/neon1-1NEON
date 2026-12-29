// packages/domain/src/shown.ts - How stored work reads on screen. Schema-free and apart from plain.ts, so
// only the pages that list work carry it.


import type { Item } from "./model.ts";


/** Items as lists and counts read them: a declined or duplicate request still marked to do reads as
 * cancelled. Only for showing; the stored row keeps its status */
export function asShown<T extends Pick<Item, "kind" | "status" | "triage">>(items: readonly T[]): T[] {
  return items.map((i) => (i.kind === "request" && (i.status === "open" || i.status === "backlog") && (i.triage?.state === "declined" || i.triage?.state === "duplicate") ? { ...i, status: "cancelled" } : i));
}
