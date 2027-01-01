// apps/web/src/components/updates-feed.ts - The order and folding of a project's Updates: what people wrote and the decisions and
// risks lead, and routine changes follow as one quiet line per run that says what changed. Pure, so a test can run it.
// References: Linear's project updates (the conversation first), GitHub's timeline (system events fold).


/** One line of the stream, as GET /stream returns it (apps/api/src/routes/stream.ts) */
export type Entry =
  | { type: "message"; id: string; at: string; by: string; authorId: string; body: string; via?: "email" }
  | { type: "update"; id: string; at: string; by: string; authorId?: string; title: string; body: string; health?: string }
  | { type: "comment"; id: string; at: string; by: string; authorId?: string; body: string; itemId: string; itemTitle: string; itemKind: string }
  | { type: "event"; id: string; at: string; by: string; authorId?: string; summary: string; action: string; target: string };

/** A change that leads the feed beside what people wrote: a decision made, or something at risk (a failed payment, a disputed invoice) */
const LEADING = /^(decision\.|change\.agreed$|purchase\.agreed$|handoff\.accepted$|invoice\.disputed$|payment\.failed$)/;
export type Change = Extract<Entry, { type: "event" }>;
export const leads = (e: Entry) => e.type !== "event" || LEADING.test(e.action);

/** Runs of FOLD_AT or more routine changes in a row become one quiet line; a lone change stays as it is */
const FOLD_AT = 2;
/** The words for what a run did, most common first: "12 items moved to To do, 3 added" */
export function foldLabel(run: (Pick<Change, "action" | "summary"> & { target?: string })[]): string {
  // Counted by item, so one moved twice is one item
  const moved = new Map<string, Set<unknown>>();
  const rest = { added: 0, edited: 0, removed: 0, billing: 0, other: 0 };
  for (const x of run) {
    const to = /\bstatus [^;]*? → ([^;]+?)(?:;|$)/.exec(x.summary)?.[1];
    if (/\.updated$/.test(x.action) && to) moved.set(to, (moved.get(to) ?? new Set()).add(x.target ?? x));
    else if (/\.created$/.test(x.action)) rest.added++;
    else if (/\.updated$/.test(x.action)) rest.edited++;
    else if (/\.deleted$|^item\.archived$/.test(x.action)) rest.removed++;
    else if (/^(invoice|payment)\./.test(x.action)) rest.billing++;
    else rest.other++;
  }
  const parts: string[] = [];
  [...moved].map(([to, items]) => [to, items.size] as const).sort((a, b) => b[1] - a[1]).forEach(([to, n], i) => parts.push(i ? `${n} to ${to}` : `${n} ${n === 1 ? "item" : "items"} moved to ${to}`));
  // The first count says what it counts: "2 items added, 1 edited", never a bare "2 added"
  for (const [n, did] of [[rest.added, "added"], [rest.edited, "edited"], [rest.removed, "removed"]] as const)
    if (n) parts.push(parts.length ? `${n} ${did}` : `${n} ${n === 1 ? "item" : "items"} ${did}`);
  if (rest.billing) parts.push(`${rest.billing} invoice or payment ${rest.billing === 1 ? "update" : "updates"}`);
  if (rest.other) parts.push(`${rest.other} other ${rest.other === 1 ? "change" : "changes"}`);
  return parts.length > 3 ? `${parts.slice(0, 3).join(", ")}, and ${parts.length - 3} more` : parts.join(", ");
}

type Row = Entry | { run: Change[]; label: string };
/** The feed's order. What people wrote and the decisions and risks lead, newest first; routine changes follow, each run of
 * them (changes with nothing leading between them) folded to one line that says what changed. A project's long tail of
 * field and status changes sits below the conversation instead of burying it (GitHub and Linear fold system events the same way) */
export function arrange(entries: Entry[]): Row[] {
  const top: Entry[] = [], quiet: Row[] = [];
  let run: Change[] = [];
  const flush = () => { if (run.length >= FOLD_AT) quiet.push({ run, label: foldLabel(run) }); else quiet.push(...run); run = []; };
  for (const e of entries) { if (leads(e)) { flush(); top.push(e); } else run.push(e as Change); }
  flush();
  return [...top, ...quiet];
}
