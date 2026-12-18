// apps/api/src/retire.ts - Move an organization's data off the two retired ideas: a Workbench project runs on
// the Core workflow at the matching lane, and each milestone becomes a deliverable with the same date, its
// sub-items counting toward it. The milestone item is archived, never deleted. Safe to run again.


import { BUILT_IN_WORKFLOWS, CORE, Deliverable, newId, placeIn, stagesFor, type Tenant } from "@1neon/domain";
import type { Repo } from "./store/repo.ts";
import type { WriteOp } from "./store/types.ts";


// The same limit routes/work.ts keeps on a project's deliverables
const MAX_DELIVERABLES = 100;


/** What one run changed in one organization */
export interface Retired { benches: number; milestones: number; rules: number; skipped: string[] }

// The Build lane's move-on rule from before milestones became deliverables, and its words now
const OLD_RULE = "All milestone tasks done";
const NEW_RULE = "All planned work done";

/** Retire Workbench projects and milestones in one organization */
export async function retireLegacy(repo: Repo, t: Tenant, actor = "script"): Promise<Retired> {
  const out: Retired = { benches: 0, milestones: 0, rules: 0, skipped: [] };
  // Stored lanes keep the default words they were copied with: say deliverables' "planned work", not milestones
  const swap = <S extends { exit: string }>(list: S[]) => list.map((s) => (s.exit === OLD_RULE ? (out.rules++, { ...s, exit: NEW_RULE }) : s));
  const stages = swap(t.stages);
  const workflows = t.workflows?.map((w) => ({ ...w, stages: swap(w.stages) }));
  if (out.rules) {
    const ts0 = new Date().toISOString();
    await repo.table.write([repo.tenantOp({ ...t, stages, ...(workflows ? { workflows } : {}), version: t.version + 1, updatedAt: ts0, updatedBy: actor }, { version: t.version })]);
  }
  const core = BUILT_IN_WORKFLOWS.find((w) => w.id === CORE)!;
  const ts = new Date().toISOString();
  for (const p of await repo.listProjects(t.id)) {
    // A Workbench project: Core's lanes, at the lane matching where it stood
    if (p.workflow === "bench") {
      const was = stagesFor(t, p).find((s) => s.id === p.stageId);
      const flow = p.flow ?? core.id;
      const to = placeIn(stagesFor(t, { ...p, flow }), was);
      const next = { ...p, workflow: "neon" as const, flow, stageId: to.id, ...(to.id === p.stageId ? {} : { stageEnteredAt: ts }), version: p.version + 1, updatedAt: ts, updatedBy: actor };
      await repo.table.write([repo.projectOp(next, { version: p.version }), repo.auditOp({ tenantId: t.id, actorId: actor, action: "project.updated", target: p.id, summary: `${p.key} now runs on NEON's phases (Workbench retired)` })]);
      out.benches++;
    }
    // Each open milestone: a deliverable with its name, notes, and date
    const items = await repo.listItems(t.id, p.id);
    const milestones = items.filter((i) => i.kind === "milestone" && !i.archivedAt);
    if (!milestones.length) continue;
    let room = MAX_DELIVERABLES - (await repo.listDeliverables(t.id, p.id)).length;
    for (const m of milestones) {
      if (room <= 0) { out.skipped.push(`${p.key}: "${m.title}" (deliverable limit)`); continue; }
      const d = Deliverable.parse({ tenantId: t.id, projectId: p.id, id: newId("d"), name: m.title.slice(0, 120), summary: m.body.slice(0, 500), ...(m.dueDate ? { dueDate: m.dueDate } : {}), version: 1, createdAt: ts, updatedAt: ts, updatedBy: actor });
      const kids = items.filter((i) => i.parentId === m.id && !i.deliverableId);
      const ops: WriteOp[] = [
        repo.deliverableOp(d, { create: true }),
        ...kids.map((k) => repo.itemOp({ ...k, deliverableId: d.id, version: k.version + 1, updatedAt: ts, updatedBy: actor }, { version: k.version })),
        repo.itemOp({ ...m, archivedAt: ts, version: m.version + 1, updatedAt: ts, updatedBy: actor }, { version: m.version }),
        repo.auditOp({ tenantId: t.id, actorId: actor, action: "deliverable.created", target: d.id, summary: `${p.key}: milestone "${m.title}" is now a deliverable` }),
      ];
      // A transaction holds 100 writes; a milestone with more sub-items than that is left for a person
      if (ops.length > 100) { out.skipped.push(`${p.key}: "${m.title}" (too many sub-items)`); continue; }
      await repo.table.write(ops);
      out.milestones++;
      room--;
    }
  }
  return out;
}
