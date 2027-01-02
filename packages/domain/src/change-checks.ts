// packages/domain/src/change-checks.ts - What a draft invoice can't be issued with, about the changes it bills. The API asks;
// apart from billing.ts so the portal's first screen doesn't carry it.


import { WORK_TYPES, addsCost, agreedSince, changeDropped, changeLeft, changeSums, lineCents, namedBy, overBilled, titledFor, titleOf, workLines, type InvoiceFields, type InvoiceLine } from "./billing.ts";
import type { Item } from "./model.ts";
import { phaseFor, phases } from "./phases.ts";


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
 * It has their titles, or asks for exactly what all of them come to. A line inside what is left of the work bills that.
 * `elsewhere` is a change of another phase, which has invoices of its own
 */
export function changesOnOneLine(draft: { id?: string; createdAt?: string; fields: Pick<InvoiceFields, "type" | "lines"> }, items: Rec[]): { line: InvoiceLine; changes: Rec[]; elsewhere?: true } | undefined {
  const { type, lines } = draft.fields, phase = phaseFor(draft, items);
  if (!phase || (type !== "progress" && type !== "final")) return undefined;
  const named = namedBy(items), read = workLines(draft, items).lines, left = (c: Rec) => changeLeft(c, items);
  const owed = (p: typeof phase) => agreedSince(p.decision as never, p.items).filter((c) => addsCost(c) && left(c) !== 0);
  // One whose own lines here bill all that is left of it is done, whatever else another line says
  const own = (c: Rec) => read.filter((l) => l.ref === c.id), done = (c: Rec) => own(c).length > 0 && own(c).reduce((n, l) => n + lineCents(l), 0) >= (left(c) ?? 0);
  const mine = owed(phase), open = mine.filter((c) => !done(c)), away = phases(items).filter((p) => p.decision.id !== phase.decision.id).flatMap(owed);
  if (!mine.length && !away.length) return undefined;
  // Named for the work, a line can still ask for more than is left of it
  const over = overBilled({ type, typed: true, lines: read }, items, "", draft) !== undefined;
  for (const [n, line] of lines.entries()) {
    const cents = lineCents(line), ref = read[n]?.ref, as = items.find((i) => i.kind === "change" && i.id === ref);
    if (named(line) || cents <= 0) continue;
    const told = (list: Rec[]) => {
      // Longest first, each taken out once found, so "Form" isn't found inside "Spanish form"
      let words = ` ${plain(line.text)} `;
      return [...list].sort((a, b) => titleOf(b).length - titleOf(a).length).filter((c) => {
        const title = ` ${plain(titleOf(c))} `;
        if (title.length < 5 || !words.includes(title)) return false;
        words = words.replace(title, "  ");
        return true;
      });
    };
    const here = told(mine.filter((c) => c.id === ref || open.includes(c))), sum = (list: Rec[]) => list.reduce((m, c) => m + (left(c) ?? NaN), 0);
    // Named for another phase's change, and not for one of this phase's or for the work
    const other = !here.length && (as ? !titledFor(line, titleOf(as)) : !ref) ? told(away) : [];
    if (other.length) return { line, changes: other, elsewhere: true };
    if (as) {
      // Read as one change, it bills only that one: not when it names another alone, or asks for more than the one it starts with
      const others = here.filter((c) => c.id !== ref), most = Math.max(0, ...changeSums(as));
      if (others.length && !titledFor(line, titleOf(as)) && others.length === here.length) return { line, changes: others };
      if (here.length > 1 && (!most || cents > most)) return { line, changes: here };
      continue;
    }
    const past = over || !ref;
    if (here.length > 1 && (past || sum(here) === cents)) return { line, changes: here };
    if (here.length && !ref) return { line, changes: here };
    const priced = open.filter((c) => left(c) !== undefined);
    if (past && priced.length > 1 && sum(priced) === cents) return { line, changes: priced };
  }
  return undefined;
}

const plain = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
