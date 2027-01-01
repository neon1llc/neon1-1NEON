// apps/api/src/routes/workspace.ts - One organization's frame and overview pages: the org itself,
// its workflow stages, the workspace landing, Coming up, Insights, and the audit trail.


import { checkFace } from "../lib/vet.ts";
import { duesOn, longDay, choosable, clientOrg, InvoiceFields, contractStates, disputeOpen, assignedDueSoon, changesToPrice, daysSinceUpdate, overdueForPause, UPDATE_EVERY_DAYS, initialsWaiting, isFinished, OrgProfileInput, RECORD_KINDS, Stage, canApprove, dollars, failedOn, hideMethod, noticeSummary, invoiceState, undisputedOn, changeRecord, occurrences, stageChanges, dateIn, isClosed, isOwnOrg, metricReached, mondayOf, neon1Only, seesAccount, plusDays, todayIn, type Tenant, suspensionOf, stagesFor, stepOf, type Project, SaveWorkflowsInput, ESTABLISHED, BUILT_IN_WORKFLOWS, isBuiltIn, type Scheme, workflowsOf, flowOf, placeIn, schemeOf, OWN, Workflow, DEFAULT_STAGES, serviceOf, type Blueprint, lateItems, isOverdue, clockDay, asShown, isOver, asksFileOf, onlyWatched } from "@1neon/domain";
import { z } from "zod";
import { actorId, body, fail, need, now, who } from "../lib/http.ts";
import type { App, Kit } from "../lib/kit.ts";
import { payers } from "../lib/clients.ts";
import { settling } from "../charges.ts";
import { pastAssessing } from "./requests.ts";


// Needs you: a preview on Home, and a bounded full list behind View all
const WAITING_PREVIEW = 10;
const WAITING_ALL = 200;
// Work assigned to the caller that is late or due within a week: this many rows on Home, the rest counted
const ASSIGNED_PREVIEW = 5;


// Workspace routes: the organization, its activity, insights, profile, stages and workflows
export function workspaceRoutes(app: App, k: Kit) {
  const { repo, cfg, allDocs, d } = k;

  // The organization and the caller's access, for the web app's frame
  app.get("/t/:tid", (c) => {
    need(c, "read");
    // The suspension in force for this caller (the organization's, else their own account's); super sees the organization's
    const suspension = suspensionOf(c.get("tenant"), who(c).actor.operator ? undefined : c.get("member"));
    return c.json({ org: clientOrg(c.get("tenant"), who(c).actor.operator, c.get("access") === "admin"), access: who(c).actor.operator ? "admin" : c.get("access"), ...(suspension ? { suspension } : {}) });
  });

  // Where the organization is based and its website or public page: admins (prospects too, since it's
  // theirs to keep right). Public facts, so no "confirm it's you" step, unlike the other settings. Both are
  // optional; an empty one is removed from the record
  app.put("/t/:tid/profile", async (c) => {
    need(c, "write");
    if (!who(c).actor.operator && c.get("access") !== "admin") fail(403, "forbidden", "Only an admin of this organization can change this.");
    const input = await body(c, OrgProfileInput);
    // The same checks as sign-up: a real place (stored in its proper spelling) and a link that answers
    input.place = await checkFace(d.vetting, input.place, input.link);
    const t = c.get("tenant");
    const { place: _p, link: _l, linkedin: was, ...rest } = t;
    const company = input.linkedin ?? was;
    const next: Tenant = { ...rest, ...(input.place ? { place: input.place } : {}), ...(input.link ? { link: input.link } : {}), ...(company ? { linkedin: company } : {}), version: t.version + 1, updatedAt: now(), updatedBy: actorId(c) };
    await repo.saveTenant(next, input.version);
    const record = changeRecord("Updated where the organization is", [
      ...(t.place !== next.place ? [`Place: ${next.place || "removed"}`] : []),
      ...(t.link !== next.link ? [`Link: ${next.link || "removed"}`] : []),
      ...(t.linkedin !== next.linkedin ? [`LinkedIn: ${next.linkedin || "removed"}`] : []),
    ]);
    if (record) await repo.table.write([repo.auditOp({ tenantId: t.id, actorId: actorId(c), action: "org.profile", target: t.id, ...record })]);
    return c.json(clientOrg(next, who(c).actor.operator, c.get("access") === "admin"));
  });

  // Workflow stages: admins only, and never remove a stage that still holds a project
  app.put("/t/:tid/stages", async (c) => {
    need(c, "manage_settings");
    const input = await body(c, z.object({ version: z.number().int(), stages: z.array(Stage).min(1).max(20) }));
    const ids = new Set(input.stages.map((s) => s.id));
    if (ids.size !== input.stages.length) fail(400, "invalid", "Stage IDs must be unique.");
    const t = c.get("tenant");
    const projects = await repo.listProjects(t.id);
    const orphan = projects.find((p) => !ids.has(p.stageId));
    if (orphan) fail(400, "stage_in_use", `Move ${orphan.key} out of that lane before removing it.`);
    const next: Tenant = { ...t, stages: input.stages, version: t.version + 1, updatedAt: now(), updatedBy: actorId(c) };
    await repo.saveTenant(next, input.version);
    // Which stages were added, renamed, hidden, reordered, or removed, in words
    const record = changeRecord("Updated workflow stages", stageChanges(t.stages, input.stages));
    if (record) await repo.table.write([repo.auditOp({ tenantId: t.id, actorId: actorId(c), action: "org.stages", target: t.id, ...record })]);
    return c.json(clientOrg(next, who(c).actor.operator, c.get("access") === "admin"));
  });

  // Workflows: the organization's own workflows, its lines for each project type, and the scheme, saved at
  // once (admins only). A project whose lane is gone, or whose workflow changed under it, moves to the
  // lane for the same step, or the same phase, and the move is recorded
  app.put("/t/:tid/workflows", async (c) => {
    need(c, "manage_settings");
    const input = await body(c, SaveWorkflowsInput);
    const t = c.get("tenant");
    const wids = new Set(input.workflows.map((w) => w.id));
    if (wids.size !== input.workflows.length) fail(400, "invalid", "Two workflows share an ID.");
    for (const w of input.workflows) {
      if (new Set(w.stages.map((s) => s.id)).size !== w.stages.length) fail(400, "invalid", `Two lanes in ${w.name} share an ID.`);
      if (!w.stages.some((s) => !s.hidden)) fail(400, "invalid", `${w.name} needs at least one lane that shows.`);
      if (!w.stages.some((s) => stepOf(s) === "closed")) fail(400, "invalid", `${w.name} needs a lane that closes a project.`);
    }
    // Core, Established, and Full are read and copied, never changed
    for (const b of BUILT_IN_WORKFLOWS) {
      const sent = input.workflows.find((w) => w.id === b.id);
      if (sent && JSON.stringify(Workflow.parse(sent)) !== JSON.stringify(Workflow.parse(b))) fail(400, "invalid", `${b.name} comes with 1NEON and can't be changed. Copy it to make your own.`);
    }
    const mine = input.workflows.filter((w) => !isBuiltIn(w.id));
    if (mine.length > 12) fail(400, "invalid", "An organization can have up to 12 workflows of its own.");
    const names = input.workflows.map((w) => w.name.toLowerCase());
    if (new Set(names).size !== names.length) fail(400, "invalid", "Two workflows share a name.");
    const live = (id: string | undefined) => (id && (wids.has(id) || isBuiltIn(id)) ? id : undefined);
    const scheme: Scheme = { default: live(input.scheme.default) ?? ESTABLISHED, types: Object.fromEntries(Object.entries(input.scheme.types).filter(([, id]) => live(id))) };
    const ts = now(), by = actorId(c);
    // Blueprints: one per workflow and type; one whose workflow is gone, or that names a type no service has, stays, unlinked
    const blueprints: Blueprint[] = (input.blueprints ?? t.blueprints ?? []).map((m): Blueprint => {
      const ok = Boolean(m.flow && m.type) && mine.some((w) => w.id === m.flow) && serviceOf(m.type!) === m.type && m.type !== "blank";
      return ok ? m : (({ flow: _f, type: _t, ...rest }) => rest)(m);
    });
    if (new Set(blueprints.map((m) => m.id)).size !== blueprints.length) fail(400, "invalid", "Two blueprints share an ID.");
    const mapped = blueprints.filter((m) => m.flow).map((m) => `${m.flow}/${m.type}`);
    if (new Set(mapped).size !== mapped.length) fail(400, "invalid", "A workflow can have one blueprint for each project type.");
    const next: Tenant = { ...t, stages: mine.find((w) => w.id === OWN)?.stages ?? DEFAULT_STAGES, workflows: mine, scheme, blueprints, version: t.version + 1, updatedAt: ts, updatedBy: by };
    await repo.saveTenant(next, input.version);
    const was = workflowsOf(t), now_ = workflowsOf(next);
    const changes = [
      ...now_.filter((w) => !was.some((x) => x.id === w.id)).map((w) => `added ${w.name}`),
      ...was.filter((w) => !now_.some((x) => x.id === w.id)).map((w) => `removed ${w.name}`),
      ...now_.flatMap((w) => { const o = was.find((x) => x.id === w.id); return o ? stageChanges(o.stages, w.stages).map((line) => `${w.name}: ${line}`) : []; }),
      ...(JSON.stringify(schemeOf(t)) !== JSON.stringify(scheme) ? ["changed which projects use which workflow"] : []),
    ];
    const record = changeRecord("Updated workflows", changes);
    if (record) await repo.table.write([repo.auditOp({ tenantId: t.id, actorId: by, action: "org.stages", target: t.id, ...record })]);
    // Projects follow: one whose own workflow was removed goes back to its type's, and each lands in a lane that exists.
    // One saved at the same moment is read again, so none is left in a lane that's gone
    for (const listed of await repo.listProjects(t.id)) {
      let seen: Project | undefined = listed;
      await settling(async () => {
        const p = seen ?? (await repo.getProject(t.id, listed.id));
        seen = undefined;
        if (!p || p.deletedAt) return;
        const gone = Boolean(p.flow) && !workflowsOf(next).some((w) => w.id === p.flow);
        const after: Project = gone ? (({ flow: _flow, ...rest }) => rest)(p) : p;
        const lanes = stagesFor(next, after);
        const to = lanes.some((s) => s.id === p.stageId) && flowOf(t, p).id === flowOf(next, after).id ? undefined : placeIn(lanes, stagesFor(t, p).find((s) => s.id === p.stageId));
        const moves = Boolean(to && to.id !== p.stageId);
        if (!gone && !moves) return;
        const moved: Project = { ...after, ...(moves ? { stageId: to!.id, stageEnteredAt: ts } : {}), version: p.version + 1, updatedAt: ts, updatedBy: by };
        await repo.table.write([
          repo.projectOp(moved, { version: p.version }),
          ...(moves ? [repo.auditOp({ tenantId: t.id, actorId: by, action: "project.moved", target: p.id, summary: `Moved ${p.key} to ${to!.name} (workflow changed)` }, ts)] : []),
        ]);
      });
    }
    return c.json(clientOrg(next, who(c).actor.operator, c.get("access") === "admin"));
  });

  // Workspace landing: hub counts, what's waiting on the caller, and recent activity
  app.get("/t/:tid/workspace", async (c) => {
    need(c, "read");
    const t = c.get("tenant");
    const [projects, members, activity] = await Promise.all([repo.listProjects(t.id), repo.listMembers(t.id), repo.listChanges(t.id, 16, (a) => !a.to && (who(c).actor.operator || !neon1Only(a.action)) && seesAccount(a, { operator: who(c).actor.operator, admin: c.get("access") === "admin", userId: actorId(c) }))]);
    // Members by id, to name who did what
    const names = new Map(members.map((m) => [m.userId, m.name || m.email]));
    const live = projects.filter((p) => !p.archived);
    const me = actorId(c);
    const { actor } = who(c);
    // Needs you: an invoice to pay (for neon1, a draft to check and issue), a choice between options
    // you may approve, a finished handover to accept, files the client is asked for, and your open
    // work. A project's proposed options are one decision, so they wait as one entry
    const waiting: { projectId: string; projectKey: string; projectName: string; itemId: string; title: string; kind: string; action: "pay" | "issue" | "choose" | "approve" | "accept" | "review" | "answer" | "upload" | "do"; count?: number; dueDate?: string; overdue?: boolean; failed?: boolean }[] = [];
    const today = todayIn(t.timeZone, new Date(now()));
    // The caller's own work that is late or due within a week, across projects, with the keys of the projects it is on
    const mine: { projectId: string; projectKey: string; projectName: string; itemId: string; title: string; kind: string; dueDate: string }[] = [];
    const laneOf = (p: Project) => stagesFor(t, p).find((s) => s.id === p.stageId);
    // The latest written update on each live project, newest first
    const updates: { projectKey: string; projectName: string; title: string; body: string; health: string; closed?: boolean; closedAt?: string; at: string; by: string }[] = [];
    const glance = [];
    // The projects sent to neon1 for a first read (requests.ts), which wait on it until they have options. Read once,
    // and only when some project could still be waiting
    let sentForRead: Record<string, string> | undefined;
    const sent = async () => (sentForRead ??= ((await repo.table.get(`T#${t.id}`, "REQUEST#assessment"))?.history as Record<string, string> | undefined) ?? {});
    // An invoice asks one person to pay it; everyone else sees it in Coming up
    let payer: Awaited<ReturnType<typeof payers>> | undefined;
    for await (const { project: p, items: stored } of repo.projectsWithItems(t.id, live)) {
      const items = asShown(stored);
      // Nothing is asked of anyone once the project closed or ended (its open items stay on the project; reopening
      // it asks again). Money owed still shows
      const asking = !isOver(p, stagesFor(t, p));
      const mayDecide = canApprove(actor, c.get("access"), p.people, isOwnOrg(t.slug)).ok;
      // Money first: each invoice with a balance waits on the client; each draft waits on neon1
      for (const i of items.filter((x) => x.kind === "invoice")) {
        // An open dispute waits on neon1's answer
        if (actor.operator && i.status !== "void" && disputeOpen(i)) waiting.push({ projectId: p.id, projectKey: p.key, projectName: p.name, itemId: i.id, title: `Answer the dispute on ${String(i.fields.number ?? "the invoice")}: ${dollars(Number((i.fields.dispute as { cents?: number } | undefined)?.cents ?? 0))}`, kind: "invoice", action: "answer" });
        if (actor.operator && i.status === "draft") waiting.push({ projectId: p.id, projectKey: p.key, projectName: p.name, itemId: i.id, title: `Check and issue the draft: ${i.title.toLowerCase()}`, kind: "invoice", action: "issue" });
        // A bank payment on its way already covers its part, and a disputed part waits for its answer;
        // a payment the bank refused is said plainly
        const left = actor.operator || isOwnOrg(t.slug) ? 0 : undisputedOn(i, items);
        if (left > 0 && ((payer ??= await payers(repo, cfg, t, members))(p)?.userId ?? me) === me) {
          const f = InvoiceFields.parse(i.fields), [first, ...later] = duesOn(i, items);
          const overdue = invoiceState(i, items, today) === "overdue";
          const failed = Boolean(failedOn(i, items));
          waiting.push({ projectId: p.id, projectKey: p.key, projectName: p.name, itemId: i.id, title: `Pay ${f.number ?? "the invoice"}: ${dollars(left)}${later.map((x) => `, ${dollars(x.cents)} of it by ${longDay(x.due ?? "")}`).join("")}${failed ? ", the bank payment didn't go through" : ""}`, kind: "invoice", action: "pay", dueDate: first?.due ?? f.dueDate, overdue, failed: failed || undefined });
        }
      }
      // A handover with every step done waits on the decision maker's signature
      const steps = items.filter((i) => i.kind === "handoff" && i.status !== "cancelled");
      const unsigned = steps.filter((i) => !i.fields.accepted);
      if (asking && mayDecide && !actor.operator && steps.length && unsigned.length && steps.every((i) => i.status === "done")) waiting.push({ projectId: p.id, projectKey: p.key, projectName: p.name, itemId: unsigned[0]!.id, title: "Accept the handover", kind: "handoff", action: "accept", count: unsigned.length });
      // Work handed over with no steps to sign for still asks for its review, until the review's date passes or the project closes
      const reviewBy = asking && p.handover && !steps.length ? contractStates(p, items, today, t.timeZone).reviewDue : undefined;
      if (mayDecide && !actor.operator && reviewBy && today <= reviewBy) waiting.push({ projectId: p.id, projectKey: p.key, projectName: p.name, itemId: `review-${p.id}`, title: "Review the handed-over work", kind: "handoff", action: "review", dueDate: reviewBy });
      const options = asking && mayDecide ? choosable(items).sort((a, b) => a.title.localeCompare(b.title)) : [];
      if (options.length) waiting.push({ projectId: p.id, projectKey: p.key, projectName: p.name, itemId: options[0]!.id, title: "Choose an option", kind: "option", action: "choose", count: options.length });
      // A change to the agreed time or cost, or a purchase neon1 makes, waits on the decision maker's initials
      if (asking && mayDecide) for (const i of initialsWaiting(items)) waiting.push({ projectId: p.id, projectKey: p.key, projectName: p.name, itemId: i.id, title: i.kind === "change" ? `Approve the change: ${i.title}` : `Agree to the purchase: ${i.title}`, kind: i.kind, action: "approve" });
      // A change someone asked for with no effect written yet waits on neon1 to price it
      if (asking && actor.operator) for (const i of changesToPrice(items)) waiting.push({ projectId: p.id, projectKey: p.key, projectName: p.name, itemId: i.id, title: `Add the effect on time and cost: ${i.title}`, kind: "change", action: "do" });
      // A first read asked for: the email says so once, so it also waits here until neon1 has answered it
      if (asking && actor.operator && !pastAssessing(t, p, items) && (await sent())[p.key]) waiting.push({ projectId: p.id, projectKey: p.key, projectName: p.name, itemId: `read-${p.id}`, title: "Give the first read they asked for", kind: "project", action: "do" });
      // Work stays paused until neon1 resumes it, so once what it was paused for is cleared, it says so here
      if (asking && actor.operator && (p.paused?.reason === "overdue" ? !overdueForPause(items, today).length : p.paused?.reason === "waiting" && !p.waiting)) waiting.push({ projectId: p.id, projectKey: p.key, projectName: p.name, itemId: `resume-${p.id}`, title: "Resume the paused work: the reason for the pause is cleared", kind: "project", action: "do" });
      // A pause stops the work, not a decision that may restart it
      const open = asking && !p.paused ? items : [];
      // A fortnight of work with nothing posted: the client shouldn't have to ask how it's going
      const quiet = daysSinceUpdate(items, p.stageEnteredAt, today);
      if (actor.operator && open.length && stagesFor(t, p).find((x) => x.id === p.stageId)?.layer === "execution" && quiet >= UPDATE_EVERY_DAYS) waiting.push({ projectId: p.id, projectKey: p.key, projectName: p.name, itemId: `quiet-${p.id}`, title: `Post an update: ${quiet} days since the client last heard`, kind: "update", action: "do" });
      for (const i of assignedDueSoon(open, me, today)) mine.push({ projectId: p.id, projectKey: p.key, projectName: p.name, itemId: i.id, title: i.title, kind: i.kind, dueDate: i.dueDate! });
      for (const i of open) {
        const action = asksFileOf(i, me) && !actor.operator ? "upload"
          : i.kind !== "option" && i.assigneeId === me && !isFinished(i.status) && !onlyWatched(i, today) ? "do" : undefined;
        if (action) waiting.push({ projectId: p.id, projectKey: p.key, projectName: p.name, itemId: i.id, title: i.title, kind: i.kind, action, dueDate: i.dueDate });
      }

      const u = items.filter((i) => i.kind === "update").sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
      if (u) updates.push({ projectKey: p.key, projectName: p.name, title: u.title, body: u.body, health: String(u.fields.health ?? p.health), ...(isClosed(stagesFor(t, p), p.stageId) ? { closed: true, closedAt: p.stageEnteredAt } : {}), at: u.createdAt, by: u.updatedBy });

      // Projects at a glance: each live project's stage, health, how much of its work is done, what's
      // overdue or blocked, and its next date, so Home shows where everything stands without a click
      // Cancelled work is dropped on purpose, so it is neither left to do nor done
      const work = items.filter((i) => i.kind !== "metric" && !RECORD_KINDS.has(i.kind) && i.status !== "cancelled");
      const openWork = work.filter((i) => !["done", "approved", "declined", "returned"].includes(i.status));
      const next = openWork.filter((i) => i.dueDate && i.dueDate >= today).sort((a, b) => a.dueDate!.localeCompare(b.dueDate!))[0];
      const st = laneOf(p);
      const over = isOver(p, stagesFor(t, p));
      glance.push({
        key: p.key, name: p.name, stage: st?.name ?? "", layer: st?.layer ?? "needs", closed: over, health: p.health, targetDate: p.targetDate,
        done: work.length - openWork.length, total: work.length,
        overdue: lateItems(p, work, today, over, t.timeZone).length,
        blocked: over ? 0 : openWork.filter((i) => i.status === "blocked").length,
        next: next && !over ? { title: next.title, date: next.dueDate!, itemId: next.id, kind: next.kind } : undefined,
      });
    }
    updates.sort((a, b) => b.at.localeCompare(a.at));
    // Money first, then choices, a handover to accept, files to send, and work; within each, the earliest due date first and
    // undated last, so the preview shows what's most pressing
    const order = { pay: 0, issue: 0, answer: 0, choose: 1, approve: 1, accept: 2, review: 2, upload: 3, do: 4 };
    waiting.sort((a, b) => order[a.action] - order[b.action] || (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999") || a.title.localeCompare(b.title));
    mine.sort((a, b) => a.dueDate.localeCompare(b.dueDate) || a.title.localeCompare(b.title));
    // Home shows a preview of ten; ?waiting=all (the View all list) returns up to WAITING_ALL. The total
    // is always the true count, so the page never presents a preview as everything
    const limit = c.req.query("waiting") === "all" ? WAITING_ALL : WAITING_PREVIEW;
    // Who's away in the next seven days, from leave on the organization's calendar
    const week = plusDays(today, 6);
    const away: { personId?: string; name: string; title: string; date: string; endDate?: string }[] = [];
    for (const ev of (await repo.listCalEvents(t.id)).filter((e) => e.kind === "leave")) {
      const len = ev.endDate ? Math.round((Date.parse(ev.endDate) - Date.parse(ev.date)) / 864e5) : 0;
      for (const d of occurrences(ev, plusDays(today, -len), week)) {
        away.push({ personId: ev.personId, name: ev.personId ? names.get(ev.personId) ?? "Someone" : ev.title, title: ev.title, date: d, endDate: len ? plusDays(d, len) : undefined });
      }
    }
    away.sort((a, b) => a.date.localeCompare(b.date));
    return c.json({
      counts: {
        projects: live.length,
        archived: projects.length - live.length,
        deciding: live.filter((p) => stepOf(laneOf(p)) === "decide").length,
        building: live.filter((p) => laneOf(p)?.layer === "execution").length,
        people: members.filter((m) => m.status !== "deactivated").length,
        invited: members.filter((m) => m.status === "invited").length,
        // The client's own people, never neon1 (in neon1's own organization everyone): what "Invite your team" goes by
        team: members.filter((m) => m.status !== "deactivated" && (isOwnOrg(t.slug) || !cfg.operatorEmails.includes(m.email.toLowerCase()))).length,
        documents: (await allDocs(t.id, live.map((p) => p.id))).length,
      },
      waiting: waiting.slice(0, limit),
      waitingTotal: waiting.length,
      // Late or due within a week and assigned to the caller, soonest first: a few rows, the true total, and the projects they are on
      assigned: { rows: mine.slice(0, ASSIGNED_PREVIEW), total: mine.length, projects: [...new Set(mine.map((x) => x.projectKey))] },
      updates: updates.slice(0, 5),
      glance,
      away,
      // What people did: sign-ins aren't doing anything, so the feed leaves them out (the
      // notification for them still goes to whoever asked for it). Each row names who did it
      // neon1's own records (drafts, how it handles a prospect) stay neon1's
      activity: activity.map((a) => ({ ...a, summary: who(c).actor.operator ? a.summary : noticeSummary(c.get("access") === "admin" ? a.summary : hideMethod(a.summary), false), by: names.get(a.actorId) ?? (a.actorId === "system" ? "" : "neon1") })),
    });
  });

  // Coming up: dated work (due items, milestones, project targets) up to six weeks ahead. Overdue work
  // and overdue targets of projects not yet closed stay listed however old they are; a target more
  // than two weeks past on a closed project has been dealt with and drops off
  app.get("/t/:tid/upcoming", async (c) => {
    need(c, "read");
    const t = c.get("tenant");
    const live = (await repo.listProjects(t.id)).filter((p) => !p.archived);
    // Dates are the organization's calendar days, so an evening in New York is still that day (AUTH-P01)
    const today = todayIn(t.timeZone, new Date(now()));
    const from = plusDays(today, -14);
    const to = plusDays(today, 42);
    // requestedTiming: the person's own words for a request's timing ("this month"), beside its date
    const events: { date: string; title: string; projectKey: string; kind: string; itemId?: string; overdue: boolean; mine: boolean; requestedTiming?: string }[] = [];
    const me = actorId(c);
    const payer = who(c).actor.operator || isOwnOrg(t.slug) ? undefined : await payers(repo, cfg, t);
    for (const p of live) {
      const open = !isOver(p, stagesFor(t, p));
      if (p.targetDate && (p.targetDate >= from || open) && p.targetDate <= to) events.push({ date: p.targetDate, title: `${p.name} target`, projectKey: p.key, kind: "target", overdue: open && p.targetDate < today, mine: false });
      const items = open || payer ? asShown(await repo.listItems(t.id, p.id)) : [];
      // An invoice someone else is asked to pay: that it's due, and who has it. Whoever is asked finds it under Needs you
      const pays = payer?.(p);
      if (pays && pays.userId !== me) for (const i of items) {
        for (const x of i.kind === "invoice" ? duesOn(i, items) : []) if (x.due && x.due <= to) events.push({ date: x.due, title: `${String(i.fields.number)}: ${dollars(x.cents)}, asked of ${pays.name || "your billing contact"}`, projectKey: p.key, kind: "invoice", itemId: i.id, overdue: x.due < today, mine: false });
      }
      for (const i of open ? items : []) {
        if (!i.dueDate || RECORD_KINDS.has(i.kind) || isFinished(i.status) || i.status === "approved" || i.dueDate > to) continue;
        // Overdue items stay listed however old they are; future ones only up to six weeks out
        events.push({ date: i.dueDate, title: i.title, projectKey: p.key, kind: i.kind, itemId: i.id, overdue: i.dueDate < today, mine: i.assigneeId === me, requestedTiming: i.requestedTiming });
      }
    }
    events.sort((a, b) => a.date.localeCompare(b.date));
    return c.json({ today, from, to, events });
  });

  // Insights: default charts from the organization's own data, computed on request
  app.get("/t/:tid/insights", async (c) => {
    need(c, "read");
    const t = c.get("tenant");
    const projects = (await repo.listProjects(t.id)).filter((p) => !p.archived);
    const members = await repo.listMembers(t.id);

    const byLayer = { needs: 0, execution: 0, observation: 0, next: 0 } as Record<string, number>;
    const byHealth = { on_track: 0, at_risk: 0, off_track: 0, not_started: 0 } as Record<string, number>;
    const doneByWeek = new Map<string, number>();
    // doneUnknown: items done before completion times were recorded; they count as done, but in no
    // week and in neither on-time nor late, because their real finish date isn't known
    let open = 0, overdue = 0, onTime = 0, late = 0, doneUnknown = 0, measures = 0, reached = 0;
    const decisionDays: number[] = [];
    // Today, weeks, and on time all read the organization's calendar (AUTH-P01): a completion instant
    // becomes its local date before it's compared with a due date or put in a week
    const tz = t.timeZone;
    const today = todayIn(tz, new Date(now()));
    const week = (date: string) => mondayOf(date);
    for await (const { project: p, items: stored } of repo.projectsWithItems(t.id, projects)) {
      const items = asShown(stored);
      byLayer[stagesFor(t, p).find((s) => s.id === p.stageId)?.layer ?? "needs"]!++;
      byHealth[p.health] = (byHealth[p.health] ?? 0) + 1;
      // Work left open on a closed or ended project is not late
      const stopped = isOver(p, stagesFor(t, p));
      const created = new Map(items.map((i) => [i.id, i.createdAt]));
      for (const i of items) {
        if (i.kind === "metric") {
          measures++;
          // The same rule the project's measure cards use (AUTH-P03)
          if (metricReached(i.fields)) reached++;
          continue;
        }
        if (i.kind === "decision") {
          const opt = created.get(String(i.fields.optionId));
          if (opt) decisionDays.push((Date.parse(String(i.fields.approvedAt)) - Date.parse(opt)) / 864e5);
          continue;
        }
        // Invoices, payments, hours, and other records are not work, so they are neither open nor finished
        if (RECORD_KINDS.has(i.kind)) continue;
        if (i.status === "done") {
          // Finished means the recorded completion time, never the last edit (updatedAt moves on edits)
          if (!i.completedAt) {
            doneUnknown++;
            continue;
          }
          const doneOn = dateIn(i.completedAt, tz);
          const wk = week(doneOn);
          doneByWeek.set(wk, (doneByWeek.get(wk) ?? 0) + 1);
          if (i.dueDate) (doneOn <= i.dueDate ? onTime++ : late++);
        } else if (i.status !== "approved" && i.status !== "cancelled") {
          open++;
          if (!stopped && isOverdue(i, clockDay(p, today, tz))) overdue++;
        }
      }
    }
    // The last eight weeks of finished work, oldest first, zero-filled
    const weeks: { week: string; done: number }[] = [];
    for (let k = 7; k >= 0; k--) {
      const wk = week(plusDays(today, -7 * k));
      weeks.push({ week: wk, done: doneByWeek.get(wk) ?? 0 });
    }
    return c.json({
      projects: projects.length,
      byLayer,
      byHealth,
      weeks,
      work: { open, overdue, onTime, late, doneUnknown },
      decisions: { count: decisionDays.length, avgDays: decisionDays.length ? Math.round((decisionDays.reduce((a, b) => a + b, 0) / decisionDays.length) * 10) / 10 : null },
      measures: { count: measures, reached },
      people: { active: members.filter((m) => m.status === "joined").length, invited: members.filter((m) => m.status === "invited").length },
    });
  });

  // The audit trail, newest first
  app.get("/t/:tid/activity", async (c) => {
    need(c, "read");
    const op = who(c).actor.operator;
    // Full and per-person audit views expose sensitive reads and require an admin's confirmed session.
    const person = c.req.query("user");
    const tier = c.req.query("tier");
    const full = tier === "audit" || tier === "access" || Boolean(person);
    if (full) need(c, "manage_settings");
    const tid = c.get("tenant").id;
    const visible = (a: { to?: string; action: string; target: string }) => !a.to && (op || !neon1Only(a.action)) && seesAccount(a, { operator: op, admin: c.get("access") === "admin", userId: actorId(c) });
    const matches = (a: Parameters<typeof visible>[0] & { actorId: string; target: string }) =>
      visible(a) && (!person || a.actorId === person || (a.target === person && /^(account\.|signin\.failed$)/.test(a.action)));
    const all = full
      ? (await Promise.all([
        ...(tier !== "access" ? [repo.listAuditMatching(tid, 100, matches, { exact: Boolean(person) })] : []),
        // Failed sign-ins and refused requests: a few of the newest, so they never push out what people did
        ...(tier !== "access" ? [repo.listRefusals(tid).then((x) => x.filter(matches).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 20))] : []),
        ...(tier === "access" || (person && tier !== "audit") ? [repo.listAccessMatching(tid, 100, matches)] : []),
      ])).flat().sort((a, b) => b.at.localeCompare(a.at) || b.id.localeCompare(a.id)).slice(0, 100)
      : await repo.listChanges(tid, 100, visible);
    // neon1's own account numbering stays in neon1's view of the record
    const pays = c.get("access") === "admin";
    return c.json(op ? all : all.map((a) => ({ ...a, summary: noticeSummary(pays ? a.summary : hideMethod(a.summary), false) })));
  });
}
