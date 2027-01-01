// apps/api/src/lib/remind-key.ts - Where an invoice's overdue reminder is marked as sent, so it goes once. What neon1
// answered a dispute on has a day of its own, so it has a mark of its own. So has what is owed again since a payment was
// reversed, by the day it is due.
import type { DuePart } from "@1neon/domain";
import type { WriteOp } from "../store/types.ts";


export const remindKey = (tenantId: string, invoiceId: string, part: Partial<DuePart> = {}) => ({ PK: `T#${tenantId}`, SK: `REMIND#inv#${invoiceId}${part.answered ? "#answered" : part.reversed ? `#reversed#${part.due}` : ""}` });

/** An invoice given a new day can be missed afresh, so it is reminded of again: all of it, or only its answered part. A reversed part never moves */
export const remindAgain = (tenantId: string, invoiceId: string, parts = [false, true]): WriteOp[] => parts.map((answered) => ({ delete: remindKey(tenantId, invoiceId, { answered }) }));
