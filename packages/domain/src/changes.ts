// packages/domain/src/changes.ts - Plain-words descriptions of what an edit changed, for the activity
// record: every update says exactly what moved ("health At risk → On track"), never just "Updated".
// The API writes them into each audit event's summary and details; the web app shows the details.


import { invoiceTotal, lineCents, type InvoiceFields, type InvoiceLine } from "./billing.ts";
import type { Item, Project } from "./model.ts";


/** Looks up a person's name by user id (members' names, or their email) */
export type NameOf = (userId: string) => string;


// Words people read, for the stored values
const HEALTH: Record<string, string> = { on_track: "On track", at_risk: "At risk", off_track: "Off track", not_started: "Not assessed" };
const STATUS: Record<string, string> = { backlog: "Backlog", cancelled: "Cancelled", open: "To do", doing: "Doing", blocked: "Blocked", done: "Done", draft: "Draft", proposed: "Proposed", declined: "Declined", approved: "Approved" };
const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];


/** A calendar date (YYYY-MM-DD) as "Nov 3, 2026"; anything else as given */
export function dayWords(d: string | undefined | null): string {
  if (!d) return "none";
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d);
  return m ? `${MONTHS[Number(m[2]) - 1]} ${Number(m[3])}, ${m[1]}` : d;
}


// A short quote of free text: whole when short, cut at a word when long
function quote(s: string, n = 48): string {
  const t = s.replace(/\s+/g, " ").trim();
  if (!t) return "blank";
  return `"${t.length > n ? `${t.slice(0, n).replace(/\s+\S*$/, "")}…` : t}"`;
}


// camelCase and snake_case field names as words: "costScore" → "cost score"
function words(key: string): string {
  return key.replace(/_/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();
}


// One value of a kind-specific field, in words
function value(v: unknown): string {
  if (v === undefined || v === null || v === "") return "none";
  if (typeof v === "boolean") return v ? "yes" : "no";
  if (typeof v === "number") return String(v);
  if (typeof v === "string" && /^[a-z0-9]{18,}$/.test(v)) return "a linked item";
  if (typeof v === "string") return /^\d{4}-\d{2}-\d{2}$/.test(v) ? dayWords(v) : quote(v, 40);
  if (Array.isArray(v)) return `${v.length} ${v.length === 1 ? "entry" : "entries"}`;
  return "set";
}


/** What changed on a project, one line each; empty when nothing did */
export function projectChanges(before: Project, after: Project, nameOf: NameOf): string[] {
  const out: string[] = [];
  if (before.name !== after.name) out.push(`name ${quote(before.name)} → ${quote(after.name)}`);
  if ((before.summary ?? "") !== (after.summary ?? "")) out.push(after.summary ? `summary now ${quote(after.summary, 80)}` : "summary cleared");
  if ((before.outcome ?? "") !== (after.outcome ?? "")) out.push(after.outcome ? `outcome now ${quote(after.outcome, 80)}` : "outcome cleared");
  if (before.health !== after.health) out.push(`health ${HEALTH[before.health] ?? before.health} → ${HEALTH[after.health] ?? after.health}`);
  if ((before.targetDate ?? "") !== (after.targetDate ?? "")) out.push(after.targetDate ? `target date ${dayWords(before.targetDate)} → ${dayWords(after.targetDate)}` : `target date ${dayWords(before.targetDate)} cleared`);
  if (before.archived !== after.archived) out.push(after.archived ? "archived" : "unarchived");
  const FLAG = { pii: "personal data", phi: "health data", payment: "payment data" } as const;
  const flagged = (list: readonly string[]) => list.map((f) => FLAG[f as keyof typeof FLAG] ?? f).join(", ") || "none";
  const flagsWas = [...(before.flags ?? [])].sort(), flagsNow = [...(after.flags ?? [])].sort();
  if (flagsWas.join() !== flagsNow.join()) out.push(`sensitive data ${flagged(flagsWas)} → ${flagged(flagsNow)}`);
  if ((before.flow ?? "") !== (after.flow ?? "")) out.push(`workflow ${before.flow ?? "default"} → ${after.flow ?? "default"}${before.stageId !== after.stageId ? ", so it moved to the matching lane" : ""}`);
  if ((before.workflow ?? "neon") !== (after.workflow ?? "neon")) out.push(after.workflow === "bench" ? "now runs as a Workbench" : "now runs on NEON's phases");
  if (after.lens && before.lens !== after.lens) out.push(`opens on ${({ page: "the page", updates: "the updates", board: "the board", timeline: "the timeline", work: "the work", plan: "the plan", steps: "the steps" } as const)[after.lens]}`);
  // People: who joined, who left, and whose role changed (decision makers have their own event)
  const was = new Map(before.people.map((p) => [p.userId, p.role]));
  const now = new Map(after.people.map((p) => [p.userId, p.role]));
  const dm = "decision_maker";
  for (const [id, role] of now) {
    if (!was.has(id)) { if (role !== dm) out.push(`added ${nameOf(id)} as ${words(role)}`); }
    else if (was.get(id) !== role && role !== dm && was.get(id) !== dm) out.push(`${nameOf(id)} now ${words(role)}`);
  }
  for (const [id, role] of was) if (!now.has(id) && role !== dm) out.push(`removed ${nameOf(id)}`);
  return out;
}


/** What changed on an item, one line each; empty when nothing did */
export function itemChanges(before: Item, after: Item, nameOf: NameOf): string[] {
  const out: string[] = [];
  if (before.title !== after.title) out.push(`renamed ${quote(before.title)} → ${quote(after.title)}`);
  if (before.status !== after.status) out.push(`status ${STATUS[before.status] ?? before.status} → ${STATUS[after.status] ?? after.status}`);
  if ((before.assigneeId ?? "") !== (after.assigneeId ?? "")) out.push(after.assigneeId ? `assigned to ${nameOf(after.assigneeId)}${before.assigneeId ? ` (was ${nameOf(before.assigneeId)})` : ""}` : `unassigned from ${nameOf(before.assigneeId!)}`);
  if ((before.requestedBy ?? "") !== (after.requestedBy ?? "")) out.push(after.requestedBy ? `asked by ${nameOf(after.requestedBy)}` : "who asked cleared");
  if ((before.dueDate ?? "") !== (after.dueDate ?? "")) out.push(after.dueDate ? `due ${dayWords(before.dueDate)} → ${dayWords(after.dueDate)}` : `due date ${dayWords(before.dueDate)} cleared`);
  if ((before.priority ?? "none") !== (after.priority ?? "none")) out.push(`priority ${before.priority ?? "none"} → ${after.priority ?? "none"}`);
  if ((before.startDate ?? "") !== (after.startDate ?? "")) out.push(after.startDate ? `starts ${dayWords(after.startDate)}` : "start date cleared");
  if ((before.labelIds ?? []).join() !== (after.labelIds ?? []).join()) out.push("labels changed");
  if ((before.parentId ?? "") !== (after.parentId ?? "")) out.push(after.parentId ? "moved under another item" : "made a top-level item");
  if ((before.deliverableId ?? "") !== (after.deliverableId ?? "")) out.push(after.deliverableId ? "added to a deliverable" : "removed from its deliverable");
  if ((before.partId ?? "") !== (after.partId ?? "")) out.push(after.partId ? "planned into a part" : "taken out of its part");
  if ((before.estimateHours ?? -1) !== (after.estimateHours ?? -1)) out.push(after.estimateHours === undefined ? "estimate cleared" : `estimate ${after.estimateHours} h`);
  if ((before.loggedHours ?? -1) !== (after.loggedHours ?? -1)) out.push(after.loggedHours === undefined ? "logged hours cleared" : `logged ${after.loggedHours} h`);
  if ((before.body ?? "") !== (after.body ?? "")) out.push(after.body ? `description now ${quote(after.body, 80)}` : "description cleared");
  // Kind-specific fields, by name; a list (a measure's readings) says what was added or removed
  const keys = new Set([...Object.keys(before.fields ?? {}), ...Object.keys(after.fields ?? {})]);
  for (const k of keys) {
    // An approval that ended has its own sentence in the entry, in whole words
    if (k === "agreed" || k === "past") continue;
    // A phase is kept by its ID, which says nothing to a reader
    if (k === "phase" && JSON.stringify(before.fields?.[k]) !== JSON.stringify(after.fields?.[k])) { out.push("moved to another phase"); continue; }
    const a = before.fields?.[k], b = after.fields?.[k];
    if (JSON.stringify(a) === JSON.stringify(b)) continue;
    if (k === "health") out.push(`health ${HEALTH[String(a)] ?? value(a)} → ${HEALTH[String(b)] ?? value(b)}`);
    else if (Array.isArray(a) || Array.isArray(b)) {
      const n = (Array.isArray(b) ? b.length : 0) - (Array.isArray(a) ? a.length : 0);
      out.push(n > 0 ? `${words(k)}: ${n} added` : n < 0 ? `${words(k)}: ${-n} removed` : `${words(k)} edited`);
    } else out.push(`${words(k)} ${value(a)} → ${value(b)}`);
  }
  return out;
}


/**
 * The summary line and details for an edit: short changes ride in the summary itself, so the bell
 * and emails (which show only the summary) say what changed; the full list is always in details.
 * Returns undefined when nothing changed, so a save with no change records nothing
 */
export function changeRecord(head: string, changes: string[], max = 300): { summary: string; details: string[] } | undefined {
  if (!changes.length) return undefined;
  const inline = `${head}: ${changes.join("; ")}`;
  const summary = inline.length <= max ? inline
    : `${head}: ${changes[0]!.length < max - head.length - 30 ? `${changes[0]}, and ${changes.length - 1} more` : `${changes.length} changes`}`;
  return { summary: summary.slice(0, max), details: changes.map((c) => c.slice(0, 200)).slice(0, 12) };
}


/** What changed in an organization's workflow stages, one line each */
export function stageChanges(before: readonly { id: string; name: string; exit?: string; wipLimit?: number; hidden?: boolean }[], after: typeof before): string[] {
  const out: string[] = [];
  const was = new Map(before.map((s) => [s.id, s]));
  const now = new Map(after.map((s) => [s.id, s]));
  for (const s of after) {
    const o = was.get(s.id);
    if (!o) { out.push(`added lane "${s.name}"`); continue; }
    if (o.name !== s.name) out.push(`renamed lane "${o.name}" → "${s.name}"`);
    if (Boolean(o.hidden) !== Boolean(s.hidden)) out.push(`${s.hidden ? "hid" : "showed"} "${s.name}"`);
    if ((o.exit ?? "") !== (s.exit ?? "")) out.push(`"${s.name}" done when ${s.exit ? `"${s.exit.slice(0, 60)}"` : "(cleared)"}`);
    if (o.wipLimit !== s.wipLimit) out.push(`"${s.name}" limit ${o.wipLimit ?? "none"} → ${s.wipLimit ?? "none"}`);
  }
  for (const s of before) if (!now.has(s.id)) out.push(`removed lane "${s.name}"`);
  // Order: only when the stages kept in both lists come in a different order
  const kept = (l: typeof before) => l.filter((s) => was.has(s.id) && now.has(s.id)).map((s) => s.id).join();
  if (kept(before) !== kept(after)) out.push("reordered lanes");
  return out;
}


const dollars = (cents: number) => `$${(cents / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const lineWords = (l: InvoiceLine) => `${l.qty === 1 ? "" : `${l.qty} × ${dollars(l.unitCents)} = `}${dollars(lineCents(l))}`;


/** What changed on an invoice draft, one line each; empty when nothing did */
export function invoiceChanges(before: InvoiceFields, after: InvoiceFields): string[] {
  const out: string[] = [];
  const same = (a: InvoiceLine, b: InvoiceLine) => a.text === b.text && a.qty === b.qty && a.unitCents === b.unitCents;
  const gone = [...before.lines];
  const added = after.lines.filter((l) => {
    const i = gone.findIndex((x) => same(x, l));
    if (i < 0) return true;
    gone.splice(i, 1);
    return false;
  });
  for (const l of added) {
    // A line with the same words is the same line with new numbers
    const i = gone.findIndex((x) => x.text === l.text);
    if (i < 0) out.push(`added line ${quote(l.text)}, ${lineWords(l)}`);
    else out.push(`line ${quote(l.text)} ${lineWords(gone.splice(i, 1)[0]!)} → ${lineWords(l)}`);
  }
  for (const l of gone) out.push(`removed line ${quote(l.text)}, ${lineWords(l)}`);
  if (before.taxCents !== after.taxCents) out.push(`tax ${dollars(before.taxCents)} → ${dollars(after.taxCents)}`);
  const total = invoiceTotal(before), next = invoiceTotal(after);
  if (total !== next) out.unshift(`total ${dollars(total)} → ${dollars(next)}`);
  if (before.termsDays !== after.termsDays) out.push(`due in ${before.termsDays} days → ${after.termsDays} days`);
  if (before.note !== after.note) out.push(after.note ? `note now ${quote(after.note, 80)}` : "note cleared");
  return out;
}


// --- Pages -----------------------------------------------------------------

/** One writer's changes to a page since their entry began, as line hashes */
export interface PageWork { wrote: string[]; gone: string[] }

// FNV-1a: enough to tell one line of a page from another without keeping a copy of the page
export function lineHash(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193);
  return (h >>> 0).toString(16);
}


// What one list has that the other doesn't, counting repeats
function extra(a: string[], b: string[]): string[] {
  const left = [...b];
  return a.filter((x) => {
    const i = left.indexOf(x);
    if (i < 0) return true;
    left.splice(i, 1);
    return false;
  });
}


/** Add one save to a writer's work. Only what this save changed counts, so what others typed meanwhile
 * isn't theirs; a half-typed line that grew, or a line put back, drops out */
export function addPageWork(work: PageWork, before: string[], after: string[]): PageWork {
  const was = before.map(lineHash), is = after.map(lineHash);
  const wrote = [...work.wrote], gone = [...work.gone];
  for (const h of extra(was, is)) {
    const i = wrote.indexOf(h);
    if (i >= 0) wrote.splice(i, 1);
    else gone.push(h);
  }
  for (const h of extra(is, was)) {
    const i = gone.indexOf(h);
    if (i >= 0) gone.splice(i, 1);
    else wrote.push(h);
  }
  return { wrote: wrote.slice(-500), gone: gone.slice(-500) };
}


/** A writer's work on a page, one line each, quoting what they wrote that is still there */
export function pageChanges(work: PageWork, now: string[]): string[] {
  const left = [...work.wrote];
  const written = now.filter((l) => {
    const i = left.indexOf(lineHash(l));
    if (i < 0) return false;
    left.splice(i, 1);
    return true;
  });
  const out = written.slice(0, 8).map((l) => `wrote ${quote(l, 120)}`);
  if (written.length > 8) out.push(`and ${written.length - 8} more lines`);
  if (work.gone.length) out.push(`removed or rewrote ${work.gone.length} earlier ${work.gone.length === 1 ? "line" : "lines"}`);
  return out;
}
