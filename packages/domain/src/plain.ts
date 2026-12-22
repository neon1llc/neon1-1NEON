// packages/domain/src/plain.ts - Plain values from the model that hold no schema, so the web app's first
// download (sign-in and the frame) can use them without Zod. model.ts re-exports them.


import type { z } from "zod";
import type { ItemKind, Layer, MetricFields, Step } from "./model.ts";


/** The menu as it reads today: only a saved "mini" keeps the slim menu showing */
export function menuOf(stored: unknown): "default" | "mini" {
  return stored === "mini" ? "mini" : "default";
}


/**
 * Kinds that are records, not work to finish: decisions, updates, proposal revisions, constraints,
 * invoices, payments, and hours. They never count toward progress, open work, or what's overdue
 */
export const RECORD_KINDS: ReadonlySet<string> = new Set<ItemKind>(["decision", "update", "proposal", "constraint", "invoice", "payment", "time"]);


/** Has this status ended the work, finished or dropped? Cancelled work is never open or overdue */
export const isFinished = (status: string) => status === "done" || status === "cancelled";


// The step ids a lane can stand for (the Step schema in model.ts lists the same)
const STEP_IDS: readonly string[] = ["intake", "listen", "propose", "decide", "build", "verify", "handover", "care", "closed"];


/** The step a lane stands for, if any */
export function stepOf(s: { id: string; step?: Step } | undefined): Step | undefined {
  if (!s) return undefined;
  return s.step ?? (STEP_IDS.includes(s.id) ? (s.id as Step) : undefined);
}


/** Which way is better: a target below the baseline always means lower is better, whatever was stored */
export function betterWhen(m: z.infer<typeof MetricFields>): "up" | "down" {
  if (m.limit) return m.limit === "max" ? "down" : "up";
  if (m.baseline !== undefined && m.target !== undefined && m.target !== m.baseline) return m.target < m.baseline ? "down" : "up";
  return m.direction;
}


// The layer keys, in order (the Layer schema in model.ts is built from this list)
export const LAYERS = ["needs", "execution", "observation", "next"] as const;


/** Which layer tab each kind of item lives under */
export const KIND_LAYER: Record<ItemKind, Layer> = {
  request: "needs",
  discovery: "needs",
  asset: "needs",
  requirement: "needs",
  option: "needs",
  decision: "needs",
  file_request: "needs",
  constraint: "needs",
  proposal: "needs",
  task: "execution",
  milestone: "execution",
  change: "execution",
  risk: "execution",
  update: "execution",
  purchase: "execution",
  invoice: "execution",
  payment: "execution",
  time: "execution",
  signoff: "execution",
  metric: "observation",
  check: "observation",
  incident: "observation",
  handoff: "next",
  runbook: "next",
  training: "next",
  care: "next",
  retro: "next",
};
