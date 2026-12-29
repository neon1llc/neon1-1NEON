// packages/domain/src/phases.ts - Work approved in phases: an option marked "adds to what's approved" makes a second
// decision that stands beside the first. Each phase keeps its own price, deposit, hours, changes, and invoices, so the
// billing rules read one phase at a time and a project's money is the sum of them. One decision in force is one phase:
// everything then reads exactly as it did before there were any.


import { decisionsInForce, type Item } from "./model.ts";


// The parts of an item this reads; drafts and previews carry less than a stored one
type Rec = Pick<Item, "id" | "status" | "fields"> & { kind: string; createdAt?: string };
type Decided = { id: string; title: string; fields: Record<string, unknown> };

/**
 * A decision and every earlier one it replaced, directly or through another. Money invoiced on any of
 * them counts toward it, so changing to a different option never asks for the same money twice
 */
export function lineage(d: Pick<Decided, "id" | "fields">, items: readonly { id: string; kind: string; fields: Record<string, unknown> }[]): Set<string> {
  const byId = new Map(items.filter((i) => i.kind === "decision").map((i) => [i.id, i]));
  const ids = new Set<string>();
  const todo = [d.id];
  while (todo.length) {
    const id = todo.pop()!;
    if (ids.has(id)) continue;
    ids.add(id);
    const replaced = (id === d.id ? d : byId.get(id))?.fields.supersedes;
    if (Array.isArray(replaced)) todo.push(...(replaced as string[]));
  }
  return ids;
}

/**
 * The decisions in force that approving this option would replace. None when it adds to what's approved. An option
 * marked as adding takes the place of one already added on the same base, so two choices for a second phase stay
 * choices; revised terms replace only the phase they revise; anything else replaces everything approved, as it says
 */
export function replacedBy<T extends { id: string; kind: string; status: string; fields: Record<string, unknown> }>(option: Pick<T, "id" | "fields">, items: T[]): T[] {
  const live = decisionsInForce(items);
  if (option.fields.adds) return live.filter((d) => d.fields.adds === option.fields.adds);
  if (live.length < 2 || !option.fields.revises) return live;
  const optionOf = new Map(items.filter((i) => i.kind === "decision").map((d) => [d.id, d.fields.optionId]));
  const mine = live.filter((d) => [...lineage(d, items)].some((id) => optionOf.get(id) === option.fields.revises));
  return mine.length ? mine : live;
}

// Each phase's decision, every decision before it in its line, and when its line began
function lines(items: readonly Rec[]) {
  const live = decisionsInForce(items as Rec[]);
  const at = new Map(items.filter((i) => i.kind === "decision").map((i) => [i.id, String(i.fields.approvedAt ?? "")]));
  return live.map((d) => {
    const ids = lineage(d, items);
    return { d, ids, from: [...ids].map((id) => at.get(id) ?? "").filter(Boolean).sort()[0] ?? "" };
  }).sort((a, b) => a.from.localeCompare(b.from));
}
type Line = ReturnType<typeof lines>[number];

// Which phase a record belongs to: the one it names, the one its invoice is for, or the latest begun when it was made.
// Undefined for what every phase shares (options, purchases, handover steps, and the rest)
function phaseOfItem(i: Rec, all: Line[], byId: Map<string, Rec>, seen = 0): Line | undefined {
  const holding = (id: unknown) => (id ? all.find((l) => l.ids.has(String(id))) : undefined);
  const begun = (at: unknown) => all.filter((l) => l.from <= String(at ?? "~")).at(-1) ?? all[0];
  const via = (id: unknown) => { const x = seen < 3 && id ? byId.get(String(id)) : undefined; return x && phaseOfItem(x, all, byId, seen + 1); };
  if (i.kind === "decision") return holding(i.id) ?? all.find((l) => !l.d.fields.adds) ?? all[0];
  if (i.kind === "payment") return via(i.fields.invoiceId);
  if (i.kind === "time") return holding(i.fields.phase) ?? via(i.fields.invoiceId) ?? begun(i.createdAt);
  if (i.kind === "change") return begun(i.createdAt);
  if (i.kind !== "invoice") return undefined;
  const refs = ((i.fields.lines ?? []) as { ref?: string }[]).map((l) => l.ref).filter(Boolean);
  const named = holding(i.fields.phase) ?? refs.map(holding).find(Boolean);
  if (named) return named;
  // A credit is on its invoice; a line for a change bills the phase the change belongs to
  if (i.fields.type === "credit" && i.fields.appliesTo) return via(i.fields.appliesTo) ?? begun(i.createdAt);
  const change = refs.map((r) => byId.get(r!)).find((x) => x?.kind === "change");
  return change ? phaseOfItem(change, all, byId, seen + 1) : begun(i.createdAt);
}

/**
 * The project as one phase sees it: its own decisions, invoices, payments, hours, and changes, with what the phases
 * share. With one decision in force it's the same list, so nothing about a project with one phase changes
 */
export function phaseItems<T extends Rec>(d: Pick<Decided, "id" | "fields">, items: T[]): T[] {
  // A decision being previewed isn't in the list yet
  const known = items.some((i) => i.id === d.id);
  const pool: Rec[] = known ? items : [...items, { id: d.id, kind: "decision", status: "approved", fields: { approvedAt: "~", ...d.fields } }];
  const all = lines(pool);
  if (all.length < 2) return items;
  const byId = new Map(pool.map((i) => [i.id, i]));
  const mine = all.find((l) => l.ids.has(d.id)) ?? all[0]!;
  return items.filter((i) => { const l = phaseOfItem(i, all, byId); return !l || l === mine; });
}

/** Every phase in force, in the order they were approved, each with the items it sees. Empty before the first approval */
export function phases<T extends Rec>(items: T[]): { decision: T; items: T[] }[] {
  const all = lines(items);
  return all.map((l) => ({ decision: l.d as T, items: all.length < 2 ? items : phaseItems(l.d as unknown as Decided, items) }));
}

/** The decision in force that an invoice is for (a draft's fields count too), with its phase's items */
export function phaseFor<T extends Rec>(invoice: { id?: string; fields: Record<string, unknown>; createdAt?: string }, items: T[]): { decision: T; items: T[] } | undefined {
  const all = lines(items);
  if (all.length < 2) return all[0] && { decision: all[0].d as T, items };
  const byId = new Map(items.map((i) => [i.id, i as Rec]));
  const l = phaseOfItem({ id: invoice.id ?? "", kind: "invoice", status: "", fields: invoice.fields, createdAt: invoice.createdAt }, all, byId)!;
  return { decision: l.d as T, items: phaseItems(l.d as unknown as Decided, items) };
}

/** Do these lines ask for money on more than one phase? Each phase is invoiced on its own, so its deposit and price can be checked */
export function mixesPhases(invoiceLines: readonly { ref?: string | undefined }[], items: Rec[]): boolean {
  const all = lines(items);
  return all.length > 1 && new Set(invoiceLines.map((x) => all.find((l) => l.ids.has(x.ref ?? ""))).filter(Boolean)).size > 1;
}
