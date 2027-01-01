// apps/api/src/routes/projects.ts - Projects in one organization: list, create from a template with
// its starter items, read, edit (including who decides), move between stages, and trash.


import { QUICK_LIST, CreateProjectInput, clientMayArchive, clientMayReopen, assessed, isQuickFix, Item, MoveProjectInput, UpdateProjectInput, newId, rankBetween, templateById, type Project, changeRecord, projectChanges, stagesFor, workflowsOf, laneAt, placeIn, stepOf, starterItems, flowOf, isBuiltIn, blueprintFor, isClosed, untouchedStarters, restoredStarter, SET_ASIDE, GrowProjectInput, growRefusal, SERVICE_TYPES, unshared, awaitsChoice, isOver, holdsLimit, balanceOf, toSendBack } from "@1neon/domain";
import { z } from "zod";
import { MAX_TRANSACTION, actorId, body, byRank, defined, fail, need, now, who } from "../lib/http.ts";
import type { App, Kit } from "../lib/kit.ts";
import { payers } from "../lib/clients.ts";
import { projectQuota } from "../lib/guards.ts";
import { recordView } from "../lib/read-access.ts";
import { ConflictError } from "../store/types.ts";


/** An invoice still owed, a payment on its way, or money neon1 has to send back: paying and recording all refuse an archived project */
function moneyOpen(items: Item[]) {
  return items.find((i) => i.kind === "invoice" && i.status === "issued" && (i.fields.type === "credit"
    ? !i.fields.sent && items.some((on) => on.id === i.fields.appliesTo && toSendBack(on, items) > 0)
    : balanceOf(i, items) > 0));
}

/** What stays where both sides can read it, whoever asks: an invoice (a draft too, which could be issued as the project goes),
 * a payment, and an approved or signed record */
const onRecord = (items: Item[]) => items.some((i) => i.kind === "invoice" || i.kind === "payment" || i.kind === "decision" || Boolean(i.fields.agreed) || Boolean(i.fields.accepted));
/** What a client can't take away either: what neon1 has sent or done on it, and any purchase, change, or handover step.
 * A template's untouched items aren't work */
const neon1sWork = (p: Project, items: Item[]) => Boolean(p.ended || p.handover) || items.some((i) => !(i.version === 1 && i.createdAt === p.createdAt)
  && ["proposal", "option", "time", "purchase", "change", "handoff"].includes(i.kind));

// Project routes: list, create, change, move between organizations, and delete
export function projectRoutes(app: App, k: Kit) {
  const { repo, cfg, project, settledApprovers, deciderChange, limitChange, activeMembers } = k;

  app.get("/t/:tid/projects", async (c) => {
    need(c, "read");
    const t = c.get("tenant");
    const projects = await repo.listProjects(t.id);
    // The lane says whose move it is from Decide on. Only a card still short of it can hide an issued option
    // the client has yet to choose, so only those projects have their items read
    const early = projects.filter((p) => {
      const lanes = stagesFor(t, p);
      const lane = lanes.find((s) => s.id === p.stageId);
      return lane?.layer === "needs" && stepOf(lane) !== "decide" && !p.archived && !p.waiting && !p.paused && !isOver(p, lanes);
    });
    const choosing = new Set<string>();
    for await (const { project: p, items } of repo.projectsWithItems(t.id, early)) if (awaitsChoice(items)) choosing.add(p.id);
    return c.json(projects.map((p) => (choosing.has(p.id) ? { ...p, choosing: true } : p)));
  });

  // New project: next key for the template (FLOW-3), first visible stage, top of that column
  app.post("/t/:tid/projects", async (c) => {
    need(c, "write");
    const t = c.get("tenant");
    const input = await body(c, CreateProjectInput);
    // A retry of a create that already landed returns that project instead of making another
    const replay = async () => {
      const prior = input.idempotencyKey ? await repo.idempotent(t.id, input.idempotencyKey) : undefined;
      if (!prior) return undefined;
      if (prior.userId !== actorId(c)) fail(409, "idempotency_key_reused", "That request key was already used. Reload and try again.");
      return repo.getProject(t.id, prior.projectId);
    };
    const earlier = await replay();
    if (earlier) return c.json(earlier, 201);
    // A prospect keeps a few live projects (lib/guards.ts)
    const quota = await projectQuota(k, c);
    await activeMembers(t.id, input.people.map((p) => p.userId));
    const named = await deciderChange(c, [], input.people);
    const tpl = templateById(input.template);
    const n = await repo.nextProjectNumber(t.id, tpl.keyPrefix);
    // A proposal start skips to Propose; anything else starts in the first shown lane
    if (input.flow && !workflowsOf(t).some((w) => w.id === input.flow)) fail(400, "invalid", "That workflow doesn't exist.");
    const lanes = stagesFor(t, { flow: input.flow, template: tpl.id });
    // The linked blueprint's default target date, when the project names none
    const using = flowOf(t, { flow: input.flow, template: tpl.id });
    const print = isBuiltIn(using.id) ? undefined : blueprintFor(t, using.id, tpl.id);
    const days = print?.targetDays;
    // Its people join the project, in their roles, unless already named or no longer in the organization
    // A limit is the decision maker's to give later, never at creation
    const people: Project["people"] = input.people.map((x) => ({ userId: x.userId, role: x.role, ...(x.approves && holdsLimit(x.role) ? { approves: true } : {}) }));
    for (const who of print?.people ?? []) {
      const m = people.some((x) => x.userId === who.userId) ? undefined : await repo.getMember(t.id, who.userId);
      if (m && m.status !== "deactivated") people.push(who);
    }
    const shown = lanes.find((s) => !s.hidden) ?? lanes[0]!;
    const propose = laneAt(lanes, "propose");
    const first = input.start === "proposal" ? (propose && !propose.hidden ? propose : shown) : shown;
    const siblings = (await repo.listProjects(t.id)).filter((p) => p.stageId === first.id).sort(byRank);
    const ts = now();
    const by = actorId(c);
    const project: Project = {
      tenantId: t.id,
      ...(input.flow ? { flow: input.flow } : {}),
      id: newId("p"),
      key: `${tpl.keyPrefix}-${n}`,
      name: input.name,
      summary: input.summary,
      outcome: input.outcome,
      template: tpl.id,
      workflow: "neon",
      // A quick list opens on its tasks: there is nothing else to see
      lens: input.lens ?? (using.id === QUICK_LIST ? "work" : undefined),
      stageId: first.id,
      stageEnteredAt: ts,
      health: "not_started",
      rank: rankBetween("", siblings[0]?.rank ?? ""),
      targetDate: input.targetDate ?? (days ? new Date(Date.parse(ts) + days * 86_400_000).toISOString().slice(0, 10) : undefined),
      people,
      flags: input.flags,
      archived: false,
      version: 1,
      createdAt: ts,
      updatedAt: ts,
      updatedBy: by,
    };
    const base = { tenantId: t.id, projectId: project.id, status: "open", body: "", fields: {}, version: 1, createdAt: ts, updatedAt: ts, updatedBy: by };
    const items: Item[] = [];
    let rank = "";
    // Starter items: the real example, the template's items, and the measures from the wizard
    const push = (i: Partial<Item> & Pick<Item, "kind" | "title">) => {
      rank = rankBetween(rank, "");
      const it = Item.parse({ ...base, id: newId("i"), rank, ...i });
      // A starter item that begins done (the answered example) is completed at creation
      if (it.status === "done") it.completedAt = ts;
      items.push(it);
    };
    // The real example: answered in the wizard, or asked as the first discovery question. A quick fix
    // starts with only its quote and its one handover step, so it isn't asked there
    if (input.example) push({ kind: "discovery", title: "One real example of how it works today", body: input.example, status: "done" });
    else if (input.template !== "blank" && !isQuickFix(project)) push({ kind: "discovery", title: "One real example of how it works today" });
    // The template's items, each in its own starting status when it names one (a quote starts as a draft)
    for (const ti of starterItems(t, { flow: input.flow, template: tpl.id })) push({ kind: ti.kind, title: ti.title, body: ti.body ?? "", fields: ti.fields ?? {}, ...(ti.status ? { status: ti.status } : {}) });
    for (const m of input.metrics) push({ kind: "metric", title: m.title, fields: { unit: m.unit, baseline: m.baseline, target: m.target, direction: m.baseline !== undefined && m.target !== undefined && m.target < m.baseline ? "down" : "up", baselineDate: m.baseline !== undefined ? ts.slice(0, 10) : undefined, readings: [] } });
    // A project, its starter items, its audit event, and its request key land in one transaction or
    // not at all. The largest template (14 items) plus an example and 10 measures is 25 items, far
    // inside DynamoDB's 100-item transaction limit; the check below keeps that true if templates grow
    const ops = [
      repo.projectOp(project, { create: true }),
      ...items.map((it) => repo.itemOp(it, { create: true })),
      repo.auditOp({ tenantId: t.id, actorId: by, action: "project.created", target: project.id, summary: `Created ${project.key} ${project.name}` }),
      ...(named ? [repo.auditOp({ tenantId: t.id, actorId: by, action: "project.decider_changed", target: project.id, summary: `${project.key} decision maker: ${named}` })] : []),
      ...(input.idempotencyKey ? [repo.idempotencyOp(t.id, input.idempotencyKey, by, project.id)] : []),
      // The quota's lock, so two creates can't both take the last place (lib/guards.ts)
      ...quota,
    ];
    if (ops.length > MAX_TRANSACTION) fail(400, "too_large", "That template has too many starter items to create at once.");
    try {
      await repo.table.write(ops);
    } catch (e) {
      // The same key landed first from a concurrent retry: answer with that project
      const raced = e instanceof ConflictError ? await replay() : undefined;
      if (raced) return c.json(raced, 201);
      throw e;
    }
    return c.json(project, 201);
  });

  // One project with its items, documents, and who is editing what
  app.get("/t/:tid/projects/:pid", async (c) => {
    need(c, "read");
    const t = c.get("tenant");
    const p = await project(c);
    const [items, docs, edits] = await Promise.all([repo.listItems(t.id, p.id), repo.listDocs(t.id, p.id), repo.listEdits(t.id, p.id)]);
    // Drafts are neon1's working copies; a client sees an invoice once it's issued and an option once it's shared
    const drafts = who(c).actor.operator ? items : items.filter((i) => !unshared(i));
    // Archived work (routes/work.ts) is read with the rest, marked by archivedAt, so nothing a project
    // holds goes missing from a copy of it; ?archived=hide or only narrows the list
    const mode = c.req.query("archived");
    const shown = mode === "hide" ? drafts.filter((i) => !i.archivedAt) : mode === "only" ? drafts.filter((i) => i.archivedAt) : drafts;
    // The one person asked to pay what's open here, by id; everyone else reads that it's with them
    const payer = items.some((i) => i.kind === "invoice" && i.status === "issued") ? (await payers(repo, cfg, t))(p)?.userId : undefined;
    const response = c.json({ project: p, items: shown.sort(byRank), docs, edits, ...(payer ? { payer } : {}) });
    // Sensitive reads take precedence over ordinary views
    if (c.req.method === "GET") {
      const sensitive = (p.flags ?? []).some((flag) => flag === "pii" || flag === "phi" || flag === "payment");
      if (sensitive) {
        // Each opening is recorded, so each is answered in full (lib/unchanged.ts)
        c.set("everyTime", true);
        await repo.table.write([repo.auditOp({
          tenantId: t.id, actorId: actorId(c), target: p.id, tier: "audit",
          action: "project.opened_sensitive", summary: "Opened sensitive project",
        })]);
      } else await recordView(c, repo, "project.viewed", p.id);
    }
    return response;
  });

  // Edit project fields; `targetDate: null` clears the date
  app.patch("/t/:tid/projects/:pid", async (c) => {
    need(c, "write");
    const p = await project(c, { archived: true });
    const input = await body(c, UpdateProjectInput);
    // An archived project takes only its unarchive
    if (p.archived && input.archived !== false) fail(409, "archived", "This project is archived. Unarchive it to make changes.");
    // Work under way is under an agreement, so only neon1 shelves it; a client archives what hasn't started or has closed
    if (input.archived === true && !p.archived && !who(c).actor.operator && !clientMayArchive(stagesFor(c.get("tenant"), p), p.stageId)) fail(403, "not_allowed", "neon1 archives a project once work has started. Ask in Updates, or end the work under the agreement.");
    // Nothing on an archived project can be paid or recorded, so its money is settled first
    if (input.archived === true && !p.archived) {
      const owed = moneyOpen(await repo.listItems(p.tenantId, p.id));
      if (owed) fail(409, "money_open", `${String(owed.fields.number)} is still open. Archive the project once it's settled.`);
    }
    // Anyone who edits may mark the project as holding sensitive data; taking the mark off is an admin's call, or neon1's
    if (input.flags && !who(c).actor.operator && c.get("access") !== "admin" && (p.flags ?? []).some((f) => !input.flags!.includes(f))) fail(403, "flags_admin", "Only an admin of your organization or neon1 can clear a sensitive data mark.");
    if (input.people) await activeMembers(p.tenantId, input.people.map((x) => x.userId));
    const people = input.people ? await settledApprovers(p.tenantId, p.people, input.people) : undefined;
    const named = people ? await deciderChange(c, p.people, people) : undefined;
    const limits = people ? await limitChange(c, p.people, people) : undefined;
    const { version, targetDate, flow, people: _sent, ...patch } = input;
    const next: Project = { ...p, ...defined(patch), ...(limits ? { people: limits.people } : {}), version: p.version + 1, updatedAt: now(), updatedBy: actorId(c) };
    // Another workflow for this project (null: back to its type's or the organization's): it lands in the lane
    // for the same step, or the same phase
    if (flow !== undefined && (flow ?? undefined) !== p.flow) {
      const org = c.get("tenant");
      if (flow && !workflowsOf(org).some((w) => w.id === flow)) fail(400, "invalid", "That workflow doesn't exist.");
      const was = stagesFor(org, p);
      // Once the work runs past Needs, only neon1 moves it to another workflow
      if (!who(c).actor.operator && (was.find((s) => s.id === p.stageId)?.layer ?? "needs") !== "needs") fail(403, "not_allowed", "neon1 changes the workflow once work has started.");
      if (flow) next.flow = flow; else delete next.flow;
      const to = placeIn(stagesFor(org, next), was.find((s) => s.id === p.stageId));
      if (to.id !== p.stageId) Object.assign(next, { stageId: to.id, stageEnteredAt: next.updatedAt });
    }
    if (targetDate !== undefined) next.targetDate = targetDate ?? undefined;
    // Setting health is an assessment: record who made it and when
    if (input.health !== undefined) Object.assign(next, assessed(input.health, actorId(c), next.updatedAt));
    const names = new Map((await repo.listMembers(p.tenantId)).map((m) => [m.userId, m.name || m.email]));
    const record = changeRecord(`Updated ${p.key}`, projectChanges(p, next, (id) => names.get(id) ?? "someone"));
    // One transaction: the project, its update event, and (when who decides changed) that event too
    await repo.table.write([
      repo.projectOp(next, { version }),
      // What changed, in words; a save that changed nothing records nothing
      ...(record ? [repo.auditOp({ tenantId: p.tenantId, actorId: actorId(c), action: "project.updated", target: p.id, ...record })] : []),
      ...(limits?.lines ?? []).map((summary) => repo.auditOp({ tenantId: p.tenantId, actorId: actorId(c), action: "project.limit_changed", target: p.id, summary: `${p.key}: ${summary}` })),
      ...(named ? [repo.auditOp({ tenantId: p.tenantId, actorId: actorId(c), action: "project.decider_changed", target: p.id, summary: `${p.key} ${[...p.people, ...next.people].some((x) => x.approves) ? "may be approved by" : "decision maker"}: ${named}` })] : []),
    ]);
    return c.json(next);
  });

  /**
   * Grow a quick fix into a full project, in place: neon1 only. The key, items, the issued quote, an
   * approval and its signature, hours, invoices, and history all stay. The project takes the chosen type
   * (so its lanes and guidance), the card lands in the lane for the same step, and the hour cap and
   * quick-fix screens go. Money changes only when the client approves a revised proposal, which replaces
   * the quote's decision and counts what was already invoiced on it
   */
  app.post("/t/:tid/projects/:pid/grow", async (c) => {
    need(c, "write");
    if (!who(c).actor.operator) fail(403, "neon1_only", "neon1 grows a quick fix into a project.");
    const p = await project(c);
    const input = await body(c, GrowProjectInput);
    if (!(SERVICE_TYPES as readonly string[]).includes(input.type)) fail(400, "invalid", "Pick a project type.");
    if (input.version !== p.version) fail(409, "conflict", "This project changed since you opened it. Review it again.", p);
    const org = c.get("tenant");
    const was = stagesFor(org, p);
    const why = growRefusal(p, await repo.listItems(p.tenantId, p.id), was);
    if (why) fail(409, "cannot_grow", why);
    const ts = now();
    const by = actorId(c);
    const u = who(c).user;
    const next: Project = { ...p, template: input.type, grew: { at: ts, by, name: u.name || u.email, note: input.note, from: p.template }, version: p.version + 1, updatedAt: ts, updatedBy: by };
    const to = placeIn(stagesFor(org, next), was.find((s) => s.id === p.stageId));
    if (to.id !== p.stageId) Object.assign(next, { stageId: to.id, stageEnteredAt: ts });
    const type = templateById(input.type)?.name ?? input.type;
    await repo.table.write([
      repo.projectOp(next, { version: p.version }),
      repo.auditOp({ tenantId: p.tenantId, actorId: by, action: "project.grown", target: p.id, summary: `${p.key} grew from a quick fix into a ${type} project. The approved quote stays in force until a revised proposal is approved${input.note ? `. ${input.note}` : ""}` }, ts),
    ]);
    return c.json(next);
  });

  // Move between stages or reorder within one; the client sends the neighbours, the API picks the rank
  app.post("/t/:tid/projects/:pid/move", async (c) => {
    need(c, "write");
    const t = c.get("tenant");
    const p = await project(c);
    const input = await body(c, MoveProjectInput);
    const lanes = stagesFor(t, p);
    const stage = lanes.find((s) => s.id === input.stageId);
    if (!stage) fail(400, "invalid", "That lane doesn't exist.");
    const stageChanged = stage.id !== p.stageId;
    // A closed project neon1 worked on is neon1's to reopen; the client reports a problem on it, which neon1 hears of
    if (stageChanged && isClosed(lanes, p.stageId) && !who(c).actor.operator && !clientMayReopen(t)) fail(403, "neon1_only", "neon1 reopens a closed project. Report a problem on it instead.");
    // Soft gate: moving on past Decide without an approved decision is allowed, but needs a reason.
    // Only crossing it forward asks: a project already past Decide (one being reopened from Closed,
    // say) moves among the later stages freely
    const order = lanes.findIndex((s) => s.id === stage.id);
    const from = lanes.findIndex((s) => s.id === p.stageId);
    const decideAt = lanes.findIndex((s) => stepOf(s) === "decide");
    if (stageChanged && decideAt >= 0 && order > decideAt && from <= decideAt) {
      const decided = (await repo.listItems(t.id, p.id)).some((i) => i.kind === "decision");
      if (!decided && !input.reason) fail(428, "reason_required", "No option has been approved yet. Add a reason to move on anyway.");
    }
    // The same soft gate the other way: back to Decide or before, once an option is approved, the
    // board would say the work is still being chosen while invoices and hours say otherwise
    if (stageChanged && decideAt >= 0 && order <= decideAt && from >= decideAt && order < from && !input.reason) {
      const items = await repo.listItems(t.id, p.id);
      if (items.some((i) => i.kind === "decision")) {
        const billed = items.filter((i) => i.kind === "invoice" && i.status !== "draft" && i.status !== "void").length;
        fail(428, "reason_required_back", `An option is already approved${billed ? `, and ${billed} ${billed === 1 ? "invoice is" : "invoices are"} issued` : ""}. To change the decision, the client chooses another option instead. Add a reason to move it back anyway.`);
      }
    }
    const ts = now();
    // Moving stages is activity, not an assessment: health stays whatever the team last set
    const next: Project = { ...p, stageId: stage.id, rank: rankBetween(input.after ?? "", input.before ?? ""), stageEnteredAt: stageChanged ? ts : p.stageEnteredAt, version: p.version + 1, updatedAt: ts, updatedBy: actorId(c) };
    // Its place within a lane is nobody's news, so only a change of lane is recorded and told
    await repo.table.write([repo.projectOp(next, { version: input.version }), ...(stageChanged ? [repo.auditOp({ tenantId: t.id, actorId: actorId(c), action: "project.moved", target: p.id, summary: `Moved ${p.key} to ${stage.name}${input.reason ? ` (${input.reason})` : ""}` })] : [])]);
    // Closing sets aside the template's untouched starters as cancelled; reopening puts them back as they were
    const closing = stageChanged && isClosed(lanes, stage.id) && !isClosed(lanes, p.stageId);
    const reopening = stageChanged && isClosed(lanes, p.stageId) && !isClosed(lanes, stage.id);
    if (closing || reopening) {
      const items = await repo.listItems(t.id, p.id);
      const changed = closing
        ? untouchedStarters(p, items).map((i) => ({ was: i, now: { ...i, status: "cancelled", fields: { ...i.fields, [SET_ASIDE]: i.status } } }))
        : items.flatMap((i) => { const back = restoredStarter(i); return back ? [{ was: i, now: back }] : []; });
      let n = 0;
      for (let at = 0; at < changed.length; at += 20) {
        // Someone editing one at the same moment keeps their change; the rest still go through
        const ops = changed.slice(at, at + 20).map(({ was, now: x }) => repo.itemOp({ ...x, version: was.version + 1, updatedAt: ts, updatedBy: actorId(c) }, { version: was.version }));
        const kept = (e: unknown) => { if (!(e instanceof ConflictError)) throw e; };
        // A batch is all or nothing, so after a clash each goes on its own and only the edited one is left
        await repo.table.write(ops).then(() => { n += ops.length; }, async (e) => {
          kept(e);
          for (const op of ops) await repo.table.write([op]).then(() => { n++; }, kept);
        });
      }
      if (n) await repo.table.write([repo.auditOp({ tenantId: t.id, actorId: actorId(c), action: "project.updated", target: p.id, summary: closing ? `${p.key}: ${n} template ${n === 1 ? "item nobody used was" : "items nobody used were"} cancelled as not needed` : `${p.key}: ${n} template ${n === 1 ? "item" : "items"} set aside at closing ${n === 1 ? "is" : "are"} open again` })]);
    }
    return c.json(next);
  });

  // Trash a project. Typing its key confirms; it's hidden but kept, and erased only on the client's request
  app.delete("/t/:tid/projects/:pid", async (c) => {
    need(c, "delete");
    const p = await project(c, { archived: true });
    const input = await body(c, z.object({ version: z.number().int(), confirm: z.string() }));
    if (input.confirm !== p.key) fail(400, "confirm", `Type ${p.key} to confirm.`);
    // Nothing brings a project back from Trash, so a client trashes only what they could archive (a free
    // account's projects are all their own), and nobody trashes a record
    const t = c.get("tenant"), client = !who(c).actor.operator;
    if (client && !clientMayReopen(t) && !clientMayArchive(stagesFor(t, p), p.stageId)) fail(403, "not_allowed", "neon1 removes a project once work has started. Ask in Updates, or end the work under the agreement.");
    const items = await repo.listItems(p.tenantId, p.id);
    if (onRecord(items) || (client && neon1sWork(p, items))) fail(409, "on_record", client ? "This project has work on record, so it can't go to Trash. Ask neon1 in Updates." : "This project has invoices or approvals on record, so it can't go to Trash. Archive it instead.");
    const ts = now();
    const next: Project = { ...p, deletedAt: ts, archived: true, version: p.version + 1, updatedAt: ts, updatedBy: actorId(c) };
    await repo.table.write([repo.projectOp(next, { version: input.version }), repo.auditOp({ tenantId: p.tenantId, actorId: actorId(c), action: "project.trashed", target: p.id, summary: `Moved ${p.key} to Trash` })]);
    return c.json({ ok: true });
  });
}
