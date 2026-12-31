// apps/api/src/routes/work.ts - Planning on a project's work, after Plane: labels, relations between
// items, deliverables, parts, roll-up, request triage, archive, and neon1's saved views. Everyone on a
// project reads these; editors change labels and relations; deliverables state what the client is buying
// and parts plan when, so neon1 sets them, as it alone archives and saves views. Triage is neon1's and the
// client's decision maker's (their admins when none is named).


import {
  ArchiveItemInput, CreateDeliverableInput, CreateLabelInput, CreatePartInput, CreateRelationInput, CreateViewInput, Deliverable, Label, MAX_VIEWS, Part, Relation, SavedView,
  DuplicateItemInput, MoveItemInput, TriageInput, Triage, UpdateDeliverableInput, UpdateLabelInput, UpdatePartInput, UpdateViewInput, archiveProblem, deliverableProgress, labelProblem,
  MOVE_WRITES, canTriage, clockDay, playback, workflowsOf, changeRecord, dateChange, datesHeld, deliverableChanges, isClosed, unrecorded, stagesFor, duplicateLines, duplicateProblem, duplicatedItems, isOwnOrg, moveLines, movedItems, moveProblem, moveSet, newId, normalizeRelation, planLabels, splitRelations, pairOf, partDatesProblem, partProgress, partState, relationProblem, relationsOf, rollups, todayIn, triageProblem, type Item, type Project, unshared } from "@1neon/domain";
import type { Context } from "hono";
import { actorId, body, byRank, check, fail, need, now, who, type Env, nowFor } from "../lib/http.ts";
import type { App, Kit } from "../lib/kit.ts";
import type { WriteOp } from "../store/types.ts";
import { withAuthors } from "../lib/author-names.ts";
import { itemQuota } from "../lib/guards.ts";
import { keys } from "../store/repo.ts";
import { ConflictError } from "../store/types.ts";
import { Named, once, replayKey } from "../lib/once.ts";


// What one project may hold of each, so a list stays a screenful and a partition stays small
const MAX_LABELS = 100;
const MAX_RELATIONS = 1000;
const MAX_DELIVERABLES = 100;
const MAX_PARTS = 100;
// How much of an organization's record one playback reads; a longer one starts its date line where the reading stopped
const PLAYBACK_READ = 10_000;
// Items a transaction may hold beside the part and its audit event (the table allows 100 writes)
const CLEAR_BATCH = 90;


// Work routes: deliverables, parts, labels, relations, triage, archive and saved views
export function workRoutes(app: App, k: Kit) {
  const { repo, project } = k;

  /** neon1's own tools: deliverables, parts, archive, saved views */
  const neon1 = (c: Context<Env>, what: string) => {
    if (!who(c).actor.operator) fail(403, "neon1_only", `${what} are neon1's.`);
  };

  /** Refuse part dates that disagree. Parts may share days: streams run side by side */
  function refusePart(next: { startDate: string; endDate: string }) {
    const dates = partDatesProblem(next.startDate, next.endDate);
    if (dates) fail(400, "invalid", dates);
  }

  /** One item of the project in :iid, or 404 */
  async function itemOf(p: Project, c: Context<Env>) {
    const item = await repo.getItem(p.tenantId, p.id, c.req.param("iid")!);
    if (!item) fail(404, "not_found", "That item no longer exists.");
    return item;
  }

  // --- Labels ---------------------------------------------------------------------

  app.get("/t/:tid/projects/:pid/labels", async (c) => {
    need(c, "read");
    const p = await project(c);
    return c.json({ labels: await repo.listLabels(p.tenantId, p.id) });
  });

  app.post("/t/:tid/projects/:pid/labels", async (c) => {
    need(c, "write");
    const p = await project(c);
    const input = await body(c, CreateLabelInput);
    const { requestId } = await body(c, Named);
    const made = await once(repo, p.tenantId, actorId(c), requestId, (id) => repo.getLabel(p.tenantId, p.id, id), async (claim) => {
    const have = await repo.listLabels(p.tenantId, p.id);
    if (have.length >= MAX_LABELS) fail(400, "too_many", `A project holds ${MAX_LABELS} labels at most.`);
    const problem = labelProblem(input, have);
    if (problem) fail(400, "invalid", problem);
    const ts = now();
    const label = Label.parse({ ...input, tenantId: p.tenantId, projectId: p.id, id: newId("l"), version: 1, createdAt: ts, updatedAt: ts, updatedBy: actorId(c) });
    await repo.table.write([repo.labelOp(label, { create: true }), repo.auditOp({ tenantId: p.tenantId, actorId: actorId(c), action: "label.created", target: label.id, summary: `${p.key}: added label "${label.name}"` }), ...claim(label.id)]);
      return label;
    });
    return c.json(made, 201);
  });

  app.patch("/t/:tid/projects/:pid/labels/:lid", async (c) => {
    need(c, "write");
    const p = await project(c);
    const label = await repo.getLabel(p.tenantId, p.id, c.req.param("lid"));
    if (!label) fail(404, "not_found", "That label no longer exists.");
    const input = await body(c, UpdateLabelInput);
    const next: Label = { ...label, name: input.name ?? label.name, color: input.color ?? label.color, parentId: input.parentId === undefined ? label.parentId : (input.parentId ?? undefined), version: label.version + 1, updatedAt: now(), updatedBy: actorId(c) };
    const problem = labelProblem(next, await repo.listLabels(p.tenantId, p.id));
    if (problem) fail(400, "invalid", problem);
    await repo.table.write([repo.labelOp(next, { version: input.version }), repo.auditOp({ tenantId: p.tenantId, actorId: actorId(c), action: "label.updated", target: label.id, summary: `${p.key}: changed label "${label.name}"${label.name === next.name ? "" : ` to "${next.name}"`}` })]);
    return c.json(next);
  });

  // Removing a label takes it off the items that carried it by leaving their ids behind, unread (labelsOf);
  // labels grouped under it move to the top
  app.delete("/t/:tid/projects/:pid/labels/:lid", async (c) => {
    need(c, "write");
    const p = await project(c);
    const label = await repo.getLabel(p.tenantId, p.id, c.req.param("lid"));
    if (!label) fail(404, "not_found", "That label no longer exists.");
    const version = Number(c.req.query("version"));
    if (!Number.isInteger(version)) fail(400, "invalid", "Send the version you last saw.");
    const ts = now();
    const kids = (await repo.listLabels(p.tenantId, p.id)).filter((l) => l.parentId === label.id).map((l) => ({ ...l, parentId: undefined, version: l.version + 1, updatedAt: ts, updatedBy: actorId(c) }));
    await repo.table.write([
      { delete: keys.label(p.tenantId, p.id, label.id), guard: { version } },
      ...kids.map((l) => repo.labelOp(l, { version: l.version - 1 })),
      repo.auditOp({ tenantId: p.tenantId, actorId: actorId(c), action: "label.deleted", target: label.id, summary: `${p.key}: removed label "${label.name}"` }),
    ]);
    return c.json({ ok: true });
  });

  // --- Relations ------------------------------------------------------------------

  // Every relation in the project, as stored (once per pair)
  app.get("/t/:tid/projects/:pid/relations", async (c) => {
    need(c, "read");
    const p = await project(c);
    const [items, relations] = await Promise.all([repo.listItems(p.tenantId, p.id), repo.listRelations(p.tenantId, p.id)]);
    const here = new Set(items.map((i) => i.id));
    return c.json({ relations: relations.filter((r) => here.has(r.from) && here.has(r.to)) });
  });

  // One item's relations, each read from its side: blocks and blocked_by, duplicate_of and duplicated_by
  app.get("/t/:tid/projects/:pid/items/:iid/relations", async (c) => {
    need(c, "read");
    const p = await project(c);
    const item = await itemOf(p, c);
    const [items, relations] = await Promise.all([repo.listItems(p.tenantId, p.id), repo.listRelations(p.tenantId, p.id)]);
    const here = new Map(items.map((i) => [i.id, i]));
    return c.json({ relations: relationsOf(item.id, relations).filter((r) => here.has(r.itemId)).map((r) => ({ ...r, title: here.get(r.itemId)!.title })) });
  });

  // `from` is `type` `to`. One row serves both items: the pair's own key is the row's ID, so two requests
  // for the same pair, in either direction, can't both be stored
  app.post("/t/:tid/projects/:pid/relations", async (c) => {
    need(c, "write");
    const p = await project(c);
    const input = await body(c, CreateRelationInput);
    const [items, existing] = await Promise.all([repo.listItems(p.tenantId, p.id), repo.listRelations(p.tenantId, p.id)]);
    // An editor may still have the IDs after neon1 takes an option back to draft
    const visible = who(c).actor.operator ? items : items.filter((i) => !unshared(i));
    const problem = relationProblem(input.from, input.to, visible, existing);
    if (problem) fail(409, "invalid_relation", problem);
    if (existing.length >= MAX_RELATIONS) fail(400, "too_many", `A project holds ${MAX_RELATIONS} relations at most.`);
    const ts = now();
    const stored = normalizeRelation(input.type, input.from, input.to);
    const relation = Relation.parse({ ...stored, tenantId: p.tenantId, projectId: p.id, id: `r${replayKey(pairOf(input.from, input.to))}`, version: 1, createdAt: ts, updatedAt: ts, updatedBy: actorId(c) });
    const title = (id: string) => items.find((i) => i.id === id)!.title;
    await repo.table.write([repo.relationOp(relation, { create: true }), repo.auditOp({ tenantId: p.tenantId, actorId: actorId(c), action: "relation.created", target: relation.id, summary: `${p.key}: "${title(relation.from)}" ${relation.kind.replace("_", " ")} "${title(relation.to)}"` })]);
    return c.json(relation, 201);
  });

  app.delete("/t/:tid/projects/:pid/relations/:rid", async (c) => {
    need(c, "write");
    const p = await project(c);
    const relation = (await repo.listRelations(p.tenantId, p.id)).find((r) => r.id === c.req.param("rid"));
    if (!relation) fail(404, "not_found", "That relation no longer exists.");
    if (!who(c).actor.operator) {
      const ends = await Promise.all([relation.from, relation.to].map((id) => repo.getItem(p.tenantId, p.id, id)));
      if (ends.some((i) => !i || unshared(i))) fail(404, "not_found", "That relation no longer exists.");
    }
    await repo.table.write([{ delete: keys.relation(p.tenantId, p.id, relation.id), guard: { version: relation.version } }, repo.auditOp({ tenantId: p.tenantId, actorId: actorId(c), action: "relation.deleted", target: relation.id, summary: `${p.key}: removed a relation between two items` })]);
    return c.json({ ok: true });
  });

  // --- Deliverables ---------------------------------------------------------------

  // Each deliverable with how far it is, for everyone on the project
  app.get("/t/:tid/projects/:pid/deliverables", async (c) => {
    need(c, "read");
    const p = await project(c);
    const [list, items] = await Promise.all([repo.listDeliverables(p.tenantId, p.id), repo.listItems(p.tenantId, p.id)]);
    return c.json({ deliverables: list.map((d) => ({ ...d, progress: deliverableProgress(d, items) })) });
  });

  app.post("/t/:tid/projects/:pid/deliverables", async (c) => {
    need(c, "write");
    neon1(c, "Deliverables");
    const p = await project(c);
    const input = await body(c, CreateDeliverableInput);
    const { requestId } = await body(c, Named);
    const made = await once(repo, p.tenantId, actorId(c), requestId, (id) => repo.getDeliverable(p.tenantId, p.id, id), async (claim) => {
    if ((await repo.listDeliverables(p.tenantId, p.id)).length >= MAX_DELIVERABLES) fail(400, "too_many", `A project holds ${MAX_DELIVERABLES} deliverables at most.`);
    const ts = now();
    const d = Deliverable.parse({ ...input, tenantId: p.tenantId, projectId: p.id, id: newId("d"), version: 1, createdAt: ts, updatedAt: ts, updatedBy: actorId(c) });
    await repo.table.write([repo.deliverableOp(d, { create: true }), repo.auditOp({ tenantId: p.tenantId, actorId: actorId(c), action: "deliverable.created", target: d.id, summary: `${p.key}: added deliverable "${d.name}"` }), ...claim(d.id)]);
      return d;
    });
    return c.json(made, 201);
  });

  app.patch("/t/:tid/projects/:pid/deliverables/:did", async (c) => {
    need(c, "write");
    neon1(c, "Deliverables");
    const p = await project(c);
    const d = await repo.getDeliverable(p.tenantId, p.id, c.req.param("did"));
    if (!d) fail(404, "not_found", "That deliverable no longer exists.");
    const input = await body(c, UpdateDeliverableInput);
    const next: Deliverable = { ...d, name: input.name ?? d.name, summary: input.summary ?? d.summary, dueDate: input.dueDate === undefined ? d.dueDate : (input.dueDate ?? undefined), version: d.version + 1, updatedAt: now(), updatedBy: actorId(c) };
    const record = changeRecord(`${p.key}: changed deliverable "${d.name}"`, deliverableChanges(d, next));
    await repo.table.write([repo.deliverableOp(next, { version: input.version }), ...(record ? [repo.auditOp({ tenantId: p.tenantId, actorId: actorId(c), action: "deliverable.updated", target: d.id, ...record })] : [])]);
    return c.json(next);
  });

  // Items keep the ID of a deliverable removed, and stop counting toward it
  app.delete("/t/:tid/projects/:pid/deliverables/:did", async (c) => {
    need(c, "write");
    neon1(c, "Deliverables");
    const p = await project(c);
    const d = await repo.getDeliverable(p.tenantId, p.id, c.req.param("did"));
    if (!d) fail(404, "not_found", "That deliverable no longer exists.");
    const version = Number(c.req.query("version"));
    if (!Number.isInteger(version)) fail(400, "invalid", "Send the version you last saw.");
    await repo.table.write([{ delete: keys.deliverable(p.tenantId, p.id, d.id), guard: { version } }, repo.auditOp({ tenantId: p.tenantId, actorId: actorId(c), action: "deliverable.deleted", target: d.id, summary: `${p.key}: removed deliverable "${d.name}"` })]);
    return c.json({ ok: true });
  });

  // --- Parts ----------------------------------------------------------------------

  // Each part with its state today and how far it is, in date order, for everyone on the project
  app.get("/t/:tid/projects/:pid/parts", async (c) => {
    need(c, "read");
    const p = await project(c);
    const [list, items] = await Promise.all([repo.listParts(p.tenantId, p.id), repo.listItems(p.tenantId, p.id)]);
    const today = todayIn(c.get("tenant").timeZone, nowFor(c));
    return c.json({ parts: list.map((s) => ({ ...s, state: partState(s, today), progress: partProgress(s, items) })) });
  });

  app.post("/t/:tid/projects/:pid/parts", async (c) => {
    need(c, "write");
    neon1(c, "Parts");
    const p = await project(c);
    const input = await body(c, CreatePartInput);
    const { requestId } = await body(c, Named);
    const made = await once(repo, p.tenantId, actorId(c), requestId, (id) => repo.getPart(p.tenantId, p.id, id), async (claim) => {
    const have = await repo.listParts(p.tenantId, p.id);
    if (have.length >= MAX_PARTS) fail(400, "too_many", `A project holds ${MAX_PARTS} parts at most.`);
    refusePart(input);
    const ts = now();
    const s = Part.parse({ ...input, tenantId: p.tenantId, projectId: p.id, id: newId("s"), version: 1, createdAt: ts, updatedAt: ts, updatedBy: actorId(c) });
    await repo.table.write([repo.partOp(s, { create: true }), repo.auditOp({ tenantId: p.tenantId, actorId: actorId(c), action: "part.created", target: s.id, summary: `${p.key}: added part "${s.name}"` }), ...claim(s.id)]);
      return s;
    });
    return c.json(made, 201);
  });

  app.patch("/t/:tid/projects/:pid/parts/:sid", async (c) => {
    need(c, "write");
    neon1(c, "Parts");
    const p = await project(c);
    const s = await repo.getPart(p.tenantId, p.id, c.req.param("sid"));
    if (!s) fail(404, "not_found", "That part no longer exists.");
    const input = await body(c, UpdatePartInput);
    const next: Part = { ...s, name: input.name ?? s.name, summary: input.summary ?? s.summary, startDate: input.startDate ?? s.startDate, endDate: input.endDate ?? s.endDate, version: s.version + 1, updatedAt: now(), updatedBy: actorId(c) };
    refusePart(next);
    await repo.table.write([repo.partOp(next, { version: input.version }), repo.auditOp({ tenantId: p.tenantId, actorId: actorId(c), action: "part.updated", target: s.id, summary: `${p.key}: changed part "${s.name}"${s.name === next.name ? "" : ` to "${next.name}"`}` })]);
    return c.json(next);
  });

  // Removing a part takes its items out of it. The version is checked before any item is touched, so a
  // stale request changes nothing
  app.delete("/t/:tid/projects/:pid/parts/:sid", async (c) => {
    need(c, "write");
    neon1(c, "Parts");
    const p = await project(c);
    const s = await repo.getPart(p.tenantId, p.id, c.req.param("sid"));
    if (!s) fail(404, "not_found", "That part no longer exists.");
    const version = Number(c.req.query("version"));
    if (!Number.isInteger(version)) fail(400, "invalid", "Send the version you last saw.");
    const at = keys.part(p.tenantId, p.id, s.id);
    if (version !== s.version) throw new ConflictError(await repo.table.get(at.PK, at.SK));
    const ts = now();
    const inPart = (await repo.listItems(p.tenantId, p.id)).filter((i) => i.partId === s.id);
    for (let at = 0; at < inPart.length; at += CLEAR_BATCH) {
      await repo.table.write(inPart.slice(at, at + CLEAR_BATCH).map((i) => repo.itemOp({ ...i, partId: undefined, version: i.version + 1, updatedAt: ts, updatedBy: actorId(c) }, { version: i.version })));
    }
    await repo.table.write([{ delete: at, guard: { version } }, repo.auditOp({ tenantId: p.tenantId, actorId: actorId(c), action: "part.deleted", target: s.id, summary: `${p.key}: removed part "${s.name}"` })]);
    return c.json({ ok: true });
  });

  // --- Roll-up --------------------------------------------------------------------

  // Progress and hours for every item that has sub-items or hours, and each deliverable's and part's progress
  app.get("/t/:tid/projects/:pid/progress", async (c) => {
    need(c, "read");
    const p = await project(c);
    const [items, list, parts] = await Promise.all([repo.listItems(p.tenantId, p.id), repo.listDeliverables(p.tenantId, p.id), repo.listParts(p.tenantId, p.id)]);
    const sums = Object.fromEntries([...rollups(items)].filter(([, r]) => r.total || r.estimateHours || r.loggedHours));
    return c.json({ items: sums, deliverables: Object.fromEntries(list.map((d) => [d.id, deliverableProgress(d, items)])), parts: Object.fromEntries(parts.map((s) => [s.id, partProgress(s, items)])) });
  });

  // --- Dates -----------------------------------------------------------------------

  // Which dates have moved since the work was approved, by how much, and who moved them, from the edits already on record
  app.get("/t/:tid/projects/:pid/dates", async (c) => {
    need(c, "read");
    const p = await project(c);
    const [items, outcomes] = await Promise.all([repo.listItems(p.tenantId, p.id), repo.listDeliverables(p.tenantId, p.id)]);
    const dated = new Set([p.id, ...outcomes.map((d) => d.id)]);
    const org = c.get("tenant"), tz = org.timeZone;
    let cut: string | undefined;
    const edits = await repo.listAuditMatching(p.tenantId, 2000, (e) => Boolean(dateChange(e)) || unrecorded(e), { changes: true, targets: dated, onCut: (at) => { cut = at; } });
    return c.json(datesHeld(p, outcomes, items, await withAuthors(repo, p.tenantId, edits), { today: clockDay(p, todayIn(tz), tz), closed: Boolean(p.ended) || isClosed(stagesFor(org, p), p.stageId), timeZone: tz, readFrom: cut }));
  });

  // --- Play it back ---------------------------------------------------------------

  // The project's board on any past day, from the edits already on record. Items and entries are read as this person
  // reads them anywhere else, so a card they can't open today is in no past day either, and no entry about it is read
  app.get("/t/:tid/projects/:pid/playback", async (c) => {
    need(c, "read");
    const p = await project(c);
    const org = c.get("tenant"), tz = org.timeZone;
    const [items, outcomes, members] = await Promise.all([repo.listItems(p.tenantId, p.id), repo.listDeliverables(p.tenantId, p.id), repo.listMembers(p.tenantId)]);
    const names = new Map(members.map((m) => [m.userId, m.name || m.email]));
    const about = new Set([p.id, ...items.map((i) => i.id), ...outcomes.map((d) => d.id)]);
    // A project marked sensitive records each opening (routes/projects.ts); its past board is an opening too
    if ((p.flags ?? []).some((flag) => flag === "pii" || flag === "phi" || flag === "payment")) await repo.table.write([repo.auditOp({ tenantId: p.tenantId, actorId: actorId(c), target: p.id, tier: "audit", action: "project.opened_sensitive", summary: "Opened sensitive project" })]);
    let cut: string | undefined;
    // A notice to one person ("assigned you...") is theirs alone, and no part of the board's story
    const edits = await repo.listAuditMatching(p.tenantId, PLAYBACK_READ, (e) => !e.to, { changes: true, targets: about, onCut: (at) => { cut = at; } });
    return c.json(playback(p, items, await withAuthors(repo, p.tenantId, edits), {
      today: todayIn(tz), timeZone: tz, stages: stagesFor(org, p), otherStages: workflowsOf(org).flatMap((w) => w.stages), readFrom: cut ?? (edits.length >= PLAYBACK_READ ? edits.reduce((old, e) => (e.at < old ? e.at : old), edits[0]?.at ?? "") : undefined),
      nameOf: (id) => names.get(id) ?? "someone", also: outcomes.map((d) => d.id),
    }));
  });

  // --- Request triage -------------------------------------------------------------

  // neon1 or the client's approver decides what to do with a request: accept, decline, snooze to a date, or mark a duplicate
  app.post("/t/:tid/projects/:pid/items/:iid/triage", async (c) => {
    need(c, "approve");
    const p = await project(c);
    check(canTriage(who(c).actor, c.get("access"), p.people, isOwnOrg(c.get("tenant").slug)));
    const item = await itemOf(p, c);
    if (item.archivedAt) fail(409, "archived", "This item is archived. Restore it to make changes.");
    const input = await body(c, TriageInput);
    const items = await repo.listItems(p.tenantId, p.id);
    const problem = triageProblem(item, input, items.filter((i) => i.kind === "request"), todayIn(c.get("tenant").timeZone, nowFor(c)));
    if (problem) fail(400, "invalid", problem);
    const ts = now();
    const triage = Triage.parse({ state: input.state, until: input.until, duplicateOf: input.duplicateOf, note: input.note, by: actorId(c), at: ts });
    // Accepted work joins the plan as to do; a request that sat in the backlog moves out of it
    const status = input.state === "accepted" && item.status === "backlog" ? "open" : item.status;
    const next: Item = { ...item, triage, status, version: item.version + 1, updatedAt: ts, updatedBy: actorId(c) };
    await repo.table.write([repo.itemOp(next, { version: input.version }), repo.auditOp({ tenantId: p.tenantId, actorId: actorId(c), action: "request.triaged", target: item.id, summary: `${p.key}: ${input.state === "duplicate" ? "marked a request a duplicate" : `${input.state} a request`}: "${item.title}"` })]);
    return c.json(next);
  });

  // --- Archive --------------------------------------------------------------------

  // Done or cancelled work, put away. Nothing is deleted: it leaves the lists and comes back on restore
  app.post("/t/:tid/projects/:pid/items/:iid/archive", async (c) => {
    need(c, "write");
    neon1(c, "Archives");
    const p = await project(c);
    const item = await itemOf(p, c);
    const input = await body(c, ArchiveItemInput);
    const problem = archiveProblem(item);
    if (problem) fail(409, "not_archivable", problem);
    const ts = now();
    const next: Item = { ...item, archivedAt: ts, version: item.version + 1, updatedAt: ts, updatedBy: actorId(c) };
    await repo.table.write([repo.itemOp(next, { version: input.version }), repo.auditOp({ tenantId: p.tenantId, actorId: actorId(c), action: "item.archived", target: item.id, summary: `${p.key}: archived "${item.title}"` })]);
    return c.json(next);
  });

  app.post("/t/:tid/projects/:pid/items/:iid/unarchive", async (c) => {
    need(c, "write");
    neon1(c, "Archives");
    const p = await project(c);
    const item = await itemOf(p, c);
    const input = await body(c, ArchiveItemInput);
    if (!item.archivedAt) fail(409, "not_archived", "This item isn't archived.");
    const next: Item = { ...item, archivedAt: undefined, version: item.version + 1, updatedAt: now(), updatedBy: actorId(c) };
    await repo.table.write([repo.itemOp(next, { version: input.version }), repo.auditOp({ tenantId: p.tenantId, actorId: actorId(c), action: "item.restored", target: item.id, summary: `${p.key}: restored "${item.title}" from the archive` })]);
    return c.json(next);
  });

  // Why an item can't go is worked out for a client from what they see, so a draft of neon1's under it is never named

  // --- Move ----------------------------------------------------------------------

  // Work changes projects within its organization. The item keeps its id, comments, files, and history; it
  // takes its sub-items along (the item itself leaves its parent), carries its labels by name, and loses what only the
  // old project knows: deliverable, part, and relations to items that stay. All of it lands in one write
  app.post("/t/:tid/projects/:pid/items/:iid/move", async (c) => {
    need(c, "write");
    const p = await project(c);
    const item = await itemOf(p, c);
    const input = await body(c, MoveItemInput);
    if (input.toProjectId === p.id) fail(400, "invalid", "It is already in this project.");
    const to = await repo.getProject(p.tenantId, input.toProjectId);
    if (!to || to.deletedAt) fail(404, "not_found", "That project doesn't exist or was deleted.");
    if (to.archived) fail(409, "archived", `${to.key} is archived. Unarchive it to move work there.`);
    for (const x of [p, to]) if (x.ended) fail(409, "ended", `${x.key}'s work has ended, so it takes no more moves.`);
    const items = await repo.listItems(p.tenantId, p.id);
    const stays = moveProblem(items, item.id);
    if (stays) fail(409, "not_movable", who(c).actor.operator ? stays : moveProblem(items.filter((i) => !unshared(i)), item.id) ?? "It can't be moved as it is. Ask neon1.");
    const set = moveSet(items, item.id);
    const moving = new Set(set.map((i) => i.id));
    const [labels, targetLabels, relations, targetItems, docs, quota] = await Promise.all([
      repo.listLabels(p.tenantId, p.id), repo.listLabels(p.tenantId, to.id), repo.listRelations(p.tenantId, p.id), repo.listItems(p.tenantId, to.id), repo.listDocs(p.tenantId, p.id), itemQuota(k, c, to.id, set.length),
    ]);
    const used = [...new Set(set.flatMap((i) => i.labelIds ?? []))].filter((l) => labels.some((x) => x.id === l));
    const plan = planLabels(used, labels, targetLabels, () => newId("l"), Math.max(0, MAX_LABELS - targetLabels.length));
    const ts = now();
    const by = actorId(c);
    const last = targetItems.sort(byRank).at(-1)?.rank;
    const landed = movedItems(set, { projectId: to.id, lastRank: last, labelMap: plan.map, at: ts, by });
    const { along, dropped } = splitRelations(relations, moving);
    const files = docs.filter((x) => x.itemId && moving.has(x.itemId));
    const threads = (await Promise.all(set.map((i) => repo.listComments(p.tenantId, p.id, i.id)))).flat();
    const lines = moveLines(p.key, to.key, item, { subs: set.length - 1, relations: dropped.length, labels: plan.lost });
    const ops: WriteOp[] = [
      ...set.map((i, n) => ({ delete: keys.item(p.tenantId, p.id, i.id), guard: { version: n === 0 ? input.version : i.version } })),
      ...landed.map((i) => repo.itemOp(i, { create: true })),
      ...plan.make.map((l) => repo.labelOp(Label.parse({ tenantId: p.tenantId, projectId: to.id, id: l.id, name: l.name, color: l.color, ...(l.parentId ? { parentId: l.parentId } : {}), version: 1, createdAt: ts, updatedAt: ts, updatedBy: by }), { create: true })),
      ...dropped.map((r) => ({ delete: keys.relation(p.tenantId, p.id, r.id) })),
      ...along.flatMap((r) => [{ delete: keys.relation(p.tenantId, p.id, r.id) }, repo.relationOp({ ...r, projectId: to.id }, { create: true })]),
      ...threads.flatMap((m) => [{ delete: keys.comment(m.tenantId, m.projectId, m.itemId, m.at, m.id) }, repo.commentOp({ ...m, projectId: to.id })]),
      ...files.flatMap((x) => [{ delete: keys.doc(x.tenantId, x.projectId, x.id) }, repo.docOp({ ...x, projectId: to.id, version: x.version + 1, updatedAt: ts, updatedBy: by }, { create: true })]),
      ...quota,
      repo.auditOp({ tenantId: p.tenantId, actorId: by, action: "item.moved", target: item.id, summary: lines.out }),
      repo.auditOp({ tenantId: p.tenantId, actorId: by, action: "item.moved", target: item.id, summary: lines.in }),
    ];
    if (ops.length > MOVE_WRITES) fail(400, "too_big", `That is more than one move holds: ${set.length} ${set.length === 1 ? "item" : "items"} with their comments and files. Move its sub-items in smaller groups.`);
    await repo.table.write(ops);
    await repo.clearEditing(p.tenantId, p.id, item.id, by);
    return c.json({ item: landed[0], moved: landed.length, to: { id: to.id, key: to.key, name: to.name }, left: { relations: dropped.length, labels: plan.lost } });
  });

  // --- Duplicate -----------------------------------------------------------------

  // A copy of an item, with its sub-items, in this project or another of the organization. The original stays as it is.
  // The copy has new ids, starts as open with no hours logged, carries labels by name, and has no deliverable, part,
  // relations, comments, or files. One write, and a copy past the cap of a move is refused
  app.post("/t/:tid/projects/:pid/items/:iid/duplicate", async (c) => {
    need(c, "write");
    const p = await project(c);
    const item = await itemOf(p, c);
    const input = await body(c, DuplicateItemInput);
    const { requestId } = await body(c, Named);
    const answer = await once(repo, p.tenantId, actorId(c), requestId, async (id) => {
      // The copy as it stands now, with what the first answer said about it
      const copy = await repo.getItem(p.tenantId, input.toProjectId, id), to = await repo.getProject(p.tenantId, input.toProjectId);
      return copy && to ? { item: copy, copied: moveSet(await repo.listItems(p.tenantId, p.id), item.id).length, to: { id: to.id, key: to.key, name: to.name }, left: { labels: 0 } } : undefined;
    }, async (claim) => {
    if (input.version !== item.version) fail(409, "conflict", "This item changed since you opened it. Reload it and try again.");
    const to = input.toProjectId === p.id ? p : await repo.getProject(p.tenantId, input.toProjectId);
    if (!to || to.deletedAt) fail(404, "not_found", "That project doesn't exist or was deleted.");
    if (to.archived) fail(409, "archived", `${to.key} is archived. Unarchive it to copy work there.`);
    if (to.ended) fail(409, "ended", `${to.key}'s work has ended, so it takes no more work.`);
    const items = await repo.listItems(p.tenantId, p.id);
    const stays = duplicateProblem(items, item.id);
    if (stays) fail(409, "not_copyable", who(c).actor.operator ? stays : duplicateProblem(items.filter((i) => !unshared(i)), item.id) ?? "It can't be copied as it is. Ask neon1.");
    const set = moveSet(items, item.id);
    const [labels, targetLabels, targetItems, quota] = await Promise.all([
      repo.listLabels(p.tenantId, p.id), to.id === p.id ? [] : repo.listLabels(p.tenantId, to.id), to.id === p.id ? items : repo.listItems(p.tenantId, to.id), itemQuota(k, c, to.id, set.length),
    ]);
    const known = to.id === p.id ? labels : targetLabels;
    const used = [...new Set(set.flatMap((i) => i.labelIds ?? []))].filter((l) => labels.some((x) => x.id === l));
    const plan = planLabels(used, labels, known, () => newId("l"), Math.max(0, MAX_LABELS - known.length));
    const ts = now();
    const by = actorId(c);
    // Beside its original in its own project, else at the end of the target's list
    const sorted = targetItems.sort(byRank);
    const beside = to.id === p.id;
    const copies = duplicatedItems(set, { projectId: to.id, lastRank: beside ? item.rank : sorted.at(-1)?.rank, before: beside ? sorted.find((i) => i.rank > item.rank)?.rank : undefined, labelMap: plan.map, makeId: () => newId("i"), at: ts, by });
    const lines = duplicateLines(p.key, to.key, item);
    const ops: WriteOp[] = [
      ...copies.map((i) => repo.itemOp(i, { create: true })),
      ...plan.make.map((l) => repo.labelOp(Label.parse({ tenantId: p.tenantId, projectId: to.id, id: l.id, name: l.name, color: l.color, ...(l.parentId ? { parentId: l.parentId } : {}), version: 1, createdAt: ts, updatedAt: ts, updatedBy: by }), { create: true })),
      ...quota,
      repo.auditOp({ tenantId: p.tenantId, actorId: by, action: "item.duplicated", target: copies[0]!.id, summary: lines.out }),
      ...(lines.in ? [repo.auditOp({ tenantId: p.tenantId, actorId: by, action: "item.duplicated", target: copies[0]!.id, summary: lines.in })] : []),
    ];
    const claims = claim(copies[0]!.id);
    // Each audit line brings a notice of its own into the same write (lib/transactions.ts)
    if (ops.length + claims.length + (lines.in ? 2 : 1) > MOVE_WRITES) fail(400, "too_big", `That is more than one copy holds: ${set.length} ${set.length === 1 ? "item" : "items"}. Copy its sub-items in smaller groups.`);
    await repo.table.write([...ops, ...claims]);
      return { item: copies[0]!, copied: copies.length, to: { id: to.id, key: to.key, name: to.name }, left: { labels: plan.lost } };
    });
    return c.json(answer, 201);
  });

  // --- Saved views ----------------------------------------------------------------

  // A view is personal (its maker's alone) or shared with its project. Everyone with access to the project
  // reads the shared ones; only neon1 makes, changes, or deletes views, and a shared view changes only in
  // the hands of the one who made it or of any neon1 admin. Clients see shared views read-only
  app.get("/t/:tid/views", async (c) => {
    need(c, "read");
    const t = c.get("tenant");
    const me = actorId(c);
    const all = await repo.listAllViews(t.id);
    const mayRead = who(c).actor.operator;
    return c.json({ views: all.filter((v) => (v.visibility === "shared" && v.projectId) || (mayRead && v.userId === me)) });
  });

  /** A view's name may not repeat one of the same person's, or another shared view of the same project */
  const nameTaken = (all: SavedView[], name: string, me: string, scope: { visibility: string; projectId?: string }, except?: string) =>
    all.some((v) => v.id !== except && v.name.toLowerCase() === name.toLowerCase() && (scope.visibility === "shared" ? v.visibility === "shared" && v.projectId === scope.projectId : v.userId === me && v.visibility === "personal"));

  /** A shared view belongs to a project, so one without a project can't be shared */
  const sharedNeedsProject = (visibility: string, projectId: string | undefined) => {
    if (visibility === "shared" && !projectId) fail(400, "invalid", "A shared view belongs to a project.");
  };

  app.post("/t/:tid/views", async (c) => {
    need(c, "write");
    neon1(c, "Saved views");
    const t = c.get("tenant");
    const input = await body(c, CreateViewInput);
    sharedNeedsProject(input.visibility, input.projectId);
    const all = await repo.listAllViews(t.id);
    const have = all.filter((v) => v.userId === actorId(c));
    if (have.length >= MAX_VIEWS) fail(400, "too_many", `You can keep ${MAX_VIEWS} saved views here.`);
    if (nameTaken(all, input.name, actorId(c), input)) fail(409, "name_taken", input.visibility === "shared" ? "This project already has a shared view with that name." : "You already have a view with that name.");
    if (input.projectId && !(await repo.getProject(t.id, input.projectId))) fail(404, "not_found", "That project doesn't exist.");
    const ts = now();
    const view = SavedView.parse({ ...input, tenantId: t.id, userId: actorId(c), id: newId("v"), version: 1, createdAt: ts, updatedAt: ts, updatedBy: actorId(c) });
    await repo.table.write([repo.viewOp(view, { create: true })]);
    return c.json(view, 201);
  });

  /** The view in :vid that this person may change: their own, or a shared one (any neon1 admin may) */
  async function changeable(c: Context<Env>) {
    const t = c.get("tenant");
    const all = await repo.listAllViews(t.id);
    const view = all.find((v) => v.id === c.req.param("vid") && (v.userId === actorId(c) || v.visibility === "shared"));
    if (!view) fail(404, "not_found", "That view no longer exists.");
    return { view, all };
  }

  app.patch("/t/:tid/views/:vid", async (c) => {
    need(c, "write");
    neon1(c, "Saved views");
    const t = c.get("tenant");
    const { view, all } = await changeable(c);
    const input = await body(c, UpdateViewInput);
    const projectId = input.projectId === undefined ? view.projectId : (input.projectId ?? undefined);
    const visibility = input.visibility ?? view.visibility;
    sharedNeedsProject(visibility, projectId);
    const name = input.name ?? view.name;
    if ((input.name || input.visibility || input.projectId !== undefined) && nameTaken(all, name, view.userId, { visibility, projectId }, view.id)) fail(409, "name_taken", visibility === "shared" ? "This project already has a shared view with that name." : "You already have a view with that name.");
    if (input.projectId && !(await repo.getProject(t.id, input.projectId))) fail(404, "not_found", "That project doesn't exist.");
    const next: SavedView = { ...view, name, projectId, visibility, filter: input.filter ?? view.filter, group: input.group ?? view.group, sort: input.sort ?? view.sort, version: view.version + 1, updatedAt: now(), updatedBy: actorId(c) };
    await repo.table.write([repo.viewOp(next, { version: input.version })]);
    return c.json(next);
  });

  app.delete("/t/:tid/views/:vid", async (c) => {
    need(c, "write");
    neon1(c, "Saved views");
    const t = c.get("tenant");
    const { view } = await changeable(c);
    const version = Number(c.req.query("version"));
    if (!Number.isInteger(version)) fail(400, "invalid", "Send the version you last saw.");
    await repo.table.write([{ delete: keys.view(t.id, view.userId, view.id), guard: { version } }]);
    return c.json({ ok: true });
  });
}
