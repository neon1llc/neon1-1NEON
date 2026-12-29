// packages/domain/src/archive.ts - Archive before purge: super's Delete and Reset on any organization
// (routes/archive.ts). Delete archives the whole organization: it is hidden, its people are shut out, and
// super can restore it until its purge date. Reset clears the organization's work now but keeps what it
// cleared in an archive for the same days, so a reset can be undone. A legal hold stops every purge.
//
// The days follow what neon1 promises: erasure within one month of a client's request (GDPR Art. 12(3)),
// so a real organization's archive lasts 0-30 days; a test organization's lasts up to 90. Signed, billed,
// and paid records still go to the locked store for seven years when a purge removes them.

import { z } from "zod";
import type { Tenant } from "./model.ts";

/** Days an archive lasts unless super picks otherwise */
export const ARCHIVE_DEFAULT_DAYS = 14;
/** The most days a real organization's archive may last: erasure is due within a month of the request */
export const ARCHIVE_MAX_DAYS = 30;
/** The most days a test organization's archive may last */
export const ARCHIVE_MAX_TEST_DAYS = 90;

/** The most days this organization's archive may last */
export const archiveMaxDays = (t: Pick<Tenant, "test">) => (t.test ? ARCHIVE_MAX_TEST_DAYS : ARCHIVE_MAX_DAYS);

/** What a reset keeps. Nothing kept is "everything": the organization's name, client ID, agreements, and
 * choices always stay, and so do its audit trail and access log unless it is a test organization */
export const ResetKeep = z.object({
  // Its people and their own views
  people: z.boolean().default(false),
  // Its workflows, lanes, scheme, and blueprints
  settings: z.boolean().default(false),
  // Its shared files (Files, outside any project)
  files: z.boolean().default(false),
});
export type ResetKeep = z.infer<typeof ResetKeep>;

/** The words for what a reset keeps, for receipts and the activity trail */
export function keepText(keep: ResetKeep): string {
  const kept = [keep.people && "people", keep.settings && "settings and workflows", keep.files && "shared files"].filter(Boolean) as string[];
  return kept.length ? `kept ${kept.join(", ")}` : "everything";
}

/** Super's request to archive: who asked and when, the days, and for a real organization's reset, the
 * written request it rests on */
export const ArchiveInput = z.object({
  // The organization's name, typed to confirm
  confirm: z.string().max(80),
  // Who asked, and when; required for a real organization
  request: z.string().trim().max(400).optional(),
  days: z.number().int().min(0).max(ARCHIVE_MAX_TEST_DAYS).default(ARCHIVE_DEFAULT_DAYS),
});
export const ResetInput = ArchiveInput.extend({ resume: z.string().max(40).optional(), keep: ResetKeep.default({ people: false, settings: false, files: false }) });

/** One archive, as super's list shows it */
export interface ArchiveSummary {
  /** A reset that stopped partway: its organization takes no writes until it is run again */
  unfinished?: boolean;
  tenantId: string;
  stamp: string;
  name: string;
  clientId: string;
  kind: "delete" | "reset";
  at: string;
  by: string;
  purgeOn: string;
  request?: string;
  keep?: ResetKeep;
  rows: number;
  files: number;
  test: boolean;
  held: boolean;
}

/** When an archive made at `at` for `days` is purged */
export const purgeOnOf = (at: string, days: number) => new Date(Date.parse(at) + days * 86_400_000).toISOString();
