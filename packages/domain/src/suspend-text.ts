// packages/domain/src/suspend-text.ts - The inactivity clock's numbers and a suspension banner's words, with no
// schema, so the web app's first download can show the banner without Zod. suspension.ts re-exports them.


import type { Suspension, SuspendWhy } from "./model.ts";


/**
 * The inactivity clock (Pradeep, 2026-11-27): days since anyone but super in the organization last signed in
 * or changed something. Reminders go to its admins at INACTIVE_NOTICE_DAYS, the last a week ahead, and it is
 * suspended with an automatic reason at INACTIVE_DAYS. Covers clients and clients super downgraded; free
 * accounts keep their own clock (prospect.ts), and a kept, test, or already suspended organization is skipped
 */
export const INACTIVE_DAYS = 60;
export const INACTIVE_NOTICE_DAYS = [30, 45, 53] as const;


/** The banner's words when super gave none, one per reason, for an account; an organization's say so */
export const SUSPEND_DEFAULT: Record<SuspendWhy, string> = {
  super: "This account is suspended. You can look around, pay invoices, and edit your profile until it's recommissioned.",
  inactive: `No activity for ${INACTIVE_DAYS} days, so this organization is suspended. Ask to recommission it to pick up where you left off.`,
  abuse: "Suspended for messages that broke the portal's rules.",
};
const ORG_DEFAULT = "This organization is suspended. You can look around, pay invoices, and edit your profile until it's recommissioned.";


/** What the banner says */
export const suspendText = (s: Pick<Suspension, "why" | "note"> & { scope?: "org" | "account" }) => s.note?.trim() || (s.scope === "org" && s.why === "super" ? ORG_DEFAULT : SUSPEND_DEFAULT[s.why]);
