// packages/domain/src/clients.ts - super's All clients view across organizations (docs/clients.md): an
// organization's access (open, suspended, off), its tags, the 1NEON-wide pause, and the timers Settings lists.
// Shared by the API (routes/clients.ts) and the web app (pages/Clients.tsx, pages/AllSettings.tsx).


import { z } from "zod";
import { id, isoDate, OrgTag, type Member, type Tenant, type TurnedOff } from "./model.ts";
import { suspensionOf, INACTIVE_DAYS, INACTIVE_NOTICE_DAYS, INACTIVE_LAST_NOTICE_DAYS } from "./suspension.ts";
import { PROSPECT_FINAL_DAYS, PROSPECT_GRACE_DAYS, PROSPECT_NUDGE_DAYS } from "./prospect.ts";
import { REMIND_BUSINESS_DAYS } from "./decisions.ts";
import { ASSESSMENT_RESEND_DAYS, CALL_RESEND_DAYS } from "./requests.ts";
import { PRICE_CHECK_DAYS } from "./proposal.ts";
import { DEFECT_DAYS, DELAY_END_DAYS, DELAY_PAUSE_BUSINESS_DAYS, END_NOTICE_DAYS, OVERDUE_PAUSE_DAYS, PAY_NOTICE_BUSINESS_DAYS, REVIEW_BUSINESS_DAYS } from "./lifecycle.ts";


/** How far an organization or one account can go in: open, suspended (reads only), or off (can't open it) */
export type AccessState = "open" | "suspended" | "off";

/** An organization's access as a whole. Off outranks a suspension */
export function accessOf(t: Pick<Tenant, "off" | "suspended" | "prospect">): AccessState {
  if (t.off) return "off";
  return suspensionOf(t) ? "suspended" : "open";
}

/** One account's own access, apart from its organization's */
export function memberAccessOf(m: Pick<Member, "off" | "suspended">): AccessState {
  return m.off ? "off" : m.suspended ? "suspended" : "open";
}

// How each access state reads in lists
export const ACCESS_LABEL: Record<AccessState, string> = { open: "Open", suspended: "Suspended", off: "Off" };

// What someone shut out reads when super leaves no note
const OFF_ORG = "This organization is turned off. Nothing in it is lost. Email hello@neon1.tech to ask about it.";
const OFF_ACCOUNT = "Your account is turned off in this organization. Nothing in it is lost. Email hello@neon1.tech to ask about it.";

/** What someone shut out reads: super's note, or the default */
export const offText = (o: Pick<TurnedOff, "note">, scope: "org" | "account") => o.note?.trim() || (scope === "org" ? OFF_ORG : OFF_ACCOUNT);


/** Tags as super typed them: trimmed, lowercased, spaces to hyphens, duplicates and invalid ones dropped */
export function cleanTags(raw: readonly string[]): string[] {
  const out: string[] = [];
  for (const r of raw) {
    const t = r.trim().toLowerCase().replace(/[\s_]+/g, "-").replace(/[^a-z0-9-]/g, "").replace(/^-+|-+$/g, "").slice(0, 24).replace(/-+$/, "");
    if (OrgTag.safeParse(t).success && !out.includes(t)) out.push(t);
  }
  return out.slice(0, 20);
}

/** An organization's kind in the Clients view */
export type ClientKind = "client" | "free" | "test";
export const kindOf = (t: Pick<Tenant, "test" | "prospect">): ClientKind => (t.test ? "test" : t.prospect ? "free" : "client");
export const KIND_LABEL: Record<ClientKind, string> = { client: "Client", free: "Free", test: "Test" };


// --- The 1NEON-wide pause ------------------------------------------------------

/** 1NEON reads only for everyone but neon1 while this is set (docs/clients.md "Pause 1NEON") */
export const Pause = z.object({
  at: isoDate,
  by: id,
  note: z.string().trim().max(400).optional(),
  until: isoDate.optional(),
});
export type Pause = z.infer<typeof Pause>;

// The pause banner's words when super leaves no note
const PAUSE_DEFAULT = "1NEON is read only for now. Nothing is lost, and everything opens again shortly.";
/** The banner's words */
export const pauseText = (p: Pick<Pause, "note">) => p.note?.trim() || PAUSE_DEFAULT;

/** Is a pause in force at `now`? One past its `until` has ended, even before the daily pass clears it */
export const pauseOn = (p: Pause | undefined, now = new Date().toISOString()): p is Pause => Boolean(p && (!p.until || p.until > now));

/** The public status the site, the sign-in page, and the admin console read (GET /status) */
export interface ServiceStatus {
  pause: { at: string; note: string; until?: string } | null;
  signup: "open" | "paused";
}


// --- Bulk actions -------------------------------------------------------------

// Compare incoming deadlines with the UTC timestamps used by the access routes
const accessEnd = isoDate.refine((s) => Number.isFinite(Date.parse(s))).transform((s) => new Date(s).toISOString());


// One action on up to 200 organizations at once
export const BulkAction = z.enum(["tag", "untag", "suspend", "off", "open"]);
export type BulkAction = z.infer<typeof BulkAction>;
export const BulkInput = z.object({
  ids: z.array(id).min(1).max(200),
  action: BulkAction,
  tags: z.array(z.string().max(40)).max(20).optional(),
  note: z.string().trim().max(400).optional(),
  until: accessEnd.optional(),
});
export type BulkInput = z.infer<typeof BulkInput>;
/** For one organization or account: off or suspended, with the banner's words and an end */
export const AccessInput = z.object({ note: z.string().trim().max(400).optional(), until: accessEnd.optional() });


// --- Rows ----------------------------------------------------------------------

/** One organization as the Clients list shows it (GET /clients) */
export interface ClientRow {
  id: string;
  slug: string;
  name: string;
  clientId: string;
  kind: ClientKind;
  tags: string[];
  // A showcase test organization, kept for good (model.ts standing)
  showcase?: boolean;
  access: AccessState;
  accessNote?: string;
  accessUntil?: string;
  createdAt: string;
  // Signed up free; became a client (the latest promotion in its activity)
  freeSince?: string;
  clientSince?: string;
  firstJoinedAt?: string;
  lastActive?: string;
  people: { userId: string; name: string; email: string; access: string; status: string; state: AccessState; invitedAt: string; joinedAt?: string; lastSeenAt?: string; until?: string }[];
  // The round counts: off track or past target, at risk, and waiting on neon1 (requests and asks)
  alerts: { red: number; amber: number; neon1: number };
  projects: number;
  kept: boolean;
  held: boolean;
}

/** One keyword match inside an organization, for the line under its name */
export interface ClientHit { id: string; where: string; text: string; href?: string }


// --- Timers ----------------------------------------------------------------------

/** Every clock the portal runs, its value in words, and where it is stated publicly. A stated timer changes only
 * with a new edition of that page, so Settings shows it locked with its source */
export interface Timer { id: string; group: "Free accounts" | "Clients" | "Decisions and requests" | "Agreement"; label: string; value: string; stated?: string }

// A list of day counts in words: "3, 7, and 14 days"
const days = (xs: readonly number[], unit = "days") => `${xs.length > 2 ? `${xs.slice(0, -1).join(", ")}, and ${xs.at(-1)}` : xs.join(" and ")} ${unit}`;

// Settings' timer list; keep each value in step with where it is stated
export const TIMERS: Timer[] = [
  { id: "free-checkins", group: "Free accounts", label: "Check-in emails after the last change", value: days(PROSPECT_NUDGE_DAYS), stated: "Privacy policy" },
  { id: "free-final", group: "Free accounts", label: "Final notice after the last change", value: `${PROSPECT_FINAL_DAYS} days`, stated: "Privacy policy" },
  { id: "free-delete", group: "Free accounts", label: "Deleted after the final notice", value: `${PROSPECT_GRACE_DAYS} days`, stated: "Privacy policy" },
  { id: "outline-tips", group: "Free accounts", label: "Outline tips after the last change", value: "3 and 7 days", stated: "1NEON FAQs" },
  { id: "inactive-notices", group: "Clients", label: "Inactivity reminders", value: days(INACTIVE_NOTICE_DAYS) },
  { id: "inactive-suspend", group: "Clients", label: "Suspended for inactivity", value: `${INACTIVE_DAYS} days`, stated: "1NEON FAQs" },
  { id: "inactive-gap", group: "Clients", label: "Least time from last reminder to suspension", value: `${INACTIVE_LAST_NOTICE_DAYS} days` },
  { id: "decision-reminders", group: "Decisions and requests", label: "Decision reminders", value: days(REMIND_BUSINESS_DAYS, "business days") },
  { id: "assessment-again", group: "Decisions and requests", label: "Ask for an assessment again after", value: `${ASSESSMENT_RESEND_DAYS} days` },
  { id: "call-again", group: "Decisions and requests", label: "Ask for a call again after", value: `${CALL_RESEND_DAYS} days` },
  { id: "price-check", group: "Decisions and requests", label: "Estimates rechecked after", value: `${PRICE_CHECK_DAYS} days, unless the proposal names a day` },
  { id: "review", group: "Agreement", label: "Review of handed-over work", value: `${REVIEW_BUSINESS_DAYS} business days`, stated: "Service agreement" },
  { id: "defects", group: "Agreement", label: "Defects fixed at no charge", value: `${DEFECT_DAYS} days`, stated: "Service agreement" },
  { id: "pay-notice", group: "Agreement", label: "Notice before pausing for an unpaid invoice", value: `${PAY_NOTICE_BUSINESS_DAYS} business days`, stated: "Service agreement" },
  { id: "overdue-pause", group: "Agreement", label: "Invoice overdue before work may pause", value: `${OVERDUE_PAUSE_DAYS} days`, stated: "Service agreement" },
  { id: "delay-pause", group: "Agreement", label: "Client delay before work pauses", value: `${DELAY_PAUSE_BUSINESS_DAYS} business days`, stated: "Service agreement" },
  { id: "delay-end", group: "Agreement", label: "Client delay before either side may end", value: `${DELAY_END_DAYS} days`, stated: "Service agreement" },
  { id: "end-notice", group: "Agreement", label: "Notice to end the agreement", value: `${END_NOTICE_DAYS} days`, stated: "Service agreement" },
];
