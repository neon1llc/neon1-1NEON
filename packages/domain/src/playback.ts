// packages/domain/src/playback.ts - A project's board as it stood on a past day, rebuilt from the activity record.
// It starts from the cards as they are now and takes each recorded edit back off, newest first ("status To do → Done"
// puts the card back in To do), after tldraw's timeline scrubber: every change kept as a dated difference, the past
// reached by reversing them. Nothing new is stored. A card that isn't given is never shown on any day, so the caller
// passes only what the reader may open today.

import type { AuditEvent, Item, Project, Stage } from "./model.ts";
import { recordQuote, STATUS_WORDS } from "./changes.ts";
import { dateChange } from "./dates-held.ts";
import { dateIn, plusDays } from "./timing.ts";
import { isPlannable, SET_ASIDE } from "./work.ts";
import { placeIn } from "./workflows.ts";


/** A card as it stood: who had it by name, since the record keeps names */
export interface PastCard { id: string; kind: string; title: string; status: string; rank: string; assignee?: string; dueDate?: string; waitingOn?: string; archived?: true }
type Field = "title" | "status" | "assignee" | "dueDate" | "waitingOn" | "archived";
type Patch = Partial<Pick<PastCard, Field>>;

/** One recorded change to one card: what it set, and what was there before. `inferred` is one the record implies but
 * doesn't state (finished by an approval or a signature), placed at the time the card says it was finished */
export interface PastStep { at: string; day: string; id: string; set: Patch; was: Patch; lines: string[]; by?: string; inferred?: true }

/** What a moment is: a decision, an approval, a delivery, a date that moved, or the project changing lanes */
export type MomentKind = "decision" | "approval" | "delivery" | "date" | "phase";
/** One moment on the date line, in the record's own words with any amount left out */
export interface PastMoment { at: string; day: string; kind: MomentKind; line: string; by?: string; target: string }

/** Everything the date line needs. `from` is the first day it can show and `why` says what stops it going further back:
 * the project began, the record was too long to read whole, or an edit from before edits said what they changed */
export interface Playback {
  from: string; to: string; why: "began" | "cut" | "detail";
  cards: PastCard[];
  born: Record<string, string>;
  steps: PastStep[];
  lanes: { at: string; day: string; stageId: string }[];
  firstLane: string; lane: string;
  moments: PastMoment[];
  /** Changes the record implies but doesn't state, for the tests and an honest count */
  inferred: number;
}

/** A card on the Work board: planned work, without options, measures, and purchases, which have their own pages */
export const onBoard = (kind: string) => isPlannable(kind) && !["option", "metric", "purchase"].includes(kind);

const STATUS_OF = new Map(Object.entries(STATUS_WORDS).map(([k, v]) => [v, k]));
// The record keeps three years; a day under that, so the line never starts on a day whose entries have begun to go
const KEPT_DAYS = 3 * 365 - 1;
const DAY = "[A-Z][a-z]{2} \\d{1,2}, \\d{4}";
const AMOUNT = /[$€£]\s?\d|\b(?:USD|EUR|GBP|US)\s?\d|\d\s?[kK]?\s?(?:USD|EUR|GBP|[Dd]ollars|[Ee]uros|[Pp]ounds)\b/;
// What a change costs is typed freely, so it may be a bare number: the whole "cost: ..." part goes
const COST = /,?\s*\bcost: [^;"]*?(?=,\s+\w+: |;|$)(?=(?:[^"]*"[^"]*")*[^"]*$)/g;

/** A record line without its amounts: any clause that names one is dropped, so money stays on its own pages */
export function noAmounts(line: string): string {
  const plain = line.replace(COST, "");
  if (!AMOUNT.test(plain)) return plain;
  // Clauses end at punctuation outside quotes, so a quoted name goes or stays whole
  return plain.split(/(?<=[,;:.]) (?=(?:[^"]*"[^"]*")*[^"]*$)/).filter((clause) => !AMOUNT.test(clause)).join(" ").replace(/[,;:]$/, "");
}

// A quoted title read back; the record keeps the first 48 characters of a longer one
const unquote = (q: string) => (q === "blank" ? "" : q.replace(/^"|"$/g, ""));

// What one recorded line says a card was before it, given the card as it stood after
function undo(line: string, after: PastCard): { was: Patch; set: Patch } | undefined {
  let m: RegExpExecArray | null;
  const [, a = "", b = ""] = /^status (.+) → (.+)$/.exec(line) ?? [];
  if (a) return { was: { status: STATUS_OF.get(a) ?? a }, set: { status: STATUS_OF.get(b) ?? b } };
  if (line.startsWith("renamed ")) {
    const now = recordQuote(after.title), tail = ` → ${now}`;
    // The title after is known, so a title that holds an arrow of its own still reads back right
    const before = line.endsWith(tail) ? line.slice(8, -tail.length) : /^renamed (.+) → (?:.+)$/.exec(line)?.[1];
    return before === undefined ? undefined : { was: { title: unquote(before) }, set: { title: after.title } };
  }
  if ((m = new RegExp(`^due (${DAY}|none) → (${DAY})$`).exec(line)) || (m = new RegExp(`^due date (${DAY}) cleared$`).exec(line))) {
    const change = dateChange({ details: [line] });
    return { was: { dueDate: change?.from }, set: { dueDate: change?.to } } as { was: Patch; set: Patch };
  }
  if ((m = /^assigned to (.+?)(?: \(was (.+)\))?$/.exec(line))) return { was: { assignee: m[2] }, set: { assignee: m[1] } } as { was: Patch; set: Patch };
  if ((m = /^unassigned from (.+)$/.exec(line))) return { was: { assignee: m[1] }, set: { assignee: undefined } } as { was: Patch; set: Patch };
  // What blocked work waits on, as the record quotes it
  if ((m = /^waiting on (none|".*") → (none|".*")$/.exec(line))) {
    const said = (q: string) => (q === "none" ? undefined : unquote(q));
    return { was: { waitingOn: said(m[1] ?? "none") }, set: { waitingOn: said(m[2] ?? "none") } } as { was: Patch; set: Patch };
  }
  return undefined;
}

const MOMENTS: Record<string, MomentKind> = {
  "decision.approved": "decision", "decision.changed": "decision", "option.approved": "decision", approve: "decision", choose: "decision",
  "change.agreed": "approval", "purchase.agreed": "approval", accept: "approval",
  "handoff.accepted": "delivery", "project.moved": "phase",
};

type Card = Pick<Item, "id" | "kind" | "title" | "status" | "rank" | "createdAt" | "updatedAt"> & Partial<Pick<Item, "assigneeId" | "dueDate" | "archivedAt" | "completedAt" | "fields" | "parentId">>;
type Recorded = Pick<AuditEvent, "at" | "action" | "target" | "summary" | "details"> & { by?: string };

/**
 * Read a project's record into a date line. `items` are the items the reader may open today, of every kind; `events`
 * are the record's entries in any order, each with its author's name in `by`; `also` are other things whose dates
 * count as moments (deliverables). An entry about anything not given here is ignored. `readFrom` is where the reading
 * stopped when the record was too long, and `nameOf` gives a member's name as the record would write it
 */
export function playback(
  project: Pick<Project, "id" | "key" | "stageId" | "createdAt">, items: readonly Card[], events: readonly Recorded[],
  when: { today: string; timeZone?: string | undefined; stages: readonly Stage[]; otherStages?: readonly Stage[]; readFrom?: string | undefined; nameOf?: (userId: string) => string; also?: readonly string[] },
): Playback {
  const { today, timeZone, stages, readFrom, nameOf = String } = when;
  const dayOf = (at: string) => dateIn(at, timeZone);
  const known = new Set([project.id, ...items.map((i) => i.id), ...(when.also ?? [])]);
  const record = events.filter((e) => known.has(e.target)).sort((a, b) => b.at.localeCompare(a.at));
  const mine = new Map<string, Recorded[]>();
  for (const e of record) mine.set(e.target, [...(mine.get(e.target) ?? []), e]);

  const cards: PastCard[] = [], born: Record<string, string> = {}, steps: PastStep[] = [];
  // When each card's days here began, and which came in from another project
  const bornAt = new Map<string, string>(), movedIn = new Map<string, string>();
  let detail: string | undefined, inferred = 0;
  const here = `${project.key}: moved "`;
  for (const item of items) {
    if (!onBoard(item.kind)) continue;
    const now: PastCard = { id: item.id, kind: item.kind, title: item.title, status: item.status, rank: item.rank, ...(item.assigneeId ? { assignee: nameOf(item.assigneeId) } : {}), ...(item.dueDate ? { dueDate: item.dueDate } : {}), ...(typeof item.fields?.waitingOn === "string" && item.fields.waitingOn.trim() ? { waitingOn: item.fields.waitingOn.trim() } : {}), ...(item.archivedAt ? { archived: true as const } : {}) };
    cards.push(now);
    const state = { ...now };
    let birth = item.createdAt, taken = 0;
    const word = (status: string | undefined) => STATUS_WORDS[status ?? ""] ?? status;
    const step = (at: string, set: Patch, was: Patch, said?: { lines: string[]; by?: string | undefined }) => {
      const guess = !said;
      steps.push({ at, day: dayOf(at), id: item.id, set, was, lines: said?.lines.map(noAmounts).filter(Boolean) ?? [`status ${word(was.status)} → ${word(set.status)}`], ...(said?.by ? { by: said.by } : {}), ...(guess ? { inferred: true as const } : {}) });
      Object.assign(state, was);
      taken++;
      if (guess) inferred++;
    };
    // A status the record doesn't lead to: the card was finished some other way, and says when
    const bridge = (after: string, to: string) => {
      if (state.status === to) return;
      const done = state.status === "done" && item.completedAt && item.completedAt > after ? item.completedAt : undefined;
      // Out of the backlog with no edit that says so: accepting a request does that, and its entry has the time
      const accepted = to === "backlog" && state.status === "open" ? (mine.get(item.id) ?? []).filter((e) => e.action === "request.triaged" && e.at > after && e.summary.startsWith(`${project.key}: accepted a request: `)).at(-1)?.at : undefined;
      step(done ?? accepted ?? (item.updatedAt > after && !taken ? item.updatedAt : after), { status: state.status }, { status: to });
    };
    // Set aside when the project closed: the card keeps what it was, and that was the last thing done to it
    const aside = item.fields?.[SET_ASIDE];
    if (item.status === "cancelled" && typeof aside === "string" && item.updatedAt > birth) step(item.updatedAt, { status: "cancelled" }, { status: aside });
    for (const e of mine.get(item.id) ?? []) {
      if (e.at < birth) break;
      // Moved in from another project: its days here start then
      if (e.action === "item.moved" && e.summary.startsWith(here) && e.summary.includes(" here from ")) { birth = e.at; movedIn.set(item.id, e.at); break; }
      if (e.action === "item.archived") { step(e.at, { archived: true }, { archived: undefined } as Patch, { lines: ["archived"], by: e.by }); continue; }
      if (e.action === "item.restored") { step(e.at, { archived: undefined } as Patch, { archived: true }, { lines: ["restored from the archive"], by: e.by }); continue; }
      // An edit from before edits said what they changed: nothing earlier can be vouched for
      if (e.action.endsWith(".updated") && !e.details) { if (!detail || e.at > detail) detail = e.at; continue; }
      const set: Patch = {}, was: Patch = {}, lines: string[] = [];
      for (const line of e.details ?? []) {
        const change = undo(line, state);
        if (!change) continue;
        lines.push(line);
        if (change.set.status !== undefined) bridge(e.at, change.set.status);
        Object.assign(set, change.set);
        Object.assign(was, change.was);
      }
      if (lines.length) step(e.at, set, was, { lines, by: e.by });
    }
    // Finished, with nothing on record that finished it: it was open until the time it says it was done
    if (state.status === "done" && item.completedAt && dayOf(item.completedAt) > dayOf(birth)) bridge(birth, "open");
    bornAt.set(item.id, birth);
  }
  // Only the top card of a move is on record: what sits under it came with it
  const parents = new Map(items.map((i) => [i.id, i.parentId]));
  for (const item of items) {
    for (let up = item.parentId, n = 0; up && n < 20; up = parents.get(up), n++) {
      const came = movedIn.get(up);
      // Unless it was put under that card here, afterwards: then its days here are its own
      const joined = (mine.get(item.id) ?? []).some((e) => e.at > (came ?? "") && e.details?.includes("moved under another item"));
      if (came && !joined && came > (bornAt.get(item.id) ?? "")) bornAt.set(item.id, came);
    }
  }
  for (const [id, at] of bornAt) born[id] = dayOf(at);
  // Each card's steps were found newest first; turned round, two at the same instant keep the order they happened in
  const stay = steps.filter((s) => s.at >= (bornAt.get(s.id) ?? ""));
  steps.length = 0;
  steps.push(...stay);
  steps.reverse().sort((a, b) => a.at.localeCompare(b.at));

  // The lane the project stood in: each move names where it went, so the first lane holds until the first move
  const shown = stages.filter((s) => !s.hidden);
  const lanes: Playback["lanes"] = [];
  const moments: PastMoment[] = [];
  const key = `${project.key}: `;
  for (const e of [...record].reverse()) {
    if (e.action === "project.moved" && e.target === project.id) {
      const said = /^Moved \S+ to (.+)$/.exec(e.summary)?.[1] ?? "";
      const named = (list: readonly Stage[]) => list.find((s) => s.name === said) ?? list.find((s) => said.startsWith(`${s.name} (`));
      // A lane of the workflow the project ran on then shows as the lane that took its place in this one
      const other = named(stages) ? undefined : named(when.otherStages ?? []);
      const lane = named(stages) ?? (other ? placeIn(stages, other) : undefined);
      if (lane) lanes.push({ at: e.at, day: dayOf(e.at), stageId: lane.id });
    }
    // A card's days in another project are that project's story
    if (e.at < (bornAt.get(e.target) ?? "")) continue;
    const milestone = e.details?.some((l) => /^status .+ → Done$/.test(l)) && items.find((i) => i.id === e.target)?.kind === "milestone";
    const kind: MomentKind | undefined = MOMENTS[e.action] ?? (milestone ? "delivery" : dateChange(e) ? "date" : undefined);
    if (!kind) continue;
    // A date that moved or a milestone reached: the card's name and the one line that says it, not the whole edit
    const about = e.target === project.id ? "Finish" : items.find((i) => i.id === e.target)?.title;
    const said = kind === "date" ? e.details?.find((l) => dateChange({ details: [l] })) : milestone && !MOMENTS[e.action] ? e.details?.find((l) => /^status .+ → Done$/.test(l)) : undefined;
    const line = noAmounts(about && said ? `${about}: ${said}` : e.summary.startsWith(key) ? e.summary.slice(key.length) : e.summary);
    if (line) moments.push({ at: e.at, day: dayOf(e.at), kind, line: line.charAt(0).toUpperCase() + line.slice(1), target: e.target, ...(e.by ? { by: e.by } : {}) });
  }

  const began = dayOf(project.createdAt), kept = plusDays(today, -KEPT_DAYS);
  // With no move on record the project has stood where it stands. With the record cut short, where it stood before the
  // first move read is unknown, so the line starts at that move
  const short = Boolean(readFrom) || began < kept;
  const firstLane = !lanes.length ? project.stageId : short ? (lanes[0]?.stageId ?? project.stageId) : (shown[0] ?? stages[0])?.id ?? project.stageId;
  // The day after an edit that didn't say what it changed is the first the record can vouch for
  const starts: [string, Playback["why"]][] = [[began, "began"], ...(readFrom ? [[dayOf(readFrom), "cut"] as [string, Playback["why"]]] : []), [kept, "cut"], ...(short && lanes[0] ? [[lanes[0].day, "cut"] as [string, Playback["why"]]] : []), ...(detail ? [[plusDays(dayOf(detail), 1), "detail"] as [string, Playback["why"]]] : [])];
  const [from, why] = starts.reduce((late, s) => (s[0] > late[0] ? s : late));
  const first = from > today ? today : from;
  return { from: first, to: today, why, cards, born, steps, lanes, firstLane, lane: project.stageId, moments: moments.filter((m) => m.day >= first && m.day <= today), inferred };
}

/** The board at the end of `day`: the cards that existed and weren't put away, each as it stood, and the project's lane.
 * Today, or later, is the board as it is */
export function boardOn(p: Playback, day: string): { day: string; cards: PastCard[]; stageId: string } {
  const at = day < p.from ? p.from : day > p.to ? p.to : day;
  if (at >= p.to) return { day: at, cards: p.cards.filter((c) => !c.archived), stageId: p.lane };
  const state = new Map(p.cards.filter((c) => (p.born[c.id] ?? p.to) <= at).map((c) => [c.id, { ...c }]));
  // Newest first, back to the day asked for
  for (let i = p.steps.length - 1; i >= 0; i--) {
    const s = p.steps[i];
    if (!s || s.day <= at) break;
    const card = state.get(s.id);
    if (card) Object.assign(card, s.was);
  }
  const stageId = p.lanes.filter((l) => l.day <= at).at(-1)?.stageId ?? p.firstLane;
  return { day: at, cards: [...state.values()].filter((c) => !c.archived), stageId };
}

/** The steps and moments of one day, in order, for "what changed and who did it" */
export const onDay = (p: Playback, day: string) => ({ steps: p.steps.filter((s) => s.day === day), moments: p.moments.filter((m) => m.day === day) });

/** Nothing to play: no card began, moved, or changed after the line's first day, and the project stayed in one lane */
export const nothingToPlay = (p: Playback) => ![...p.steps, ...p.lanes, ...p.moments].some((x) => x.day > p.from) && Object.values(p.born).every((day) => day <= p.from);
