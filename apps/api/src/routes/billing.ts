// apps/api/src/routes/billing.ts - The service agreement, invoices, and payments. neon1 drafts, issues,
// and voids invoices and records payments it receives by hand; a client signs the agreement and pays
// an issued invoice through Stripe Checkout. Issued invoices, payments, and signatures are records:
// they are never edited or deleted, and each gets a locked copy.


import { changeRecord, invoiceChanges,
  AGREEMENT_ACCEPTED, AGREEMENT_EDITION, AGREEMENT_TEXT, EARLIER_AGREEMENTS, ChangeChoicesInput, SIGN_AUTHORITY, agreementSigned, choiceLabel, CreateInvoiceInput, IssueInvoiceInput, Item, InvoiceFields, RecordPaymentInput, ReversePaymentInput, givenLater, handReversal, SignAgreementInput, UpdateInvoiceInput, VoidInvoiceInput,
  balanceOf, billedSinceRefund, changeBilledTwice, sendBackFor, allRefunded, gaveBackWhole, bankHeldOn, canonical, dueUncharged, lineCents, refundCredit, refundLines, creditTax, linesLeftOn, signedNameProblem, clearingOn, depositLines, finalLines, issuedNow, decisionsInForce, mixesPhases, phaseFor, phaseItems, priceOf, invoiceTotal, isOwnOrg, money, payableOn, undisputedOn, reimbursementLines, sha256Hex, signature, todayIn,
  type Project, type Tenant,
  ANSWER_DAYS, answeredSince, duePartsOn, duesOn, longDay, plusDays,
} from "@1neon/domain";
import type { Context } from "hono";
import { z } from "zod";
import { actorId, body, defined, fail, need, now, who, type Env, nowFor } from "../lib/http.ts";
import type { App, Kit } from "../lib/kit.ts";
import { AUTOPAY_EDITION, AUTOPAY_TEXT, BillingDetailsChange, type BillingDetails, isQuickFix, methodLabel, quickFixCap, workAccepted, awaitsAcceptance, AUTOPAY_NOTICE_DAYS, Autopay, cardExpired, laterDay, plusBusinessDays } from "@1neon/domain";
import { chargeLater, ONE_PHASE, sayOff, eachItsLine, asDiscount, chargeInvoice, issueInvoice, keep as keepRecord, nothingLost, notWhileCharging, onlyPage, retiredMethod, saveMethod, freeHold, markHours, settling, withPagesClosed, writePayment as write, chargesHeld, heldByPause, resumedAt } from "../charges.ts";
import { adminNow, clientMembers } from "../lib/clients.ts";
import { pauseSpans } from "../lib/pause.ts";
import { remindAgain } from "../lib/remind-key.ts";
import { currentDecision, draftInvoice, from } from "./items.ts";
import { reversePayment } from "../reversals.ts";
import { settle } from "../settle.ts";
import { Named, once, replayKey } from "../lib/once.ts";


// The agreement's hash is worked out once; the text only changes with a new edition (a new deploy)
let agreementHash: Promise<string> | undefined;
const currentHash = () => (agreementHash ??= sha256Hex(AGREEMENT_TEXT));
// The payment authorization's hash, the same way
let autopayHash: Promise<string> | undefined;
export const authorizationHash = () => (autopayHash ??= sha256Hex(AUTOPAY_TEXT));


/** Public: Stripe's webhook. Registered before the CSRF check and sign-in, because Stripe signs it instead */
export function stripeWebhook(app: App, k: Kit) {
  app.post("/billing/stripe", async (c) => {
    const pay = k.d.payments;
    if (!pay) fail(404, "not_found", "Not found.");
    const raw = await c.req.text();
    const event = await pay.verify(raw, c.req.header("stripe-signature"));
    if (!event) fail(400, "bad_signature", "Signature check failed.");
    await settle(k, event);
    // Stripe only needs to hear that it arrived; anything not acted on is acknowledged too
    return c.json({ received: true });
  });

  /** Save a payment on an invoice (charges.ts) */
  const writePayment = (p: Project, invoice: Item, x: Parameters<typeof write>[3]) => write(k, p, invoice, x);

  return { writePayment };
}


/** Keep a locked copy (charges.ts) */
const keep = (k: Kit, key: string, record: unknown) => keepRecord(k, key, record);


/** The choices in words, for the activity log */
const chosen = (v: { caseStudies: string; naming: string }) => `Case studies: ${choiceLabel("caseStudies", v.caseStudies)}. Client list: ${choiceLabel("naming", v.naming)}.`;


/** Tenant routes: the agreement, and a project's invoices and payments */
export function billingRoutes(app: App, k: Kit, pay: ReturnType<typeof stripeWebhook>) {
  const { repo, project, cfg } = k;

  // --- The service agreement --------------------------------------------------------------

  /** The current edition, its text and hash, and whether this organization has signed it */
  app.get("/t/:tid/agreement", async (c) => {
    need(c, "read");
    const t = c.get("tenant");
    // The latest signature that still covers approvals, which may be of an earlier accepted edition
    const signed = (t.agreements ?? []).filter((a) => AGREEMENT_ACCEPTED.includes(a.ref)).at(-1);
    // Each signature comes with the exact text it signed, when that text is known, so it can be downloaded
    const hash = await currentHash();
    const textOf = (h: { hash: string }) => (h.hash === hash ? AGREEMENT_TEXT : EARLIER_AGREEMENTS.find((e) => e.hash === h.hash)?.text);
    const history = (t.agreements ?? []).map((h) => ({ ...h, text: textOf(h) }));
    const response = c.json({ edition: AGREEMENT_EDITION, text: AGREEMENT_TEXT, hash, signed, history, choices: t.choices ?? [], required: !isOwnOrg(t.slug) });
    // HEAD returns no representation. GET records the edition even for prefetches, without signature data.
    if (c.req.method === "GET") {
      await repo.table.write([repo.auditOp({ tenantId: t.id, actorId: actorId(c), action: "agreement.opened", target: t.id, tier: "audit", summary: `Opened service agreement edition ${AGREEMENT_EDITION} (SHA-256 ${hash})` })]);
    }
    return response;
  });

  /** A client admin signs the current edition for the organization, once */
  app.post("/t/:tid/agreement/sign", async (c) => {
    const t = c.get("tenant");
    const { actor } = who(c);
    if (actor.operator || c.get("access") !== "admin") fail(403, "admin_only", "An admin of your organization signs the service agreement for it.");
    await k.approving(c);
    const input = await body(c, SignAgreementInput);
    if (input.edition !== AGREEMENT_EDITION || input.hash !== (await currentHash())) fail(409, "agreement_changed", "The agreement changed since you opened it. Read the current edition, then sign.");
    // An organization already covered by an accepted edition isn't asked to sign again
    const had = (t.agreements ?? []).filter((a) => AGREEMENT_ACCEPTED.includes(a.ref)).at(-1);
    if (had) return c.json(had);
    const u = who(c).user;
    const ts = now();
    const misnamed = signedNameProblem(input.typedName, u.name);
    if (misnamed) fail(400, "signature_name", misnamed);
    const signed = { ...signature("agreement", AGREEMENT_EDITION, input.hash, input, { id: u.id, name: u.name || u.email, email: u.email }, ts, from(c)), party: { legalName: input.legalName, address: input.address }, authority: SIGN_AUTHORITY };
    const choice = { ...input.choices, by: u.id, name: u.name || u.email, email: u.email, at: ts, edition: AGREEMENT_EDITION };
    const next: Tenant = { ...t, agreements: [...(t.agreements ?? []), signed], choices: [...(t.choices ?? []), choice].slice(-100), version: t.version + 1, updatedAt: ts, updatedBy: u.id };
    await repo.table.write([
      repo.tenantOp(next, { version: t.version }),
      repo.auditOp({ tenantId: t.id, actorId: u.id, action: "agreement.signed", target: t.id, summary: `${input.typedName} signed neon1's service agreement, edition ${AGREEMENT_EDITION}, for ${input.legalName}, confirming their authority to sign. ${chosen(choice)}` }),
    ]);
    await repo.securityEvent(u.id, "agreement.signed", `You signed the service agreement for ${t.name}`, 90).catch((e) => console.error(JSON.stringify({ level: "error", message: "security record failed", name: (e as Error).name })));
    await keep(k, `t/${t.id}/agreement/${AGREEMENT_EDITION}-${ts}.json`, { ...signed, choices: choice, text: AGREEMENT_TEXT });
    return c.json(signed, 201);
  });

  /** A client admin changes the case-study and naming choices, from then on */
  app.put("/t/:tid/agreement/choices", async (c) => {
    const t = c.get("tenant");
    const { actor } = who(c);
    if (actor.operator || c.get("access") !== "admin") fail(403, "admin_only", "An admin of your organization makes these choices for it.");
    const { authorized: _, ...input } = await body(c, ChangeChoicesInput);
    if (!agreementSigned(t.agreements)) fail(409, "agreement_needed", "Sign the service agreement first. You make these choices as you sign.");
    const was = t.choices?.at(-1);
    if (was && was.caseStudies === input.caseStudies && was.naming === input.naming) return c.json(was);
    const u = who(c).user;
    const ts = now();
    const choice = { ...input, by: u.id, name: u.name || u.email, email: u.email, at: ts, edition: AGREEMENT_EDITION };
    const next: Tenant = { ...t, choices: [...(t.choices ?? []), choice].slice(-100), version: t.version + 1, updatedAt: ts, updatedBy: u.id };
    await repo.table.write([
      repo.tenantOp(next, { version: t.version }),
      repo.auditOp({ tenantId: t.id, actorId: u.id, action: "agreement.choices", target: t.id, summary: `${u.name || u.email} changed the agreement choices. ${chosen(choice)}` }),
    ]);
    await keep(k, `t/${t.id}/agreement/choices-${ts}.json`, choice);
    return c.json(choice);
  });


  // --- Invoices ---------------------------------------------------------------------------

  /** neon1 only: invoices are drafted, issued, and voided by neon1 */
  const neon1 = (c: Context<Env>) => {
    need(c, "write");
    if (!who(c).actor.operator) fail(403, "neon1_only", "Invoices are made by neon1.");
  };

  /** Refuse a day that hasn't come. neon1's own clock can be a day ahead of the organization's, so tomorrow there passes */
  const notAhead = (c: Context<Env>, day: string) => {
    if (day > plusDays(todayIn(c.get("tenant").timeZone, nowFor(c)), 1)) fail(400, "invalid", `${longDay(day)} hasn't come yet. Enter the day the money moved.`);
  };

  /** One invoice in this project */
  async function invoiceOf(c: Context<Env>, p: Project) {
    const it = await repo.getItem(p.tenantId, p.id, c.req.param("iid")!);
    if (!it || it.kind !== "invoice") fail(404, "not_found", "That invoice doesn't exist.");
    return it;
  }

  /** Refuse a credit for more than is left of its invoice's lines, before tax */
  const withinLines = (target: Item, lines: unknown, items: Item[]) => {
    const left = linesLeftOn(target, items);
    const cents = Math.abs(invoiceTotal({ type: "credit", taxCents: 0, lines: InvoiceFields.shape.lines.parse(lines) }));
    if (cents > left) fail(400, "invalid", `${String(target.fields.number)} has ${money(left)} left to credit${InvoiceFields.parse(target.fields).taxCents ? " before tax" : ""}. A credit can't be more than that.`);
  };

  /** Draft an invoice; without lines, 1NEON suggests them from the decision or what neon1 bought */
  app.post("/t/:tid/projects/:pid/invoices", async (c) => {
    neon1(c);
    const p = await project(c);
    const input = await body(c, CreateInvoiceInput);
    const { requestId } = await body(c, Named);
    const made = await once(repo, p.tenantId, actorId(c), requestId, (id) => repo.getItem(p.tenantId, p.id, id), async (claim) => {
    const items = await repo.listItems(p.tenantId, p.id);
    // Which phase it bills: the one named, the one its lines are for, else the latest approved. A credit's is its invoice's
    const ask = { fields: { type: input.type, lines: input.lines, appliesTo: input.appliesTo } };
    const decision = input.decisionId && input.type !== "credit" ? items.find((i) => i.id === input.decisionId && i.kind === "decision") : phaseFor(ask, items)?.decision ?? currentDecision(items);
    const phased = decisionsInForce(items).length > 1 && ["deposit", "final", "progress", "credit"].includes(input.type);
    if (input.decisionId && !decision) fail(400, "invalid", "That decision isn't in this project.");
    if (input.type === "credit") {
      const target = items.find((i) => i.id === input.appliesTo && i.kind === "invoice");
      if (!target || target.status === "draft" || target.status === "void" || target.fields.type === "credit") fail(400, "invalid", "A credit reduces one issued invoice. Choose which.");
    }
    const suggested = input.type === "deposit" ? (decision ? depositLines(decision, undefined, items) : []) : input.type === "final" || input.type === "progress" ? (decision ? finalLines(decision, items) : []) : input.type === "reimbursement" ? reimbursementLines(items, await repo.listDocs(p.tenantId, p.id)) : [];
    const back = input.type === "credit" && input.refund && decision ? refundCredit(decision, items) : undefined;
    let lines = input.lines ?? (input.type === "credit" ? back?.lines ?? [] : suggested);
    if (input.type === "credit" && input.refund === false) lines = asDiscount(lines, items);
    if (mixesPhases({ type: input.type, phase: phased ? decision?.id : undefined, appliesTo: input.appliesTo, lines }, items)) fail(400, "one_phase", ONE_PHASE);
    sayOff({ fields: { type: input.type, lines, ...(phased ? { phase: decision?.id } : {}) } }, items);
    eachItsLine({ fields: { type: input.type, lines, ...(phased ? { phase: decision?.id } : {}) } }, items);
    if (!lines.length) fail(400, "no_lines", "There's nothing to bill yet. Add a line with what it's for and the amount.");
    // A credit takes back money asked for, so it can't be more than is left on the invoice it names
    if (input.type === "credit") {
      const target = items.find((i) => i.id === input.appliesTo)!;
      withinLines(target, lines, items);
    }
    // A credit for exactly what 1NEON says is owed back, with or without the drafts counted, is that refund. Entered
    // again after it was issued (a double press), it still is, so it can't be given twice
    const asks = (of: unknown) => canonical(InvoiceFields.shape.lines.parse(of).map((l) => [l.ref, lineCents(l)]));
    const suggests = (of: Item[]) => {
      const back = decision && refundCredit(decision, of);
      return Boolean(back && back.appliesTo === input.appliesTo && asks(back.lines) === asks(lines));
    };
    const given = () => items.some((i) => i.kind === "invoice" && i.status === "issued" && i.fields.refund && i.fields.appliesTo === input.appliesTo && asks(i.fields.lines) === asks(lines));
    // Said to be a discount, it is one, whatever its amount
    const refund = input.type === "credit" && input.refund !== false && (input.refund || given() || suggests(items) || suggests(items.filter((i) => i.fields.type !== "credit" || i.status !== "draft"))) ? true : undefined;
    // A refund typed by hand is recorded like a suggested one, so it uses up what it gives back. Every credit carries its share of tax
    const target = items.find((i) => i.id === input.appliesTo);
    const sum = () => Math.abs(invoiceTotal({ type: "credit", taxCents: 0, lines: InvoiceFields.shape.lines.parse(lines) }));
    if (refund && decision && input.refund && input.lines && lines.every((l) => !l.ref || l.ref === decision.id)) lines = refundLines(decision, items, sum(), lines[0]!.text);
    const taxCents = input.type === "credit" && target ? creditTax(target, sum(), items) : undefined;
    const ts = now();
    const estimateSource = input.lines === undefined && decision && (input.type === "final" || input.type === "progress") && priceOf(decision.fields.terms as never)?.kind === "estimate";
    const draft = draftInvoice(p, input.type, lines, ts, actorId(c), { refund, ...(phased ? { phase: decision!.id } : {}), ...(taxCents ? { taxCents } : {}), termsDays: input.termsDays ?? 15, note: input.note, appliesTo: input.type === "credit" ? input.appliesTo : undefined, goodwill: input.type === "credit" && input.goodwill ? true : undefined, ...(input.type === "final" || input.type === "progress" ? { sawIssued: issuedNow(items, input.sawIssued) } : {}), ...(estimateSource ? { sourceHours: phaseItems(decision!, items).filter((i) => i.kind === "time" && !i.fields.invoiceId && Date.parse(i.createdAt) <= Date.parse(ts)).map((i) => ({ id: i.id, version: i.version })), sourceCents: lines.reduce((n, l) => n + lineCents(l), 0) } : {}) })!;
    await repo.table.write([repo.itemOp(draft, { create: true }), repo.auditOp({ tenantId: p.tenantId, actorId: actorId(c), action: "invoice.drafted", target: draft.id, summary: `${p.key}: drafted ${draft.title.toLowerCase()} for ${money(invoiceTotal(InvoiceFields.parse(draft.fields)))}` }), ...claim(draft.id)]);
      return draft;
    });
    return c.json(made, 201);
  });

  // A credit draft's share of tax follows its lines, which stay within what is left on its invoice
  const creditTaxFor = async (p: Project, it: Item, lines: InvoiceFields["lines"]) => {
    const items = (await repo.listItems(p.tenantId, p.id)).filter((i) => i.id !== it.id);
    const target = items.find((i) => i.id === it.fields.appliesTo);
    if (target) withinLines(target, lines, items);
    return target ? creditTax(target, Math.abs(invoiceTotal({ type: "credit", taxCents: 0, lines: InvoiceFields.shape.lines.parse(lines) })), items) : 0;
  };

  /** Change a draft's lines, tax, terms, or note. Issued invoices never change */
  app.patch("/t/:tid/projects/:pid/invoices/:iid", async (c) => {
    neon1(c);
    const p = await project(c);
    const it = await invoiceOf(c, p);
    if (it.status !== "draft") fail(400, "immutable", "An issued invoice stays as issued. Void it with a reason, or issue a credit.");
    const input = await body(c, UpdateInvoiceInput);
    if (input.version !== it.version) fail(409, "conflict", "This draft changed since you opened it.", it);
    const f = InvoiceFields.parse(it.fields);
    if (input.lines && f.type === "credit" && !f.refund) input.lines = asDiscount(input.lines, await repo.listItems(p.tenantId, p.id));
    // Lines changed by hand are worked out from the invoices standing now, as well as the ones the draft began from
    const sawIssued = input.lines && f.sawIssued ? issuedNow(await repo.listItems(p.tenantId, p.id), f.sawIssued) : f.sawIssued;
    // A credit's tax always comes from its invoice, whatever the edit sends
    const taxCents = f.type === "credit" && (input.lines || input.taxCents !== undefined) ? await creditTaxFor(p, it, input.lines ?? f.lines) : input.taxCents ?? f.taxCents;
    if (input.lines && mixesPhases({ ...f, lines: input.lines }, await repo.listItems(p.tenantId, p.id))) fail(400, "one_phase", ONE_PHASE);
    if (input.lines) {
      const items = await repo.listItems(p.tenantId, p.id), draft = { id: it.id, createdAt: it.createdAt, fields: { ...f, lines: input.lines } };
      sayOff(draft, items);
      eachItsLine(draft, items);
    }
    const fields = InvoiceFields.parse({ ...f, lines: input.lines ?? f.lines, sawIssued, taxCents, termsDays: input.termsDays ?? f.termsDays, note: input.note ?? f.note });
    const next: Item = { ...it, fields, version: it.version + 1, updatedAt: now(), updatedBy: actorId(c) };
    // neon1's working copy, so the entry is neon1's alone (neon1Only); a save that changed nothing records none
    const record = changeRecord(`${p.key}: edited the ${it.title.toLowerCase()} draft`, invoiceChanges(f, fields));
    await repo.table.write([repo.itemOp(next, { version: it.version }), ...(record ? [repo.auditOp({ tenantId: p.tenantId, actorId: actorId(c), action: "invoice.updated", target: it.id, ...record })] : [])]);
    return c.json(next);
  });

  /**
   * Issue a draft: number it (INV-0039-01), address it, set the due date in the organization's time
   * zone, and hash what it says. From here it is a record; the client sees it and is told
   */
  app.post("/t/:tid/projects/:pid/invoices/:iid/issue", async (c) => {
    neon1(c);
    const p = await project(c);
    const it = await invoiceOf(c, p);
    if (it.status !== "draft") fail(409, "already_issued", "This invoice is already issued.");
    const input = await body(c, IssueInvoiceInput);
    if (input.version !== it.version) fail(409, "conflict", "This draft changed since you opened it.", it);
    const t = c.get("tenant"), today = todayIn(t.timeZone, nowFor(c));
    // A quick fix's final invoice is charged as it's issued: neon1 has reviewed it, and the client accepted the fix
    // only up to what was quoted and agreed in writing. A total above that waits the usual notice instead
    const cap = isQuickFix(p) && it.fields.type === "final" ? quickFixCap(await repo.listItems(p.tenantId, p.id), InvoiceFields.parse(it.fields).taxCents) : undefined;
    // Only for work the client accepted
    const accepted = workAccepted(await repo.listItems(p.tenantId, p.id));
    const now_ = accepted && cap !== undefined && invoiceTotal(InvoiceFields.parse(it.fields)) <= cap;
    const next = await issueInvoice(k, t, p, it, actorId(c), today, { chargeNow: now_ });
    if (!now_ || !next.fields.autopay) return c.json(next);
    const charged = await chargeInvoice(k, t, p, next.id, today);
    return c.json({ ...((await repo.getItem(p.tenantId, p.id, next.id)) ?? next), charged });
  });

  /** Void an issued invoice nobody has paid on, with a reason. It stays on record, marked void */
  app.post("/t/:tid/projects/:pid/invoices/:iid/void", async (c) => {
    neon1(c);
    const p = await project(c);
    const it = await invoiceOf(c, p);
    // One whose payments all went back is settled, and it can still be voided to bill its work again
    const undone = it.status === "paid" && allRefunded(it, await repo.listItems(p.tenantId, p.id));
    if (it.status !== "issued" && !undone) fail(409, "not_issued", it.status === "draft" ? "A draft isn't issued yet. Delete it instead." : "Only an open invoice can be voided.");
    await nothingLost(k, it, todayIn(c.get("tenant").timeZone, nowFor(c)));
    const input = await body(c, VoidInvoiceInput);
    // The invoice a credit is on, read before the items its balance comes from (charges.ts, writePayment)
    const on = it.fields.type === "credit" ? await repo.getItem(p.tenantId, p.id, String(it.fields.appliesTo)) : undefined;
    if (on) notWhileCharging(on);
    const items = await repo.listItems(p.tenantId, p.id);
    // A later invoice that takes this credit off would keep the discount
    const carried = it.fields.type === "credit" && items.find((i) => i.kind === "invoice" && (i.status === "issued" || i.status === "paid") && InvoiceFields.parse(i.fields).lines.some((l) => l.ref === it.id));
    if (carried) fail(409, "carried", `${String(carried.fields.number)} already takes this credit off. Void it first.`);
    // Credited in full, a change can be billed again elsewhere. Bringing this invoice back would ask for it twice
    const again = on && on.status !== "void" && changeBilledTwice(InvoiceFields.parse(on.fields), items.filter((i) => i.id !== on.id && i.id !== it.id));
    if (again && again.by) fail(409, "already_billed", `${String(again.by.fields.number)} bills "${String((again.change as Item).title)}" again, so this credit stays. Void that invoice first.`);
    // So can work refunded and then billed on another invoice
    const since = on && on.status !== "void" && billedSinceRefund(on, it, items);
    if (since) fail(409, "already_billed", `${String(since.fields.number)} bills this work again, so this refund stays. Void that invoice first.`);
    // A payment received, or a bank transfer on its way, ties money to it; one the bank refused, or neon1 reversed or refunded whole, doesn't
    if (it.fields.sent) fail(409, "money_sent", "Money was sent back for this credit, so it stays on record.");
    // What was sent back for a credit on it is owed while its payment is reversed, and would go with the invoice
    const gaveBack = items.find((i) => i.kind === "invoice" && i.fields.type === "credit" && i.fields.appliesTo === it.id && i.status !== "void" && i.fields.sent);
    if (gaveBack) fail(409, "money_sent", `Money was sent back on this invoice for ${String(gaveBack.fields.number)}, so it stays on record.`);
    const tied = items.filter((i) => i.kind === "payment" && i.fields.invoiceId === it.id && i.status !== "failed" && !gaveBackWhole(i));
    if (tied.some((i) => i.status === "pending")) fail(409, "has_payments", "A bank payment is on its way for this invoice. Once it clears, issue a credit instead, so the record stays whole.");
    if (tied.length) fail(409, "has_payments", "Payments were made on this invoice. Issue a credit instead, so the record stays whole.");
    if (input.version !== it.version) fail(409, "conflict", "This invoice changed since you opened it.", it);
    const u = who(c).user;
    const ts = now();
    const next: Item = { ...it, status: "void", fields: { ...it.fields, voided: { by: u.id, name: u.name || u.email, at: ts, reason: input.reason } }, version: it.version + 1, updatedAt: ts, updatedBy: u.id };
    // The hours it billed are unbilled again, so the invoice that replaces it bills them
    const hours = items.filter((i) => i.kind === "time" && i.fields.invoiceId === it.id);
    const free = (h: Item): Item | undefined => {
      const { invoiceId: was, ...fields } = h.fields;
      return was === it.id ? { ...h, fields, version: h.version + 1, updatedAt: ts, updatedBy: u.id } : undefined;
    };
    // Voiding a credit moves its invoice on, and one it had settled is open again when it leaves money owing
    const reopened = on?.status === "paid" && balanceOf(on, [...items.filter((i) => i.id !== it.id), next]) > 0;
    // It wasn't late while it was settled, so it gets its terms again from today, and a reminder of its own (as disputes.ts does)
    const t = c.get("tenant"), today = todayIn(t.timeZone, nowFor(c));
    const terms = on && InvoiceFields.parse(on.fields), redue = plusDays(today, terms?.termsDays || 15);
    // Its automatic charge gives the usual notice again, keeping a day further off, and is off when the card or bank account is gone.
    // One held by a pause keeps its day, so it still waits for neon1. A pause held it only if the invoice was still
    // open on its charge day: one settled before then had nothing to hold
    const ap = reopened && terms?.autopay?.status === "scheduled" && !terms.autopay.off && !(terms.autopay.held || (todayIn(t.timeZone, new Date(on?.completedAt ?? ts)) >= terms.autopay.on && heldByPause(terms.autopay, terms.issuedAt, resumedAt(t, (await pauseSpans(k, ts)).at(-1)?.to), t.timeZone))) ? terms.autopay : undefined;
    const m = t.payMethod && !cardExpired(t.payMethod, today) ? t.payMethod : undefined;
    const chargeOn = ap && m ? laterDay(ap.on, plusBusinessDays(today, AUTOPAY_NOTICE_DAYS)) : undefined;
    const autopay: Autopay | undefined = ap && (m && chargeOn ? { ...ap, on: chargeOn, method: methodLabel(m), pm: m.id } : { ...ap, status: "off", off: { by: "system", name: "1NEON", at: ts, why: "removed" } });
    const freshDue = chargeOn ?? (reopened && (!terms?.dueDate || terms.dueDate < redue) ? redue : undefined);
    // Voiding the credit neon1 answered a dispute with puts its amount back to be paid, so that part's days start again too
    const d = terms?.dispute, back = on && d?.resolved?.credit && d.resolved.credit === it.fields.number && balanceOf(on, items) < balanceOf(on, [...items.filter((i) => i.id !== it.id), next]) ? plusDays(today, ANSWER_DAYS) : undefined;
    const uncharged: Item | undefined = on && { ...on, ...(reopened ? { status: "issued", completedAt: undefined } : {}), fields: { ...on.fields, ...(back ? { dispute: { ...d, resolved: { ...d?.resolved, due: back } } } : {}), ...(freshDue ? { dueDate: freshDue } : {}), ...(autopay ? { autopay } : {}) }, version: on.version + 1, updatedAt: ts, updatedBy: u.id };
    // and a charge still to come gives the usual notice of it
    const later = back && uncharged && !reopened ? chargeLater(t, uncharged, today, resumedAt(t, (await pauseSpans(k, ts)).at(-1)?.to), ts) : undefined;
    const uncredited = later?.invoice ?? uncharged, dueDate = freshDue ?? (later && later.invoice.fields.dueDate !== on!.fields.dueDate ? later.invoice.fields.dueDate : undefined);
    // What is in dispute, or waits for the work to be accepted, isn't said to be charged that day
    const after = [...items.filter((i) => i.id !== it.id), next];
    const charge = on && m && chargeOn && undisputedOn(on, after) > 0 && !awaitsAcceptance(p, after, on.fields.type, on) ? ` and charged to ${methodLabel(m)} that day unless you choose to pay another way` : "";
    const owedAgain = back && uncredited && (later?.on && undisputedOn(uncredited, after) > 0 && !awaitsAcceptance(p, after, on!.fields.type, on!) ? `${money(undisputedOn(uncredited, after))} in all is charged to ${later.method} on ${longDay(later.on)}, unless you choose to pay another way`
      : `due ${longDay(duesOn(uncredited, after).find((x) => x.answered)?.due ?? duesOn(uncredited, after)[0]?.due ?? back)}`);
    const save = async () => {
      await repo.table.write([repo.itemOp(next, { version: it.version }), ...(on && uncredited ? [repo.itemOp(uncredited, { version: on.version })] : []), ...(on && (dueDate || back) ? remindAgain(p.tenantId, on.id, dueDate ? undefined : [true]) : []), ...hours.slice(0, 89).map((h) => repo.itemOp(free(h)!, { version: h.version })), repo.auditOp({ tenantId: p.tenantId, actorId: u.id, action: "invoice.voided", target: it.id, summary: `${p.key}: voided ${String(it.fields.number)}${on && freshDue ? `, so ${String(on.fields.number)} is open again, due ${longDay(freshDue)}${charge}` : owedAgain ? `, so ${money(Math.abs(invoiceTotal(InvoiceFields.parse(it.fields))))} is owed again on ${String(on!.fields.number)}, ${owedAgain}` : ""}: ${input.reason}`.slice(0, 300) })]);
      await keep(k, `t/${p.tenantId}/p/${p.id}/invoices/${String(it.fields.number)}-void.json`, next);
      await markHours(k, hours.slice(89), free);
    };
    await (on ? save() : withPagesClosed(k, it, items, save));
    return c.json(await freeHold(k, next));
  });


  // --- Payments -----------------------------------------------------------------------------

  /** neon1 records a payment received outside Stripe: a check, Zelle, or wire */
  /** Record that neon1 sent a credit's money back: how and when. 1NEON moves no money itself */
  app.post("/t/:tid/projects/:pid/invoices/:iid/sent", async (c) => {
    neon1(c);
    const p = await project(c);
    const it = await invoiceOf(c, p);
    const input = await body(c, z.object({ version: z.number().int().positive(), method: z.enum(["card", "ach", "check", "zelle", "wire", "other"]), ref: z.string().trim().max(120).default(""), sentOn: z.string().date(), cents: z.number().int().positive().optional() }));
    if (input.version !== it.version) fail(409, "conflict", "This credit changed since you opened it.", it);
    notAhead(c, input.sentOn);
    const f = InvoiceFields.parse(it.fields);
    if (it.status !== "issued" || f.type !== "credit" || f.sent) fail(409, "not_owed", "Money is recorded as sent once, on an issued credit.");
    const items = await repo.listItems(p.tenantId, p.id);
    const target = items.find((i) => i.id === f.appliesTo);
    const cents = sendBackFor(it, items);
    if (!target || cents <= 0) fail(409, "not_owed", "Nothing has to be sent back for this credit.");
    // What the person read before sending it is what goes on record
    if (input.cents !== undefined && input.cents !== cents) fail(409, "conflict", `What is owed back for this credit is ${money(cents)} now. Check it, then record it again.`, it);
    const ts = now(), u = who(c).user;
    const next: Item = { ...it, fields: { ...f, sent: { cents, method: input.method, ref: input.ref, on: input.sentOn, by: u.id } }, version: it.version + 1, updatedAt: ts, updatedBy: u.id };
    // The invoice is guarded too, so two credits on it can't both record the same money
    await repo.table.write([
      repo.itemOp(next, { version: it.version }),
      repo.itemOp({ ...target, version: target.version + 1, updatedAt: ts, updatedBy: u.id }, { version: target.version }),
      repo.auditOp({ tenantId: p.tenantId, actorId: u.id, action: "invoice.money_sent", target: target.id, summary: `${p.key}: ${money(cents)} sent back on ${String(f.number)}` }),
    ]);
    return c.json(next);
  });

  app.post("/t/:tid/projects/:pid/invoices/:iid/payments", async (c) => {
    neon1(c);
    const p = await project(c);
    const it = await invoiceOf(c, p);
    if (it.status !== "issued" || it.fields.type === "credit") fail(409, "not_open", "Payments go on an open invoice.");
    const asked = await nothingLost(k, it, todayIn(c.get("tenant").timeZone, nowFor(c)));
    const input = await body(c, RecordPaymentInput);
    notAhead(c, input.receivedAt);
    // The charge whose answer is still out is recorded once Stripe gives it, so by hand it would count twice
    if (!asked && /\b(pi|ch|py)_\w/.test(input.ref ?? "")) fail(503, "stripe_unreachable", "Stripe can't be reached to check this charge. 1NEON records it once Stripe answers, so don't record it by hand.");
    // What a bank transfer on its way already covers isn't taken twice
    const all = await repo.listItems(p.tenantId, p.id);
    // The same payment sent again after its answer was lost is told, not added; a second one like it needs its own reference
    const twin = all.find((i) => i.kind === "payment" && i.status === "done" && !i.fields.stripe && i.fields.invoiceId === it.id && i.fields.amountCents === input.amountCents && i.fields.method === input.method && i.fields.ref === input.ref && i.fields.receivedAt === input.receivedAt);
    if (twin && handReversal(twin)) fail(409, "already_reversed", `${money(input.amountCents)} received that day was recorded on this invoice and then reversed. If it did arrive, record it with the day it came, or a reference that tells them apart.`);
    if (twin) fail(409, "already_recorded", `${money(input.amountCents)} received that day is already recorded on this invoice. If this is a second payment, give it a reference that tells them apart.`);
    const left = payableOn(it, all);
    const onWay = clearingOn(it, all);
    if (input.amountCents > left) fail(400, "too_much", onWay ? `${money(left)} can be recorded: a bank payment of ${money(onWay)} is on its way for this invoice.` : `Only ${money(left)} is owed on this invoice.`);
    // Each hand payment's ID follows from how many the invoice already has, so two sent at the same
    // moment (two tabs, a double click) collide: one is recorded and the other is told
    const nth = all.filter((i) => i.kind === "payment" && i.fields.invoiceId === it.id).length;
    const r = await withPagesClosed(k, it, all, () => pay.writePayment(p, it, { id: `i_h${replayKey(`${it.id}|${nth}`)}`, amountCents: input.amountCents, method: input.method, ref: input.ref, receivedAt: input.receivedAt, by: actorId(c) }));
    return c.json(r, 201);
  });

  /** neon1 reverses a payment it recorded by hand, with a reason: both stay on record, and the invoice owes it again */
  app.post("/t/:tid/projects/:pid/invoices/:iid/payments/:payid/reverse", async (c) => {
    neon1(c);
    const p = await project(c);
    const it = await invoiceOf(c, p);
    const input = await body(c, ReversePaymentInput);
    const t = c.get("tenant"), u = who(c).user;
    return c.json(await reversePayment(k, t, p, it, { paymentId: c.req.param("payid"), version: input.version, reason: input.reason, why: input.why, by: { id: u.id, name: u.name || u.email }, today: todayIn(t.timeZone, nowFor(c)) }));
  });

  /** Anyone in the organization opens Stripe's payment page for what is due on an issued invoice: an amount in dispute waits for its answer */
  app.post("/t/:tid/projects/:pid/invoices/:iid/pay", async (c) => {
    need(c, "read");
    const p = await project(c);
    const it = await invoiceOf(c, p);
    if (!k.d.payments) fail(503, "payments_off", "Online payment isn't set up yet. Pay by check, Zelle, or bank transfer, as the invoice says.");
    if (it.status !== "issued" || it.fields.type === "credit") fail(409, "not_open", "This invoice isn't open for payment.");
    await nothingLost(k, it, todayIn(c.get("tenant").timeZone, nowFor(c)), true);
    const all = await repo.listItems(p.tenantId, p.id);
    if (balanceOf(it, all) <= 0) fail(409, "not_open", "Nothing is owed on this invoice.");
    // A bank transfer already started covers it: paying again would take the money twice
    const left = payableOn(it, all);
    if (left <= 0 && bankHeldOn(it, all) > 0) fail(409, "clearing", "The payment on this invoice is disputed with the bank, which holds it until it decides. There's nothing to pay meanwhile.");
    if (left <= 0) fail(409, "clearing", "A bank payment for this invoice is on its way. It takes a few business days to clear, and you'll be told when it does. There's nothing more to pay.");
    const due = undisputedOn(it, all);
    if (due <= 0) fail(409, "disputed", "What's left on this invoice is in dispute. neon1 answers on the invoice.");
    const t = c.get("tenant");
    const f = InvoiceFields.parse(it.fields);
    const back = `${cfg.publicUrl}/1NEON/o/${t.slug}/projects/${p.key}/execute`;
    const s = await k.d.payments.checkout({
      amountCents: due, invoiceNumber: f.number!, description: `${t.name}, ${p.key} ${p.name}`, email: who(c).user.email,
      successUrl: `${back}?paid=${it.id}`, cancelUrl: `${back}?invoice=${it.id}`,
      metadata: { tenantId: p.tenantId, projectId: p.id, invoiceId: it.id }, version: it.version,
    });
    // The saved method's charge, or another payment, can have come while the page was being made: then it's closed unseen
    const by = await repo.getItem(p.tenantId, p.id, it.id);
    if (by?.version !== it.version) {
      await k.d.payments.closePage(s.id).catch((e) => console.error(JSON.stringify({ level: "error", message: "couldn't close the payment page of an invoice that changed", invoice: it.id, error: String(e).slice(0, 200) })));
      if (by) notWhileCharging(by);
      fail(409, "conflict", "This invoice changed since you opened it.", by);
    }
    await onlyPage(k, it, s.id, all);
    return c.json({ url: s.url });
  });


  // --- A saved card or bank account ---------------------------------------------------------

  /** An admin of the client, in their own session: saving or removing the way to pay is theirs */
  const clientAdmin = (c: Context<Env>) => {
    need(c, "write");
    if (who(c).actor.operator || c.get("access") !== "admin") fail(403, "admin_only", "An admin of your organization saves or removes its card or bank account.");
  };

  /** PO number, payables email and tax ID: the organization's admins and neon1 read and change them */
  const billingOwner = (c: Context<Env>) => {
    if (!who(c).actor.operator && c.get("access") !== "admin") fail(403, "admin_only", "An admin of your organization sees and changes its billing details.");
  };
  app.get("/t/:tid/billing/details", async (c) => {
    need(c, "read");
    billingOwner(c);
    return c.json(await repo.getBillDetails(c.get("tenant").id));
  });
  app.put("/t/:tid/billing/details", async (c) => {
    need(c, "write");
    billingOwner(c);
    const t = c.get("tenant");
    const sent = await body(c, BillingDetailsChange);
    // What isn't sent stays as it is now, so a page opened before a colleague's change doesn't undo it
    const was = await repo.getBillDetails(t.id);
    const input: BillingDetails = { ...was, ...defined(sent) };
    if (input.contactId && input.contactId !== was.contactId) {
      const m = (await clientMembers(repo, cfg, t)).some((x) => x.userId === input.contactId);
      if (!m) fail(400, "not_member", "Choose someone who has joined this organization.");
    }
    // The log says they changed, never what they hold
    await repo.table.write([repo.billDetailsOp(t.id, input), repo.auditOp({ tenantId: t.id, actorId: actorId(c), action: "billing.details", target: t.id, summary: `${who(c).user.name || who(c).user.email} updated the billing details` })]);
    return c.json(input);
  });

  /** The saved method (what identifies it to a person), the authorization it was saved under, and the invoices waiting to be charged to it */
  app.get("/t/:tid/billing/method", async (c) => {
    need(c, "read");
    const t = c.get("tenant");
    // Only those who can pay see what is saved
    const m = who(c).actor.operator || c.get("access") === "admin" ? t.payMethod : undefined;
    return c.json({
      saved: Boolean(t.payMethod),
      method: m ? { label: methodLabel(m), kind: m.kind, last4: m.last4, expMonth: m.expMonth, expYear: m.expYear, name: m.name, at: m.at, edition: m.edition } : null,
      authorization: { edition: AUTOPAY_EDITION, text: AUTOPAY_TEXT, hash: await authorizationHash() },
      online: Boolean(k.d.payments), required: !isOwnOrg(t.slug),
    });
  });

  /** Open Stripe's page that saves a card or bank account, under the authorization the admin agreed to */
  app.post("/t/:tid/billing/method/setup", async (c) => {
    clientAdmin(c);
    // Saving a way to pay is confirmed like a signature: "confirm it's you" first
    await k.approving(c);
    const input = await body(c, z.object({ hash: z.string(), consent: z.literal(true), back: z.string().max(200).regex(/^\/1NEON\/[A-Za-z0-9/_?=&.-]*$/).optional() }));
    if (!k.d.payments) fail(503, "payments_off", "Saving a card or bank account isn't set up yet.");
    if (input.hash !== (await authorizationHash())) fail(409, "authorization_changed", "The payment authorization changed since you opened it. Read it again, then save.");
    const t = c.get("tenant");
    const u = who(c).user;
    const back = `${cfg.publicUrl}${input.back ?? `/1NEON/o/${t.slug}/settings`}`;
    const join = back.includes("?") ? "&" : "?";
    const s = await k.d.payments.setup({
      customer: t.payMethod?.customer, tenantId: t.id, orgName: t.name, email: u.email,
      successUrl: `${back}${join}saved={CHECKOUT_SESSION_ID}`, cancelUrl: back,
      by: { id: u.id, name: u.name || u.email, email: u.email, edition: AUTOPAY_EDITION, hash: input.hash },
    });
    return c.json({ url: s.url });
  });

  /** Back from Stripe's page: keep what was saved now, without waiting for Stripe's event */
  app.post("/t/:tid/billing/method/confirm", async (c) => {
    clientAdmin(c);
    const { saved } = await body(c, z.object({ saved: z.string().min(3).max(200).regex(/^[A-Za-z0-9_]+$/) }));
    if (!k.d.payments) fail(503, "payments_off", "Saving a card or bank account isn't set up yet.");
    const t = c.get("tenant");
    const m = await k.d.payments.saved(saved);
    // A bank account still waiting on its small test deposits is kept once Stripe says it's verified
    if (!m) return c.json({ method: null, verifying: true });
    if (m.tenantId !== t.id) fail(404, "not_found", "That doesn't belong to this organization.");
    // As in the webhook, only the original setup can establish who agreed and to which terms
    if (!m.by) fail(409, "authorization_missing", "The payment authorization is missing. Start again to save a card or bank account.");
    // As in the webhook, whoever opened Stripe's page must still be an admin: the authorization kept is theirs, not the caller's
    if (t.payMethod?.id !== m.id && !(await adminNow(repo, cfg, t, m.by.id))) {
      await k.d.payments.detach(m.id).catch((e) => console.error(JSON.stringify({ level: "error", message: "detach failed", error: String(e).slice(0, 200) })));
      fail(409, "not_admin", `${m.by.name} opened this page and is no longer an admin of ${t.name}, so the card or bank account wasn't kept. Save it again yourself.`.slice(0, 400));
    }
    const kept = await saveMethod(k, m, m.by);
    return c.json({ method: kept ? { label: methodLabel(kept), kind: kept.kind, last4: kept.last4 } : null });
  });

  /** Remove the saved method: nothing more is charged to it, and invoices waiting for a charge are paid another way */
  app.delete("/t/:tid/billing/method", async (c) => {
    clientAdmin(c);
    await k.approving(c);
    const t = c.get("tenant");
    const m = t.payMethod;
    const u = who(c).user;
    const ts = now();
    // Invoices waiting for their charge are paid another way now. Each is read again if it changed meanwhile; one that
    // still can't be saved is an error
    const unschedule = async () => {
      let failed = 0;
      for (const p of await repo.listProjects(t.id)) for (const { id, kind, status } of await repo.listItems(t.id, p.id)) if (kind === "invoice" && status === "issued") await settling(async () => {
        const i = await repo.getItem(t.id, p.id, id);
        const f = i?.status === "issued" ? InvoiceFields.parse(i.fields) : undefined;
        if (!i || !f?.autopay || !["scheduled", "started", "charging"].includes(f.autopay.status)) return;
        // A debit already sent still has to settle, but a refusal must not schedule another
        const pending = f.autopay.status !== "scheduled";
        const next: Item = { ...i, fields: { ...i.fields, dueDate: dueUncharged(f, t.timeZone), autopay: { ...f.autopay, status: pending ? f.autopay.status : "off", off: { by: u.id, name: u.name || u.email, at: ts, why: "removed" } } }, version: i.version + 1, updatedAt: ts, updatedBy: u.id };
        await repo.table.write([repo.itemOp(next, { version: i.version })]);
        if (!pending) await freeHold(k, next);
      }).catch((e) => { failed++; console.error(JSON.stringify({ level: "error", message: "invoice still set to charge a removed method", invoice: id, error: String(e).slice(0, 200) })); });
      if (failed) fail(503, "try_again", "The card or bank account was removed, but not every invoice was updated. On any invoice still set to be charged, choose to pay another way.");
    };
    if (!m) {
      await unschedule();
      return c.json({ method: null });
    }
    await repo.table.write([
      { put: retiredMethod(t.id, m.id), guard: { create: true } },
      repo.tenantOp({ ...t, payMethod: undefined, version: t.version + 1, updatedAt: ts, updatedBy: u.id }, { version: t.version }),
      repo.auditOp({ tenantId: t.id, actorId: u.id, action: "billing.method_removed", target: t.id, summary: `${u.name || u.email} removed ${methodLabel(m)}. Invoices are paid from 1NEON from now on` }),
    ]);
    await repo.securityEvent(u.id, "payment.removed", `You removed ${methodLabel(m)} from ${t.name}`, 90).catch((e) => console.error(JSON.stringify({ level: "error", message: "security record failed", name: (e as Error).name })));
    await k.d.payments?.detach(m.id).catch((e) => console.error(JSON.stringify({ level: "error", message: "detach failed", error: String(e).slice(0, 200) })));
    await unschedule();
    return c.json({ method: null });
  });

  /** Pay this invoice another way: it isn't charged to the saved method, and is due on the agreement's terms */
  app.post("/t/:tid/projects/:pid/invoices/:iid/autopay/off", async (c) => {
    need(c, "write");
    const p = await project(c);
    const it = await invoiceOf(c, p);
    const f = InvoiceFields.parse(it.fields);
    await nothingLost(k, it, todayIn(c.get("tenant").timeZone, nowFor(c)));
    // Scheduled, or a charge that never answered and is past waiting for
    if (it.status !== "issued" || !f.autopay || (f.autopay.status !== "scheduled" && f.autopay.status !== "charging")) fail(409, "not_scheduled", f.autopay?.status === "started" ? "The charge has already started." : "This invoice isn't waiting for an automatic charge.");
    const u = who(c).user;
    const ts = now();
    const t = c.get("tenant");
    // Without its charge the invoice is due on the agreement's terms, counted from its issue day
    const next: Item = { ...it, fields: { ...f, dueDate: dueUncharged(f, t.timeZone), autopay: { ...f.autopay, status: "off", off: { by: u.id, name: u.name || u.email, at: ts, why: "another_way" } } }, version: it.version + 1, updatedAt: ts, updatedBy: u.id };
    const [first, ...later] = duesOn(next, await repo.listItems(p.tenantId, p.id));
    await repo.table.write([repo.itemOp(next, { version: it.version }), repo.auditOp({ tenantId: t.id, actorId: u.id, action: "invoice.autopay_off", target: it.id, summary: `${p.key}: ${u.name || u.email} chose to pay ${String(f.number)} another way, so ${f.autopay.method} won't be charged. It's due ${longDay(first?.due ?? dueUncharged(f, t.timeZone) ?? f.autopay.on)}${later.map((x) => `, and ${money(x.cents)} of it ${longDay(x.due!)}`).join("")}` })]);
    return c.json(await freeHold(k, next));
  });

  /** neon1 charges an invoice now: after the client replaced a declined card, or an invoice issued before the method was saved */
  app.post("/t/:tid/projects/:pid/invoices/:iid/autopay/charge", async (c) => {
    neon1(c);
    if (await chargesHeld(k, c.get("tenant"))) fail(409, "charges_held", "Nothing is charged while this organization is turned off, on hold, or 1NEON is paused.");
    const p = await project(c);
    const it = await invoiceOf(c, p);
    const t = c.get("tenant");
    const m = t.payMethod;
    if (!m) fail(409, "no_method", "This organization has no saved card or bank account.");
    if (it.status !== "issued" || it.fields.type === "credit" || it.fields.type === "deposit") fail(409, "not_open", "Only an open invoice other than a deposit is charged to the saved method.");
    const f = InvoiceFields.parse(it.fields);
    notWhileCharging(it);
    // "done" with money still owed: the charge took the undisputed part, or a transfer it counted on failed
    if (f.autopay?.status === "started") fail(409, "charging", "A charge for this invoice is already on its way.");
    if (f.autopay?.off?.why === "another_way") fail(409, "another_way", "The client chose to pay this invoice another way.");
    const today = todayIn(t.timeZone, nowFor(c));
    const ts = now();
    // One retry per method: after it the invoice is paid another way, unless the client replaced the method
    if (f.autopay?.status === "failed" && f.autopay.pm === m.id) fail(409, "tried", "The charge and its retry didn't go through. It's paid another way, or with a new card or bank account.");
    // Charged now only once the invoice has shown its day. Otherwise it shows one first, with the usual notice
    if (f.autopay?.status === "scheduled" && f.autopay.on > today) fail(409, "scheduled", `It's charged on ${longDay(f.autopay.on)}.`);
    const items = await repo.listItems(p.tenantId, p.id);
    if (awaitsAcceptance(p, items, f.type, it)) fail(409, "not_accepted", "The client hasn't accepted this work, so it isn't charged automatically. They can pay it from the invoice.");
    const parts = duePartsOn(it, items);
    // Check the original day even when the hourly pass hasn't marked the hold yet
    const resumed = resumedAt(t, (await pauseSpans(k, ts)).at(-1)?.to);
    if (!f.autopay || f.autopay.status === "off" || f.autopay.off?.why === "removed" || heldByPause(f.autopay, f.issuedAt, resumed, t.timeZone)
      // What neon1 answered a dispute on, or a payment it reversed, isn't due yet, so it isn't taken without notice. A charge still to run gave it
      || (parts.some((x) => givenLater(x) && (x.due ?? "") > today) && (["failed", "done"].includes(f.autopay.status) || answeredSince(f.autopay.on, parts)))) {
      if (f.autopay?.asked) await nothingLost(k, it, today, true);
      if (cardExpired(m, today)) fail(409, "no_method", "The saved card has expired.");
      const amount = undisputedOn(it, items);
      if (amount <= 0) fail(409, "not_open", "Nothing on this invoice can be charged now.");
      const on = plusBusinessDays(today, AUTOPAY_NOTICE_DAYS);
      const autopay = Autopay.parse({ on, method: methodLabel(m), pm: m.id, status: "scheduled", tries: f.autopay && ["failed", "done"].includes(f.autopay.status) ? 0 : f.autopay?.status === "charging" ? f.autopay.tries - 1 : f.autopay?.tries ?? 0, run: f.autopay ? (f.autopay.run ?? 0) + 1 : undefined, last: f.autopay?.last });
      const next: Item = { ...it, fields: { ...f, dueDate: on, autopay }, version: it.version + 1, updatedAt: ts, updatedBy: actorId(c) };
      await repo.table.write([repo.itemOp(next, { version: it.version }), repo.auditOp({ tenantId: t.id, actorId: actorId(c), action: "invoice.autopay_set", target: it.id, summary: `${p.key}: ${money(amount)} on ${String(f.number)} is charged to ${methodLabel(m)} on ${longDay(on)}, unless you choose to pay another way` })]);
      return c.json({ result: "scheduled", invoice: next });
    }
    const ready: Item = { ...it, fields: { ...f, autopay: { on: today, method: f.autopay?.asked ? f.autopay.method : methodLabel(m), pm: m.id, status: "scheduled", tries: f.autopay?.status === "failed" || f.autopay?.status === "done" ? 0 : f.autopay?.status === "charging" ? f.autopay.tries - 1 : f.autopay?.tries ?? 0, last: f.autopay?.last, asked: f.autopay?.asked, run: f.autopay && ["failed", "off", "done"].includes(f.autopay.status) ? (f.autopay.run ?? 0) + 1 : f.autopay?.run } }, version: it.version + 1, updatedAt: ts, updatedBy: actorId(c) };
    await repo.table.write([repo.itemOp(ready, { version: it.version })]);
    const r = await chargeInvoice(k, t, p, it.id, today);
    return c.json({ result: r, invoice: await repo.getItem(t.id, p.id, it.id) });
  });
}
