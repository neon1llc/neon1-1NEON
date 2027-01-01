// apps/api/src/routes/items.ts - Layer items on a project (needs, execute, observe, normalize),
// approving an option into an immutable decision, and the advisory edit markers.


import { billedOnInvoice, receiptCents, plusDays, PRICE_HOLD_MAX_DAYS, longDay, type Agreement, type PastAgreement, coveredNow, endsApproval, dayWords, dollars, limitOf, AGREEMENT_EDITION, agreementCovers, AcceptHandoverInput, AcceptInput, signedNameProblem, AgreeInput, ApproveInput, decisionsInForce, lineCents, addsTo, samePhase, hourlyPhases, phases, replacedBy, canonical, finalLines, issuedNow, lineage, refundCredit, priceOf, priceTextProblem, type PriceTerms, initialsOf, sha256Hex, signature, depositLines, InvoiceFields, CreateItemInput, IssueInput, QuoteInput, isQuickFix, quoteFields, changeRecord, itemChanges, assessed, completionAfter, priceCheckDue, proposalRef, can, resolveTiming, revisions, DecisionFields, Item, OptionFields, PurchaseFields, ChangeFields, changeNeedsApproval, changesTheDeal, UpdateItemInput, canApprove, itemRefusal, stateRefusal, isOwnOrg, isProspect, newId, rankBetween, settableStatus, todayIn, type Project, type Tenant, stagesFor, stepOf, isFinished, unshared, withholding, keepApprovers } from "@1neon/domain";
import type { Context } from "hono";
import { z } from "zod";
import { actorId, body, byRank, check, defined, fail, label, need, now, validateFields, who, type Env, nowFor } from "../lib/http.ts";
import type { App, Kit } from "../lib/kit.ts";
import { itemQuota } from "../lib/guards.ts";
import { viewerIp } from "../lib/edge.ts";
import { keys, type Repo } from "../store/repo.ts";
import { ConflictError, StoreBusyError, type WriteOp } from "../store/types.ts";
import { issueProposal } from "../proposals.ts";
import { checkPlan } from "../lib/plan.ts";
import { noteHoursBurn } from "../lib/hours-burn.ts";
import { holdQuickFix, keep as keepCopy, releaseHold } from "../charges.ts";
import { replayKey } from "../lib/once.ts";


// Edit markers last two minutes; the editor's browser renews them while the form is open
const EDIT_MS = 2 * 60 * 1000;

// The day work ended, by the organization's calendar: hours for it count up to and including that day
const lastDay = (t: Tenant, at: string) => todayIn(t.timeZone, new Date(at));


// What a change does to the deal, for its activity lines: ", time: 1 week, cost: about 6 hours"
const effect = (f: Pick<ChangeFields, "time" | "cost" | "amount">) => `${f.time ? `, time: ${f.time}` : ""}${f.cost ? `, cost: ${f.cost}` : f.amount ? `, cost: ${dollars(f.amount * 100)}` : ""}`;

// What an approval covered, as a short phrase: "1 week, $400"
const terms = (f: NonNullable<Agreement["covers"]>) => [f.time, f.cost || f.estimate || (f.amount ? dollars(f.amount * 100) : ""), f.buyer === "neon1" ? "neon1 buying it" : ""].filter(Boolean).join(", ") || `"${f.title}"`;

// The same two rules wherever a status is set: neon1 buys only with the client's initials on record (paid back at cost,
// with the receipt), and a change to the time or cost is done only once the decision maker agreed
const BUY_FIRST = "neon1 buys this only after the client agrees, with their initials, to pay it back at cost.";
const COST_BY_NEON1 = "neon1 fills in the actual cost of what it buys, from the receipt.";
const COST_AS_AMOUNT = "Write the actual cost as the receipt's amount, like $439.99, so it can be billed.";
const AGREE_FIRST = "This change affects the agreed time or cost, so it waits for the decision maker's initials.";
const BASE_GONE = "What this option adds to has changed since it was issued. Ask neon1 to issue the next revision.";
const BASE_REPLACED = "The approval this option added to was replaced, so it can't be chosen again. Ask neon1 for a new option.";
const QUICK_ADDS = "A quick fix is one quote. Turn it into a project first, and then add to it.";
const bought = (status: string) => status === "bought" || status === "done";


// Item routes: work, decisions, approvals, agreements and edits inside a project
export function itemRoutes(app: App, k: Kit) {
  const { repo, project, activeMembers, approving } = k;
  // A notice to the person work was just assigned to, unless they assigned it to themselves
  const assignedOp = (tid: string, key: string, item: Item, was: string | undefined, by: string) =>
    item.assigneeId && item.assigneeId !== was && item.assigneeId !== by
      ? [repo.auditOp({ tenantId: tid, actorId: by, action: `${item.kind}.assigned`, target: item.id, to: item.assigneeId, summary: `${key}: assigned you "${item.title}"` })]
      : [];

  /** Keep a locked copy of a signed record */
  const keep = (key: string, record: unknown) => keepCopy(k, key, record);

  /** Whoever a request is recorded as coming from is one of the client's own people */
  async function askedBy(tid: string, uid: string) {
    await activeMembers(tid, [uid]);
    if (k.cfg.operatorEmails.includes((await repo.getUser(uid))?.email.toLowerCase() ?? "")) fail(400, "invalid", "Name the person from the organization who asked.");
  }

  /** An option can add to, and hours can count toward, only a decision in force: anything else would leave them on no phase */
  async function phaseHolds(p: Project, kind: Item["kind"], fields: Record<string, unknown>) {
    const id = kind === "option" ? fields.adds : kind === "time" || kind === "change" ? fields.phase : undefined;
    if (!id) return;
    if (kind === "option" && isQuickFix(p)) fail(409, "quick_fix", QUICK_ADDS);
    if (kind === "option" && fields.revises) fail(400, "invalid", "Revised terms replace the option they revise, so they can't add to it as well.");
    if (!decisionsInForce(await repo.listItems(p.tenantId, p.id)).some((d) => d.id === id)) fail(400, "invalid", kind === "option" ? "An option can add only to a decision in force." : `${kind === "time" ? "Hours" : "A change"} can count toward only a decision in force.`);
  }

  /** With more than one phase in force, hours and changes say which they're for, so neither moves when a later phase is approved */
  async function placed(p: Project, kind: Item["kind"], fields: Record<string, unknown>) {
    if ((kind !== "time" && kind !== "change") || fields.phase) return;
    const items = await repo.listItems(p.tenantId, p.id);
    const live = decisionsInForce(items);
    if (live.length < 2) return;
    const hourly = kind === "time" ? hourlyPhases(items) : [];
    if (hourly.length > 1) fail(400, "which_phase", "More than one approved piece of work bills by the hour. Say which one these hours are for.");
    fields.phase = hourly[0]?.decision.id ?? live.at(-1)!.id;
  }

  /** Logged hours change only in neon1's hands, and only until an issued invoice bills them */
  /** Role and kind rules for changing or removing an item: one table, shared with the controls (itemRefusal) */
  /** Record who gave a change or purchase its dollar amount, or forget it once the amount is cleared */
  function stampAmount(next: Item, amount: number | undefined, by: string) {
    if (amount === undefined) delete next.fields.amountBy;
    else next.fields.amountBy = by;
  }

  function refuse(c: Context<Env>, item: Item, change: "edit" | "delete") {
    const r = itemRefusal(item, who(c).actor.operator, change);
    if (r) fail(r.status, r.code, r.message);
  }

  async function timeOpen(c: Context<Env>, p: Project, item: Item) {
    const on = item.fields.invoiceId ? await repo.getItem(p.tenantId, p.id, String(item.fields.invoiceId)) : undefined;
    if (on && on.status !== "void") fail(400, "immutable", `These hours are on ${String(on.fields.number ?? "an issued invoice")} and stay as billed. Correct them with a credit.`);
  }

  // Layer items (Needs, Execute, Observe, Normalize)

  app.post("/t/:tid/projects/:pid/items", async (c) => {
    const p = await project(c);
    const input = await body(c, CreateItemInput);
    // Anyone who can read may submit a request or report an incident (intake); everything else needs write
    const intake = input.kind === "request" || input.kind === "incident";
    need(c, intake ? "comment" : "write");
    // A report from someone who can't change work says what happened and how urgent; planning it is others'
    if (intake && !can(who(c).actor, "write", c.get("access")).ok) {
      delete input.assigneeId; delete input.parentId; delete input.deliverableId; delete input.partId; delete input.status; delete input.dueDate; delete input.startDate; delete input.estimateHours; delete input.loggedHours; delete input.labelIds;
    }
    if (input.kind === "decision") fail(400, "invalid", "Decisions are recorded by approving an option.");
    if (input.kind === "proposal") fail(400, "invalid", "Proposal revisions are made by issuing the proposal.");
    if (input.kind === "invoice" || input.kind === "payment") fail(400, "invalid", "Invoices and payments are made through Billing.");
    // Agreements and acceptances are recorded by their own routes, by the people allowed to give them
    if (input.kind === "purchase" || input.kind === "handoff" || input.kind === "change") { delete input.fields.agreed; delete input.fields.past; delete input.fields.accepted; delete input.fields.amountBy; }
    // Options are neon1's proposals: neon1 writes, shares, and withdraws them; the client approves one
    if (input.kind === "option" && !who(c).actor.operator) fail(403, "neon1_only", "Options are proposed by neon1. Add a request instead, and they'll come back as options.");
    // Hours are neon1's own record of its work; which invoice bills them is set only by issuing one
    if (input.kind === "time") {
      if (!who(c).actor.operator) fail(403, "neon1_only", "Hours are logged by neon1.");
      delete input.fields.invoiceId;
    }
    // After an ending only the final statement follows: no new work, and hours only for days up to the end
    if (p.ended) {
      const end = lastDay(c.get("tenant"), p.ended.at);
      if (input.kind === "time" && String(input.fields.date ?? "") > end) fail(409, "ended", `This work ended on ${longDay(end)}, so hours can be logged only up to that day.`);
      if (["task", "change", "purchase", "option"].includes(input.kind)) fail(409, "ended", "This work has ended, so it takes no new tasks, changes, purchases, or options.");
    }
    if (input.status !== undefined && !settableStatus(input.kind, input.status)) fail(400, "invalid_status", `"${input.status}" isn't a status for this kind of item.`);
    if (input.assigneeId) await activeMembers(p.tenantId, [input.assigneeId]);
    const fields = validateFields(input.kind, input.fields);
    if (input.kind === "option") {
      const bad = priceTextProblem(fields as PriceTerms);
      if (bad) fail(400, "one_price", bad);
    }
    // Which phase a change belongs to is neon1's to say; one a client writes goes to the latest
    if (input.kind === "change" && !who(c).actor.operator) delete fields.phase;
    await phaseHolds(p, input.kind, fields);
    await placed(p, input.kind, fields);
    // Whoever gives a change or purchase its dollar amount is recorded, so it can't rest on their own limit
    if ((input.kind === "change" || input.kind === "purchase") && fields.amount !== undefined) fields.amountBy = actorId(c);
    if (input.kind === "purchase" && !who(c).actor.operator && fields.buyer === "neon1" && fields.actual) fail(403, "neon1_only", COST_BY_NEON1);
    if (input.kind === "purchase" && fields.buyer === "neon1" && fields.actual && receiptCents(String(fields.actual)) === undefined) fail(400, "invalid", COST_AS_AMOUNT);
    // Nothing starts out finished that the client has to agree to first
    if (input.kind === "purchase" && bought(input.status ?? "open") && PurchaseFields.parse(fields).buyer === "neon1") fail(409, "needs_agreement", BUY_FIRST);
    if (input.kind === "change" && input.status === "done" && changeNeedsApproval(fields)) fail(409, "needs_agreement", AGREE_FIRST);
    // Priority, dates, labels, a parent, a deliverable, a part, and hours (neon1's alone) must hold together
    await checkPlan(k, c, p, input.kind, input, input);
    // A create with a requestId has an item id derived from it (person, project, request), so a repeat
    // finds the item already made and answers with it, unchanged, instead of making another (EP-04)
    const replayId = input.requestId ? `i_r${replayKey(`${p.tenantId}|${p.id}|${actorId(c)}|${input.requestId}`)}` : undefined;
    if (replayId) {
      const made = await repo.getItem(p.tenantId, p.id, replayId);
      if (made) return c.json(made, 200);
    }
    // A prospect's projects hold a limited number of items (lib/guards.ts). After the replay, so a retry of
    // a create that already landed isn't refused for being full
    const quota = await itemQuota(k, c, p.id);
    // Who asked: the client's own person, or whoever neon1 names on a request it writes down for them
    const forThem = who(c).actor.operator && !isOwnOrg(c.get("tenant").slug);
    if (input.requestedBy && forThem) await askedBy(p.tenantId, input.requestedBy);
    const requestedBy = input.kind !== "request" ? undefined : forThem ? input.requestedBy : actorId(c);
    const items = (await repo.listItems(p.tenantId, p.id)).filter((i) => i.kind === input.kind).sort(byRank);
    const ts = now();
    const { requestId: _request, requestedBy: _sent, ...stored } = input;
    void _sent;
    void _request;
    const item = Item.parse({
      ...stored,
      ...(requestedBy ? { requestedBy, ...(forThem ? { requestNamedBy: actorId(c) } : {}) } : {}),
      fields,
      tenantId: p.tenantId,
      projectId: p.id,
      id: replayId ?? newId("i"),
      // Logged hours are work already done, so they never count as something still open
      status: input.status ?? (input.kind === "option" ? "draft" : input.kind === "time" ? "done" : "open"),
      rank: rankBetween(items.at(-1)?.rank ?? "", ""),
      version: 1,
      createdAt: ts,
      updatedAt: ts,
      updatedBy: actorId(c),
    });
    // A request timed "this month" or "this quarter" gets an absolute due date now, in the
    // organization's time zone, and keeps the words apart. A date the form already showed the person
    // wins; older tabs that send only the words get it resolved here
    const timing = item.kind === "request" ? resolveTiming(item.fields.due, new Date(ts), c.get("tenant").timeZone) : undefined;
    if (timing) {
      item.requestedTiming = timing.requestedTiming;
      item.dueDate ??= timing.dueDate;
    }
    // Created already done: that is its completion
    item.completedAt = completionAfter(undefined, item.status, ts);
    // A status update is a health assessment: it sets the project's health and records who assessed it
    // and when, in the same transaction, even when the health stays the same (that refreshes it)
    const health = item.kind === "update" ? (item.fields as { health?: Project["health"] }).health : undefined;
    const healthOp = health ? [repo.projectOp({ ...p, health, ...assessed(health, actorId(c), ts), version: p.version + 1, updatedAt: ts, updatedBy: actorId(c) }, { version: p.version })] : [];
    try {
      await repo.table.write([repo.itemOp(item, { create: true }), ...healthOp, ...quota, repo.auditOp(item.kind === "change" && changeNeedsApproval(item.fields)
        ? { tenantId: p.tenantId, actorId: actorId(c), action: "change.asked", target: item.id, summary: `${p.key}: the change "${item.title}" waits on the decision maker's initials${effect(ChangeFields.parse(item.fields))}` }
        : { tenantId: p.tenantId, actorId: actorId(c), action: `${item.kind}.created`, target: item.id, summary: `${p.key}: added ${label(item.kind)} "${item.title}"` }), ...assignedOp(p.tenantId, p.key, item, undefined, actorId(c))]);
    } catch (e) {
      // Two copies of the same request racing: the one that lost answers with the winner's item
      const made = replayId ? await repo.getItem(p.tenantId, p.id, replayId) : undefined;
      if (made) return c.json(made, 200);
      throw e;
    }
    // Hours that take an estimate near its high end, or to it, say so once (lib/hours-burn.ts)
    if (item.kind === "time") await noteHoursBurn(k, c.get("tenant"), p, item, await repo.listItems(p.tenantId, p.id), { id: actorId(c), email: who(c).user.email });
    return c.json(item, 201);
  });

  // Edit an item. Finishing an edit also clears the caller's edit marker
  app.patch("/t/:tid/projects/:pid/items/:iid", async (c) => {
    need(c, "write");
    const p = await project(c);
    const item = await repo.getItem(p.tenantId, p.id, c.req.param("iid"));
    if (!item) fail(404, "not_found", "That item no longer exists.");
    refuse(c, item, "edit");
    if (item.kind === "time") await timeOpen(c, p, item);
    // Archived work is put away: restore it first (routes/work.ts)
    if (item.archivedAt) fail(409, "archived", "This item is archived. Restore it to make changes.");
    const input = await body(c, UpdateItemInput);
    if (item.kind === "time" && input.fields) delete input.fields.invoiceId;
    // Agreements and acceptances only come from their routes; an edit keeps whatever was recorded
    if (input.fields) { delete input.fields.agreed; delete input.fields.past; delete input.fields.accepted; delete input.fields.amountBy; if (item.kind === "change" && !who(c).actor.operator) delete input.fields.phase; }
    // An approved option is part of a decision's record: its terms and status don't change. A revised
    // proposal is a new option, approved on its own
    if (item.status === "approved" && (input.title !== undefined || input.body !== undefined || input.fields !== undefined)) fail(400, "immutable", "This option is approved. Propose a new option to change its terms.");
    // A signature covers the words it was given for. Notes on the step go in a comment
    const signed = stateRefusal(item);
    if (signed && ((input.title !== undefined && input.title !== item.title) || (input.body !== undefined && input.body !== item.body))) fail(signed.status, signed.code, "This step was accepted and signed, so its words stay as signed. Add a new step or a comment instead.");
    // Statuses follow each kind's list; an approval is final and only the approve route grants it
    if (input.status !== undefined && input.status !== item.status) {
      if (item.status === "approved") fail(400, "immutable", "This option is approved. Propose a new option to change course.");
      // A signed acceptance is a record: the step it accepted stays done
      const locked = stateRefusal(item);
      if (locked) fail(locked.status, locked.code, locked.message);
      if (!settableStatus(item.kind, input.status)) fail(400, "invalid_status", `"${input.status}" isn't a status for this kind of item.`);
    }
    if (input.assigneeId) await activeMembers(p.tenantId, [input.assigneeId]);
    const { version, assigneeId, dueDate, fields, priority, startDate, labelIds, parentId, deliverableId, partId, estimateHours, loggedHours, requestedBy, ...patch } = input;
    if (requestedBy !== undefined) {
      if (!who(c).actor.operator || item.kind !== "request") fail(403, "neon1_only", "neon1 names who asked, on a request it wrote down for them.");
      // One stored before 1NEON kept who asked still has its author in the record of its writing
      const author = item.requestedBy ?? (item.requestNamedBy ? undefined : (await repo.listAuditMatching(p.tenantId, 1, (e) => e.target === item.id && e.action === "request.created"))[0]?.actorId);
      const byClient = author && !item.requestNamedBy && author !== actorId(c) && !k.cfg.operatorEmails.includes((await repo.getUser(author))?.email.toLowerCase() ?? "");
      if (byClient && requestedBy !== author) fail(409, "their_request", "They wrote this request themselves, so it stays theirs.");
      if (requestedBy) await askedBy(p.tenantId, requestedBy);
    }
    // A start date is checked against the due date as it will stand, whichever of the two this edit sends
    await checkPlan(k, c, p, item.kind, { priority, startDate, labelIds, parentId, deliverableId, partId, estimateHours, loggedHours }, { startDate: startDate === undefined ? item.startDate : startDate, dueDate: dueDate === undefined ? item.dueDate : dueDate }, item.id);
    const next: Item = { ...item, ...defined(patch), version: item.version + 1, updatedAt: now(), updatedBy: actorId(c) };
    if (assigneeId !== undefined) next.assigneeId = assigneeId ?? undefined;
    if (requestedBy !== undefined && requestedBy !== (item.requestedBy ?? null)) { next.requestedBy = requestedBy ?? undefined; next.requestNamedBy = requestedBy ? actorId(c) : undefined; }
    if (dueDate !== undefined) next.dueDate = dueDate ?? undefined;
    if (priority !== undefined) next.priority = priority;
    if (labelIds !== undefined) next.labelIds = labelIds;
    if (startDate !== undefined) next.startDate = startDate ?? undefined;
    if (parentId !== undefined) next.parentId = parentId ?? undefined;
    if (deliverableId !== undefined) next.deliverableId = deliverableId ?? undefined;
    if (partId !== undefined) {
      next.partId = partId ?? undefined;
      // Open work leaving a part is carried forward; the part it left keeps count of it
      if (item.partId && item.partId !== next.partId && !isFinished(item.status)) next.carriedFrom = [...new Set([...(item.carriedFrom ?? []), item.partId])].slice(-20);
    }
    if (estimateHours !== undefined) next.estimateHours = estimateHours ?? undefined;
    if (loggedHours !== undefined) next.loggedHours = loggedHours ?? undefined;
    // The phase it's already in, named by its latest terms, is no change to what was approved
    if (item.kind === "change" && fields?.phase && fields.phase !== item.fields.phase && samePhase(item, fields.phase, await repo.listItems(p.tenantId, p.id))) delete fields.phase;
    if (fields) {
      // Sent fields replace what was there; a field sent as null is cleared
      const merged: Record<string, unknown> = { ...item.fields, ...fields };
      for (const [key, value] of Object.entries(fields)) if (value === null) delete merged[key];
      next.fields = validateFields(item.kind, merged, "depositPercent" in fields);
      if ((next.fields.adds ?? next.fields.phase) !== (item.fields.adds ?? item.fields.phase)) await phaseHolds(p, item.kind, next.fields);
      // Only a price this edit writes: one saved before the rule stays readable, and its other fields can change
      if (item.kind === "option" && (next.fields.cost !== item.fields.cost || next.fields.pricing !== item.fields.pricing)) {
        const bad = priceTextProblem(next.fields as PriceTerms);
        if (bad) fail(400, "one_price", bad);
      }
    }
    // An approval covers the numbers it was given for. New ones need new initials, and the approval that ends stays
    // on the item with what it covered. A change already invoiced keeps its numbers: anything different is a new change
    // endsApproval reads a missing field as unchanged, so one this edit cleared is passed as undefined
    const cleared = Object.fromEntries(Object.keys(item.fields).map((k) => [k, undefined]));
    const ended = item.kind === "change" || item.kind === "purchase" ? endsApproval(item, { ...cleared, ...next.fields }) : undefined;
    // After an ending what was approved is the record of what's owed: nothing edits it away, brings a dropped one back, or dates hours past the end
    if (p.ended) {
      const dropped = (s: string) => s === "cancelled" || s === "declined";
      if (ended) fail(409, "ended", "This work has ended, so what was approved stays as approved.");
      // neon1 may still drop an approved item (a purchase it could return); a dropped change, or one neon1 buys, stays dropped
      const priced = item.kind === "change" || (item.kind === "purchase" && PurchaseFields.parse(item.fields).buyer === "neon1");
      if (priced && dropped(item.status) && !dropped(next.status)) fail(409, "ended", "This work has ended, so this stays closed.");
      if (item.fields.agreed && !dropped(item.status) && dropped(next.status) && !who(c).actor.operator) fail(409, "ended", "This work has ended, so what was approved stays as approved. Ask neon1 if it should come off.");
      const end = lastDay(c.get("tenant"), p.ended.at);
      if (item.kind === "time" && String(next.fields.date ?? "") > end) fail(409, "ended", `This work ended on ${longDay(end)}, so hours can be logged only up to that day.`);
    }
    if (ended) {
      const all = item.kind === "change" ? await repo.listItems(p.tenantId, p.id) : [];
      const phase = all.length ? phases(all).find((x) => x.items.some((i) => i.id === item.id))?.items ?? all : [];
      // On a line of its own, typed by hand for the same amount, or settled by the final invoice issued since it was approved
      const amount = Number(item.fields.amount ?? 0) * 100;
      const billed = phase.find((i) => i.kind === "invoice" && (i.status === "issued" || i.status === "paid") && ((i.fields.lines as { ref?: string }[]).some((l) => l.ref === item.id) || (String(i.fields.issuedAt ?? "") > ended.at && (i.fields.type === "final" || (i.fields.type === "progress" && amount > 0 && InvoiceFields.parse(i.fields).lines.some((l) => !l.ref && lineCents(l) === amount))))));
      if (billed) fail(409, "billed", `This change is on invoice ${String(billed.fields.number ?? "")}, so its time and cost stay as approved. Add a new change for anything different.`);
      delete next.fields.agreed;
      next.fields.past = [...((item.fields.past as PastAgreement[] | undefined) ?? []), { ...ended, covers: ended.covers ?? coveredNow(item), endedAt: next.updatedAt, endedBy: who(c).user.name || who(c).user.email }];
    }
    // Who buys can change before anything is bought; a change of buyer drops an earlier agreement
    if (item.kind === "purchase") {
      const was = PurchaseFields.parse(item.fields), will = PurchaseFields.parse(next.fields);
      if (was.amount !== will.amount) stampAmount(next, will.amount, actorId(c));
      if (!who(c).actor.operator) {
        // Once neon1 has bought it, or filled in its cost, it is owed that, whoever would have bought it
        if (was.buyer === "neon1" && will.buyer !== "neon1" && (was.actual || bought(item.status))) fail(403, "neon1_only", "neon1 bought this, so ask neon1 to change who buys it.");
        if (was.buyer === "neon1" && bought(item.status) && !bought(next.status)) fail(403, "neon1_only", "neon1 bought this, so ask neon1 to set it back.");
        if (was.buyer === "neon1" && was.actual !== will.actual) fail(403, "neon1_only", COST_BY_NEON1);
        // What the client paid says nothing about what neon1 pays, so it goes when neon1 takes the purchase over
        if (was.buyer !== "neon1" && will.buyer === "neon1") delete next.fields.actual;
      }
      // What neon1 paid is what gets billed, so it is an amount, and it stays once an issued invoice bills it
      if (will.buyer === "neon1" && will.actual && was.actual !== will.actual && receiptCents(will.actual) === undefined) fail(400, "invalid", COST_AS_AMOUNT);
      // Who bought it stays too: handed to the client, its cost would be anyone's to type and no invoice would be checked against it
      if (was.buyer === "neon1" && (was.actual !== will.actual || will.buyer !== "neon1")) {
        const on = billedOnInvoice(item.id, await repo.listItems(p.tenantId, p.id));
        if (on) fail(409, "billed", `${String(on.fields.number ?? "An invoice")} bills this purchase, so who bought it and its cost stay as billed. To correct either, first credit that invoice for all of this purchase.`);
      }
      if (will.buyer === "neon1" && !next.fields.agreed && bought(next.status)) {
        // Handing neon1 one the client already bought needs their agreement as much as buying it does
        if (item.status !== next.status || was.buyer !== "neon1") fail(409, "needs_agreement", BUY_FIRST);
        // Already bought on the client's initials: they stay with the numbers they were given for
        if (item.fields.agreed) fail(409, "needs_agreement", who(c).actor.operator ? "The client agreed to this purchase as it is, and it's bought. Set it back to To buy to change who buys it or its price, and they'll agree again." : "This purchase was agreed as it is, and it's bought. Ask neon1 to change who buys it or its price.");
      }
    }
    // A change's approval covers the time and cost it was given for; new numbers need a new approval,
    // and a change that touches either is done only once the decision maker has agreed
    if (item.kind === "change") {
      const was = ChangeFields.parse(item.fields), will = ChangeFields.parse(next.fields);
      if (was.amount !== will.amount) stampAmount(next, will.amount, actorId(c));
      if (changeNeedsApproval(next.fields) && next.status === "done" && item.status !== "done") fail(409, "needs_agreement", AGREE_FIRST);
      // Clearing its only number leaves nothing to approve, but still ends the approval it was done on
      if (item.status === "done" && next.status === "done" && (ended || (changeNeedsApproval(next.fields) && (was.time !== will.time || was.cost !== will.cost || was.amount !== will.amount)))) fail(409, "needs_agreement", "This change is done as it was approved. Reopen it to change its time, cost, or phase, and the decision maker will approve it again.");
    }
    // Completion is its own event: an edit to wording, assignee, or fields never moves it
    next.completedAt = completionAfter(item, next.status, next.updatedAt);
    // When an option first reaches the client, or is declined without ever having
    if (item.kind === "option" && item.status !== next.status) {
      // Only sharing hands a draft to the client: declined while one, it stays neon1's, shared before or not
      if (next.status === "declined" && item.status === "draft") next.neverShared = true;
      else if (next.status === "proposed") next.neverShared = undefined;
      if (unshared(item) && !unshared(next)) next.sharedAt ??= next.updatedAt;
      next.withheld = withholding(item.withheld, unshared(next), next.updatedAt);
    }
    // Work starting never changes the project's health: that stays the team's assessment
    // What changed, in words: "status To do → Done", "due Nov 3, 2026 → Nov 10, 2026". A save that
    // changed nothing still saves (and moves the version on), but records no activity
    const names = new Map((await repo.listMembers(p.tenantId)).map((m) => [m.userId, m.name || m.email]));
    // Sharing it says only that: the other side of any other change is what was tried on the draft
    const changed = unshared(item) && !unshared(next) ? { ...item, status: next.status } : next;
    const record = changeRecord(`${p.key}: updated ${label(item.kind)} "${next.title}"`, itemChanges(item, changed, (id) => names.get(id) ?? "someone"));
    // A change that now carries a time or cost to approve tells the decision maker at once, not at the first reminder,
    // and its entry keeps what the save changed, from what to what
    const asked = item.kind === "change" && changeNeedsApproval(next.fields) && (!changeNeedsApproval(item.fields) || ["time", "cost", "amount", "phase"].some((k) => item.fields[k] !== next.fields[k]));
    const reask = item.kind === "purchase" && Boolean(ended) && PurchaseFields.parse(next.fields).buyer === "neon1";
    // Whoever approved it hears that their approval ended, whether or not new initials are needed
    const over = ended ? ` ${ended.name}'s ${item.kind === "change" ? "approval" : "agreement"} of ${dayWords(ended.at)} was for ${terms(ended.covers ?? coveredNow(item)).slice(0, 80)} and no longer applies.` : "";
    // The bell and emails show the summary alone, so it names the ended approval even when that leaves less room for the rest
    const told = (main: string) => ({ summary: over ? `${main.slice(0, 299 - over.length)}.${over}` : main.slice(0, 300) });
    if (record && over) { record.summary = told(record.summary).summary; record.details = [...record.details.slice(0, 11), over.trim().slice(0, 200)]; }
    const ask = reask ? [repo.auditOp({ tenantId: p.tenantId, actorId: actorId(c), action: "purchase.asked", target: item.id, ...told(`${p.key}: the purchase "${next.title}" waits on the decision maker's initials again`), ...(record ? { details: record.details } : {}) })] : asked ? (() => { const f = ChangeFields.parse(next.fields); return [repo.auditOp({ tenantId: p.tenantId, actorId: actorId(c), action: "change.asked", target: item.id, ...told(`${p.key}: the change "${next.title}" waits on the decision maker's initials${ended ? " again" : ""}${effect(f)}`), ...(record ? { details: record.details } : {}) })]; })() : [];
    await repo.table.write([repo.itemOp(next, { version }), ...(record && !asked && !reask ? [repo.auditOp({ tenantId: p.tenantId, actorId: actorId(c), action: ended ? `${item.kind}.approval_ended` : `${item.kind}.updated`, target: item.id, ...record })] : []), ...ask, ...assignedOp(p.tenantId, p.key, next, item.assigneeId, actorId(c))]);
    await repo.clearEditing(p.tenantId, p.id, item.id, actorId(c));
    // Hours corrected upward can cross the same lines as hours logged (lib/hours-burn.ts)
    if (next.kind === "time") await noteHoursBurn(k, c.get("tenant"), p, next, await repo.listItems(p.tenantId, p.id), { id: actorId(c), email: who(c).user.email }, item);
    return c.json(next);
  });

  // Remove an item, guarded by the version the person last saw
  app.delete("/t/:tid/projects/:pid/items/:iid", async (c) => {
    need(c, "write");
    const p = await project(c);
    const item = await repo.getItem(p.tenantId, p.id, c.req.param("iid"));
    if (!item) fail(404, "not_found", "That item no longer exists.");
    refuse(c, item, "delete");
    if (item.kind === "time") await timeOpen(c, p, item);
    const version = Number(c.req.query("version"));
    if (!Number.isInteger(version)) fail(400, "invalid", "Send the version you last saw.");
    await repo.table.write([
      { delete: keys.item(p.tenantId, p.id, item.id), guard: { version } },
      repo.auditOp({ tenantId: p.tenantId, actorId: actorId(c), action: `${item.kind}.deleted`, target: item.id, summary: `${p.key}: removed ${label(item.kind)} "${item.title}"` }),
    ]);
    await releaseHold(k, item);
    return c.json({ ok: true });
  });

  // Authority must still hold at commit. A quick fix moving lanes already guards the project in its write
  function approvalChecks(c: Context<Env>, p: Project, moving = false): WriteOp[] {
    const member = c.get("member");
    const checks: WriteOp[] = [{ check: keys.tenant(p.tenantId), version: c.get("tenant").version }];
    if (member) checks.push({ check: keys.member(p.tenantId, member.userId), version: member.version });
    if (!moving) checks.push({ check: keys.project(p.tenantId, p.id), version: p.version });
    return checks;
  }

  /** Write an approval. If the project changed meanwhile, the answer never carries it: the change may be the approver's own access */
  async function writeApproval(ops: WriteOp[]) {
    await repo.table.write(ops).catch((e: unknown) => { throw e instanceof ConflictError && e.current?.type === "project" ? new ConflictError(undefined) : e; });
  }

  /**
   * Approve an option of the issued proposal: records an immutable decision tied to the exact option
   * version and its ID in the revision (0039-r2-B). An option changed since the revision was issued, or
   * a revision past its price check, waits for neon1 to issue the next one. Purchases the option lists
   * become Execute items in the same write; any that neon1 buys need the approver's initials
   */
  app.post("/t/:tid/projects/:pid/items/:iid/approve", async (c) => {
    const p = await project(c);
    // Only a named decision maker approves (or, with none named, the client's own admins)
    check(canApprove(who(c).actor, c.get("access"), p.people, isOwnOrg(c.get("tenant").slug)));
    await approving(c);
    if (p.ended) fail(409, "ended", "This work has ended, so nothing more can be approved on it. Ask neon1 to start a new project.");
    const option = await repo.getItem(p.tenantId, p.id, c.req.param("iid"));
    if (!option || option.kind !== "option") fail(404, "not_found", "That option no longer exists.");
    const items = await repo.listItems(p.tenantId, p.id);
    // Changing course: the decision in force is replaced by this one. An option an earlier change
    // replaced can be chosen again; the one in force can't be approved twice
    const live = decisionsInForce(items);
    // What this one replaces: nothing when it adds a phase to what's approved, only its own phase when it revises one of
    // several, and otherwise everything approved. `current` is the decision whose place it takes
    const replaces = replacedBy(option, items);
    const current = replaces.at(-1);
    const adds = live.length > 0 && !replaces.length;
    if (option.fields.adds && isQuickFix(p)) fail(409, "quick_fix", QUICK_ADDS);
    // What it was issued as adding to is part of what's signed. Once that's replaced or revised, neon1 issues it again
    const again = option.status === "approved" && live.length > 0 && !live.some((d) => d.fields.optionId === option.id);
    // One approved before can't be issued again under a new base, so going back to it adds to that phase's latest terms
    const base = option.fields.adds && live.length ? addsTo(option, items)?.id : undefined;
    if (option.fields.adds && live.length && (again ? !base : base !== option.fields.adds)) fail(409, "base_replaced", again ? BASE_REPLACED : BASE_GONE);
    if (option.status !== "proposed" && !again) fail(409, "not_proposed", option.status === "approved" ? "This option is already approved." : "Only an option shared for approval can be approved.");
    const input = await body(c, ApproveInput);
    if (input.version !== option.version) fail(409, "conflict", "The option changed since you read it. Review it again before approving.", option);
    // Once the handover is accepted the work is finished, and the decision it finished stays
    if (live.length && items.some((i) => i.kind === "handoff" && i.fields.accepted)) fail(409, "handover_accepted", "The handover was accepted, so this project's work is finished and its decision stays. Ask neon1 to start a new project for more work.");
    // A change says why, in the decision maker's words; it's signed and kept with the new decision
    if (current && input.reason.length < 3) fail(400, "reason_required", "Say why you're changing the decision. It's kept with the new one, so everyone can see what changed and why.");
    // The revision it's approved from: the latest issued one, which must hold this exact version
    const rev = revisions(items).at(-1);
    if (!rev) fail(409, "not_issued", "neon1 hasn't issued this proposal yet. Options can be approved once it is.");
    // What was read is what is signed: the scope, requirements, and dates of a revision issued since haven't been seen
    if (input.proposal && input.proposal !== rev.id) fail(409, "proposal_changed", `neon1 issued Proposal ${proposalRef(rev.p.number, rev.p.rev)} since you opened this one. Read it, then approve.`);
    const snap = rev.p.snapshot.options.find((o) => o.id === option.id);
    if (!snap) fail(409, "not_in_revision", `This option isn't part of Proposal ${proposalRef(rev.p.number, rev.p.rev)}. Ask neon1 to issue the next revision.`);
    if (snap.version !== option.version) fail(409, "changed_since_issue", `This option changed after Proposal ${proposalRef(rev.p.number, rev.p.rev)} was issued. neon1 issues the next revision before it can be approved.`);
    if (priceCheckDue(rev.p, todayIn(c.get("tenant").timeZone, nowFor(c)))) fail(409, "price_check", `The prices in Proposal ${proposalRef(rev.p.number, rev.p.rev)} were good until ${longDay(rev.p.checkBy)}. Ask neon1 to refresh it, then approve.`);
    // A client signs neon1's service agreement (the current edition) before approving paid work
    const tenant = c.get("tenant");
    if (!isOwnOrg(tenant.slug) && !agreementCovers(tenant.agreements)) fail(409, "agreement_needed", `Sign neon1's service agreement (edition ${AGREEMENT_EDITION}) first. It covers every project, and you sign it once.`);
    // A quick fix asks for nothing up front: it's charged to the saved card or bank account at handover, so one is saved first
    if (isQuickFix(p) && !isOwnOrg(tenant.slug) && k.d.payments && !tenant.payMethod) fail(409, "pay_method_needed", "Save a card or bank account for your organization first. Nothing is taken before neon1 issues the final invoice, after you accept the fix.");
    const of = OptionFields.parse(option.fields);
    const neon1Buys = of.purchases.filter((x) => x.buyer === "neon1");
    const ts = now();
    const by = actorId(c);
    const approver = who(c).user;
    // The terms exactly as approved travel with the decision, so it never depends on the option later
    const terms = { title: option.title, body: option.body, cost: of.cost, timeline: of.timeline, hours: of.hours || undefined, outsideCosts: of.outsideCosts || undefined, result: of.result || undefined, costScore: of.costScore, qualityScore: of.qualityScore, effortScore: of.effortScore, recommended: of.recommended, purchases: of.purchases.length ? of.purchases : undefined, pricing: of.pricing, rateCents: of.rateCents, hoursLow: of.hoursLow, hoursHigh: of.hoursHigh, depositPercent: of.depositPercent, basis: of.basis?.length ? of.basis : undefined, ifEndedEarly: of.pricing !== "estimate" && of.ifEndedEarly ? of.ifEndedEarly : undefined };
    // A replacement takes over the whole line of decisions before it; one phase of several takes over only its own
    const line = replaces.length < live.length ? [...new Set(replaces.flatMap((d) => [...lineage(d, items)]))] : items.filter((i) => i.kind === "decision").map((i) => i.id);
    // A further phase says what it was added to. Its own revisions stay an addition; replacing everything starts over
    const addedTo = base ? base : replaces.length < live.length ? replaces.find((d) => d.fields.adds)?.fields.adds : undefined;
    const name = approver.name || approver.email;
    // The approver signs this option ID over a hash of exactly what they agreed to; when neon1 buys
    // items, the same signature agrees to pay them back at cost, and its initials go on each purchase
    const changed = current ? { replaces: replaces.length > 1 ? replaces.map((d) => d.id) : current.id, reason: input.reason } : adds ? { adds: addedTo } : {};
    const misnamed = signedNameProblem(input.signature.typedName, approver.name);
    if (misnamed) fail(400, "signature_name", misnamed);
    const signed = signature("approval", snap.code, await sha256Hex(canonical({ code: snap.code, proposal: rev.title, terms, conditions: input.conditions, ...changed })), input.signature, { id: by, name, email: approver.email }, ts, from(c));
    const initials = input.initials || initialsOf(input.signature.typedName);
    // The decision's ID follows from the one it replaces (or the project's first), so two approvals made
    // at the same moment from two tabs collide: one becomes the decision and the other is told
    const decisionId = `i_d${replayKey(`${p.tenantId}|${p.id}|${current?.id ?? (adds ? `adds|${String(addedTo)}|${option.id}` : "first")}`)}`;
    const decision = Item.parse({
      tenantId: p.tenantId,
      projectId: p.id,
      id: decisionId,
      kind: "decision",
      title: `Approved: ${option.title}`,
      body: input.conditions,
      status: "approved",
      rank: ts,
      fields: DecisionFields.parse({ optionId: option.id, optionVersion: option.version, approvedBy: by, approvedAt: ts, conditions: input.conditions, terms, approverName: approver.name || undefined, approverEmail: approver.email, supersedes: line.length ? line : undefined, adds: addedTo, reason: current ? input.reason : undefined, proposalId: rev.id, code: snap.code, initials: neon1Buys.length ? initials : undefined, signature: signed }),
      version: 1,
      createdAt: ts,
      updatedAt: ts,
      updatedBy: by,
    });
    // The option and its decision are written in one transaction, so neither exists without the other
    const approved: Item = { ...option, status: "approved", version: option.version + 1, updatedAt: ts, updatedBy: by };
    // The option's purchases join Execute, unless an earlier approval (this option's or a revision's) already added
    // the same purchase: a revised option keeps its purchases' names, so a name already listed is the same purchase
    const have = new Set(items.filter((i) => i.kind === "purchase" && i.status !== "cancelled").map((i) => i.title.trim().toLowerCase()));
    const ranked = items.filter((i) => i.kind === "purchase").sort(byRank);
    let last = ranked.at(-1)?.rank ?? "";
    const buys = of.purchases.filter((x) => !have.has(x.name.trim().toLowerCase())).map((x) => {
      last = rankBetween(last, "");
      return Item.parse({
        tenantId: p.tenantId, projectId: p.id, id: newId("i"), kind: "purchase", title: x.name, body: "", status: "open", rank: last,
        fields: PurchaseFields.parse({ estimate: x.estimate, why: x.why, example: x.example, buyer: x.buyer, from: snap.code, agreed: x.buyer === "neon1" ? { by, name, initials, at: ts, covers: { title: x.name, estimate: x.estimate || undefined, buyer: x.buyer } } : undefined }),
        version: 1, createdAt: ts, updatedAt: ts, updatedBy: by,
      });
    });
    // A change drops neon1's unissued drafts for the decision it replaces: nobody was asked for that money,
    // and they are made again from the new terms
    const replaced = new Set(replaces.flatMap((d) => [...lineage(d, items)]));
    const stale = items.filter((i) => i.kind === "invoice" && i.status === "draft" && i.fields.type !== "credit" && InvoiceFields.parse(i.fields).lines.some((l) => replaced.has(l.ref ?? "")));
    const kept = items.filter((i) => !stale.includes(i));
    // A price in numbers (fixed, or an hourly estimate) asks for a deposit: neon1 gets a draft to check
    // and issue, never sent on its own. After a change, what was invoiced for the earlier decision
    // counts toward it, so the draft asks only for the difference, or nothing
    const deposit = priceOf(of) ? draftInvoice(p, "deposit", depositLines(decision, undefined, [...kept, decision]), ts, by) : undefined;
    const nameOf = (d: Item) => (d.fields.code ? `${String(d.fields.code)} ` : "") + d.title.replace(/^Approved: /, "");
    const was = replaces.map(nameOf).join(" and ");
    // Two approvals at the same moment can touch different phases (one adding, one replacing): after the first approval
    // the project's own version moves with each, so the second is told to look again
    const phased = live.length > 0;
    // The card moves on from Decide with the approval (the board's own move, in the same write)
    const build = followWork(repo, tenant, p, "build", isQuickFix(p) ? "quote approved" : "option approved", ts, by);
    await writeApproval([
      ...approvalChecks(c, p, Boolean(build) || phased),
      // Still the revision in force as this is saved: issuing the next one moves it on
      { check: keys.item(p.tenantId, p.id, rev.id), version: rev.version },
      ...(phased && !build ? [repo.projectOp({ ...p, version: p.version + 1, updatedAt: ts, updatedBy: by }, { version: p.version })] : []),
      repo.itemOp(approved, { version: option.version }),
      repo.itemOp(decision, { create: true }),
      ...(build?.ops ?? []),
      ...buys.map((b) => repo.itemOp(b, { create: true })),
      ...stale.map((i) => ({ delete: keys.item(p.tenantId, p.id, i.id), guard: { version: i.version } })),
      ...(deposit ? [repo.itemOp(deposit, { create: true })] : []),
      current
        ? repo.auditOp({ tenantId: p.tenantId, actorId: by, action: "decision.changed", target: decision.id, summary: `${p.key}: changed the decision from ${was} to ${snap.code} "${option.title}" (version ${option.version}), signed by ${input.signature.typedName}. Why: ${input.reason}` })
        : repo.auditOp({ tenantId: p.tenantId, actorId: by, action: "decision.approved", target: decision.id, summary: `${p.key}: approved ${snap.code} "${option.title}" (version ${option.version})${adds ? `, added to ${live.map(nameOf).join(" and ")}, which ${live.length > 1 ? "stay" : "stays"} in force` : ""}, signed by ${input.signature.typedName}`.slice(0, 300) }),
    ]);
    // The approval is saved: from here nothing may answer as if it wasn't
    for (const i of stale) await releaseHold(k, i);
    await keep(`t/${p.tenantId}/p/${p.id}/decisions/${decision.id}.json`, decision);
    // Whoever approved is one of the project's people (an admin of the client may approve when no decision maker is named), so the
    // overview never says "approved by" someone People doesn't list. Someone else saving the project meanwhile means reading it again
    if (!p.people.some((x) => x.userId === approver.id)) {
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          const fresh = await repo.getProject(p.tenantId, p.id);
          if (fresh && !fresh.people.some((x) => x.userId === approver.id)) {
            // A sponsor who could approve until now, as an admin, still can (keepApprovers)
            const people = keepApprovers(fresh.people, [...fresh.people, { userId: approver.id, role: "decision_maker" as const }], await k.clientAdmins(p.tenantId));
            await repo.table.write([repo.projectOp({ ...fresh, people, version: fresh.version + 1, updatedAt: ts, updatedBy: by }, { version: fresh.version })]);
          }
          break;
        } catch (e) { console.error(JSON.stringify({ level: "error", message: "approver not added to People", project: p.id, attempt, error: (e as Error).message })); }
      }
    }
    return c.json({ decision, option: approved, purchases: buys }, 201);
  });

  /**
   * Issue the next revision of the project's proposal: neon1 only. Freezes a copy of everything the
   * proposal shows, numbers it (the project's proposal number, or the next one across neon1), sets the
   * price check date, and marks the earlier revision replaced. The client is told through the bell
   */
  app.post("/t/:tid/projects/:pid/proposals", async (c) => {
    need(c, "write");
    if (!who(c).actor.operator) fail(403, "neon1_only", "Proposals are issued by neon1.");
    const p = await project(c);
    if (p.ended) fail(409, "ended", "This work has ended, so no new proposal goes out on it.");
    const input = await body(c, IssueInput);
    const u = who(c).user;
    if (input.goodUntil) {
      const today = todayIn(c.get("tenant").timeZone, nowFor(c));
      if (input.goodUntil < today || input.goodUntil > plusDays(today, PRICE_HOLD_MAX_DAYS)) fail(400, "invalid", "Choose a day from today to a year from now.");
    }
    // The first choice is the client's from here, so the card moves up to Decide with it
    const at = nowFor(c);
    const moved = currentDecision(await repo.listItems(p.tenantId, p.id)) ? undefined : followWork(repo, c.get("tenant"), p, "decide", "proposal issued", at.toISOString(), actorId(c));
    const r = await issueProposal(repo, c.get("tenant"), moved?.project ?? p, { id: actorId(c), name: u.name }, input.note, at, { goodUntil: input.goodUntil, ops: moved?.ops });
    if (r.error === "base_replaced") fail(409, "base_replaced", `"${r.title}" adds to work that has since been replaced. Open it, set again what it adds to, and then issue.`.slice(0, 400));
    if (r.error) fail(409, "no_options", "Share at least one option before issuing the proposal.");
    const issued = r.issued;
    return c.json(issued, 201);
  });

  /**
   * Quote and issue a quick fix in one step: neon1 only, on a quick fix only. Writes the price onto the
   * project's one open option (fixed, or hours at a rate capped at the high end; nothing up front),
   * shares it, issues the proposal revision the client approves from, and moves the card to Decide when
   * it's earlier, all in one transaction. Approval afterwards is the ordinary route with every check it
   * has: the issued revision, the price check, the service agreement signed once, and a signature
   */
  app.post("/t/:tid/projects/:pid/quote", async (c) => {
    need(c, "write");
    if (!who(c).actor.operator) fail(403, "neon1_only", "Quotes are written by neon1.");
    const p = await project(c);
    if (p.ended) fail(409, "ended", "This work has ended, so no new quote goes out on it.");
    if (!isQuickFix(p)) fail(409, "not_quick_fix", "This project has a full proposal. Add options and issue the proposal instead.");
    // Approving a quote asks for a saved card, which a free account can't save
    const org = c.get("tenant");
    if (k.d.payments && isProspect(org)) fail(409, "promote_first", `${org.name} is a free account, which can't save a card to approve a quote. Make it a client in Clients, then send this.`);
    const input = await body(c, QuoteInput);
    const items = await repo.listItems(p.tenantId, p.id);
    // Once the quote is approved, its terms are a decision's record; a change is a revised copy instead
    if (currentDecision(items)) fail(409, "decided", "This quote is approved. To change its terms, use Revise terms on it, and the client approves the revised quote.");
    const open = items.filter((i) => i.kind === "option" && (i.status === "draft" || i.status === "proposed")).sort(byRank);
    const was = input.optionId ? open.find((i) => i.id === input.optionId) : open[0];
    if (input.optionId && !was) fail(404, "not_found", "That quote no longer exists, or it was declined.");
    if (was && input.version !== undefined && input.version !== was.version) fail(409, "conflict", "The quote changed since you opened it. Review it again.", was);
    const ts = now();
    const by = actorId(c);
    // The quote's fields: the price in numbers and words, nothing up front, checked like any option's
    const fields = validateFields("option", quoteFields(input, was?.fields ?? {}));
    if (!priceOf(fields)) fail(400, "invalid", "Give the quote a price: a fixed amount, or an hourly rate with the most hours it can take.");
    // The one open option, priced and shared; a quick fix whose option was removed gets a new one
    const option: Item = was
      ? { ...was, title: input.title, body: input.body, status: "proposed", ...(was.status === "draft" ? { sharedAt: was.sharedAt ?? ts, withheld: withholding(was.withheld, false, ts) } : {}), neverShared: undefined, fields, version: was.version + 1, updatedAt: ts, updatedBy: by }
      : Item.parse({ tenantId: p.tenantId, projectId: p.id, id: newId("i"), kind: "option", title: input.title, body: input.body, status: "proposed", rank: rankBetween(items.filter((i) => i.kind === "option").sort(byRank).at(-1)?.rank ?? "", ""), fields, version: 1, createdAt: ts, updatedAt: ts, updatedBy: by });
    // The card moves on to Decide with the quote, when the organization has that stage and it's ahead
    const t = c.get("tenant");
    const moved = followWork(repo, t, p, "decide", "quote issued", ts, by);
    const u = who(c).user;
    const r = await issueProposal(repo, t, moved?.project ?? p, { id: by, name: u.name }, input.note, new Date(ts), {
      items: [option],
      ops: [
        repo.itemOp(option, was ? { version: was.version } : { create: true }),
        repo.auditOp({ tenantId: p.tenantId, actorId: by, action: "option.quoted", target: option.id, summary: `${p.key}: quoted "${option.title}" at ${String(fields.cost)}, nothing up front` }, ts),
        ...(moved?.ops ?? []),
      ],
    });
    if (r.error === "base_replaced") fail(409, "base_replaced", `"${r.title}" adds to work that has since been replaced. Open it, set again what it adds to, and then issue.`.slice(0, 400));
    if (r.error) fail(409, "no_options", "Share at least one option before issuing the proposal.");
    return c.json({ option, issued: r.issued, project: moved?.project ?? p }, 201);
  });

  /** A decision maker asks neon1 to refresh a revision past its price check (recorded once per revision) */
  app.post("/t/:tid/projects/:pid/proposals/:iid/refresh", async (c) => {
    const p = await project(c);
    check(canApprove(who(c).actor, c.get("access"), p.people, isOwnOrg(c.get("tenant").slug)));
    if (p.ended) fail(409, "ended", "This work has ended, so no new proposal goes out on it.");
    const it = await repo.getItem(p.tenantId, p.id, c.req.param("iid"));
    if (!it || it.kind !== "proposal") fail(404, "not_found", "That proposal revision doesn't exist.");
    if (it.fields.refreshAsked) return c.json(it);
    const u = who(c).user;
    const ts = now();
    const next: Item = { ...it, fields: { ...it.fields, refreshAsked: { by: actorId(c), name: u.name || u.email, at: ts } }, version: it.version + 1, updatedAt: ts, updatedBy: actorId(c) };
    await repo.table.write([repo.itemOp(next, { version: it.version }), repo.auditOp({ tenantId: p.tenantId, actorId: actorId(c), action: "proposal.refresh_asked", target: it.id, summary: `${p.key}: ${u.name || u.email} asked neon1 to refresh ${it.title}` })]);
    return c.json(next);
  });

  /**
   * A quick fix is done when its handover is accepted, so its final invoice is issued and charged to the
   * saved card or bank account at once, as the client agreed when approving it. Without a saved method
   * (or for any other project) the draft waits for neon1 as before. The acceptance stands whatever the charge does
   */
  /** A quick fix's handover accepted: its price is held on the saved card until neon1 issues the reviewed invoice */
  async function billQuickFix(c: Context<Env>, p: Project, draft: Item) {
    const t = c.get("tenant");
    if (!isQuickFix(p) || draft.fields.type !== "final" || (p.ended && !p.handover)) return undefined;
    try {
      return await holdQuickFix(k, t, p, draft, todayIn(t.timeZone, nowFor(c)));
    } catch (e) {
      console.error(JSON.stringify({ level: "error", message: "quick fix hold failed", project: p.id, error: String(e).slice(0, 200) }));
      return "error";
    }
  }

  /** The record a decision maker gives about one item: initials on a purchase neon1 makes, or acceptance of a handover step */
  async function decide(c: Context<Env>, kind: "purchase" | "handoff" | "change") {
    const p = await project(c);
    const it0 = await repo.getItem(p.tenantId, p.id, c.req.param("iid")!);
    if (!it0 || it0.kind !== kind) fail(404, "not_found", "That item no longer exists.");
    // A change or purchase with a dollar amount may also be approved by someone the decision maker gave a limit to
    const amount = kind === "change" ? ChangeFields.parse(it0.fields).amount : kind === "purchase" ? PurchaseFields.parse(it0.fields).amount : undefined;
    const actor = who(c).actor, own = isOwnOrg(c.get("tenant").slug);
    const decision = canApprove(actor, c.get("access"), p.people, own, amount);
    if (!decision.ok && decision.reason === "not_decider") {
      const limit = kind !== "handoff" ? limitOf(p.people, actor.userId) : undefined;
      if (limit) fail(403, "over_limit", amount ? `This is more than your approval limit of ${dollars(limit * 100)}. The decision maker approves it.` : "This has no dollar amount, so the decision maker approves it.");
    }
    check(decision);
    await approving(c);
    // After an ending nothing new is agreed: a change or purchase still open stays unapproved. Accepting work handed over still counts
    if (p.ended && kind !== "handoff") fail(409, "ended", "This work has ended, so nothing more can be approved on it. Ask neon1 to start a new project.");
    const it = await repo.getItem(p.tenantId, p.id, c.req.param("iid")!);
    if (!it || it.kind !== kind) fail(404, "not_found", "That item no longer exists.");
    // When the approval rests on a limit rather than the decision maker's own say, the record says whose limit it was
    const resting = !canApprove(actor, c.get("access"), p.people, own).ok;
    const holder = p.people.find((x) => x.userId === actor.userId);
    const limit = resting && holder?.approveUpTo ? { upTo: holder.approveUpTo, setBy: holder.limitBy ?? "the decision maker" } : undefined;
    // A limit covers an amount someone else gave the item: whoever set it (or, for an amount from before that was
    // recorded, last edited the item) can't approve it under their own limit
    if (resting && (it.fields.amountBy ?? it.updatedBy) === actor.userId) fail(403, "own_amount", "You set this dollar amount, so it can't rest on your own approval limit. The decision maker approves it.");
    return { p, it, u: who(c).user, ts: now(), by: actorId(c), limit };
  }

  app.post("/t/:tid/projects/:pid/items/:iid/agree", async (c) => {
    const { p, it, u, ts, by, limit } = await decide(c, "purchase");
    const input = await body(c, AgreeInput);
    if (input.version !== it.version) fail(409, "conflict", "This purchase changed since you read it. Review it again.", it);
    if (PurchaseFields.parse(it.fields).buyer !== "neon1") fail(400, "invalid", "Only items neon1 buys for you need your agreement.");
    const next: Item = { ...it, fields: { ...it.fields, agreed: { by, name: u.name || u.email, initials: input.initials, at: ts, ...(limit ? { limit } : {}), covers: coveredNow(it) } }, version: it.version + 1, updatedAt: ts, updatedBy: by };
    await repo.table.write([...approvalChecks(c, p), repo.itemOp(next, { version: it.version }), repo.auditOp({ tenantId: p.tenantId, actorId: by, action: "purchase.agreed", target: it.id, summary: `${p.key}: ${u.name || u.email} (${input.initials}) agreed neon1 buys "${it.title}", paid back at cost${limit ? `, under ${limit.setBy}'s limit of ${dollars(limit.upTo * 100)}` : ""}` })]);
    await keep(`t/${p.tenantId}/p/${p.id}/agreed/${it.id}-v${next.version}.json`, next);
    return c.json(next);
  });

  app.post("/t/:tid/projects/:pid/items/:iid/approve-change", async (c) => {
    const { p, it, u, ts, by, limit } = await decide(c, "change");
    const input = await body(c, AgreeInput);
    // From a second tab the change is done, not edited, and the words say so
    if (input.version !== it.version) fail(409, "conflict", it.fields.agreed ? "This change is already approved." : "This change was edited since you read it. Review it again.", it);
    const f = ChangeFields.parse(it.fields);
    if (["done", "declined", "cancelled"].includes(it.status)) fail(409, "invalid_status", "This change is closed, so there's nothing to approve.");
    if (!changesTheDeal(f)) fail(400, "invalid", "This change doesn't affect the agreed time or cost, so it needs no approval.");
    const next: Item = { ...it, fields: { ...it.fields, agreed: { by, name: u.name || u.email, initials: input.initials, at: ts, ...(limit ? { limit } : {}), covers: coveredNow(it) } }, version: it.version + 1, updatedAt: ts, updatedBy: by };
    await repo.table.write([...approvalChecks(c, p), repo.itemOp(next, { version: it.version }), repo.auditOp({ tenantId: p.tenantId, actorId: by, action: "change.agreed", target: it.id, summary: `${p.key}: ${u.name || u.email} (${input.initials}) approved the change "${it.title}"${effect(f)}${limit ? `, under ${limit.setBy}'s limit of ${dollars(limit.upTo * 100)}` : ""}` })]);
    await keep(`t/${p.tenantId}/p/${p.id}/agreed/${it.id}-v${next.version}.json`, next);
    return c.json(next);
  });

  app.post("/t/:tid/projects/:pid/items/:iid/accept", async (c) => {
    const { p, it, u, ts, by } = await decide(c, "handoff");
    const input = await body(c, AcceptInput);
    if (input.version !== it.version) fail(409, "conflict", it.fields.accepted ? "This step is already accepted." : "This step changed since you read it. Review it again.", it);
    // A signed acceptance is a record, and a cancelled step asks for none
    if (it.fields.accepted) fail(409, "already_accepted", "This step is already accepted.");
    if (it.status === "cancelled") fail(409, "invalid_status", "This step was cancelled, so there's nothing to accept.");
    // After an ending only work that was done or handed over is left to accept
    if (p.ended && !p.handover && it.status !== "done") fail(409, "ended", "This work ended before this step was done, so there's nothing to accept.");
    const misnamed = signedNameProblem(input.signature.typedName, u.name);
    if (misnamed) fail(400, "signature_name", misnamed);
    const signed = signature("acceptance", it.title, await sha256Hex(canonical({ id: it.id, version: it.version, title: it.title, body: it.body, note: input.note })), input.signature, { id: by, name: u.name || u.email, email: u.email }, ts, from(c));
    const next: Item = { ...it, status: "done", completedAt: completionAfter(it, "done", ts), fields: { ...it.fields, accepted: { by, name: u.name || u.email, at: ts, note: input.note, quote: input.quote, signature: signed } }, version: it.version + 1, updatedAt: ts, updatedBy: by };
    // The last handover step accepted: neon1 gets a draft of the final invoice for what's left on the price. A step accepted at
    // the same moment moves the handover's revision, so this looks again and exactly one of them is the last
    let drafts: Item[] = [];
    let drafted: Item | undefined;
    for (let attempt = 0; ; attempt++) {
      const rev = await repo.handoverRev(p.tenantId, p.id);
      const items = await repo.listItems(p.tenantId, p.id);
      // Never adopt a newer project version on retry without a new approval
      if (attempt && (await repo.getProject(p.tenantId, p.id))?.version !== p.version) throw new ConflictError(undefined);
      const steps = items.filter((i) => i.kind === "handoff" && i.status !== "cancelled").map((i) => (i.id === it.id ? next : i));
      const all = steps.every((i) => i.fields.accepted);
      const billed = items.find((i) => i.kind === "invoice" && i.status !== "void" && i.fields.type === "final");
      drafts = all ? closingDrafts(p, items, ts, by) : [];
      // A final drafted at handover, before this acceptance, gets the hold now
      drafted = all && billed?.status === "draft" ? billed : undefined;
      // The card moves to Hand over once every step is accepted; closing stays manual, after payment
      const handed = all ? followWork(repo, c.get("tenant"), p, "handover", "handover accepted", ts, by) : undefined;
      try {
        await repo.table.write([...approvalChecks(c, p, Boolean(handed)), repo.itemOp(next, { version: it.version }), repo.handoverRevOp(p.tenantId, p.id, rev), ...drafts.map((d) => repo.itemOp(d, { create: true })), ...(handed?.ops ?? []), repo.auditOp({ tenantId: p.tenantId, actorId: by, action: "handoff.accepted", target: it.id, summary: `${p.key}: ${u.name || u.email} accepted "${it.title}"${input.note ? `: ${input.note}` : ""}, signed by ${input.signature.typedName}` })]);
        break;
      } catch (e) {
        if (attempt >= 5 || (e instanceof ConflictError && !e.current) || !(e instanceof ConflictError || e instanceof StoreBusyError) || (await repo.getItem(p.tenantId, p.id, it.id))?.version !== it.version) throw e;
        await new Promise((r) => setTimeout(r, Math.random() * 20 * 2 ** attempt));
      }
    }
    await keep(`t/${p.tenantId}/p/${p.id}/acceptances/${it.id}-v${next.version}.json`, next);
    const toHold = drafts.find((d) => d.fields.type === "final") ?? drafted;
    const held = toHold && (await billQuickFix(c, p, toHold));
    return c.json({ ...next, ...(held ? { held } : {}) });
  });

  /**
   * Accept the whole handover with one signature: every step that's done and not yet accepted. Each
   * step still gets its own signed record, over its own text, so one can be read without the others
   */
  app.post("/t/:tid/projects/:pid/handover/accept", async (c) => {
    const p = await project(c);
    check(canApprove(who(c).actor, c.get("access"), p.people, isOwnOrg(c.get("tenant").slug)));
    await approving(c);
    const input = await body(c, AcceptHandoverInput);
    const rev = await repo.handoverRev(p.tenantId, p.id);
    const items = await repo.listItems(p.tenantId, p.id);
    const steps = items.filter((i) => i.kind === "handoff" && i.status !== "cancelled");
    const open = steps.filter((i) => i.status !== "done");
    if (open.length) fail(409, "not_done", `${open.length === 1 ? "One step isn't" : `${open.length} steps aren't`} done yet. Accept the finished ones one by one, or come back when every step is done.`);
    const waiting = steps.filter((i) => !i.fields.accepted);
    if (!waiting.length) fail(409, "nothing_to_accept", "Every handover step is already accepted.");
    // The signature covers the steps the page showed, so one added or changed since is read first
    const shown = input.steps;
    if (shown && (shown.length !== waiting.length || waiting.some((i) => !shown.some((x) => x.id === i.id && x.version === i.version)))) fail(409, "conflict", "The handover steps changed since you read them. Review them again, then accept.");
    const u = who(c).user;
    const ts = now();
    const by = actorId(c);
    const name = u.name || u.email;
    const misnamed = signedNameProblem(input.signature.typedName, u.name);
    if (misnamed) fail(400, "signature_name", misnamed);
    const accepted: Item[] = [];
    for (const it of waiting) {
      const signed = signature("acceptance", it.title, await sha256Hex(canonical({ id: it.id, version: it.version, title: it.title, body: it.body, note: input.note })), input.signature, { id: by, name, email: u.email }, ts, from(c));
      accepted.push({ ...it, fields: { ...it.fields, accepted: { by, name, at: ts, note: input.note, quote: accepted.length === 0 ? input.quote : undefined, signature: signed } }, version: it.version + 1, updatedAt: ts, updatedBy: by });
    }
    // With the handover accepted, neon1 gets a draft of the final invoice for what's left on the price
    const billed = items.find((i) => i.kind === "invoice" && i.status !== "void" && i.fields.type === "final");
    const drafts = closingDrafts(p, items, ts, by);
    const final = drafts.find((d) => d.fields.type === "final");
    // Every step is done here, so the card moves to Hand over (closing stays manual)
    const handed = followWork(repo, c.get("tenant"), p, "handover", "handover accepted", ts, by);
    await writeApproval([
      ...approvalChecks(c, p, Boolean(handed)),
      ...accepted.map((next, n) => repo.itemOp(next, { version: waiting[n]!.version })),
      repo.handoverRevOp(p.tenantId, p.id, rev),
      ...drafts.map((d) => repo.itemOp(d, { create: true })),
      ...(handed?.ops ?? []),
      repo.auditOp({ tenantId: p.tenantId, actorId: by, action: "handoff.accepted", target: accepted[0]!.id, summary: `${p.key}: ${name} accepted the handover (${accepted.length} ${accepted.length === 1 ? "step" : "steps"})${input.note ? `: ${input.note}` : ""}, signed by ${input.signature.typedName}` }),
    ]);
    for (const next of accepted) await keep(`t/${p.tenantId}/p/${p.id}/acceptances/${next.id}-v${next.version}.json`, next);
    const toHold = final ?? (billed?.status === "draft" ? billed : undefined);
    const held = toHold ? await billQuickFix(c, p, toHold) : undefined;
    return c.json({ accepted, final: Boolean(final), held });
  });
}


// Registered after the comment routes, where createApp always had them
export function editRoutes(app: App, k: Kit) {
  const { repo, project } = k;

  // Edit markers: advisory "Tomas is editing" hints that expire on their own

  app.post("/t/:tid/projects/:pid/edits", async (c) => {
    need(c, "write");
    const p = await project(c);
    const { recordId } = await body(c, z.object({ recordId: z.string().min(1).max(64) }));
    const u = who(c).user;
    const holder = await repo.markEditing(p.tenantId, p.id, { recordId, userId: u.id, name: u.name || u.email, expiresAt: new Date(Date.now() + EDIT_MS).toISOString() });
    return c.json({ ok: !holder, holder });
  });

  app.delete("/t/:tid/projects/:pid/edits/:recordId", async (c) => {
    need(c, "read");
    const p = await project(c);
    await repo.clearEditing(p.tenantId, p.id, c.req.param("recordId"), actorId(c));
    return c.json({ ok: true });
  });
}


/** Where a signature came from, for its audit trail */
export function from(c: Context<Env>) {
  return { ip: viewerIp(c), ua: c.req.header("user-agent") };
}

/** The project's current decision: the latest approval no later decision replaced */
export function currentDecision<T extends Pick<Item, "kind" | "id" | "fields" | "createdAt">>(items: T[]): T | undefined {
  const decisions = items.filter((i) => i.kind === "decision");
  const replaced = new Set(decisions.flatMap((d) => (d.fields.supersedes as string[] | undefined) ?? []));
  return decisions.filter((d) => !replaced.has(d.id)).sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
}

/**
 * A project's card follows its records on the board: the same move as the board's own (the project moves, with a
 * project.moved audit entry in the same write). A proposal issued puts it in Decide, an approval in the first lane shown
 * of Execute, and an accepted handover in Hand over. The lanes are the project's own workflow's, whichever it is; one
 * without that step (Quick list), or with it hidden, leaves the card for a person to move. A card never moves backward,
 * and never to Closed.
 * Returns the moved project and the ops to write, or nothing when the card stays where it is
 */
function followWork(repo: Pick<Repo, "projectOp" | "auditOp">, t: Pick<Tenant, "stages" | "workflows" | "scheme">, p: Project, step: "decide" | "build" | "handover", why: string, ts: string, by: string) {
  const lanes = stagesFor(t, p);
  const at = lanes.findIndex((s) => s.id === p.stageId);
  const decide = lanes.findIndex((s) => stepOf(s) === "decide");
  // An approval finishes Decide, so the work goes to what follows it: Kickoff in Full, Build in Established
  const to = step === "build"
    ? lanes.findIndex((s, i) => decide >= 0 && i > decide && s.layer === "execution" && !s.hidden)
    : lanes.findIndex((s) => stepOf(s) === step && !s.hidden);
  if (to < 0 || at < 0 || to <= at) return undefined;
  const project: Project = { ...p, stageId: lanes[to]!.id, stageEnteredAt: ts, version: p.version + 1, updatedAt: ts, updatedBy: by };
  return { project, ops: [repo.projectOp(project, { version: p.version }), repo.auditOp({ tenantId: p.tenantId, actorId: by, action: "project.moved", target: p.id, summary: `Moved ${p.key} to ${lanes[to]!.name} (${why})` }, ts)] };
}


/**
 * What neon1 gets drafts of when a handover is accepted: the final invoice for what's left on the price,
 * and the credit that refunds what is owed back, as the service agreement promises (an estimate's hours
 * under the deposit, a change to a smaller option, or a credit no bill is left to take). None when the
 * work is billed in full and nothing is owed back. Each phase in force gets its own
 */
export function closingDrafts(p: Project, items: Item[], ts: string, by: string): Item[] {
  // After an ending, accepting drafts nothing: a handover made before it drafted its finals then, and what's owed for
  // unfinished work follows the agreed partial-work values, which neon1 puts on the final statement by hand
  if (p.ended) return [];
  const all = phases(items);
  return all.flatMap((x) => closePhase(p, x.decision, x.items, ts, by, all.length > 1 ? { phase: x.decision.id } : {}));
}
function closePhase(p: Project, decision: Item, items: Item[], ts: string, by: string, phase: { phase?: string }): Item[] {
  // With a final already there, only money owed back is drafted
  const hasFinal = items.some((i) => i.kind === "invoice" && i.status !== "void" && i.fields.type === "final");
  const lines = finalLines(decision, items);
  const estimate = priceOf((decision.fields.terms ?? {}) as never)?.kind === "estimate";
  const saw = { sawIssued: issuedNow(items) };
  const final = hasFinal ? undefined : draftInvoice(p, "final", lines, ts, by, estimate ? {
    ...phase, ...saw,
    sourceHours: items.filter((i) => i.kind === "time" && !i.fields.invoiceId && Date.parse(i.createdAt) <= Date.parse(ts)).map((i) => ({ id: i.id, version: i.version })),
    sourceCents: lines.reduce((n, line) => n + Math.round(line.qty * line.unitCents), 0),
  } : { ...phase, ...saw });
  const back = refundCredit(decision, items);
  const credit = back && draftInvoice(p, "credit", back.lines, ts, by, { ...phase, appliesTo: back.appliesTo, note: back.note, refund: true, ...(back.taxCents ? { taxCents: back.taxCents } : {}) });
  return [final, credit].filter((d): d is Item => Boolean(d));
}


// A draft invoice item for the given lines; undefined when there are none
export function draftInvoice(p: Project, type: "deposit" | "final" | "progress" | "reimbursement" | "retainer" | "credit", lines: InvoiceFields["lines"], ts: string, by: string, extra: Partial<InvoiceFields> = {}): Item | undefined {
  if (!lines.length) return undefined;
  const names = { deposit: "Deposit", final: "Final invoice", progress: "Progress invoice", reimbursement: "Purchases at cost", retainer: "Care plan", credit: "Credit" } as const;
  return Item.parse({
    tenantId: p.tenantId, projectId: p.id, id: newId("i"), kind: "invoice", title: names[type], body: "", status: "draft", rank: ts,
    // A deposit is due before the work begins, so it's due when it's issued unless neon1 sets otherwise
    fields: InvoiceFields.parse({ type, lines, ...(type === "deposit" ? { termsDays: 0 } : {}), ...extra }),
    version: 1, createdAt: ts, updatedAt: ts, updatedBy: by,
  });
}
