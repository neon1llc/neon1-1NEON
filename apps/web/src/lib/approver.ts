// apps/web/src/lib/approver.ts - Who an approval waits on when no decision maker is named, in words for
// the person reading, and what to do when the organization has nobody who can give it.

import type { MemberRow } from "./types.ts";


/**
 * "an admin of your organization" (neon1 reads its name), or undefined when it has no admin to point
 * to. neon1's own people can't approve for a client, so they count only in neon1's own organization
 */
export function adminWords(o: { name: string; own: boolean; operator: boolean; members: Pick<MemberRow, "access" | "status" | "neon1">[] | undefined }): string | undefined {
  if (o.members && !o.members.some((m) => m.access === "admin" && m.status !== "deactivated" && (o.own || !m.neon1))) return undefined;
  return o.operator && !o.own ? `an admin of ${o.name}` : "an admin of your organization";
}


/** What gets an approver where there is none */
export const adminFix = (name: string, operator: boolean) => (operator ? `Make someone at ${name} an admin.` : "Ask neon1 to make someone an admin.");
