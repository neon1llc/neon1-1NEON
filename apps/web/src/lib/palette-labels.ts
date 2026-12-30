// apps/web/src/lib/palette-labels.ts - The small part of the palette's actions that the search box itself needs (how typing ranks an
// action, what a step's box says), kept apart from the actions' own code (lib/palette-actions.ts), which loads only on a project's page.


import type { Step } from "./palette-actions.ts";


// Under four letters, a word typed must start a word: "ill" would find Billing and "age" outage. Longer ones may sit inside,
// so "mail" finds email and "books" finds QuickBooks
const INSIDE = 4;
/** Is one word typed in the text */
export const holds = (text: string, word: string) => {
  for (let at = text.indexOf(word); at >= 0; at = text.indexOf(word, at + 1)) if (word.length >= INSIDE || !/[\p{Script=Latin}\p{N}]/u.test(text.charAt(at - 1))) return true;
  return false;
};

/** How well an action answers what was typed, 0 to 1 (0 hides it). Every word must land: on the start of a word of the label (best),
 * inside the label, or in its keywords. Nothing typed ranks all at 1, so the list keeps its order */
export function scoreAction(a: { label: string; words?: string }, search: string): number {
  const typed = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (!typed.length) return 1;
  const label = a.label.toLowerCase().replace(/…/g, "");
  const parts = label.split(/\s+/);
  const extra = (a.words ?? "").toLowerCase();
  let total = 0;
  for (const w of typed) {
    // The first word of a label is its verb, so typing it ranks above a word further in
    const s = parts[0]?.startsWith(w) ? 1 : parts.some((p) => p.startsWith(w)) ? 0.9 : holds(label, w) ? 0.7 : extra.split(/\s+/).some((p) => p.startsWith(w)) ? 0.5 : 0;
    if (!s) return 0;
    total += s;
  }
  return total / typed.length;
}

/** What a step asks, as the box's placeholder */
export const STEP_PLACEHOLDER: Record<Step["id"], string> = { status: "Status", priority: "Priority", due: "Due date", newItem: "New work item", hours: "Hours", what: "What was done" };

/** What an empty step says about what it takes */
export const STEP_EMPTY: Record<Step["id"], string> = { status: "No such status.", priority: "No such priority.", due: "Try today, fri, +3, or 2026-12-31.", newItem: "Type a title.", hours: "Quarter hours, up to 24.", what: "Three letters at least." };

