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
 * The line typed by hand that bills two or more approved changes at once: it has their titles, or asks for exactly what all
 * of them come to. An issued line names one change, so the others would read as never billed
 */
export function changesOnOneLine(draft: { id?: string; createdAt?: string; fields: Pick<InvoiceFields, "type" | "lines"> }, items: Rec[]): { line: InvoiceLine; changes: Rec[] } | undefined {
  const { type, lines } = draft.fields, phase = phaseFor(draft, items);
  if (!phase || (type !== "progress" && type !== "final")) return undefined;
  const named = namedBy(items), read = workLines(draft, items).lines, left = (c: Rec) => changeLeft(c, phase.items);
  const open = agreedSince(phase.decision as never, phase.items).filter((c) => addsCost(c) && left(c) !== 0).sort((a, b) => titleOf(b).length - titleOf(a).length);
  // Named for the work, a line can still ask for more than is left of it
  const past = (n: number) => !read[n]?.ref || overBilled({ type, typed: true, lines: read }, items, "", draft) !== undefined;
  for (const [n, line] of lines.entries()) {
    const cents = lineCents(line);
    if (named(line) || cents <= 0 || open.some((c) => changeSums(c).includes(cents) || left(c) === cents)) continue;
    // Longest first, each taken out once found, so "Form" isn't found inside "Spanish form"
    let words = ` ${line.text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ")} `;
    const told = open.filter((c) => {
      const title = ` ${titleOf(c).toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim()} `;
      if (title.length < 5 || !words.includes(title)) return false;
      words = words.replace(title, "  ");
      return true;
    });
    if (told.length > 1) return { line, changes: told };
    const others = open.filter((c) => !lines.some((l) => l.ref === c.id));
    if (past(n) && others.length > 1 && others.reduce((sum, c) => sum + (left(c) ?? NaN), 0) === cents) return { line, changes: others };
  }
  return undefined;
}
