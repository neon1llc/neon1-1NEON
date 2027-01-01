// apps/api/src/routes/contract.ts - The service agreement's contract states on a project, each its own
// record (lifecycle.ts): neon1 records a handover, a delay notice, a pause, and an ending; a client
// disputes part of an invoice and neon1 answers it. Every one is audited, and the audit notice is the
// written notice the agreement promises. Acceptance stays the client's signature on handover steps,
// and invoices stay with the billing routes: nothing here accepts work or holds up an invoice.


import { ANSWER_DAYS, awaitsAcceptance, ContractEvent, DEFECT_DAYS, END_NOTICE_DAYS, InvoiceFields, PAY_NOTICE_BUSINESS_DAYS, REVIEW_BUSINESS_DAYS, contractStates, plusBusinessDays, plusDays, disputeOpen, creditRoomOn, duesOn, longDay, taxWithin, endProblem, money, pauseProblem, payableOn, todayIn, undisputedOn, type Item, type Project, deciderIds } from "@1neon/domain";
import type { Context } from "hono";
import { z } from "zod";
import { actorId, body, fail, need, now, nowFor, who, type Env } from "../lib/http.ts";
import type { App, Kit } from "../lib/kit.ts";
import { chargeLater, issueInvoice, notWhileCharging, resumedAt, withPagesClosed } from "../charges.ts";
import { pauseSpans } from "../lib/pause.ts";
import { closingDrafts, draftInvoice } from "./items.ts";


/** A date as people read it in a notice: "December 10, 2026" */
const dateLabelOf = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
const Note = z.string().trim().max(1000).default("");
const Versioned = { version: z.number().int() };
const HandoverInput = z.object({ ...Versioned, note: z.string().trim().min(3).max(1000), fixesThrough: z.string().date().optional() });
const WaitingInput = z.object({ ...Versioned, need: z.string().trim().min(3).max(500) });
const PauseInput = z.object({ ...Versioned, reason: z.enum(["waiting", "overdue", "other"]), note: Note });
const EndInput = z.object({ ...Versioned, reason: z.enum(["notice", "waiting", "other"]), note: z.string().trim().min(3).max(1000), noticeSent: z.string().date().optional() });
const ClearInput = z.object({ ...Versioned, note: Note });
const DisputeInput = z.object({ version: z.number().int(), cents: z.number().int().positive(), reason: z.string().trim().min(3).max(1000) });
// creditCents: the part neon1 agrees to take off, credited against the invoice in the same step
const ResolveInput = z.object({ version: z.number().int(), note: z.string().trim().min(3).max(1000), creditCents: z.number().int().positive().optional() });


/** Join the parts of a feed line with one stop between them, whether or not a typed note brought its own */
const sentences = (...parts: string[]) => parts.filter(Boolean).map((x) => x.trim().replace(/\.+$/, "")).join(". ").replace(/([!?])\. /g, "$1 ");

// Contract routes: the contract record, pauses, notices, disputes, handover and the end of an engagement
export function contractRoutes(app: App, k: Kit) {
  const { repo, project } = k;

  /** neon1 only: the contract records are neon1's to make */
  const neon1 = (c: Context<Env>) => {
    need(c, "write");
    if (!who(c).actor.operator) fail(403, "neon1_only", "neon1 records this.");
  };
  const event = (c: Context<Env>, note = ""): ContractEvent => {
    const u = who(c).user;
    return { at: nowFor(c).toISOString(), by: u.id, name: u.name || u.email, note };
  };
  /** Save the project with one change, guarded on the version the person saw, and audit it */
  async function save(c: Context<Env>, p: Project, version: number, change: Partial<Project>, action: string, summary: string, extra: Parameters<typeof repo.table.write>[0] = []) {
    if (version !== p.version) fail(409, "conflict", "This project changed since you opened it. Review it again.", p);
    const ts = now();
    const next: Project = { ...p, ...change, version: p.version + 1, updatedAt: ts, updatedBy: actorId(c) };
    await repo.table.write([repo.projectOp(next, { version: p.version }), ...extra, repo.auditOp({ tenantId: p.tenantId, actorId: actorId(c), action, target: p.id, summary: `${p.key}: ${summary}` })]);
    return next;
  }
  const states = async (c: Context<Env>, p: Project) => {
    const t = c.get("tenant");
    const items = await repo.listItems(p.tenantId, p.id);
    const today = todayIn(t.timeZone, nowFor(c));
    return { items, today, s: contractStates(p, items, today, t.timeZone) };
  };

  /** Where every contract state stands on this project, for anyone who can read it */
  app.get("/t/:tid/projects/:pid/contract", async (c) => {
    need(c, "read");
    const p = await project(c);
    return c.json((await states(c, p)).s);
  });

  /**
   * neon1 hands the work over: the deliverables, documentation, and access are provided. This starts
   * the 10-business-day review request and the defect period (30 days, or through a later day neon1
   * gives), and drafts the final invoice.
   * It never records acceptance
   */
  app.post("/t/:tid/projects/:pid/handover", async (c) => {
    neon1(c);
    const p = await project(c);
    const input = await body(c, HandoverInput);
    if (p.ended) fail(409, "ended", "This project has ended.");
    const { items, today, s } = await states(c, p);
    // A period already promised is never cut short by handing over again
    const least = s.defectsUntil ?? plusDays(today, DEFECT_DAYS);
    if (input.fixesThrough && input.fixesThrough < least) fail(400, "invalid", `${p.handover?.fixesThrough === least ? `Free fixes are already given through ${dateLabelOf(least)}.` : `Free fixes run at least ${DEFECT_DAYS} days from handover.`} Pick ${dateLabelOf(least)} or later.`);
    const drafts = closingDrafts(p, items, now(), actorId(c));
    const due = dateLabelOf(plusBusinessDays(today, REVIEW_BUSINESS_DAYS));
    // Handed over again (after fixes): the first delivery date stands, since the defect period runs from it
    const first = p.handover ? { ...p.handover, note: `${p.handover.note} ${input.note}`.trim().slice(0, 1000) } : event(c, input.note);
    const handover = { ...first, ...(input.fixesThrough ? { fixesThrough: input.fixesThrough } : {}) };
    const next = await save(c, p, input.version, { handover }, "project.handed_over",
      `handed over${p.handover ? " again" : ""}: ${input.note.replace(/[.!?]$/, "")}. Review it by ${due}.`,
      drafts.map((d) => repo.itemOp(d, { create: true })));
    return c.json(next);
  });

  /** neon1 is waiting on the client: what's needed, told to the client. Clearing it ends the delay */
  app.post("/t/:tid/projects/:pid/waiting", async (c) => {
    neon1(c);
    const p = await project(c);
    const input = await body(c, WaitingInput);
    if (p.ended) fail(409, "ended", "This project has ended.");
    // Something more needed while already waiting: the delay still runs from the first ask, and both are listed
    const waiting = p.waiting ? { ...p.waiting, need: `${p.waiting.need}; ${input.need}`.slice(0, 500) } : { ...event(c), need: input.need };
    const next = await save(c, p, input.version, { waiting }, "project.waiting", `${p.waiting ? "also " : ""}waiting on you: ${input.need}`);
    return c.json(next);
  });
  app.post("/t/:tid/projects/:pid/waiting/clear", async (c) => {
    neon1(c);
    const p = await project(c);
    const input = await body(c, ClearInput);
    if (!p.waiting) fail(409, "not_waiting", "Nothing is waiting on the client.");
    return c.json(await save(c, p, input.version, { waiting: undefined, endNotice: undefined }, "project.waiting_cleared", `no longer waiting on you${input.note ? `: ${input.note}` : ""}`));
  });

  /** Written notice to pay, before a pause for an undisputed amount more than 7 days overdue */
  app.post("/t/:tid/projects/:pid/pay-notice", async (c) => {
    neon1(c);
    const p = await project(c);
    const input = await body(c, ClearInput);
    const { s, today } = await states(c, p);
    if (p.ended) fail(409, "ended", "This project has ended.");
    if (!s.overdue.length) fail(409, "not_allowed", "No undisputed amount is more than 7 days overdue.");
    if (s.payNotice) fail(409, "already_noticed", "Notice to pay is already sent.");
    const from = dateLabelOf(plusBusinessDays(today, PAY_NOTICE_BUSINESS_DAYS));
    return c.json(await save(c, p, input.version, { payNotice: { ...event(c, input.note), invoices: s.overdue } }, "project.pay_notice",
      `Pay the overdue undisputed amount. If it stays unpaid, the affected work may pause from ${from}${input.note ? `. ${input.note}` : ""}`));
  });

  /** Written notice of an intended ending for a delay, at least 14 days ahead */
  app.post("/t/:tid/projects/:pid/end-notice", async (c) => {
    neon1(c);
    const p = await project(c);
    const input = await body(c, ClearInput);
    const { s, today } = await states(c, p);
    if (p.ended) fail(409, "ended", "This project has ended.");
    if (!p.waiting) fail(409, "not_allowed", "Record what you're waiting on first, with Waiting on you.");
    if (s.endNotice) fail(409, "already_noticed", "Notice of the ending is already sent.");
    const earliest = [s.mayEndForDelayFrom!, plusDays(today, END_NOTICE_DAYS)].sort().at(-1)!;
    return c.json(await save(c, p, input.version, { endNotice: event(c, input.note) }, "project.end_notice",
      `this project may end on or after ${dateLabelOf(earliest)} unless the delay is resolved: ${p.waiting!.need}${input.note ? `. ${input.note}` : ""}`));
  });

  /** neon1 pauses the work, only when the agreement allows: a delay past 10 business days, or an undisputed amount more than 7 days overdue */
  app.post("/t/:tid/projects/:pid/pause", async (c) => {
    neon1(c);
    const p = await project(c);
    const input = await body(c, PauseInput);
    const { s, today } = await states(c, p);
    const problem = pauseProblem(input.reason, s, today);
    if (problem) fail(409, "not_allowed", problem);
    const why = { waiting: `still waiting on you: ${p.waiting?.need ?? ""}`, overdue: "an undisputed amount is more than 7 days overdue after notice to pay", other: "" }[input.reason];
    return c.json(await save(c, p, input.version, { paused: { ...event(c, input.note), reason: input.reason } }, "project.paused", sentences(`work paused${why ? `, ${why}` : ""}`, input.note, "Your systems, data, and access are untouched")));
  });
  app.post("/t/:tid/projects/:pid/resume", async (c) => {
    neon1(c);
    const p = await project(c);
    const input = await body(c, ClearInput);
    if (!p.paused) fail(409, "not_paused", "This project isn't paused.");
    return c.json(await save(c, p, input.version, { paused: undefined }, "project.resumed", `work resumed${input.note ? `: ${input.note}` : ""}`));
  });

  /** neon1 records that a project ended: on written notice, after a delay the agreement allows, or otherwise */
  app.post("/t/:tid/projects/:pid/end", async (c) => {
    neon1(c);
    const p = await project(c);
    const input = await body(c, EndInput);
    const { s, today } = await states(c, p);
    const problem = endProblem(input.reason, s, today, input.noticeSent);
    if (problem) fail(409, "not_allowed", problem);
    return c.json(await save(c, p, input.version, { ended: { ...event(c, input.note), reason: input.reason } }, "project.ended", sentences(`project ended: ${input.note}`, "You pay for work properly performed and approved purchases that can't be canceled or refunded. A final statement follows, any unearned balance is refunded, and your access and the work so far are handed over")));
  });

  // --- Invoice disputes ------------------------------------------------------------------------

  async function issuedInvoice(c: Context<Env>, p: Project): Promise<Item> {
    const it = await repo.getItem(p.tenantId, p.id, c.req.param("iid")!);
    if (!it || it.kind !== "invoice") fail(404, "not_found", "That invoice doesn't exist.");
    if (it.status === "draft" || it.status === "void" || it.fields.type === "credit") fail(409, "not_disputable", "Only an issued invoice can be disputed.");
    return it;
  }

  /** The decision maker, a client admin, or an editor disputes part of an issued invoice: how much and why */
  app.post("/t/:tid/projects/:pid/invoices/:iid/dispute", async (c) => {
    need(c, "read");
    const { actor } = who(c);
    const p = await project(c);
    const isDecider = deciderIds(p.people).includes(actorId(c));
    if (actor.operator || !(isDecider || c.get("access") === "admin" || c.get("access") === "editor")) fail(403, "not_allowed", "The decision maker, an admin, or an editor of your organization disputes an invoice.");
    const it = await issuedInvoice(c, p);
    const input = await body(c, DisputeInput);
    notWhileCharging(it);
    if (disputeOpen(it)) fail(409, "already_disputed", "This invoice already has an open dispute. neon1 will answer it here.");
    // An answered dispute is a record, and its answer stays with it. Raised again, it would be replaced, and the invoice
    // held from its due date as often as it was raised
    const before = InvoiceFields.parse(it.fields).dispute?.resolved;
    if (before) fail(409, "answered", `neon1 answered a dispute on this invoice on ${dateLabelOf(todayIn(c.get("tenant").timeZone, new Date(before.at)))}. If you don't agree with the answer, write to neon1 in the project's chat or by email, and neon1 can credit the invoice.`);
    const items = await repo.listItems(p.tenantId, p.id);
    const owed = payableOn(it, items);
    if (input.cents > owed) fail(400, "too_much", `That's more than the ${money(owed)} still owed on it.`);
    // Checked last, so a page opened before a payment hears what is owed now
    if (input.version !== it.version) fail(409, "conflict", "This invoice changed since you opened it.", it);
    const u = who(c).user;
    const ts = now();
    const f = InvoiceFields.parse(it.fields);
    const next: Item = { ...it, fields: { ...it.fields, dispute: { by: u.id, name: u.name || u.email, at: ts, cents: input.cents, reason: input.reason } }, version: it.version + 1, updatedAt: ts, updatedBy: u.id };
    // A page opened before asks for the disputed part too
    await withPagesClosed(k, it, items, () => repo.table.write([repo.itemOp(next, { version: it.version }), repo.auditOp({ tenantId: p.tenantId, actorId: u.id, action: "invoice.disputed", target: it.id, summary: `${p.key}: ${u.name || u.email} disputed ${money(input.cents)} of ${f.number}: ${input.reason}` })]));
    return c.json(next);
  });

  /**
   * neon1 answers a dispute and marks it resolved. Agreeing with part or all of it credits the invoice in the
   * same step, so the balance (and a saved method's scheduled charge) drops before the disputed part is due again
   */
  app.post("/t/:tid/projects/:pid/invoices/:iid/dispute/resolve", async (c) => {
    neon1(c);
    const p = await project(c);
    const it = await issuedInvoice(c, p);
    const input = await body(c, ResolveInput);
    const f = InvoiceFields.parse(it.fields);
    if (!f.dispute || f.dispute.resolved) fail(409, "no_dispute", "This invoice has no open dispute.");
    const u = who(c).user, dispute = f.dispute!, ts = now();
    const t = c.get("tenant"), items = await repo.listItems(p.tenantId, p.id), today = todayIn(t.timeZone, nowFor(c));
    const resumed = resumedAt(t, (await pauseSpans(k, ts)).at(-1)?.to);
    // The invoice with its answer, and the notice that goes with it. What stays owed of the disputed amount gets its own
    // day to be paid by, counted from the answer, and a charge still to come gives the usual notice of it
    const answered = (on: Item, credit?: Item, left = 0) => {
      const kept: Item = { ...on, fields: { ...on.fields, dispute: { ...dispute, resolved: { by: u.id, name: u.name || u.email, at: nowFor(c).toISOString(), note: input.note, due: plusDays(today, ANSWER_DAYS), ...(credit ? { creditCents: input.creditCents, credit: String(credit.fields.number) } : {}) } } } };
      const all = credit ? [...items, credit] : items, asked = undisputedOn(kept, all);
      const later = asked > 0 ? chargeLater(t, kept, today, resumed, ts) : undefined, invoice = later?.invoice ?? kept;
      // What stays owed of the disputed amount, and when: its charge, unless that waits for the work to be accepted, or its day
      const cents = Math.min(asked, dispute.cents - (input.creditCents ?? 0)), dues = duesOn(invoice, all), part = dues.find((x) => x.answered) ?? dues.at(-1);
      const charge = later?.on && !awaitsAcceptance(p, all, f.type, invoice) ? `charged to ${later.method} on ${longDay(later.on)}, unless you choose to pay another way` : undefined;
      const by = part?.due && `due ${longDay(part.due)}`;
      const owed = left <= 0 ? "nothing is left to pay" : `${money(left)} is left to pay${charge && asked === left ? `, ${charge}` : charge ? `, ${money(asked)} of it ${charge}` : by ? `, ${part.cents < left ? `${money(part.cents)} of it ` : ""}${by}` : ""}`;
      const stays = cents <= 0 ? "" : charge ? `${money(cents)} stays owed${cents < asked ? `, so ${money(asked)} in all is` : " and is"} ${charge}` : by ? `${money(cents)} stays owed, ${by}` : "";
      const said = credit ? sentences(input.note, `${money(input.creditCents!)} is credited (${String(credit.fields.number)}), so ${owed}`) : stays ? sentences(input.note, stays) : input.note;
      return { invoice, audit: repo.auditOp({ tenantId: p.tenantId, actorId: u.id, action: "invoice.dispute_resolved", target: it.id, summary: `${p.key}: answered the dispute on ${f.number}: ${said}` }) };
    };
    if (input.creditCents) {
      // Never more than was disputed, than is still owed, or than the invoice has left to credit
      const room = Math.min(dispute.cents, payableOn(it, items), creditRoomOn(it, items, true));
      if (input.creditCents > room) fail(400, "too_much", `At most ${money(room)} can come off ${f.number} here. Anything already paid is credited and paid back separately.`);
      if (input.version !== it.version) fail(409, "conflict", "This invoice changed since you opened it.", it);
      // Only issued credits reduce the principal available to this dispute
      const disputeTax = taxWithin(it, input.creditCents, items.filter((i) => i.status !== "draft"));
      const draft = draftInvoice(p, "credit", [{ text: `Dispute on ${f.number}: ${dispute.reason}`.slice(0, 200), qty: 1, unitCents: input.creditCents - disputeTax }], ts, u.id, { ...(disputeTax ? { taxCents: disputeTax } : {}), appliesTo: it.id, note: input.note })!;
      // The credit and the answer are one write: a failure leaves neither, and the dispute can be answered again
      await issueInvoice(k, t, p, draft, u.id, todayIn(t.timeZone, nowFor(c)), { answers: { version: it.version, with: answered } });
      return c.json((await repo.getItem(p.tenantId, p.id, it.id))!);
    }
    if (input.version !== it.version) fail(409, "conflict", "This invoice changed since you opened it.", it);
    const { invoice: next, audit } = answered({ ...it, version: it.version + 1, updatedAt: ts, updatedBy: u.id });
    await repo.table.write([repo.itemOp(next, { version: it.version }), audit]);
    return c.json(next);
  });
}
