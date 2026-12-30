// apps/web/src/lib/prospect.ts - What the web app needs to know about prospects: whether to limit what
// a person sees, how an organization's prospect state reads on the operator's list, and the plain
// words for it. The rules themselves live in packages/domain/src/prospect.ts, shared with the API.


// Straight from schema-free domain modules, not the package barrel, so the first download carries no Zod (vite.config.ts)
import type { Tenant } from "@1neon/domain";
import { listWords } from "@1neon/domain/src/outline.ts";
import { isProspect, isSuspended, PROSPECT_LIMITS } from "@1neon/domain/src/prospect.ts";


/** The same link neon1.tech uses for "Book a call" */
export const BOOK_A_CALL = "https://calendly.com/book-neon1/initial";


/** Why "Request a first read" is off, in the words shown beside it; undefined when nothing stops it. A note that has a problem
 * says so under its own box, so this only points there */
export function askBlocker(o: { chosen: number; several: boolean; note: string; noteProblem?: string }): string | undefined {
  const noNote = !o.note.trim();
  if (noNote && o.chosen === 0 && o.several) return "Add a note and choose a project to enable this.";
  if (noNote) return "Add a note to enable this.";
  if (o.noteProblem) return "Fix the note to enable this.";
  if (o.chosen === 0) return "Choose a project to enable this.";
  return undefined;
}


/** The line above Request a first read: the projects with any of their outline written, or that none has */
export function outlineClosing(projects: { key: string; outline: { have: readonly unknown[] } }[]): string {
  const begun = projects.filter((p) => p.outline.have.length > 0);
  if (begun.length) return `You've started the outline for ${listWords(begun.map((p) => p.key))}. Request the first read when you're ready.`;
  return `${listWords(projects.map((p) => p.key))} ${projects.length === 1 ? "has" : "have"} no outline yet. You can still request a first read.`;
}

/** Where a free account's project stands with its assessment: still to outline and ask for, asked for and
 * not yet sent, sent, or past asking (it has options, or the work has moved on) */
export function assessmentAt(o: { key: string; first: boolean; options: boolean; projects?: { key: string; sentAt?: string }[]; saved?: string[] }): "outline" | "requested" | "sent" | "past" {
  if (o.options) return "past";
  if (o.projects?.find((p) => p.key === o.key)?.sentAt) return "sent";
  if (o.saved?.includes(o.key)) return "requested";
  return o.first ? "outline" : "past";
}


/** What a free account's file area holds, in one line: the same numbers the API refuses at (PROSPECT_LIMITS) */
export function fileLimitsLine(): string {
  const mb = (bytes: number) => bytes / 1024 / 1024;
  return `Up to ${PROSPECT_LIMITS.files} files, ${mb(PROSPECT_LIMITS.fileBytes)} MB each and ${mb(PROSPECT_LIMITS.totalBytes)} MB in all.`;
}


/** Is this person limited as a prospect here? neon1 acting inside a prospect organization never is,
 * which is also what the API does, so nothing is hidden that would have worked */
export function limitedProspect(org: Pick<Tenant, "prospect"> | undefined, operator: boolean) {
  return !operator && isProspect(org);
}


/** Is this person limited everywhere? True when they aren't neon1 and every organization they belong
 * to (all known) is a prospect's; used for account-level things such as Neo and texts */
export function prospectEverywhere(orgs: (Pick<Tenant, "prospect"> | undefined)[], operator: boolean) {
  return !operator && orgs.length > 0 && orgs.every((o) => isProspect(o));
}


/** Where a prospect stands, for the operator's list */
export type ProspectState = "deleting" | "suspended" | "kept" | "final" | "checked" | "active";
/** In this order: suspended is what the person sees, kept means no reminders or deletion, then the
 * quiet-prospect emails (the final notice, then check-ins), which a real change by them clears */
export function prospectState(p: NonNullable<Tenant["prospect"]>): ProspectState {
  if (p.deletingAt) return "deleting";
  if (isSuspended({ prospect: p })) return "suspended";
  if (p.heldAt) return "kept";
  if (p.warnedAt) return "final";
  if (p.notices) return "checked";
  return "active";
}
/** The state in words; check-ins say how many */
export function stateLabel(p: NonNullable<Tenant["prospect"]>) {
  const s = prospectState(p);
  if (s === "checked") return p.notices === 1 ? "Checked in once" : `Checked in ${p.notices} times`;
  return { deleting: "Being deleted", suspended: "Suspended", kept: "Kept", final: "Final notice sent", active: "Active" }[s];
}


/** One row of GET /prospects */
export interface ProspectRow {
  linkedin?: string;
  id: string;
  slug: string;
  name: string;
  clientId: string;
  // Where they're based and their website or public page, as given at sign-up
  place?: string;
  link?: string;
  prospect: NonNullable<Tenant["prospect"]>;
  people: { name: string; email: string }[];
  projects: number;
  // Files and their bytes as the quota counts them, trashed projects included
  files: number;
  bytes?: number;
  lastActive?: string;
  // When the clock deletes it if nothing changes; none while kept, suspended, or being deleted
  deleteOn?: string;
}


/** GET /prospects */
export interface ProspectsResponse {
  prospects: ProspectRow[];
  // open: sign-up is on right now; configured: the server allows it at all; paused: neon1 paused it
  signup: { open: boolean; configured: boolean; paused: boolean; pending: number };
}
