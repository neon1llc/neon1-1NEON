// apps/web/src/lib/labelpick.ts - What the label picker lists for a search, and what Enter does there.


import type { Label } from "@1neon/domain";
import { labelName, labelTree } from "./work.ts";


type Named = Pick<Label, "id" | "name" | "parentId">;


/** The labels a search lists, in the picker's order. A nested one also matches by its parent's name; no search lists all */
export function listedLabels<T extends Named>(labels: readonly T[], q: string): { label: T; depth: 0 | 1 }[] {
  const byId = new Map(labels.map((l) => [l.id, l]));
  const text = q.trim().toLowerCase();
  return labelTree(labels).filter(({ label }) => !text || labelName(label, byId).toLowerCase().includes(text));
}


/** Enter in the search: toggle the label named exactly that, else the first one listed; create one when none is. Nothing for an empty search */
export function enterChoice(labels: readonly Named[], q: string): { toggle: string } | { create: true } | null {
  const text = q.trim().toLowerCase();
  if (!text) return null;
  const rows = listedLabels(labels, q);
  const hit = rows.find(({ label }) => label.name.toLowerCase() === text) ?? rows[0];
  return hit ? { toggle: hit.label.id } : { create: true };
}
