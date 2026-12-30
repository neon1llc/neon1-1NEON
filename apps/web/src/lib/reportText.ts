// apps/web/src/lib/reportText.ts - The words a status report and a closeout record share between their printed sheet and their Word file:
// how many things wait on the client, how far a date is, and the one closing line that names the parts with nothing in them.

import type { Closeout } from "./closeout.ts";
import type { StatusReport } from "./statusReport.ts";
import { withUnit } from "./withunit.ts";


/** "A", "A or B", "A, B, or C" */
export const orList = (words: string[]) => (words.length < 3 ? words.join(" or ") : `${words.slice(0, -1).join(", ")}, or ${words.at(-1)}`);

/** Whole days from one date-only day to another, signed */
export const daysFrom = (from: string, to: string) => Math.round((Date.parse(`${to.slice(0, 10)}T00:00:00Z`) - Date.parse(`${from.slice(0, 10)}T00:00:00Z`)) / 86_400_000);

/** "20 days left", "1 day over", "due today" */
export const distance = (days: number) => (days === 0 ? "due today" : `${Math.abs(days)} ${Math.abs(days) === 1 ? "day" : "days"} ${days > 0 ? "left" : "over"}`);

/** A stamp's day as the reader's other screens date it; a date alone never shifts */
export const readerDate = (iso: string, month: "short" | "long" = "short") => new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso).toLocaleDateString("en-US", { month, day: "numeric", year: "numeric", timeZone: iso.length === 10 ? "UTC" : undefined });

/** The report's first figure: health while the work runs, and when it stopped once it's closed or ended */
export function standingOf({ over, health }: Pick<StatusReport, "over" | "health">, date: (iso: string) => string) {
  return over
    ? { label: over.word, value: date(over.at), note: "" }
    : { label: "Health", value: health.value, note: `${health.assessedBy}${health.assessedAt ? `, ${date(health.assessedAt)}` : ""}` };
}

/** The head over finished work, naming the window it covers */
export const doneHead = (report: Pick<StatusReport, "latestUpdate">) => (report.latestUpdate ? "Done since the last update" : "Done in the last 7 days");

/** How many things the client has to do, from a report's needs */
export const waitingCount = (needs: StatusReport["needs"]) => needs.options.length + needs.files.length + needs.signoffs.length + needs.changes.length + needs.purchases.length + needs.invoices.length;

/** Said when no formal ask is open. Tasks the reader's own people hold may still be late, and are listed under their own heads */
export const nothingAsked = "No approvals, files, or payments are waiting on you.";

/** A blocked item's date: "Was due" once it has passed, so late work isn't read as on time */
export const dueWords = (row: { dueDate?: string }, today: string, say: (iso: string) => string | undefined) => (row.dueDate ? `${row.dueDate.slice(0, 10) < today ? "Was due " : ""}${say(row.dueDate)}` : undefined);

/** The status report's closing line, naming the empty parts together; undefined when none is empty */
export function statusClosing(report: StatusReport) {
  const empty = [!report.blocked.length && "blocked work", !report.changes.length && "open changes", !report.risks.length && "open risks"].filter((x): x is string => Boolean(x));
  return empty.length ? `No ${orList(empty)}.` : undefined;
}

/** The closeout record's closing line, naming the empty parts together */
export function closeoutClosing(record: Closeout) {
  const empty = [!record.decisions.length && "approved option", !record.changes.length && "approved changes", !record.open.length && "open work", !record.carePlanned && "care plan", !record.files.length && "files", !record.measures.length && "measures"].filter((x): x is string => Boolean(x));
  return empty.length ? `No ${orList(empty)}.` : undefined;
}

/** A dollar amount in whole cents, as "$1,234.50" */
export const usd = (cents: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);

/** A number stays with the word before it ("part 2:" never breaks between them) */
export const bindNumbers = (text: string) => text.replace(/(\S) (?=\d)/g, "$1\u00a0");

/** A measure's number in its unit, or a dash */
export const figure = (n: number | undefined, unit: string) => withUnit(n, unit) ?? "\u2014";

/** A heading set in front of its answer on one line: it ends in a colon unless it already ends a sentence */
export const runIn = (title: string) => (/[.:?!]$/.test(title.trim()) ? title.trim() : `${title.trim()}:`);

/** Agreed changes the price can't count yet, because their cost is written in words */
export const unpricedLine = (n: number) => (n === 1 ? "1 change without a set amount isn't included" : `${n} changes without a set amount aren't included`);
