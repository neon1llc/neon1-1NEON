// apps/web/src/lib/projectSpots.ts - The cards inside a project that have an address of their own, so search can
// open one and a link to it can be kept. Addresses come from fixed words, never from a card's title or a name.
// Search offers a card only when the project's own data shows it, and that data is already what this person may see.

import { CareFields, isFinished, KIND_LAYER, RECORD_KINDS, type DocumentRecord, type Item, type ItemKind, type Layer, type Project } from "@1neon/domain";
import { layerName, layerSlug } from "../components/ui.tsx";
import { KIND_LABEL } from "./kinds.ts";

/** A group of one kind on a layer's tab: the four that emails and pages already link to keep their names */
const ANCHOR: Partial<Record<ItemKind, string>> = { option: "options", file_request: "files", change: "changes", purchase: "purchases" };
export const groupAnchor = (kind: ItemKind) => ANCHOR[kind] ?? `group-${kind}`;

/** The Overview's Due dates: the next five open items with a date. A project that is over has nothing coming due */
export const dueSoon = (project: Project, items: Item[], over: boolean) => over ? [] : items
  .filter((i) => i.dueDate && !isFinished(i.status) && !RECORD_KINDS.has(i.kind) && !["option", "metric", "purchase", "update"].includes(i.kind))
  .sort((a, b) => a.dueDate!.localeCompare(b.dueDate!))
  .slice(0, 5);

/** `where` is the part of the project it is on, so two cards of one name can be told apart */
export type ProjectSpot = { to: string; title: string; where: string; words?: string };
// Kinds with a list of their own elsewhere on the tab, or none
const NO_GROUP = new Set<ItemKind>(["decision", "proposal", "invoice", "payment", "time", "milestone"]);

export function projectSpots({ project, items, docs, over, canWrite, prospect }: { project: Project; items: Item[]; docs: DocumentRecord[]; over: boolean; canWrite: boolean; prospect: boolean }): ProjectSpot[] {
  const top = (anchor: string, title: string, words?: string): ProjectSpot => ({ to: `overview#${anchor}`, title, where: "Overview", words });
  const on = (layer: Layer, anchor: string, title: string, words?: string): ProjectSpot => ({ to: `${layerSlug(layer)}#${anchor}`, title, where: layerName(layer), words });
  const spots = [
    top("card-status", "Status", "health target date workflow"),
    top("people", "People", "roles decision maker"),
    top("card-measures", "Measures", "baseline target metrics"),
    top("card-files", "Project files", "documents uploads"),
  ];
  if (project.summary || project.outcome || canWrite) spots.push(top("card-summary", "Summary", "done when outcome"));
  if (dueSoon(project, items, over).length) spots.push(top("card-due", "Due dates", "deadlines late"));
  // Shown for certain once the work is approved; before that only the record says whether a date has moved
  if (items.some((i) => i.kind === "decision") && project.targetDate) spots.push(top("card-dates", "Have the dates held?", "deliverables moved late slipped finish"));
  if (items.some((i) => i.kind === "update")) spots.push(top("card-updates", "Latest updates", "news"));
  if (items.some((i) => i.kind === "care" && CareFields.safeParse(i.fields).success)) spots.push(top("card-care", "Care hours", "plan month"));

  const has = new Set(items.map((i) => i.kind));
  for (const kind of Object.keys(KIND_LAYER) as ItemKind[])
    if (has.has(kind) && !NO_GROUP.has(kind)) spots.push(on(KIND_LAYER[kind], groupAnchor(kind), KIND_LABEL[kind][1]));
  for (const layer of new Set(docs.flatMap((d) => (d.layer ? [d.layer] : []))))
    spots.push(on(layer, "group-filed", "Files", "documents uploads"));
  // Hours and invoices open once neon1 and the organization are working together
  if (!prospect && has.has("time")) spots.push(on("execution", "hours", "Hours", "time logged estimate"));
  if (!prospect && has.has("invoice")) spots.push(on("execution", "billing", "Invoices", "billing pay"));
  return spots;
}
