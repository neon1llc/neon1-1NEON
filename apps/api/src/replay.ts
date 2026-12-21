// apps/api/src/replay.ts - Dev scenario replays compress days into minutes, so the pacing limits (change counters,
// chat pacing, assessment saves) fire where a real timeline never would. A machine session (machine.ts) acting in an
// organization marked test skips them. Content rules, quotas, and permissions still apply. Built only with
// MACHINE_SIGNIN=1: every caller tests that literal first, so other builds drop this module (check-prod-build.mjs).


import type { Context } from "hono";
import type { Tenant } from "@1neon/domain";
import type { Kit } from "./lib/kit.ts";


/** The row that marks a session as a machine sign-in, kept as long as the session row */
export const machineSessionKey = (jti: string) => ({ PK: `SESSION#${jti}`, SK: "MACHINE#" });

/** Mark this session as a machine sign-in */
export async function markMachineSession(k: Pick<Kit, "repo">, jti: string) {
  await k.repo.table.write([{ put: { ...machineSessionKey(jti), ttl: Math.floor(Date.now() / 1000) + 30 * 24 * 3600 }, guard: { always: true } }]);
}

/** Whether this request may skip pacing limits: a machine session, in a test organization. Without a tenant (the
 * account-wide counter), a request under /t/:tid is judged by that organization, and any other by every organization
 * the person is active in */
export async function replayExempt(k: Pick<Kit, "repo">, c: Context, tenant?: Pick<Tenant, "test">): Promise<boolean> {
  const jti = (c.get("who") as { jti?: string } | undefined)?.jti;
  if (!jti || !(await k.repo.table.get(machineSessionKey(jti).PK, machineSessionKey(jti).SK))) return false;
  if (tenant) return tenant.test === true;
  // The account-wide counter runs before the organization is loaded: a request inside one (/t/:tid, or an
  // operator's /prospects/:tid and /orgs/:tid actions) is judged by that one
  const tid = /\/(?:t|prospects|orgs)\/([^/]+)/.exec(c.req.path)?.[1];
  if (tid) return (await k.repo.getTenant(tid))?.test === true;
  // Making an organization: judged by the one it makes, which must be a test one (the route reads the same body)
  if (c.req.method === "POST" && /\/orgs$/.test(c.req.path)) return ((await c.req.json().catch(() => ({}))) as { test?: unknown }).test === true;
  const uid = (c.get("who") as { user: { id: string } }).user.id;
  const active = (await k.repo.membershipsOf(uid)).filter((m) => m.status !== "deactivated");
  if (!active.length) return false;
  const tenants = await Promise.all(active.map((m) => k.repo.getTenant(m.tenantId)));
  return tenants.every((t) => t?.test === true);
}
