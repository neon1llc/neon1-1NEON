// apps/api/src/money-ledger-histories.test.ts - Seeded billing histories through the API. A plain ledger kept by the test is
// compared with what the client reads after every step, and at the end the client owes the work less its discounts.


import {
  InvoiceFields, Item, PaymentFields, balanceOf, clearingOn, creditRoomOn, currentDecision, figuresOn, hoursStanding,
  invoiceState, invoiceTotal, linesLeftOn, payableOn, priceOf, refundCredit, undisputedOn, type PriceTerms,
} from "@1neon/domain";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createApp } from "./app.ts";
import { MemoryPayments, MemoryRecords } from "./payments.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const operator = "billing@example.invalid";
const SIGN = { typedName: "Priya Raman", consent: true };
// Refusals the rules call for. Anything else, a server error above all, fails the history
const REFUSED = new Set(["no_lines", "invalid", "over_credit", "already_given", "already_billed", "credited", "under_billed", "duplicate", "stale_estimate", "not_open", "not_issued", "has_payments", "carried", "too_much", "already_recorded", "clearing", "disputed", "already_disputed", "answered", "nothing_due", "not_disputable", "no_dispute", "payment_found", "immutable", "money_moving"]);

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"], now: new Date("2027-03-01T15:00:00Z") }); });
afterEach(() => { vi.useRealTimers(); });


/** The same number always gives the same history */
function dice(seed: number) {
  let n = (seed * 1_000_003) % 2_147_483_647;
  const next = () => (n = (n * 48_271) % 2_147_483_647) / 2_147_483_647;
  const int = (lo: number, hi: number) => lo + Math.floor(next() * (hi - lo + 1));
  return { next, int, pick: <T,>(of: T[]) => of[int(0, of.length - 1)] };
}


async function history(number: number) {
  const { next, int, pick } = dice(number);
  const hourly = next() < 0.4, rate = pick([0, 0.08, 0.08875])!;
  const repo = new Repo(new MemoryTable());
  const s = await seed(repo, operator);
  const payments = new MemoryPayments();
  const app = createApp({
    cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [operator], devAuth: true },
    repo, payments, records: new MemoryRecords(), directory: new MemoryDirectory(),
    mailer: new MemoryMailer(), texter: new MemoryTexter(), storage: new MemoryStorage(),
  });
  const log: string[] = [];
  const request = async (as: string, method: string, at: string, body?: unknown) => {
    // Each request has its own time, so what came first never depends on the machine
    vi.setSystemTime(Date.now() + 7_000);
    const r = await app.request(`/1NEON/api/t/${s.acme.id}${at}`, {
      method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { ok: r.ok, status: r.status, json: await r.json() as Record<string, unknown> };
  };
  const made = await request(operator, "POST", "/projects", { name: "Ledger", template: "blank" });
  const path = `/projects/${String(made.json.id)}`;
  const must = async (as: string, method: string, at: string, body?: unknown) => {
    const r = await request(as, method, path + at, body);
    if (!r.ok) throw new Error(`history ${number}: ${method} ${at} ${JSON.stringify(r.json)}\n${log.join("\n")}`);
    return r.json;
  };
  /** A step a rule may refuse */
  const may = async (as: string, at: string, body: unknown, method = "POST") => {
    const r = await request(as, method, path + at, body);
    log.push(`${method} ${at} ${JSON.stringify(body)} ${r.ok ? "ok" : String(r.json.error)}`);
    if (!r.ok && !REFUSED.has(String(r.json.error))) throw new Error(`history ${number}: ${JSON.stringify(r.json)}\n${log.join("\n")}`);
    return r.ok ? r.json : undefined;
  };
  const read = async (as = operator) => Item.array().parse((await must(as, "GET", "")).items);
  const f = (i: Item) => InvoiceFields.parse(i.fields);
  const linesOf = (i: Item) => Math.abs(invoiceTotal({ ...f(i), taxCents: 0 }));
  const bills = (items: Item[]) => items.filter((i) => i.kind === "invoice" && (i.status === "issued" || i.status === "paid") && i.fields.type !== "credit");

  // The test's own books: what each issued invoice asked for, and the money and credits accepted on it
  const books = new Map<string, { total: number; paid: number; pending: number }>();
  const frozen = new Map<string, string>();
  // What was given up on purpose, by credit
  const discounts = new Map<string, number>();

  const approve = async () => {
    const terms = hourly
      ? { pricing: "estimate", rateCents: 100 * int(50, 150) + int(0, 1) * 33, hoursLow: int(2, 8), hoursHigh: int(8, 20), basis: [{ work: "All of it", hours: 8 }], cost: "", depositPercent: 30 }
      : { pricing: "fixed", cost: `$${int(100, 2_000)}.${String(int(0, 99)).padStart(2, "0")} fixed`, depositPercent: 30 };
    const o = await must(operator, "POST", "/items", { kind: "option", title: `Option ${log.length}`, status: "proposed", fields: terms });
    await must(operator, "POST", "/proposals", {});
    const now = (await read()).find((i) => i.id === o.id)!;
    await must(s.raj.email, "POST", `/items/${now.id}/approve`, { version: now.version, reason: "Changed the plan", signature: SIGN });
    log.push(`approve ${JSON.stringify(terms)}`);
  };
  /** Draft something, with the invoice's own sales tax, and maybe leave it for later */
  const draft = async (body: Record<string, unknown>) => {
    const d = await may(operator, "/invoices", body);
    if (!d) return undefined;
    const it = Item.parse(d);
    if (body.type === "credit" || !rate) return it;
    return Item.parse(await must(operator, "PATCH", `/invoices/${it.id}`, { version: it.version, taxCents: Math.round(linesOf(it) * rate) }));
  };
  const issue = async (it: Item | undefined) => {
    // An approval drafts a deposit by itself, without tax
    if (it && rate && it.fields.type !== "credit" && !it.fields.taxCents) it = Item.parse(await must(operator, "PATCH", `/invoices/${it.id}`, { version: it.version, taxCents: Math.round(linesOf(it) * rate) }));
    const r = it && await may(operator, `/invoices/${it.id}/issue`, { version: it.version });
    if (!r) return undefined;
    const issued = Item.parse(r);
    if (issued.fields.type === "credit") {
      if (!issued.fields.refund) discounts.set(issued.id, linesOf(issued));
    } else books.set(issued.id, { total: invoiceTotal(f(issued)), paid: 0, pending: 0 });
    return issued;
  };
  const hook = async (session: { id: string; metadata: unknown }, type: string, payment_status: string, amount: number) => {
    vi.setSystemTime(Date.now() + 7_000);
    const signed = await payments.sign({ id: `evt_${type}_${session.id}`, type, created: Math.floor(Date.now() / 1000), data: { object: { object: "checkout.session", id: session.id, payment_status, amount_total: amount, payment_intent: `pi_${session.id}`, metadata: session.metadata } } });
    const r = await app.request("/1NEON/api/billing/stripe", { method: "POST", headers: { "stripe-signature": signed.header }, body: signed.body });
    log.push(`${type} ${payment_status} ${amount} ${r.status}`);
    expect(r.status).toBe(200);
  };
  const transfers: { session: { id: string; metadata: unknown }; on: string; amount: number }[] = [];

  const act = async () => {
    const items = await read(), open = bills(items), on = pick(open);
    const drafts = items.filter((i) => i.kind === "invoice" && i.status === "draft");
    const what = int(0, 16);
    if (what === 0) await approve();
    else if (what === 1 && hourly) await must(operator, "POST", "/items", { kind: "time", title: "Work", fields: { date: "2027-03-01", hours: int(1, 32) / 4 } });
    else if (what === 2) await draft({ type: pick(["deposit", "progress", "final"]) });
    else if (what === 3 || what === 4) await issue(await draft({ type: pick(["deposit", "progress", "final"]) }));
    else if (what === 5) await issue(pick(drafts));
    else if (what === 6 && drafts.length) {
      const d = pick(drafts)!;
      await must(operator, "DELETE", `/items/${d.id}?version=${d.version}`);
      log.push(`delete ${d.id}`);
    } else if (what === 16 && hourly) {
      // Hours logged by mistake. Those on an issued invoice stay
      const h = pick(items.filter((i) => i.kind === "time"));
      if (h) await may(operator, `/items/${h.id}?version=${h.version}`, undefined, "DELETE");
    } else if (what === 7 && on) {
      const room = creditRoomOn(on, items, true);
      if (room > 0) {
        const d = await draft({ type: "credit", appliesTo: on.id, refund: false, lines: [{ text: "Discount", unitCents: int(1, room) }] });
        if (next() < 0.7) await issue(d);
      }
    } else if (what === 8 || what === 9) {
      const d = currentDecision(items).decision, back = d && refundCredit(d, items);
      if (back) {
        const all = back.lines.reduce((n, l) => n + l.unitCents, 0);
        const c = await draft({ type: "credit", appliesTo: back.appliesTo, refund: true, ...(next() < 0.4 ? { lines: [{ text: "Refund", unitCents: int(1, all) }] } : {}) });
        if (next() < 0.7) await issue(c);
      }
    } else if (what === 10 || what === 11) {
      const left = on ? payableOn(on, items) : 0;
      if (on && left > 0) {
        // Also a cent more than is owed, which has to be refused
        const amountCents = pick([left, left + 1, int(1, left), Math.ceil(left / 3)])!;
        const r = await may(operator, `/invoices/${on.id}/payments`, { amountCents, method: "check", ref: `Check ${log.length}`, receivedAt: "2027-03-01" });
        expect(Boolean(r)).toBe(amountCents <= left && on.status === "issued");
        if (r) books.get(on.id)!.paid += amountCents;
      }
    } else if (what === 12 && on) {
      // The client pays on Stripe's page, which asks for exactly what is due outside a dispute
      if (await may(s.raj.email, `/invoices/${on.id}/pay`, {})) {
        const session = payments.sessions.at(-1)!;
        expect(session.amountCents).toBe(undisputedOn(on, items));
        payments.used.add(session.id);
        const bank = next() < 0.5;
        await hook(session, "checkout.session.completed", bank ? "unpaid" : "paid", session.amountCents);
        books.get(on.id)![bank ? "pending" : "paid"] += session.amountCents;
        if (bank) transfers.push({ session, on: on.id, amount: session.amountCents });
      }
    } else if (what === 13 && transfers.length) {
      const t = transfers.shift()!, cleared = next() < 0.6;
      await hook(t.session, cleared ? "checkout.session.async_payment_succeeded" : "checkout.session.async_payment_failed", cleared ? "paid" : "unpaid", t.amount);
      books.get(t.on)!.pending -= t.amount;
      if (cleared) books.get(t.on)!.paid += t.amount;
    } else if (what === 14) {
      const of = pick(items.filter((i) => i.kind === "invoice" && i.status === "issued"));
      if (of && await may(operator, `/invoices/${of.id}/void`, { version: of.version, reason: "Entered in error" })) {
        // A void discount was never given
        discounts.delete(of.id);
      }
    } else if (what === 15 && on) {
      const owed = payableOn(on, items), room = linesLeftOn(on, items);
      // An unissued discount on the same invoice takes nothing from the answer
      if (room > 0 && next() < 0.5) await draft({ type: "credit", appliesTo: on.id, refund: false, lines: [{ text: "Discount", unitCents: int(Math.ceil(room / 2), room) }] });
      if (owed > 0) {
        const cents = int(1, owed), d = await may(s.raj.email, `/invoices/${on.id}/dispute`, { version: on.version, cents, reason: "This part wasn't agreed" });
        if (d && next() < 0.8) {
          const r = await may(operator, `/invoices/${on.id}/dispute/resolve`, { version: d.version, note: "Agreed in part", ...(next() < 0.8 ? { creditCents: int(1, cents) } : {}) });
          const credit = r && InvoiceFields.parse(r.fields).dispute?.resolved?.credit;
          if (credit) {
            const c = (await read()).find((i) => i.fields.number === credit)!;
            expect(-invoiceTotal(f(c))).toBe(InvoiceFields.parse(r.fields).dispute!.resolved!.creditCents);
            discounts.set(c.id, linesOf(c));
          }
        }
      }
    }
  };

  /** What the client reads, against the test's own books */
  const reconcile = async () => {
    const mine = await read(), theirs = await read(s.raj.email);
    const where = `history ${number}\n${log.join("\n")}`;
    const money = (items: Item[]) => items.filter((i) => (i.kind === "invoice" && i.status !== "draft") || i.kind === "payment").map((i) => ({ id: i.id, status: i.status, fields: i.fields })).sort((a, b) => a.id.localeCompare(b.id));
    expect(money(theirs), where).toEqual(money(mine));
    expect(theirs.filter((i) => i.kind === "invoice" && i.status === "draft"), where).toEqual([]);
    const numbered = theirs.filter((i) => i.kind === "invoice").map((i) => i.fields.number);
    expect(new Set(numbered).size, where).toBe(numbered.length);
    for (const i of theirs.filter((x) => x.kind === "invoice")) {
      // What an invoice says never changes once it's issued
      const says = JSON.stringify([i.fields.lines, i.fields.taxCents, i.fields.number, i.fields.hash, i.fields.appliesTo, i.fields.refund]);
      expect(frozen.get(i.id) ?? says, where).toBe(says);
      frozen.set(i.id, says);
    }
    for (const i of bills(theirs)) {
      const book = books.get(i.id)!;
      const credits = theirs.filter((c) => c.kind === "invoice" && c.status === "issued" && c.fields.appliesTo === i.id);
      const off = credits.reduce((n, c) => n - invoiceTotal(f(c)), 0);
      const owed = Math.max(0, book.total - off - book.paid);
      expect(balanceOf(i, theirs), where).toBe(owed);
      expect(payableOn(i, theirs), where).toBe(owed - Math.min(owed, book.pending));
      expect(clearingOn(i, theirs), where).toBe(Math.min(owed, book.pending));
      const fig = figuresOn(i, theirs);
      expect(fig.held + fig.balance, where).toBe(owed);
      // One that earlier credits took to nothing asks for no payment, so none settles it
      if (book.total) expect(i.status, where).toBe(owed === 0 ? "paid" : "issued");
      // Nothing owed reads paid, or credited when a credit took it off and no money arrived
      const state = invoiceState(i, theirs, "2027-03-01");
      expect(state === "paid" || state === "credited", where).toBe(owed === 0);
      if (owed === 0) expect(state === "credited", where).toBe(book.paid === 0 && off > 0);
      // Never paid past its total, and never credited past it: in all, or in lines
      const got = theirs.filter((x) => x.kind === "payment" && x.status === "done" && x.fields.invoiceId === i.id).reduce((n, x) => n + PaymentFields.parse(x.fields).amountCents, 0);
      expect(got, where).toBe(book.paid);
      expect(got, where).toBeLessThanOrEqual(book.total);
      expect(off, where).toBeLessThanOrEqual(book.total);
      expect(credits.reduce((n, c) => n + linesOf(c), 0), where).toBeLessThanOrEqual(linesOf(i));
      // The tax left goes with the lines left, give or take the rounding of each credit
      const lines = linesOf(i) - credits.reduce((n, c) => n + linesOf(c), 0), tax = f(i).taxCents - credits.reduce((n, c) => n + f(c).taxCents, 0);
      expect(Math.abs(tax - lines * rate), where).toBeLessThanOrEqual(credits.length + 1);
    }
  };

  /** Everything still open is billed or refunded: the client is asked for the work, less what was given up */
  const finish = async () => {
    for (const d of (await read()).filter((i) => i.kind === "invoice" && i.status === "draft")) await must(operator, "DELETE", `/items/${d.id}?version=${d.version}`);
    log.push("finish");
    // A refund waits for a bank payment on its way, so each one lands first
    for (const t of transfers.splice(0)) {
      await hook(t.session, "checkout.session.async_payment_succeeded", "paid", t.amount);
      books.get(t.on)!.pending -= t.amount;
      books.get(t.on)!.paid += t.amount;
    }
    await issue(await draft({ type: "final" }));
    for (let n = 0; n < 20; n++) {
      const items = await read(), back = refundCredit(currentDecision(items).decision!, items);
      if (!back) break;
      expect(await issue(await draft({ type: "credit", appliesTo: back.appliesTo, refund: true })), log.join("\n")).toBeDefined();
    }
    await reconcile();
    const items = await read(), terms = (currentDecision(items).decision!.fields.terms ?? {}) as PriceTerms, price = priceOf(terms)!;
    const earned = price.kind === "fixed" ? price.totalCents : hoursStanding(terms, items)!.earnedCents;
    const counted = [...bills(items), ...items.filter((c) => c.kind === "invoice" && c.status === "issued" && c.fields.type === "credit" && items.find((i) => i.id === c.fields.appliesTo)?.status !== "void")];
    const net = counted.reduce((n, i) => n + invoiceTotal({ ...f(i), taxCents: 0 }), 0);
    const given = [...discounts.values()].reduce((a, b) => a + b, 0);
    return { number, hourly, rate, net, owed: Math.max(0, earned - given), tax: counted.reduce((n, i) => n + invoiceTotal(f(i)), 0) - net, papers: counted.length, log };
  };

  await approve();
  await issue(await draft({ type: "deposit" }));
  for (let n = int(8, 28); n > 0; n--) {
    await act();
    await reconcile();
  }
  return { ...(await finish()), rate };
}


it("the client's figures match the books after every step, and the work less its discounts is all that is asked for", async () => {
  const from = Number(process.env.FROM ?? 1), count = Number(process.env.HISTORIES ?? 40);
  const wrong = [];
  for (let n = from; n < from + count; n++) {
    const h = await history(n);
    if (h.net !== h.owed || Math.abs(h.tax - h.net * h.rate) > h.papers) wrong.push(h);
  }
  expect(wrong.sort((a, b) => a.log.length - b.log.length).slice(0, 2), `${wrong.length} wrong`).toEqual([]);
}, 600_000);
