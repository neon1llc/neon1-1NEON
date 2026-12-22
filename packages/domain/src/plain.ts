// packages/domain/src/plain.ts - Plain values from the model that hold no schema, so the web app's first
// download (sign-in and the frame) can use them without Zod. model.ts re-exports them.


import type { ItemKind } from "./model.ts";


/** The menu as it reads today: only a saved "mini" keeps the slim menu showing */
export function menuOf(stored: unknown): "default" | "mini" {
  return stored === "mini" ? "mini" : "default";
}


/**
 * Kinds that are records, not work to finish: decisions, updates, proposal revisions, constraints,
 * invoices, payments, and hours. They never count toward progress, open work, or what's overdue
 */
export const RECORD_KINDS: ReadonlySet<string> = new Set<ItemKind>(["decision", "update", "proposal", "constraint", "invoice", "payment", "time"]);


/** Has this status ended the work, finished or dropped? Cancelled work is never open or overdue */
export const isFinished = (status: string) => status === "done" || status === "cancelled";
