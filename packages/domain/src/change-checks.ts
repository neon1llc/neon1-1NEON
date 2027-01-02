// packages/domain/src/change-checks.ts - What a draft invoice can't be issued with, about the changes it bills. The API asks;
// apart from billing.ts so the portal's first screen doesn't carry it.


import { WORK_TYPES, addsCost, agreedSince, changeDropped, changeLeft, changeSums, lineCents, namedBy, overBilled, titledFor, titleOf, workLines, type InvoiceFields, type InvoiceLine } from "./billing.ts";
import type { Item } from "./model.ts";
import { phaseFor } from "./phases.ts";


type Rec = Pick<Item, "id" | "status" | "fields"> & { kind: string };


/**
 * The first change this draft asks money for that the client doesn't owe as things stand: dropped since, not approved (or
 * its approval ended when it was edited), approved at no cost, or inside the price in force already. A line bills the change
 * it names, or, typed by hand, the one whose title it starts with
 */
export function changeNotOwed(draft: { id?: string; createdAt?: string; fields: Pick<InvoiceFields, "type" | "lines"> }, items: Rec[]): { change: Rec; why: "dropped" | "waiting" | "free" | "inside" } | undefined {
  const { type, lines } = draft.fields;
  if (type === "credit") return undefined;
  const phase = phaseFor(draft, items), since = String(phase?.decision.fields.approvedAt ?? ""), named = namedBy(items), read = workLines(draft, items).lines;
  const changes = items.filter((i) => i.kind === "change");
  for (const [n, l] of lines.entries()) {
    if (lineCents(l) <= 0) continue;
    const typed = !named(l);
    if (typed && !WORK_TYPES.includes(type)) continue;
    const mine = typed ? changes.filter((c) => titledFor(l, titleOf(c))).sort((a, b) => titleOf(b).length - titleOf(a).length) : changes.filter((c) => c.id === l.ref);
    const why = (c: Rec) => {
      if (changeDropped(c)) return "dropped";
      if (!c.fields.agreed) return "waiting";
      // Typed, and agreed at no cost, it is part of the work, which the price already caps
      if (!addsCost(c)) return typed ? undefined : "free";
      // Typed, and counted toward the price, it is a part of that work
      return String((c.fields.agreed as { at?: unknown }).at ?? "") <= since && (!typed || !read[n]?.ref) ? "inside" : undefined;
    };
    const change = mine[0], reason = change && why(change);
    if (change && reason && mine.every(why)) return { change, why: reason };
  }
  return undefined;
}

/**
 * The line typed by hand that bills approved changes the record can't hold it against. An issued line names one change, so
 * with two or more on it the others would read as never billed, and so would one it bills without starting with its title.
 * It has their titles, or asks for exactly what some of them come to. A line inside what is left of the work bills that
 */
export function changesOnOneLine(draft: { id?: string; createdAt?: string; fields: Pick<InvoiceFields, "type" | "lines"> }, items: Rec[]): { line: InvoiceLine; changes: Rec[] } | undefined {
  const { type, lines } = draft.fields, phase = phaseFor(draft, items);
  if (!phase || (type !== "progress" && type !== "final")) return undefined;
  const named = namedBy(items), read = workLines(draft, items).lines, left = (c: Rec) => changeLeft(c, phase.items);
  // One with a line of its own here is billed there, whatever else another line says
  const here = new Set(read.map((l) => l.ref)), changes = new Set(items.filter((i) => i.kind === "change").map((i) => i.id));
  const agreed = agreedSince(phase.decision as never, phase.items).filter(addsCost), open = agreed.filter((c) => left(c) !== 0 && !here.has(c.id)).sort((a, b) => titleOf(b).length - titleOf(a).length);
  if (!open.length) return undefined;
  // Named for the work, a line can still ask for more than is left of it
  const over = overBilled({ type, typed: true, lines: read }, items, "", draft) !== undefined;
  for (const [n, line] of lines.entries()) {
    const cents = lineCents(line), mine = agreed.filter((c) => c.id === read[n]?.ref && left(c) !== 0);
    if (named(line) || cents <= 0) continue;
    // Longest first, each taken out once found, so "Form" isn't found inside "Spanish form"
    let words = ` ${line.text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ")} `;
    const told = [...mine, ...open].filter((c) => {
      const title = ` ${titleOf(c).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `;
      if (title.length < 5 || !words.includes(title)) return false;
      words = words.replace(title, "  ");
      return true;
    });
    const sum = (list: Rec[]) => list.reduce((m, c) => m + (left(c) ?? NaN), 0);
    // Read as one change, it bills only that one unless it asks for more than it
    if (changes.has(read[n]?.ref ?? "")) {
      const most = mine[0] && Math.max(...changeSums(mine[0]), 0);
      if (told.length > 1 && most && cents > most) return { line, changes: told };
      continue;
    }
    const past = over || !read[n]?.ref;
    if (told.length > 1 && (past || sum(told) === cents)) return { line, changes: told };
    if (told.length && !read[n]?.ref) return { line, changes: told };
    const some = past ? adding(open.slice(0, 12), left, cents) : undefined;
    if (some) return { line, changes: some };
  }
  return undefined;
}

// Two or more of these changes that come to exactly this many cents
function adding(list: Rec[], left: (c: Rec) => number | undefined, cents: number): Rec[] | undefined {
  const priced = list.flatMap((c) => { const n = left(c); return n ? [{ c, n }] : []; });
  for (let pick = 1; pick < 1 << priced.length; pick++) {
    const on = priced.filter((_, i) => pick & (1 << i));
    if (on.length > 1 && on.reduce((sum, x) => sum + x.n, 0) === cents) return on.map((x) => x.c);
  }
  return undefined;
}
