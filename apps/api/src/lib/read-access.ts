// apps/api/src/lib/read-access.ts - Classify authorized reads using the stored tenant and actor.

import { isOwnOrg, isProspect, sha256Hex } from "@1neon/domain";
import type { Context } from "hono";
import type { Repo } from "../store/repo.ts";
import { actorId, who, type Env } from "./http.ts";


/** A super reading a client organization belongs in that client's audit trail. */
function operatorInClient(c: Context<Env>) {
  const t = c.get("tenant");
  return who(c).actor.operator && !isOwnOrg(t.slug) && !isProspect(t);
}


// A short hash of the session, to group what one sign-in did
const sessionOf = async (c: Context<Env>) => (who(c).jti ? { session: (await sha256Hex(who(c).jti!)).slice(0, 16) } : {});


/** Record a successfully prepared representation without retaining its contents. */
export async function recordView(c: Context<Env>, repo: Repo, action: "project.viewed" | "item.viewed" | "invoice.opened", target: string) {
  // Hono serves HEAD through GET handlers, so only a GET can record a view
  if (c.req.method !== "GET") return;
  const event = {
    tenantId: c.get("tenant").id, actorId: actorId(c), action, target,
    ...(await sessionOf(c)),
  };
  if (action === "invoice.opened" || operatorInClient(c)) {
    const summary = action === "invoice.opened" ? "Opened invoice" : action === "project.viewed" ? "Viewed project" : "Viewed item";
    await repo.table.write([repo.auditOp({ ...event, tier: "audit", summary })]);
  } else {
    await repo.recordAccess({ ...event, summary: action === "project.viewed" ? "Viewed project" : "Viewed item" });
  }
}


/** A project shown again from the copy the page holds is still a view, recorded once in five minutes like any other.
 * Super's is recorded with each full answer, which comes at least that often (lib/unchanged.ts) */
export async function recordSameView(c: Context<Env>, repo: Repo, pid: string) {
  if (!operatorInClient(c)) await recordView(c, repo, "project.viewed", pid);
}


/** Record that someone was given a file, in the words for how: shown in the browser, or as a download. Either way they have it.
 * One in Trash is an admin's alone to take, so its record is a
 * download of the organization's own data, which only admins see and nobody is notified of. An older version hides it too */
export async function recordFile(c: Context<Env>, repo: Repo, file: { tenantId: string; id: string; name: string }, inline: boolean, trashed = false) {
  if (c.req.method !== "GET") return;
  const { user } = who(c);
  await repo.table.write([repo.auditOp({ tenantId: file.tenantId, actorId: actorId(c), action: trashed ? "export.downloaded" : "file.opened", target: file.id, summary: `${user.name || user.email} ${inline ? "opened" : "downloaded"} "${file.name}"${trashed ? " from Trash" : ""}` })]);
}


/** Record that someone took an organization's whole history or its Trash. One that can't be recorded isn't given */
export async function recordExport(c: Context<Env>, repo: Repo) {
  if (c.req.method !== "GET") return;
  const { user } = who(c);
  const tenantId = c.get("tenant").id;
  await repo.recordExport({ tenantId, actorId: actorId(c), action: "export.downloaded", target: tenantId, summary: `${user.name || user.email} downloaded the organization's data`, ...(await sessionOf(c)) });
}
