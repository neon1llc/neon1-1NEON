// apps/web/src/work/layout-math.ts - What the Board, Calendar, Timeline, and Spreadsheet layouts decide, as plain
// functions: date arithmetic, the calendar grid, the timeline scale and bar drags, board columns, and what
// a drop changes. No React here, so each is tested directly.


import { PRIORITY_ORDER, WORK_STATUSES, isOpenWork, isOverdue, priorityOf, settableStatus, type Item, type ViewGroup, type ViewSort } from "@1neon/domain";


// --- Dates ----------------------------------------------------------------------
// Dates are ISO days ("2026-12-15"), counted in UTC so no time zone or daylight change moves one

// One day in milliseconds
const DAY = 86_400_000;

/** Whole days from 1970-01-01 to an ISO day */
const dayNum = (iso: string) => Math.floor(Date.parse(`${iso}T00:00:00Z`) / DAY);

/** The ISO day a day count stands for */
const isoOf = (n: number) => new Date(n * DAY).toISOString().slice(0, 10);

/** An ISO day some days later (or earlier, when negative) */
export const addDays = (iso: string, n: number) => isoOf(dayNum(iso) + n);

/** Days from `a` to `b`; negative when `b` is earlier */
export const daysBetween = (a: string, b: string) => dayNum(b) - dayNum(a);

/** The phone calendar's days for a month. In the current month the past folds into `earlier`, except days that hold open late work, which stay as ordinary heads. Other months show every day */
export function agendaDays(items: readonly Item[], month: string, today: string): { days: string[]; earlier: { days: string[]; count: number } } {
  const all = [...new Set(items.filter((i) => i.dueDate!.startsWith(month.slice(0, 7))).map((i) => i.dueDate!))].sort();
  if (month.slice(0, 7) !== today.slice(0, 7)) return { days: all, earlier: { days: [], count: 0 } };
  const late = new Set(items.filter((i) => isOverdue(i, today)).map((i) => i.dueDate!));
  const folded = all.filter((d) => d < today && !late.has(d));
  return {
    days: all.filter((d) => !folded.includes(d)),
    earlier: { days: folded, count: items.filter((i) => folded.includes(i.dueDate!)).length },
  };
}


/** The first of the month an ISO day is in */
export const monthStart = (iso: string) => `${iso.slice(0, 7)}-01`;

/** The first of the month some months on from the one an ISO day is in */
export function addMonths(iso: string, n: number): string {
  const d = new Date(Date.UTC(Number(iso.slice(0, 4)), Number(iso.slice(5, 7)) - 1 + n, 1));
  return d.toISOString().slice(0, 10);
}

/** Days in the month an ISO day is in */
export const monthLength = (iso: string) => daysBetween(monthStart(iso), addMonths(iso, 1));

/** The Monday on or before an ISO day: weeks start on Monday */
export const weekStart = (iso: string) => addDays(iso, -((new Date(`${iso}T00:00:00Z`).getUTCDay() + 6) % 7));

/** The month and year in words, "December 2026" */
export const monthTitle = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

/** A day in short words, "Dec 14", for a header or a tick */
const shortDay = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

/** A day with its weekday, "Mon, Dec 14", for an agenda's heading */
export const longDay = (iso: string) => new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", timeZone: "UTC" });


// --- Calendar -------------------------------------------------------------------

/** The weeks that cover a month, Monday first, each seven ISO days. The first and last weeks hold days of the months either side */
export function monthGrid(anchor: string): string[][] {
  const first = weekStart(monthStart(anchor));
  const last = addDays(monthStart(addMonths(anchor, 1)), -1);
  const weeks = Math.ceil((daysBetween(first, last) + 1) / 7);
  return Array.from({ length: weeks }, (_, w) => Array.from({ length: 7 }, (_, d) => addDays(first, w * 7 + d)));
}


/** The days an item covers on a calendar: its due date, from its start date when it has one that doesn't pass the due date. No due date, no place */
export function spanOf(i: Pick<Item, "startDate" | "dueDate">): { start: string; end: string } | undefined {
  if (!i.dueDate) return undefined;
  return { start: i.startDate && i.startDate <= i.dueDate ? i.startDate : i.dueDate, end: i.dueDate };
}


/** The items that cover a day, in the order given */
export function itemsOn<T extends Pick<Item, "startDate" | "dueDate">>(items: readonly T[], day: string): T[] {
  return items.filter((i) => { const s = spanOf(i); return s && s.start <= day && day <= s.end; });
}


/** Where an item's chip sits in its span on a day: alone, or the start, middle, or end of a longer one */
export function spanPart(i: Pick<Item, "startDate" | "dueDate">, day: string): "only" | "start" | "mid" | "end" {
  const s = spanOf(i);
  if (!s || s.start === s.end) return "only";
  return day === s.start ? "start" : day === s.end ? "end" : "mid";
}


/** One item's mark in a week: the columns it runs over (0 is Monday), the lane it sits in, and whether it carries on from the week before or into the week after */
export interface WeekSlot<T> { item: T; from: number; to: number; lane: number; bar: boolean; before: boolean; after: boolean }


/** Open work gets the first lanes. Only hidden open items count toward a day's overflow */
export function weekLanes(items: readonly Item[], week: readonly string[], lanes: number) {
  const first = week[0]!;
  const last = week[week.length - 1]!;
  const marks = items.flatMap((item) => {
    const s = spanOf(item);
    if (!s || s.end < first || s.start > last) return [];
    return [{ item, from: Math.max(0, daysBetween(first, s.start)), to: Math.min(week.length - 1, daysBetween(first, s.end)), bar: s.start < s.end, before: s.start < first, after: s.end > last }];
  });
  // Long spans start first. Keep a span in one lane until it runs out of room
  marks.sort((a, b) => Number(isOpenWork(b.item)) - Number(isOpenWork(a.item)) || Number(b.bar) - Number(a.bar) || a.from - b.from || b.to - a.to);
  const taken: boolean[][] = Array.from({ length: lanes }, () => Array<boolean>(week.length).fill(false));
  const slots: WeekSlot<Item>[] = [];
  const more: Item[][] = week.map(() => []);
  for (const m of marks) {
    for (let from = m.from; from <= m.to;) {
      // Prefer a continuous lane to splitting across two adjacent free stretches
      const whole = taken.findIndex((row) => !row.slice(from, m.to + 1).some(Boolean));
      const lane = whole >= 0 ? whole : taken.findIndex((row) => !row[from]);
      if (lane < 0) {
        if (isOpenWork(m.item)) more[from]!.push(m.item);
        from++;
        continue;
      }
      // Resume a bar beyond a crowded day instead of dropping it from the rest of the week
      let to = from;
      while (to < m.to && !taken[lane]![to + 1]) to++;
      taken[lane]!.fill(true, from, to + 1);
      slots.push({ ...m, lane, from, to, before: m.before || from > m.from, after: m.after || to < m.to });
      from = to + 1;
    }
  }
  return { slots, more };
}


/** What dropping an item on a day changes. A dated item moves by the days between where it was picked up and the drop, keeping its length; an undated one takes the day as its due date */
export function moveDates(item: Pick<Item, "startDate" | "dueDate">, to: string, from?: string): Record<string, string | null> | undefined {
  if (!item.dueDate) return { dueDate: to, ...(item.startDate && item.startDate > to ? { startDate: null } : {}) };
  const by = daysBetween(from ?? item.dueDate, to);
  if (by === 0) return undefined;
  return { dueDate: addDays(item.dueDate, by), ...(item.startDate ? { startDate: addDays(item.startDate, by) } : {}) };
}


/** What setting a due date changes: a start date left after the new due date comes along to it. Null clears the due date */
export function setDue(item: Pick<Item, "startDate" | "dueDate">, due: string | null): Record<string, string | null> | undefined {
  if ((item.dueDate ?? null) === due) return undefined;
  return { dueDate: due, ...(due && item.startDate && item.startDate > due ? { startDate: due } : {}) };
}


/** What setting a start date changes: a due date before the new start comes along to it. Null clears the start date */
export function setStart(item: Pick<Item, "startDate" | "dueDate">, start: string | null): Record<string, string | null> | undefined {
  if ((item.startDate ?? null) === start) return undefined;
  return { startDate: start, ...(start && item.dueDate && item.dueDate < start ? { dueDate: start } : {}) };
}


// --- Timeline -------------------------------------------------------------------

// The timeline's scales
export type Zoom = "week" | "month" | "quarter";

/** The scale of each zoom: its words, how many days the chart shows at least, and the days of padding after the last work (at most 14 of them before the first) */
export const ZOOMS: Record<Zoom, { label: string; least: number; pad: number }> = {
  week: { label: "Week", least: 56, pad: 14 },
  month: { label: "Month", least: 120, pad: 30 },
  quarter: { label: "Quarter", least: 365, pad: 60 },
};

// The longest chart drawn; work dated beyond it is cut at the edge
const MOST_DAYS = 1100;


/** How an item shows on the timeline: a bar when it has a start, a milestone when it has only a due date, else in the list of what has no dates */
export function barKind(i: Pick<Item, "startDate" | "dueDate">): "bar" | "milestone" | "none" {
  return i.startDate ? "bar" : i.dueDate ? "milestone" : "none";
}


/** The days an item's mark covers, both ends included: a bar from its start to its due date (or its start day alone), a milestone its due day */
export function barSpan(i: Pick<Item, "startDate" | "dueDate">): { start: string; end: string } | undefined {
  if (i.startDate) return { start: i.startDate, end: i.dueDate && i.dueDate >= i.startDate ? i.dueDate : i.startDate };
  return i.dueDate ? { start: i.dueDate, end: i.dueDate } : undefined;
}


/** The days the chart shows: from the Monday before the earliest work, today, or target to some padding after the last, never fewer than the zoom's least */
export function timelineRange(items: readonly Pick<Item, "startDate" | "dueDate">[], today: string, zoom: Zoom, target?: string): { start: string; days: number } {
  const dates = [today, ...(target ? [target] : []), ...items.flatMap((i) => { const s = barSpan(i); return s ? [s.start, s.end] : []; })].sort();
  const pad = ZOOMS[zoom].pad;
  // Leave enough scale before today to place it a third of the way across even on a new project
  const lead = addDays(today, -Math.ceil(ZOOMS[zoom].least / 3));
  const earliest = addDays(dates[0]!, -Math.min(pad, 14));
  const start = weekStart(earliest < lead ? earliest : lead);
  const end = addDays(dates.at(-1)!, pad);
  return { start, days: Math.min(MOST_DAYS, Math.max(ZOOMS[zoom].least, daysBetween(start, end) + 1)) };
}


/** A mark's place on the chart in days: how far in it starts and how many days it covers, cut to the chart's edges. Undefined when none of it shows */
export function place(span: { start: string; end: string }, range: { start: string; days: number }): { at: number; days: number } | undefined {
  const from = Math.max(0, daysBetween(range.start, span.start));
  const to = Math.min(range.days - 1, daysBetween(range.start, span.end));
  return to < from ? undefined : { at: from, days: to - from + 1 };
}


/** The header's divisions: weeks (each starting on a Monday) when zoomed to a week, months otherwise. Each says how far in it starts, how many days it spans, and its label */
export function ticks(range: { start: string; days: number }, zoom: Zoom): { at: number; days: number; label: string }[] {
  const out: { at: number; days: number; label: string }[] = [];
  const last = addDays(range.start, range.days - 1);
  if (zoom === "week") {
    for (let d = range.start; d <= last; d = addDays(d, 7)) {
      const at = daysBetween(range.start, d);
      out.push({ at, days: Math.min(7, range.days - at), label: shortDay(d) });
    }
    return out;
  }
  for (let m = monthStart(range.start); m <= last; m = addMonths(m, 1)) {
    const from = Math.max(0, daysBetween(range.start, m));
    const to = Math.min(range.days, daysBetween(range.start, addMonths(m, 1)));
    const date = new Date(`${m}T00:00:00Z`);
    const short = date.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
    // The quarter zoom has little room, so a month there is its short name, with the year where it begins
    const label = zoom === "month" ? date.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" }) : m.slice(5, 7) === "01" ? `${short} ${m.slice(0, 4)}` : short;
    out.push({ at: from, days: to - from, label });
  }
  return out;
}


/** What dragging a bar changes. The body moves both ends; an edge moves its own end and stops at the other. A milestone has one date, so any drag moves it */
export function dragDates(item: Pick<Item, "startDate" | "dueDate">, mode: "move" | "start" | "end", by: number): Record<string, string> | undefined {
  const kind = barKind(item);
  if (kind === "none" || by === 0) return undefined;
  if (kind === "milestone") return { dueDate: addDays(item.dueDate!, by) };
  const start = item.startDate!;
  const due = item.dueDate && item.dueDate >= start ? item.dueDate : start;
  // A bar with only a start date moves that date; a move never invents a deadline
  if (mode === "move") return item.dueDate ? { startDate: addDays(start, by), dueDate: addDays(due, by) } : { startDate: addDays(start, by) };
  if (mode === "start") {
    const next = addDays(start, by) > due ? due : addDays(start, by);
    return next === start ? undefined : { startDate: next };
  }
  const next = addDays(due, by) < start ? start : addDays(due, by);
  return next === due && item.dueDate ? undefined : { dueDate: next };
}


// --- Board ----------------------------------------------------------------------

/** What a board's columns can stand for */
export const BOARD_FIELDS = ["status", "priority", "assignee", "label", "deliverable", "part"] as const;
export type BoardField = (typeof BOARD_FIELDS)[number];

/** The field the board's columns follow: the view's Group by when a column can stand for it, else state */
export const boardField = (group: ViewGroup): BoardField => ((BOARD_FIELDS as readonly string[]).includes(group) ? (group as BoardField) : "status");


/** One column: the key a card's field holds, and its heading */
export interface Column {
  key: string;
  label: string;
}

/** The names a board's columns take from the project */
export interface ColumnNames {
  status: (s: string) => string;
  priority: Record<string, string>;
  people: readonly (readonly [string, string])[];
  labels: readonly (readonly [string, string])[];
  deliverables: readonly (readonly [string, string])[];
  parts: readonly (readonly [string, string])[];
}


/** The column keys an item sits in: one for most fields, each label for labels. Nothing set is "unassigned" or "none" */
function columnKeys(field: BoardField, i: Item): string[] {
  switch (field) {
    case "status": return [i.status];
    case "priority": return [priorityOf(i)];
    case "assignee": return [i.assigneeId ?? "unassigned"];
    case "label": return i.labelIds?.length ? i.labelIds : ["none"];
    case "deliverable": return [i.deliverableId ?? "none"];
    case "part": return [i.partId ?? "none"];
  }
}


/** The columns of a board, in order: every state from backlog to cancelled, every priority, or every person, label, deliverable, or part the project has, then nothing-set last. Anything an item holds that the project no longer names gets a column too */
export function boardColumns(field: BoardField, items: readonly Item[], n: ColumnNames): Column[] {
  const have = (keys: readonly string[]) => [...new Set(items.flatMap((i) => columnKeys(field, i)))].filter((k) => !keys.includes(k));
  const named = (list: readonly (readonly [string, string])[], none: string, noneKey: string, gone: string): Column[] => {
    const keys = list.map(([k]) => k);
    return [...list.map(([key, label]) => ({ key, label })), ...have([...keys, noneKey]).sort().map((key) => ({ key, label: gone })), { key: noneKey, label: none }];
  };
  switch (field) {
    case "status": {
      const base: readonly string[] = WORK_STATUSES;
      return [...base, ...have(base).sort()].map((key) => ({ key, label: n.status(key) }));
    }
    case "priority": return PRIORITY_ORDER.map((key) => ({ key, label: n.priority[key] ?? key }));
    case "assignee": return named(n.people, "Unassigned", "unassigned", "Someone");
    case "label": return named(n.labels, "No label", "none", "A removed label");
    case "deliverable": return named(n.deliverables, "No deliverable", "none", "A removed deliverable");
    case "part": return named(n.parts, "No part", "none", "A removed part");
  }
}


/** The items in one column, in the order given */
export const cardsIn = (field: BoardField, items: readonly Item[], key: string) => items.filter((i) => columnKeys(field, i).includes(key));


/** Whether a column can take the item: a state its kind can't hold is refused */
export const canTake = (field: BoardField, item: Pick<Item, "kind">, key: string) => field !== "status" || settableStatus(item.kind, key);


/** What moving a card from one column to another changes, or undefined when nothing does. A label card leaves the column's label and takes the new one; "none" is no label */
export function moveBody(field: BoardField, item: Item, from: string, to: string): Record<string, unknown> | undefined {
  if (from === to || !canTake(field, item, to)) return undefined;
  switch (field) {
    case "status": return { status: to };
    case "priority": return { priority: to };
    case "assignee": return { assigneeId: to === "unassigned" ? null : to };
    case "label": {
      const ids = (item.labelIds ?? []).filter((l) => l !== from);
      if (to !== "none" && !ids.includes(to)) ids.push(to);
      return { labelIds: ids };
    }
    case "deliverable": return { deliverableId: to === "none" ? null : to };
    case "part": return { partId: to === "none" ? null : to };
  }
}


/** A change as the fields it leaves on the item: a cleared field (null) reads as no value. Shown at once while the write goes through */
export const shapeOf = (body: Record<string, unknown>): Partial<Item> => Object.fromEntries(Object.entries(body).map(([k, v]) => [k, v === null ? undefined : v]));


// --- Spreadsheet ----------------------------------------------------------------

/** The Order by field a column's header sorts, for the columns that have one */
export const SORT_FIELD = { title: "title", status: "status", priority: "priority", due: "dueDate" } as const;


/** The order a click on a header asks for: first ascending, then descending, then the view's own (manual) order */
export function nextSort(current: ViewSort | undefined, field: ViewSort["field"]): ViewSort[] {
  if (current?.field !== field) return [{ field, dir: "asc" }];
  return current.dir === "desc" ? [] : [{ field, dir: "desc" }];
}


// The smallest piece of a bar, in pixels, worth leaving in view beside the pinned titles (WCAG 2.5.8)
const TAP = 24;


/** Where the chart opens, in pixels from its start: near today, or near the closest dated work when none is by it */
export function openAt(marks: { l: number; r: number }[], today: number | undefined, room: number): number | undefined {
  const gap = (m: { l: number; r: number }) => (today === undefined ? 0 : today < m.l ? m.l - today : today > m.r ? today - m.r : 0);
  const near = [...marks].sort((a, b) => gap(a) - gap(b))[0];
  const anchor = near && (today === undefined || gap(near) > room / 2) ? near.l - room / 8 : today;
  if (anchor === undefined) return undefined;
  const want = anchor - (anchor === today ? room / 3 : 0);
  // A sliver left beside the titles is too small to press, so open at the closest spot that leaves none. What the chart
  // opened for stays in view: at most a third of the room back, and never past it
  const clear = (at: number) => !marks.some((m) => m.l < at && m.r > at && m.r - at < TAP);
  const ends = marks.flatMap((m) => [Math.floor(m.l), Math.ceil(m.r)]).filter((at) => at >= want - room / 3 && at <= anchor);
  return [want, ...ends].filter(clear).sort((a, b) => Math.abs(a - want) - Math.abs(b - want))[0] ?? want;
}
