// apps/api/src/lib/read-access.ts - Classify authorized reads using the stored tenant and actor.

import { isOwnOrg, isProspect, sha256Hex } from "@1neon/domain";
import type { Context } from "hono";
import type { Repo } from "../store/repo.ts";
import { actorId, who, type Env } from "./http.ts";


/** A super reading a client organization belongs in that client's audit trail. */
export function operatorInClient(c: Context<Env>) {
  const t = c.get("tenant");
  return who(c).actor.operator && !isOwnOrg(t.slug) && !isProspect(t);
}


/** Record a successfully prepared representation without retaining its contents. */
export async function recordView(c: Context<Env>, repo: Repo, action: "project.viewed" | "item.viewed" | "invoice.opened", target: string) {
  // Hono serves HEAD through GET handlers, so only a GET can record a view
  if (c.req.method !== "GET") return;
  const event = {
    tenantId: c.get("tenant").id, actorId: actorId(c), action, target,
    ...(who(c).jti ? { session: (await sha256Hex(who(c).jti!)).slice(0, 16) } : {}),
  };
  if (action === "invoice.opened" || operatorInClient(c)) {
    const summary = action === "invoice.opened" ? "Opened invoice" : action === "project.viewed" ? "Viewed project" : "Viewed item";
    await repo.table.write([repo.auditOp({ ...event, tier: "audit", summary })]);
  } else {
    await repo.recordAccess({ ...event, summary: action === "project.viewed" ? "Viewed project" : "Viewed item" });
  }
}
