// apps/api/src/trin/turns.ts - Neo's answers are signed, so an earlier one that comes back with the next question is known
// to be Neo's own, given to this person in this organization. Neo's answers on neon1.tech are signed the same way.

import type { TrinAsk } from "@1neon/domain";
import { hmac } from "../lib/reply.ts";
import { hex } from "../lib/hash.ts";

/** In place of one Neo didn't give. It keeps its turn, so the two still alternate */
export const UNKNOWN_TURN = "(That earlier answer isn't available.)";
/** The most of an answer a page sends back, and so what is signed */
const SENT = 4000;

export interface Asker { key: string; tenantId: string; userId: string }

export const signTurn = async (at: Asker, text: string) => hex(await hmac(at.key, `1neon-turn|${at.tenantId}|${at.userId}|${text.slice(0, SENT)}`));

/** The earlier turns, with each answer Neo didn't sign replaced */
export const ownTurns = (at: Asker, history: TrinAsk["history"]) => Promise.all(history.map(async ({ role, text, sig }) =>
  ({ role, text: role === "assistant" && sig !== (await signTurn(at, text)) ? UNKNOWN_TURN : text })));
