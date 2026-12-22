// apps/web/src/lib/paletteActions.ts - What the command palette offers on the thing it was opened on: an open item or the current
// project. Pure: the context and the person's permissions in, the action list out, plus how typing ranks it and what each
// follow-up step (a status, a date, hours) offers. Linear's Cmd-K, Plane's and GitHub's palettes, and Raycast take
// the same shape: context first, verb-first labels, type to narrow, one level back.


import { mayEditItem, PRIORITY_ORDER, plusDays, type Item } from "@1neon/domain";
import { PRIORITY_WORDS, statusChoices } from "./work.ts";


/** Every action the palette can run on its context */
export type ActionId = "assign" | "status" | "priority" | "due" | "move" | "duplicate" | "hours" | "newItem" | "openWork" | "goWork" | "goPlan" | "goOverview";

/** One row of the action list: `step` opens a follow-up, `nav` goes somewhere, `run` does it at once, `dialog` hands over to another picker */
export interface PaletteAction { id: ActionId; label: string; how: "run" | "step" | "nav" | "dialog"; words: string }

/** What the actions depend on, read from the page and the person */
export interface ActionContext {
  // The open item, when the address names one the reads still return
  item?: Pick<Item, "id" | "kind" | "status" | "archivedAt" | "assigneeId" | "dueDate" | "startDate" | "priority">;
  // Whether the item is plan work, which is what carries a priority
  planned: boolean;
  // The project, when the address names one
  project: boolean;
  archived: boolean;
  // The lens or tab the person is on (work, plan, overview, ...)
  lens?: string;
  meId: string;
  // The same two answers the item panel asks: the organization lets this person write, and neon1 is the operator
  canWrite: boolean;
  operator: boolean;
  // The organization has another open project to move to
  canMove: boolean;
  // The item may be copied (the picker's own rule: some kinds stay), to this project or another
  canCopy: boolean;
  // The project prices by the hour (an estimate that Hours reads)
  hourly: boolean;
}


/** The actions for a context, best first. A reader gets only the ones that go somewhere */
export function buildActions(c: ActionContext): PaletteAction[] {
  if (!c.project && !c.item) return [];
  const out: PaletteAction[] = [];
  const add = (id: ActionId, label: string, how: PaletteAction["how"], words = "") => out.push({ id, label, how, words });
  const item = c.item;
  // Archived projects take no change; an item takes one where the panel's own controls would
  const editable = c.canWrite && !c.archived;
  const edit = Boolean(item) && editable && mayEditItem(item!, c.canWrite, c.operator);
  if (item && edit) {
    if (item.assigneeId !== c.meId) add("assign", "Assign to me", "run", "owner take mine");
    add("status", "Set status…", "step", "state progress done doing blocked");
    add("due", "Set due date…", "step", "deadline when");
    if (c.planned) add("priority", "Set priority…", "step", "urgent high medium low");
    if (c.canMove) add("move", "Move to project…", "dialog", "transfer");
    if (c.canCopy) add("duplicate", "Duplicate to project…", "dialog", "copy clone");
  }
  if (editable && c.operator && c.hourly) add("hours", "Log hours…", "step", "time billing estimate");
  if (c.project && editable) add("newItem", "New work item", "step", "add create task");
  if (item) add("openWork", "Open in Work", "nav", "go item");
  if (c.project) {
    if (!item && c.lens !== "work") add("goWork", "Go to Work", "nav", "tasks list board");
    if (c.lens !== "plan") add("goPlan", "Go to Plan", "nav", "timeline parts deliverables");
    if (c.lens !== "overview") add("goOverview", "Go to Overview", "nav", "summary next step");
  }
  return out;
}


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
    const s = parts[0]?.startsWith(w) ? 1 : parts.some((p) => p.startsWith(w)) ? 0.9 : label.includes(w) ? 0.7 : extra.split(/\s+/).some((p) => p.startsWith(w)) ? 0.5 : 0;
    if (!s) return 0;
    total += s;
  }
  return total / typed.length;
}

/** The actions that answer what was typed, best first, the list's order kept among equals */
export function filterActions(list: PaletteAction[], search: string): PaletteAction[] {
  return list.map((a, i) => ({ a, i, s: scoreAction(a, search) })).filter((x) => x.s > 0).sort((x, y) => y.s - x.s || x.i - y.i).map((x) => x.a);
}


// --- Follow-up steps -------------------------------------------------------------

/** A level below the action list: pick a status or priority, a due date, hours then what was done, or a new item's title */
export type Step = { id: "status" | "priority" | "due" | "newItem" } | { id: "hours" } | { id: "what"; hours: number };

/** The level above a step: the list, except that the description of logged hours steps back to the hours */
export const parentStep = (s: Step): Step | undefined => (s.id === "what" ? { id: "hours" } : undefined);

/** What a step asks, as the box's placeholder */
export const STEP_PLACEHOLDER: Record<Step["id"], string> = { status: "Status", priority: "Priority", due: "Due date", newItem: "New work item", hours: "Hours", what: "What was done" };

/** What an empty step says about what it takes */
export const STEP_EMPTY: Record<Step["id"], string> = { status: "No such status.", priority: "No such priority.", due: "Try today, fri, +3, or 2026-12-31.", newItem: "Type a title.", hours: "Quarter hours, up to 24.", what: "Three letters at least." };

/** One choice in a step: `key` is what runs, `label` what it says */
export interface StepRow { key: string; label: string; hint?: string }


const WEEKDAYS = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];

/** A day typed as a person says it, as a plain date: a date, today, tomorrow, next week, a weekday, +3, or "none" for no date. Undefined when it is none of them */
export function parseWhen(text: string, today: string): string | undefined {
  const t = text.trim().toLowerCase().replace(/\s+/g, " ");
  if (!t) return undefined;
  if (/^(none|no date|clear|nothing)$/.test(t)) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(t)) return Number.isNaN(Date.parse(`${t}T00:00:00Z`)) || new Date(`${t}T00:00:00Z`).toISOString().slice(0, 10) !== t ? undefined : t;
  if (/^(today|tod)$/.test(t)) return today;
  if (/^(tomorrow|tom|tmr)$/.test(t)) return plusDays(today, 1);
  if (/^(next week|nw)$/.test(t)) return plusDays(today, 7);
  const ahead = /^(?:\+(\d{1,3})|in (\d{1,3}) days?|(\d{1,3}) ?d(?:ays?)?)$/.exec(t);
  if (ahead) return plusDays(today, Number(ahead[1] ?? ahead[2] ?? ahead[3]));
  const day = t.length >= 3 ? WEEKDAYS.findIndex((d) => d.startsWith(t)) : -1;
  if (day >= 0) {
    // The next one after today, so "mon" on a Monday means a week on
    const now = new Date(`${today}T00:00:00Z`).getUTCDay();
    return plusDays(today, ((day - now + 6) % 7) + 1);
  }
  return undefined;
}

/** Hours as typed ("2", "1.5", "2h", "90m"), if they are quarter hours from a quarter to 24 */
export function parseHours(text: string): number | undefined {
  const m = /^\s*(\d+(?:\.\d+)?)\s*(h|hr|hrs|hours?|m|min|mins|minutes?)?\s*$/i.exec(text);
  if (!m) return undefined;
  const n = Number(m[1]) / (m[2] && /^m/i.test(m[2]) ? 60 : 1);
  return n > 0 && n <= 24 && Number.isInteger(Math.round(n * 1e6) / 1e6 * 4) ? Math.round(n * 1e6) / 1e6 : undefined;
}

/** The chips a due date step opens with */
export const DUE_CHIPS = [{ key: "today", label: "Today" }, { key: "tomorrow", label: "Tomorrow" }, { key: "next week", label: "Next week" }] as const;


/** What a step offers for what was typed: the choices left after narrowing, or the one thing Enter will do */
export function stepRows(step: Step, search: string, today: string, c: { item?: { kind: string; status: string; dueDate?: string | null }; statusWord: (kind: string, s: string) => string; dateLabel: (d: string) => string }): StepRow[] {
  const q = search.trim().toLowerCase();
  const words = q.split(/\s+/).filter(Boolean);
  const narrow = (rows: StepRow[]) => rows.filter((r) => words.every((w) => r.label.toLowerCase().includes(w)));
  switch (step.id) {
    case "status": return narrow(statusChoices(c.item?.kind ?? "task", c.item?.status ?? "").filter((s) => s !== c.item?.status).map((s) => ({ key: s, label: c.statusWord(c.item?.kind ?? "task", s) })));
    case "priority": return narrow(PRIORITY_ORDER.map((p) => ({ key: p, label: PRIORITY_WORDS[p] ?? p })));
    case "due": {
      const typed = q ? parseWhen(q, today) : undefined;
      if (typed !== undefined) return [{ key: typed, label: typed ? c.dateLabel(typed) : "No date" }];
      if (q) return [];
      const chips: StepRow[] = DUE_CHIPS.map((x) => { const d = parseWhen(x.key, today)!; return { key: d, label: x.label, hint: c.dateLabel(d) }; });
      return c.item?.dueDate ? [...chips, { key: "", label: "No date" }] : chips;
    }
    case "newItem": return q ? [{ key: search.trim(), label: `Add “${search.trim()}”` }] : [];
    case "hours": { const n = parseHours(q); return n === undefined ? [] : [{ key: String(n), label: `${n} h` }]; }
    case "what": return search.trim().length >= 3 ? [{ key: search.trim(), label: `Log ${step.hours} h: ${search.trim()}` }] : [];
  }
}
