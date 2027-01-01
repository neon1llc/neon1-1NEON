// apps/api/src/lib/remind-key.ts - Where an invoice's overdue reminder is marked as sent, so it goes once. What neon1
// answered a dispute on has a day of its own, so it has a mark of its own.
import type { WriteOp } from "../store/types.ts";


export const remindKey = (tenantId: string, invoiceId: string, answered = false) => ({ PK: `T#${tenantId}`, SK: `REMIND#inv#${invoiceId}${answered ? "#answered" : ""}` });

/** An invoice given a new day can be missed afresh, so it is reminded of again */
export const remindAgain = (tenantId: string, invoiceId: string): WriteOp[] => [false, true].map((answered) => ({ delete: remindKey(tenantId, invoiceId, answered) }));
