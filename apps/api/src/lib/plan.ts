// apps/api/src/lib/plan.ts - The checks on an item's planning fields, shared by item create and edit.


import { datesProblem, isPlannable, parentProblem, type ItemKind, type Project } from "@1neon/domain";
import type { Context } from "hono";
import { fail, who, type Env } from "./http.ts";
import type { Kit } from "./kit.ts";


/** The planning fields an item create or edit may carry. null clears a field; undefined leaves it */
export interface PlanChange {
  priority?: string;
  startDate?: string | null;
  labelIds?: string[];
  parentId?: string | null;
  deliverableId?: string | null;
  partId?: string | null;
  estimateHours?: number | null;
  loggedHours?: number | null;
}


/**
 * Refuse planning fields that don't hold: hours from anyone but neon1, planning on a record, a start after
 * the due date, labels or a deliverable or part that aren't the project's, and a parent that would make a loop.
 * `after` is the item's start and due date once the edit lands; only fields the edit sends are checked,
 * so an item that already points at something since removed can still be edited
 */
export async function checkPlan(k: Kit, c: Context<Env>, p: Project, kind: ItemKind, change: PlanChange, after: { startDate?: string | null; dueDate?: string | null }, selfId?: string) {
  const { repo } = k;
  if ((change.estimateHours !== undefined || change.loggedHours !== undefined) && !who(c).actor.operator) fail(403, "neon1_only", "Hours are set by neon1.");
  if (!isPlannable(kind) && ((change.priority && change.priority !== "none") || change.labelIds?.length || change.startDate || change.parentId || change.deliverableId || change.partId || change.estimateHours != null || change.loggedHours != null)) {
    fail(400, "invalid", "Records take no priority, labels, start date, sub-items, deliverable, part, or hours.");
  }
  const dates = datesProblem(after.startDate, after.dueDate);
  if (dates) fail(400, "invalid", dates);
  if (change.labelIds?.length) {
    if (new Set(change.labelIds).size !== change.labelIds.length) fail(400, "invalid", "A label can be added once.");
    const have = new Set((await repo.listLabels(p.tenantId, p.id)).map((l) => l.id));
    if (change.labelIds.some((l) => !have.has(l))) fail(400, "invalid", "Choose labels from this project.");
  }
  if (change.parentId) {
    const problem = parentProblem(await repo.listItems(p.tenantId, p.id), selfId, change.parentId);
    if (problem) fail(400, "invalid", problem);
  }
  if (change.deliverableId && !(await repo.getDeliverable(p.tenantId, p.id, change.deliverableId))) fail(400, "invalid", "Choose a deliverable from this project.");
  if (change.partId && !(await repo.getPart(p.tenantId, p.id, change.partId))) fail(400, "invalid", "Choose a part from this project.");
}
