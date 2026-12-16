// apps/web/src/lib/reportText.ts - The words a status report and a closeout record share between their printed sheet and their Word file:
// how many things wait on the client, how far a date is, and the one closing line that names the parts with nothing in them.

import type { Closeout } from "./closeout.ts";
import type { StatusReport } from "./statusReport.ts";


/** "A", "A or B", "A, B, or C" */
export const orList = (words: string[]) => (words.length < 3 ? words.join(" or ") : `${words.slice(0, -1).join(", ")}, or ${words.at(-1)}`);

/** Whole days from one date-only day to another, signed */
export const daysFrom = (from: string, to: string) => Math.round((Date.parse(`${to.slice(0, 10)}T00:00:00Z`) - Date.parse(`${from.slice(0, 10)}T00:00:00Z`)) / 86_400_000);

/** "20 days left", "1 day over", "due today" */
export const distance = (days: number) => (days === 0 ? "due today" : `${Math.abs(days)} ${Math.abs(days) === 1 ? "day" : "days"} ${days > 0 ? "left" : "over"}`);

/** How many things the client has to do, from a report's needs */
export const waitingCount = (needs: StatusReport["needs"]) => needs.options.length + needs.files.length + needs.signoffs.length + needs.changes.length + needs.purchases.length + needs.invoices.length;

/** The status report's closing line, naming the empty parts together; undefined when none is empty */
export function statusClosing(report: StatusReport) {
  const empty = [!report.blocked.length && "blocked work", !report.changes.length && "open changes", !report.risks.length && "open risks"].filter((x): x is string => Boolean(x));
  return empty.length ? `No ${orList(empty)}.` : undefined;
}

/** The closeout record's closing line, naming the empty parts together */
export function closeoutClosing(record: Closeout) {
  const empty = [!record.decisions.length && "approved option", !record.changes.length && "approved changes", !record.open.length && "open work", !record.care.length && "care plan", !record.files.length && "files", !record.measures.length && "measures"].filter((x): x is string => Boolean(x));
  return empty.length ? `No ${orList(empty)}.` : undefined;
}

/** A dollar amount in whole cents, as "$1,234.50" */
export const usd = (cents: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(cents / 100);

/** A number stays with the word before it ("part 2:" never breaks between them) */
export const bindNumbers = (text: string) => text.replace(/(\S) (?=\d)/g, "$1\u00a0");

/** A value and its unit: "1 hour", "5 hours", "30 calls"; a plain plural unit loses its s when the value is exactly 1 */
export const withUnit = (n: number | undefined, unit: string) => (n === undefined ? "\u2014" : `${n}${unit ? ` ${n === 1 && /^[a-z]{2,}s$/i.test(unit) ? unit.slice(0, -1) : unit}` : ""}`);

/** A heading set in front of its answer on one line: it ends in a colon unless it already ends a sentence */
export const runIn = (title: string) => (/[.:?!]$/.test(title.trim()) ? title.trim() : `${title.trim()}:`);
