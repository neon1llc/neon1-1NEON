// packages/domain/src/prospect.ts - Prospects: organizations that signed themselves up from the site
// and aren't clients yet. Distrust before trust: a prospect's own people get a short allowlist of
// changes and small quotas until neon1 promotes the organization. neon1 acting inside a prospect
// organization is never limited by these rules. Shared by the API (enforcement) and the web app (hiding
// what would be refused), and tested in prospect.test.ts.


import { afterPauses, type PauseSpan } from "./pause-spans.ts";
import type { Tenant } from "./model.ts";
import { DESCRIBES, type Describes } from "./forms.ts";


/** The portal terms edition shown at sign-up and recorded with it: the terms' "Last updated" date.
 * Change it whenever the terms in apps/web/src/legal change */
export const PORTAL_TERMS_EDITION = "2026-12-28";


/** "How did you find us?" on the sign-up form: optional, one answer. Ordered by where people most
 * likely come from (search and LinkedIn first), then the rest, with "other" last. Stored on the prospect
 * and shown only to neon1 */
export const FOUND_VIA = {
  google: "Google search",
  linkedin: "LinkedIn",
  referral: "A referral or word of mouth",
  maps: "Google Maps or Business Profile",
  github: "GitHub",
  upwork: "Upwork",
  blog: "The neon1 blog",
  ai: "An AI assistant",
  other: "Somewhere else",
} as const;
export type FoundVia = keyof typeof FOUND_VIA;


/** How a prospect found neon1, in words: the list's label, or their own words for "Somewhere else" */
export function foundLabel(p: { found?: string; foundOther?: string }): string {
  if (p.found === "other" && p.foundOther) return p.foundOther;
  return FOUND_VIA[p.found as FoundVia] ?? p.found ?? "";
}

/** Who a prospect said they are, in words: the list's label, or their own words for "Something else" */
export function describesLabel(p: { kind?: string; kindOther?: string }): string {
  if (p.kind === "other" && p.kindOther) return p.kindOther;
  return DESCRIBES[p.kind as Describes] ?? p.kind ?? "";
}
export const FOUND_KEYS = Object.keys(FOUND_VIA) as [FoundVia, ...FoundVia[]];


/** The limits on a prospect organization's own people */
export const PROSPECT_LIMITS = {
  // Live projects (trashed ones don't count)
  projects: 3,
  // People who edit: the one who signed up and two more editors (Pradeep, 2026-12-18)
  people: 3,
  // Viewers, who only read, on top of those three (Pradeep, 2026-12-22): the person who approves the spend can follow along
  viewers: 5,
  // Items in one project, of any kind
  itemsPerProject: 50,
  // Files across the organization, each file's size, and the total
  files: 10,
  fileBytes: 25 * 1024 * 1024,
  totalBytes: 50 * 1024 * 1024,
} as const;


/** Why a free account's people wouldn't fit after a change, or undefined when they do. `before` and `after`
 * are its active people other than neon1. Only a seat the change fills more is refused, so a change that
 * frees one, or leaves the counts as they were, always goes through */
export function prospectSeatsRefusal(before: readonly { access: string }[], after: readonly { access: string }[]): string | undefined {
  const count = (l: readonly { access: string }[]) => ({ editors: l.filter((m) => m.access !== "viewer").length, viewers: l.filter((m) => m.access === "viewer").length });
  const was = count(before), now = count(after);
  if (now.editors > PROSPECT_LIMITS.people && now.editors > was.editors) return `A free account has room for ${PROSPECT_LIMITS.people} people who edit, you included. Add them as viewers, or deactivate someone to make room.`;
  if (now.viewers > PROSPECT_LIMITS.viewers && now.viewers > was.viewers) return `A free account has room for ${PROSPECT_LIMITS.viewers} viewers. Deactivate one to make room.`;
  return undefined;
}


/**
 * Quiet prospects (Pradeep, 2026-11-15): the clock counts days since the prospect's people last made a
 * real change (a project, item, comment, file, or event; signing in alone doesn't count). Friendly
 * check-ins go out at each PROSPECT_NUDGE_DAYS, a final notice at PROSPECT_FINAL_DAYS, and the
 * organization and its files are deleted PROSPECT_GRACE_DAYS after the final notice. Any real change
 * starts the clock again, and neon1 can hold a prospect it's talking to elsewhere. Clients are never deleted
 */
export const PROSPECT_NUDGE_DAYS = [7, 14] as const;
export const PROSPECT_FINAL_DAYS = 21;
export const PROSPECT_GRACE_DAYS = 9;


/** The day a quiet free account's clock counts from: its last real change, unless "Keep it 30 more
 * days" pushed the expiry further out. Keeping it (Pradeep, 2026-11-16) adds 30 days to the date
 * already shown, so pressing it early never loses days; `keptUntil` is that new date, and the clock
 * runs as if the last change were PROSPECT_FINAL_DAYS + PROSPECT_GRACE_DAYS before it */
export function prospectClock(lastActive: string, keptUntil?: string): string {
  if (!keptUntil) return lastActive;
  const day = 24 * 60 * 60 * 1000;
  const fromKeep = new Date(Date.parse(keptUntil) - (PROSPECT_FINAL_DAYS + PROSPECT_GRACE_DAYS) * day).toISOString();
  return fromKeep > lastActive ? fromKeep : lastActive;
}


/** An extension already includes pauses before Keep. Count every pause since then, even when
 * the extended clock starts in the future. Later activity can still give the account more time */
export function quietClock(p: NonNullable<Tenant["prospect"]>, last: string, pauses: PauseSpan[], now: string): string {
  const active = afterPauses(pauses, last, now);
  if (!p.keptUntil || p.keptUntil === NEVER_QUIET) return prospectClock(active, p.keptUntil);
  const kept = prospectClock(p.since, p.keptUntil);
  const extended = afterPauses(pauses, kept, now, p.keptAt ?? kept);
  return extended > active ? extended : active;
}


/** A keep date so far off that no quiet clock reaches it, v0.29.1's included: it knows neither a downgraded client nor a legal hold */
export const NEVER_QUIET = "9999-01-01T00:00:00.000Z";


/** The day a quiet free account is deleted if nothing changes: PROSPECT_GRACE_DAYS after the final
 * notice once it's gone out, else PROSPECT_FINAL_DAYS + PROSPECT_GRACE_DAYS (30) after the clock's
 * start (prospectClock) */
export function prospectDeleteOn(clock: string, warnedAt?: string): string {
  const day = 24 * 60 * 60 * 1000;
  const from = warnedAt ? Date.parse(warnedAt) + PROSPECT_GRACE_DAYS * day : Date.parse(clock) + (PROSPECT_FINAL_DAYS + PROSPECT_GRACE_DAYS) * day;
  return new Date(from).toISOString();
}


/** "Keep it 30 more days": the new expiry, 30 days past the one shown now (never earlier than 30
 * days from `at`, in case the shown date has already slipped past) */
export function prospectKeepUntil(currentDeleteOn: string, at: Date): string {
  const day = 24 * 60 * 60 * 1000;
  const keep = (PROSPECT_FINAL_DAYS + PROSPECT_GRACE_DAYS) * day;
  return new Date(Math.max(Date.parse(currentDeleteOn), at.getTime()) + keep).toISOString();
}


/**
 * Is a quiet free account due for deletion right now? Every condition the daily pass decided on,
 * checked again on the organization as it is now, so a hold, a suspension, a keep, or a change that
 * landed after the pass read it stops the deletion. Suspended accounts are never deleted by the
 * clock (Pradeep, 2026-11-16): they wait on neon1's review list until it resumes or deletes them
 */
export function quietDeletionDue(p: NonNullable<Tenant["prospect"]>, lastActive: string, at: Date, pauses: PauseSpan[] = []): boolean {
  // A downgraded client is never deleted: the inactivity clock (suspension.ts) covers it instead
  if (p.heldAt || p.suspendedAt || p.deletingAt || p.fromClient) return false;
  // A real change after the last email restarts the emails, so it can't be due
  if (p.noticeAt && lastActive > p.noticeAt) return false;
  const day = 24 * 60 * 60 * 1000;
  const moved = (since: string) => afterPauses(pauses, since, at.toISOString());
  const clock = quietClock(p, lastActive, pauses, at.toISOString());
  const step = quietStep((at.getTime() - Date.parse(clock)) / day, p.notices ?? 0, p.warnedAt ? (at.getTime() - Date.parse(moved(p.warnedAt))) / day : undefined);
  return step === "delete";
}


/** Which quiet-prospect email is due, given quiet days and how many have gone out (`sent`):
 * a check-in, the final notice, deletion, or nothing yet */
export function quietStep(quietDays: number, sent: number, finalAgeDays?: number): "nudge" | "final" | "delete" | undefined {
  if (finalAgeDays !== undefined) return finalAgeDays >= PROSPECT_GRACE_DAYS ? "delete" : undefined;
  if (quietDays >= PROSPECT_FINAL_DAYS) return "final";
  const due = PROSPECT_NUDGE_DAYS.filter((d) => quietDays >= d).length;
  return due > sent ? "nudge" : undefined;
}


/** The kinds of file a prospect may upload: documents and pictures, never programs or archives.
 * Each entry pairs the declared type with the extensions that may carry it; both must agree */
export const PROSPECT_FILE_TYPES: Record<string, readonly string[]> = {
  "application/pdf": ["pdf"],
  "image/png": ["png"],
  "image/jpeg": ["jpg", "jpeg"],
  "image/gif": ["gif"],
  "image/webp": ["webp"],
  "image/heic": ["heic"],
  "text/plain": ["txt"],
  // A page saved to Files is Markdown (apps/web Write.tsx): plain text, shown as text
  "text/markdown": ["md"],
  "text/csv": ["csv"],
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": ["docx"],
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": ["xlsx"],
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": ["pptx"],
};


/** The extensions a prospect may upload, for the file picker's accept list */
export const PROSPECT_ACCEPT = Object.values(PROSPECT_FILE_TYPES).flat().map((e) => `.${e}`).join(",");


/** May a prospect upload a file with this name and declared type? */
export function prospectFileAllowed(name: string, contentType: string): boolean {
  const ext = /\.([A-Za-z0-9]+)$/.exec(name)?.[1]?.toLowerCase();
  const allowed = PROSPECT_FILE_TYPES[contentType.trim().toLowerCase()];
  return Boolean(ext && allowed?.includes(ext));
}


/** Is this organization a prospect (signed itself up, not yet promoted)? */
export const isProspect = (t: Pick<Tenant, "prospect"> | undefined) => Boolean(t?.prospect);

/** Is this prospect organization suspended, or being deleted? Its members are refused everything */
export const isSuspended = (t: Pick<Tenant, "prospect"> | undefined) => Boolean(t?.prospect?.suspendedAt || t?.prospect?.deletingAt);


// The changes a prospect's own people may make, by method and path under /t/:tid. Anything not listed
// is refused: settings, proposals, quotes, invoices, and payments
const ALLOWED: [method: string, path: RegExp][] = [
  // Where they're based and their link, which sign-up asked for
  ["PUT", /^\/profile$/],
  // Ask Trin, with a smaller monthly cap of its own (routes/trin.ts)
  ["POST", /^\/trin$/],
  // Two more editors and up to five viewers (routes/members.ts holds the counts and the access)
  ["POST", /^\/members\/invite$/],
  ["POST", /^\/members\/[^/]+\/resend$/],
  ["PATCH", /^\/members\/[^/]+$/],
  ["POST", /^\/projects$/],
  ["PATCH", /^\/projects\/[^/]+$/],
  ["DELETE", /^\/projects\/[^/]+$/],
  ["POST", /^\/projects\/[^/]+\/move$/],
  // neon1's service agreement, which approving an option needs; options still come only from neon1
  ["POST", /^\/agreement\/sign$/],
  ["PUT", /^\/agreement\/choices$/],
  // Recording its own yes: approving an option, agreeing to a purchase, initials on a change, and accepting a handover step or the whole handover.
  // Each still asks the decision maker (the free admin, when none is named) to confirm it's them
  ["POST", /^\/projects\/[^/]+\/items\/[^/]+\/approve$/],
  ["POST", /^\/projects\/[^/]+\/items\/[^/]+\/agree$/],
  ["POST", /^\/projects\/[^/]+\/items\/[^/]+\/approve-change$/],
  ["POST", /^\/projects\/[^/]+\/items\/[^/]+\/accept$/],
  ["POST", /^\/projects\/[^/]+\/handover\/accept$/],
  ["POST", /^\/projects\/[^/]+\/items$/],
  ["PATCH", /^\/projects\/[^/]+\/items\/[^/]+$/],
  ["DELETE", /^\/projects\/[^/]+\/items\/[^/]+$/],
  ["POST", /^\/projects\/[^/]+\/items\/[^/]+\/comments$/],
  ["DELETE", /^\/projects\/[^/]+\/items\/[^/]+\/comments\/[^/]+$/],
  // A project's Page, which a free account opens like any other view, saves too
  ["POST", /^\/projects\/[^/]+\/pages$/],
  ["POST", /^\/projects\/[^/]+\/pages\/[^/]+\/sync$/],
  ["POST", /^\/projects\/[^/]+\/edits$/],
  ["DELETE", /^\/projects\/[^/]+\/edits\/[^/]+$/],
  ["POST", /^\/events$/],
  ["PATCH", /^\/events\/[^/]+$/],
  ["DELETE", /^\/events\/[^/]+$/],
  ["POST", /^\/docs$/],
  ["POST", /^\/docs\/[^/]+\/done$/],
  ["DELETE", /^\/docs\/[^/]+$/],
  ["POST", /^\/notifications\/(read-all|[^/]+\/read)$/],
  // The organization's chat with neon1: writing, and editing one's own message
  ["POST", /^\/chat$/],
  ["PATCH", /^\/chat\/[^/]+$/],
  ["POST", /^\/chat\/[^/]+\/report$/],
  // Asking neon1 for an assessment or a call: the point of a free account
  ["POST", /^\/requests$/],
  ["PUT", /^\/requests\/assessment$/],
  ["DELETE", /^\/requests\/assessment$/],
  // Keeping a quiet account 30 more days, once (routes/prospects.ts)
  ["POST", /^\/keep$/],
  // Asking super to lift a suspension (routes/suspensions.ts)
  ["POST", /^\/recommission$/],
];


/**
 * May a prospect's own person make this request? `rest` is the path after /t/:tid ("" for the
 * organization itself). Reads are always allowed; changes only when listed above
 */
export function prospectMay(method: string, rest: string): boolean {
  const m = method.toUpperCase();
  if (m === "GET" || m === "HEAD") return true;
  // Trailing slashes trimmed by index: a /+$ regex is quadratic on a long run of slashes
  let end = rest.length;
  while (end > 0 && rest[end - 1] === "/") end--;
  const path = rest.slice(0, end);
  return ALLOWED.some(([am, re]) => am === m && re.test(path));
}


/** The prospect number's form: NP-0001 */
export function formatProspectId(n: number): string {
  return `NP-${String(n).padStart(4, "0")}`;
}
