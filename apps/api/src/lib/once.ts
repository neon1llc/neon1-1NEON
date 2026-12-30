// apps/api/src/lib/once.ts - One answer for a repeated create. A request that carries a requestId claims it in the
// same write as what it makes, so a double press or a resend after a lost reply gets the first one back.


import type { Repo } from "../store/repo.ts";
import type { WriteOp } from "../store/types.ts";
import { RequestId } from "@1neon/domain";
import { z } from "zod";


/** The name a create carries, when its sender gave it one */
export const Named = z.object({ requestId: RequestId.optional() });


/**
 * Make something once per person and requestId in a scope (an organization's id). `make` adds the claim's ops to the
 * transaction that saves it; `find` reads it back for a repeat. Without a requestId every call makes
 */
export async function once<T>(repo: Repo, scope: string, by: string, requestId: string | undefined, find: (made: string) => Promise<T | undefined>, make: (claim: (made: string) => WriteOp[]) => Promise<T>): Promise<T> {
  const key = requestId && `${by}.${requestId}`;
  const first = async () => {
    const prior = key ? await repo.idempotent(scope, key) : undefined;
    return prior ? find(prior.projectId) : undefined;
  };
  const earlier = await first();
  if (earlier) return earlier;
  try {
    return await make((made) => (key ? [repo.idempotencyOp(scope, key, by, made)] : []));
  } catch (e) {
    // Two copies at once: the one that lost, for whatever reason, answers with the winner's
    const won = await first();
    if (won) return won;
    throw e;
  }
}


// A stable key for a create's requestId, the same in the API and the in-browser demo (which runs these
// routes, so no node:crypto): two independent 32-bit FNV-1a passes, about 64 bits, in base 36
export function replayKey(s: string): string {
  let a = 0x811c9dc5, b = 0x01000193 ^ 0x5bd1e995;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    a = Math.imul(a ^ c, 0x01000193) >>> 0;
    b = Math.imul(b ^ c, 0x5bd1e995) >>> 0;
  }
  return a.toString(36).padStart(7, "0") + b.toString(36).padStart(7, "0");
}
