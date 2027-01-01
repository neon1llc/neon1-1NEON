// apps/api/src/refunds.test.ts - Refunds neon1 makes in Stripe (refund.*): recorded once whatever order the notices come
// in, never owed again, counted once beside a credit, and a refunded deposit is asked for again by the final invoice.


import { ANSWER_DAYS, InvoiceFields, PaymentFields, balanceOf, duesOn, finalLines, invoiceState, invoiceTotal, longDay, plusDays, refundsOn, toSendBack, todayIn, workAccount, type Item } from "@1neon/domain";
import { beforeEach, describe, expect, it } from "vitest";
import { noticeEmail, refundFacts, reversalFacts } from "./emails.ts";
import { payablesMail } from "./lib/payablesmail.ts";
import { sweepRefunds } from "./refunds.ts";
import { sweepMissedPayments } from "./settle.ts";
import { textSummary } from "./sms.ts";
import { ConflictError } from "./store/types.ts";
import { OP, call, cfg, dispute, inv, issueDeposit, items, mailer, notice, now, paidByCard, path, payments, pays, repo, s } from "./test/card-invoice.ts";

const WHOLE = 225_000;
const sec = (minutes = 0) => Math.floor(Date.now() / 1000) + minutes * 60;
const meta = () => ({ tenantId: s.acme.id, projectId: inv.projectId, invoiceId: inv.id });

/** What Stripe has for a refund now */
function at(id: string, amount: number, status: string, o: { created?: number; reason?: string; intent?: string } = {}) {
  const had = payments.refunded!.find((r) => r.id === id);
  payments.refunded = [...payments.refunded!.filter((r) => r.id !== id), { id, intent: o.intent ?? "pi_1", amount, status, reason: o.reason, created: o.created ?? had?.created ?? sec(), metadata: meta() }];
}
/** Its notice, in the shape Stripe documents, saying what it said when it was written */
const says = (type: string, id: string, amount: number, status: string) =>
  notice(type, { id, object: "refund", amount, balance_transaction: "txn_1", charge: "ch_1", created: sec(), currency: "usd", metadata: {}, payment_intent: "pi_1", reason: null, receipt_number: null, status });
/** Both: Stripe makes or changes a refund, and says so */
const refund = async (id: string, amount: number, status = "succeeded", type = "refund.created", o: Parameters<typeof at>[3] = {}) => { at(id, amount, status, o); expect(await says(type, id, amount, status)).toBe(200); };

const invoice = async (id = inv.id) => (await items()).find((i) => i.id === id)!;
const payment = async () => (await items()).find((i) => i.kind === "payment")!;
const kept = async () => (PaymentFields.parse((await payment()).fields).refunds ?? []).map((r) => [r.id, r.cents, r.state]);
const log = async (action: string) => (await repo.listAudit(s.acme.id, 200)).filter((e) => e.action === action).map((e) => e.summary);
const told = (subject: RegExp) => mailer.sent.filter((m) => subject.test(m.subject));
const decision = async () => (await items()).find((i) => i.kind === "decision")! as never;
const back = async () => toSendBack(await invoice(), await items());
const credit = async (cents: number) => {
  const made = await call(OP, "POST", `${path}/invoices`, { type: "credit", appliesTo: inv.id, lines: [{ text: "Goodwill", qty: 1, unitCents: cents }] });
  expect(made.status).toBe(201);
  const out = await call(OP, "POST", `${path}/invoices/${made.json.id}/issue`, { version: made.json.version });
  expect(out.status).toBe(200);
  return out.json as Item;
};
const issue = async (body: object) => {
  const made = await call(OP, "POST", `${path}/invoices`, body);
  return { made, out: made.status === 201 ? await call(OP, "POST", `${path}/invoices/${made.json.id}/issue`, { version: made.json.version }) : made };
};

beforeEach(paidByCard);


describe("a refund made in Stripe", () => {
  it("in full: shows on the payment, isn't owed again, and reads refunded", async () => {
    await refund("re_1", WHOLE);
    expect(await kept()).toEqual([["re_1", WHOLE, "succeeded"]]);
    expect(await now()).toEqual({ status: "paid", owed: 0, payable: 0, state: "refunded" });
    expect(await back()).toBe(0);
    expect(await log("payment.refunded")).toEqual([expect.stringMatching(/\$2,250\.00 paid on INV-\S+ was refunded on .+ to the card it came from\. It isn't owed on this invoice, and the final invoice doesn't take it off$/)]);
  });

  it("in part, twice: keeps both and stays paid", async () => {
    await refund("re_1", 50_000);
    await refund("re_2", 25_000);
    expect(await kept()).toEqual([["re_1", 50_000, "succeeded"], ["re_2", 25_000, "succeeded"]]);
    expect(await now()).toMatchObject({ status: "paid", owed: 0, state: "paid" });
    expect(refundsOn(await invoice(), await items())).toEqual({ sent: 0, waived: 75_000 });
    expect(await log("payment.refunded")).toHaveLength(2);
  });

  it("heard of again, or from pending to succeeded, writes and says nothing more", async () => {
    await refund("re_1", 50_000, "pending");
    await refund("re_1", 50_000, "succeeded", "refund.updated");
    const was = (await payment()).version;
    await says("refund.created", "re_1", 50_000, "pending");
    await says("refund.updated", "re_1", 50_000, "succeeded");
    await sweepRefunds({ repo, cfg, d: { payments, mailer } } as never);
    expect((await payment()).version).toBe(was);
    expect(await kept()).toEqual([["re_1", 50_000, "succeeded"]]);
    expect(await log("payment.refunded")).toHaveLength(1);
  });

  it("two notices at once record it once", async () => {
    at("re_1", 50_000, "succeeded");
    await Promise.all([says("refund.created", "re_1", 50_000, "succeeded"), says("refund.updated", "re_1", 50_000, "succeeded")]);
    expect(await log("payment.refunded")).toHaveLength(1);
  });

  it("an older answer from Stripe never lands on a newer one", async () => {
    at("re_1", 50_000, "succeeded");
    const real = payments.refunds.bind(payments);
    let first = true;
    payments.refunds = async (of) => {
      const answer = await real(of);
      // While the first look waits on Stripe, the refund fails and its notice is recorded
      if (first) { first = false; await refund("re_1", 50_000, "failed", "refund.failed"); }
      return answer;
    };
    expect(await says("refund.created", "re_1", 50_000, "succeeded")).toBe(200);
    expect(await kept()).toEqual([["re_1", 50_000, "failed"]]);
  });

  it("on a part-paid invoice leaves only the rest owed", async () => {
    await issueDeposit();
    await call(OP, "POST", `${path}/invoices/${inv.id}/payments`, { amountCents: 125_000, method: "check", ref: "88", receivedAt: todayIn(undefined) });
    expect((await call(s.raj.email, "POST", `${path}/invoices/${inv.id}/pay`, {})).status).toBe(200);
    const page = payments.sessions.at(-1)!;
    payments.intents.set("pi_1", page.metadata);
    // $1,000 of it is paid in Stripe, as if the page had asked for less
    await notice("checkout.session.completed", { object: "checkout.session", id: page.id, amount_total: 40_000, payment_status: "paid", payment_intent: "pi_1", payment_method_types: ["card"], metadata: page.metadata });
    expect(await now()).toMatchObject({ status: "issued", owed: 60_000 });
    await refund("re_1", 40_000);
    expect(await now()).toMatchObject({ status: "issued", owed: 60_000, payable: 60_000 });
  });
});


describe("a refund that fails", () => {
  it("after it succeeded: no longer counts, the client hears, and neon1 is told once", async () => {
    await refund("re_1", 50_000);
    await refund("re_1", 50_000, "failed", "refund.failed", { reason: "expired_or_canceled_card" });
    await says("refund.failed", "re_1", 50_000, "failed");
    // The notice that it succeeded comes last
    await says("refund.updated", "re_1", 50_000, "succeeded");
    expect(await kept()).toEqual([["re_1", 50_000, "failed"]]);
    expect(await now()).toMatchObject({ status: "paid", owed: 0, state: "paid" });
    expect(await log("payment.refund_failed")).toEqual([expect.stringContaining("the refund of $500.00 on INV-")]);
    expect(told(/Refund failed/)).toHaveLength(1);
    expect(told(/Refund failed/)[0]!.text).toContain("expired or canceled card");
  });

  it("never heard of before: is kept, alerts neon1, and tells the client nothing", async () => {
    await refund("re_1", 50_000, "canceled", "refund.updated");
    expect(await kept()).toEqual([["re_1", 50_000, "canceled"]]);
    expect(await log("payment.refund_failed")).toEqual([]);
    expect(told(/Refund canceled/)).toHaveLength(1);
  });

  it("because the bank was disputing it: says not to refund it again", async () => {
    await refund("re_1", WHOLE, "pending");
    await dispute("needs_response");
    await refund("re_1", WHOLE, "failed", "refund.failed", { reason: "charge_for_pending_refund_disputed" });
    expect(told(/Refund failed/)[0]!.text).toContain("don't refund it again");
    expect(told(/Refund failed/)[0]!.text).not.toContain("Stripe balance");
    await dispute("lost", "charge.dispute.closed");
    expect(await now()).toMatchObject({ status: "issued", owed: WHOLE });
  });

  it("is told again when the alert couldn't be sent", async () => {
    const send = mailer.send.bind(mailer);
    mailer.send = async () => { throw new Error("mail is down"); };
    at("re_1", 50_000, "failed");
    expect(await says("refund.failed", "re_1", 50_000, "failed")).toBe(500);
    mailer.send = send;
    expect(await says("refund.failed", "re_1", 50_000, "failed")).toBe(200);
    expect(told(/Refund failed/)).toHaveLength(1);
  });
});


describe("beside a credit", () => {
  it("given first: the refund is its money going back, with nothing left to send", async () => {
    await credit(50_000);
    expect(await back()).toBe(50_000);
    await refund("re_1", 50_000);
    expect(await back()).toBe(0);
    expect(refundsOn(await invoice(), await items())).toEqual({ sent: 50_000, waived: 0 });
    expect(await now()).toMatchObject({ status: "paid", owed: 0 });
  });

  it("already recorded as sent: counts once", async () => {
    const c = await credit(50_000);
    expect((await call(OP, "POST", `${path}/invoices/${c.id}/sent`, { version: c.version, method: "card", sentOn: todayIn(undefined) })).status).toBe(200);
    await refund("re_1", 50_000);
    expect(refundsOn(await invoice(), await items())).toEqual({ sent: 50_000, waived: 0 });
    expect(await now()).toMatchObject({ status: "paid", owed: 0 });
    expect(await back()).toBe(0);
  });

  it("sent by check, and another sum refunded in Stripe: both count", async () => {
    const c = await credit(50_000);
    await call(OP, "POST", `${path}/invoices/${c.id}/sent`, { version: c.version, method: "check", ref: "1002", sentOn: todayIn(undefined) });
    await refund("re_1", 30_000);
    expect(refundsOn(await invoice(), await items())).toEqual({ sent: 50_000, waived: 30_000 });
    expect(await now()).toMatchObject({ status: "paid", owed: 0 });
  });

  it("given after: takes the refund over, and can't be recorded as sent a second time", async () => {
    await refund("re_1", 50_000);
    const c = await credit(50_000);
    expect(refundsOn(await invoice(), await items())).toEqual({ sent: 50_000, waived: 0 });
    expect((await call(OP, "POST", `${path}/invoices/${c.id}/sent`, { version: c.version, method: "card", sentOn: todayIn(undefined) })).status).toBe(409);
  });

  it("whose refund fails: that money is to be sent back again", async () => {
    const c = await credit(50_000);
    await refund("re_1", 50_000);
    await refund("re_1", 50_000, "failed", "refund.failed");
    expect(await back()).toBe(50_000);
    expect(told(/Refund failed/)[0]!.text).toContain(`record it as sent on ${String(c.fields.number)}`);
  });
});


describe("a refunded deposit", () => {
  const price = async () => { const d = (await items()).find((i) => i.kind === "decision")!; return workAccount(d as never, await items()); };
  const total = (lines: { qty: number; unitCents: number }[]) => lines.reduce((n, l) => n + l.qty * l.unitCents, 0);

  it("doesn't come off the final invoice", async () => {
    const before = total(finalLines(await decision(), await items()));
    await refund("re_1", WHOLE);
    expect((await price()).billed).toBe(0);
    expect(total(finalLines(await decision(), await items()))).toBe(before + WHOLE);
    const { out } = await issue({ type: "final" });
    expect(out.status).toBe(200);
    expect(invoiceTotal(InvoiceFields.parse(out.json.fields))).toBe(before + WHOLE);
  });

  it("in part comes off by what was kept", async () => {
    const before = total(finalLines(await decision(), await items()));
    await refund("re_1", 50_000);
    expect(total(finalLines(await decision(), await items()))).toBe(before + 50_000);
  });

  it("stops a final drafted before it", async () => {
    const made = await call(OP, "POST", `${path}/invoices`, { type: "final" });
    expect(made.status).toBe(201);
    await refund("re_1", WHOLE);
    const out = await call(OP, "POST", `${path}/invoices/${made.json.id}/issue`, { version: made.json.version });
    expect(out.status).toBe(409);
  });

  it("after the final was issued lowers the price, and isn't billed again", async () => {
    const { out } = await issue({ type: "final" });
    expect(out.status).toBe(200);
    await refund("re_1", WHOLE, "succeeded", "refund.created", { created: sec(5) });
    expect(finalLines(await decision(), await items())).toEqual([]);
    expect(await price()).toMatchObject({ unbilled: 0, discounts: WHOLE });
  });

  it("that fails after the final asked for it again can't be billed on top", async () => {
    await refund("re_1", WHOLE);
    const made = await call(OP, "POST", `${path}/invoices`, { type: "final" });
    await refund("re_1", WHOLE, "failed", "refund.failed");
    expect((await call(OP, "POST", `${path}/invoices/${made.json.id}/issue`, { version: made.json.version })).status).toBe(409);
  });

  it("can be asked for again, and its invoice can be voided", async () => {
    await refund("re_1", WHOLE, "pending");
    expect((await call(OP, "POST", `${path}/invoices/${inv.id}/void`, { version: (await invoice()).version, reason: "Started over" })).status).toBe(409);
    await refund("re_1", WHOLE, "succeeded", "refund.updated");
    expect((await call(OP, "POST", `${path}/invoices/${inv.id}/void`, { version: (await invoice()).version, reason: "Started over" })).status).toBe(200);
    expect((await issue({ type: "deposit" })).out.status).toBe(200);
  });
});


describe("with a chargeback", () => {
  it("lost for what a refund left: only that is owed", async () => {
    await refund("re_1", 50_000);
    await dispute("lost", "charge.dispute.closed", WHOLE - 50_000);
    expect(await now()).toMatchObject({ status: "issued", owed: WHOLE - 50_000 });
  });

  it("of the whole payment, after a credit's refund: the refund went out too, so all but the credit and that are owed", async () => {
    await credit(50_000);
    await refund("re_1", 50_000, "succeeded", "refund.created", { created: sec(-3 * 1440) });
    await dispute("lost", "charge.dispute.closed", WHOLE);
    // Worth $1,750 after the credit, and the client has the $500 twice
    expect(await now()).toMatchObject({ status: "issued", owed: WHOLE });
  });

  it("won: nothing changes for the refund", async () => {
    await refund("re_1", 50_000);
    await dispute("needs_response", "charge.dispute.created", WHOLE - 50_000);
    await dispute("won", "charge.dispute.closed", WHOLE - 50_000);
    expect(await now()).toMatchObject({ status: "paid", owed: 0 });
  });
});


describe("found by the review", () => {
  const saveCard = async () => { const t = (await repo.getTenant(s.acme.id))!; await repo.table.write([repo.tenantOp({ ...t, payMethod: { id: "pm_1", customer: "cus_1", kind: "card", brand: "visa", last4: "4242", expMonth: 12, expYear: 2099, by: { id: s.raj.id, name: "Priya" }, at: "2026-12-01T00:00:00.000Z" } as never, version: t.version + 1 }, { version: t.version })]); };
  const today = async () => todayIn((await repo.getTenant(s.acme.id))!.timeZone);
  const voidIt = async (id: string) => call(OP, "POST", `${path}/invoices/${id}/void`, { version: (await invoice(id)).version, reason: "A wrong line" });
  const sum = (lines: { qty: number; unitCents: number }[]) => lines.reduce((n, l) => n + l.qty * l.unitCents, 0);

  it("heard of after a lost chargeback, a refund that raises what is owed gives its time and says so", async () => {
    await credit(50_000);
    at("re_1", 50_000, "succeeded", { created: sec(-3 * 1440) });
    await dispute("lost", "charge.dispute.closed", WHOLE);
    expect(await now()).toMatchObject({ status: "issued", owed: WHOLE - 50_000 });
    // The chargeback was ten days ago by the time the refund is heard of
    const p = await payment(), f = PaymentFields.parse(p.fields), old = plusDays(await today(), -10);
    await repo.table.write([repo.itemOp({ ...p, fields: { ...p.fields, reversals: f.reversals!.map((r) => ({ ...r, at: old })) }, version: p.version + 1 }, { version: p.version })]);
    payments.refunded!.find((r) => r.id === "re_1")!.created = sec(-14 * 1440);
    await says("refund.created", "re_1", 50_000, "succeeded");
    expect(await now()).toMatchObject({ status: "issued", owed: WHOLE });
    const line = (await log("payment.refunded"))[0]!, day = plusDays(await today(), ANSWER_DAYS);
    expect(line).toMatch(/With the credits and bank returns on it, \$500\.00 is owed again, due /);
    expect(duesOn(await invoice(), await items()).at(-1)!.due).toBe(day);
    expect(refundFacts("payment.refunded", line)).toMatchObject({ again: "$500.00", due: expect.any(String) });
    expect(payablesMail(inv.fields as never, { org: "Acme", voided: false, back: refundFacts("payment.refunded", line), url: "https://example.invalid" }).text).toMatch(/Owed again +\$500\.00/);
  });

  it("a credit marked as the refund, issued before the refund is heard of: the client has its time for that part", async () => {
    await issueDeposit();
    await call(s.raj.email, "POST", `${path}/invoices/${inv.id}/pay`, {});
    const page = payments.sessions.at(-1)!;
    payments.intents.set("pi_1", page.metadata);
    await notice("checkout.session.completed", { object: "checkout.session", id: page.id, amount_total: 40_000, payment_status: "paid", payment_intent: "pi_1", payment_method_types: ["card"], metadata: page.metadata });
    at("re_1", 40_000, "succeeded", { created: sec(-60) });
    const c = await credit(40_000), it0 = await invoice(c.id), old = await invoice();
    await repo.table.write([repo.itemOp({ ...it0, fields: { ...it0.fields, refund: true }, version: it0.version + 1 }, { version: it0.version }), repo.itemOp({ ...old, fields: { ...old.fields, dueDate: plusDays(await today(), -20) }, version: old.version + 1 }, { version: old.version })]);
    const was = (await now()).owed;
    await says("refund.created", "re_1", 40_000, "succeeded");
    expect((await now()).owed).toBe(was + 40_000);
    expect(duesOn(await invoice(), await items())).toEqual([{ cents: was, due: plusDays(await today(), -20) }, { cents: 40_000, due: plusDays(await today(), ANSWER_DAYS), reversed: true }]);
    expect(refundFacts("payment.refunded", (await log("payment.refunded"))[0]!)).toMatchObject({ again: "$400.00", due: longDay(plusDays(await today(), ANSWER_DAYS)) });
    // Heard of again, it keeps that day
    await refund("re_2", 1_00, "failed");
    expect(PaymentFields.parse((await payment()).fields).refunds!.find((r) => r.id === "re_1")!.again).toEqual({ cents: 40_000, on: await today() });
  });

  it("one that reopens a settled invoice gives it a new day", async () => {
    await credit(50_000);
    at("re_1", 50_000, "succeeded", { created: sec(-3 * 1440) });
    await dispute("lost", "charge.dispute.closed", 50_000);
    expect(await now()).toMatchObject({ status: "paid", owed: 0 });
    await says("refund.created", "re_1", 50_000, "succeeded");
    expect(await now()).toMatchObject({ status: "issued", owed: 50_000 });
    expect(duesOn(await invoice(), await items()).map((d) => d.due)).toEqual([plusDays(await today(), ANSWER_DAYS)]);
  });

  it("an invoice can't be voided while the bank holds the rest of its payment", async () => {
    await refund("re_1", 50_000);
    await dispute("needs_response", "charge.dispute.created", WHOLE - 50_000);
    expect((await voidIt(inv.id)).status).toBe(409);
  });

  it("a refund whose final is voided and made again isn't billed after all", async () => {
    const { out } = await issue({ type: "final" });
    const was = invoiceTotal(InvoiceFields.parse(out.json.fields));
    await refund("re_1", 100_000, "succeeded", "refund.created", { created: sec(0) + 1 });
    await new Promise((r) => setTimeout(r, 2_100));
    expect((await voidIt(out.json.id)).status).toBe(200);
    expect(sum(finalLines(await decision(), await items()))).toBe(was);
  });

  it("a deposit refunded before the final but heard of after it: neon1 is told once that the work isn't all billed", async () => {
    at("re_1", WHOLE, "succeeded", { created: sec(-60) });
    const { out } = await issue({ type: "final" });
    expect(out.status).toBe(200);
    await says("refund.created", "re_1", WHOLE, "succeeded");
    await says("refund.created", "re_1", WHOLE, "succeeded");
    expect(told(/takes off a refunded deposit/)).toHaveLength(1);
    expect(told(/takes off a refunded deposit/)[0]!.text).toContain("$2,250.00 of the work isn't billed");
    expect(await kept()).toHaveLength(1);
    expect((await log("payment.refunded"))[0]).toMatch(/It isn't owed on this invoice$/);
  });

  it("and if that refund then fails, the final was right all along: nothing says it was billed twice", async () => {
    at("re_1", WHOLE, "pending", { created: sec(-60) });
    await issue({ type: "final" });
    await says("refund.created", "re_1", WHOLE, "pending");
    await refund("re_1", WHOLE, "failed", "refund.failed");
    expect(told(/Deposit billed twice/)).toHaveLength(0);
    expect(told(/Refund failed/)).toHaveLength(1);
    expect(await log("invoice.autopay_off")).toEqual([]);
  });

  it("two refunds of a deposit that fail together are told of once, as one sum", async () => {
    at("re_1", 100_000, "pending", { created: sec(-60) });
    await refund("re_2", WHOLE - 100_000, "pending", "refund.created", { created: sec(-59) });
    const { out } = await issue({ type: "final" }), f = await invoice(out.json.id);
    // Its charge is under way
    await repo.table.write([repo.itemOp({ ...f, fields: { ...f.fields, autopay: { on: await today(), method: "Visa ending 4242", pm: "pm_1", status: "charging", tries: 0 } }, version: f.version + 1 }, { version: f.version })]);
    at("re_1", 100_000, "failed");
    await refund("re_2", WHOLE - 100_000, "failed", "refund.failed");
    expect(told(/Deposit billed twice|Refund failed/)).toHaveLength(1);
    expect(told(/Deposit billed twice/)[0]!.text).toContain("Issue a credit for $2,250.00");
    expect((await invoice(out.json.id)).fields.autopay).toMatchObject({ status: "charging", off: { why: "removed" } });
  });

  it("isn't recorded until that alert could be sent", async () => {
    at("re_1", WHOLE, "succeeded", { created: sec(-60) });
    await issue({ type: "final" });
    const send = mailer.send.bind(mailer);
    mailer.send = async () => { throw new Error("mail is down"); };
    expect(await says("refund.created", "re_1", WHOLE, "succeeded")).toBe(500);
    expect(await kept()).toEqual([]);
    mailer.send = send;
    expect(await says("refund.created", "re_1", WHOLE, "succeeded")).toBe(200);
    expect(told(/takes off a refunded deposit/)).toHaveLength(1);
  });

  it("a deposit refund that fails after the final asked for it again stops that final's automatic charge", async () => {
    await refund("re_1", WHOLE, "pending", "refund.created", { created: sec(-60) });
    await saveCard();
    const { out } = await issue({ type: "final" });
    const final = async () => InvoiceFields.parse((await invoice(out.json.id)).fields);
    // As it stands once the work is accepted
    const it0 = await invoice(out.json.id);
    await repo.table.write([repo.itemOp({ ...it0, fields: { ...it0.fields, autopay: { on: await today(), method: "Visa ending 4242", pm: "pm_1", status: "scheduled", tries: 0 } }, version: it0.version + 1 }, { version: it0.version })]);
    await refund("re_1", WHOLE, "failed", "refund.failed");
    expect((await final()).autopay).toMatchObject({ status: "off", off: { by: "system" } });
    expect(told(/Deposit billed twice/)).toHaveLength(1);
    expect(told(/Refund failed/)).toHaveLength(0);
    expect(await log("invoice.autopay_off")).toEqual([expect.stringContaining("whose refund didn't go through")]);
    await sweepRefunds({ repo, cfg, d: { payments, mailer } } as never);
    expect(told(/Deposit billed twice|Refund failed/)).toHaveLength(1);
  });

  it("a deposit refunded while the final is being issued is caught", async () => {
    const made = await call(OP, "POST", `${path}/invoices`, { type: "final" });
    at("re_1", WHOLE, "succeeded", { created: sec(-1) });
    let first = true;
    const write = repo.table.write.bind(repo.table);
    repo.table.write = async (ops) => {
      if (first && ops.some((o) => "put" in o && o.put.action === "invoice.issued")) { first = false; await says("refund.created", "re_1", WHOLE, "succeeded"); }
      return write(ops);
    };
    const out = await call(OP, "POST", `${path}/invoices/${made.json.id}/issue`, { version: made.json.version });
    repo.table.write = write;
    expect([first, out.status, out.json.error]).toEqual([false, 409, "under_billed"]);
  });

  it("a refund waiting on Stripe or the client's bank reads as on its way", async () => {
    await refund("re_1", 50_000, "requires_action");
    const line = (await log("payment.refunded"))[0]!;
    expect(line).toContain("is being refunded since");
    expect(refundFacts("payment.refunded", line)).toMatchObject({ pending: true });
    expect(textSummary("payment.refunded", line)).toMatch(/is being refunded$/);
  });

  it("money on a void invoice, part of it refunded: neon1 hears that the rest has to go back", async () => {
    await issueDeposit();
    await call(s.raj.email, "POST", `${path}/invoices/${inv.id}/pay`, {});
    payments.intents.set("pi_1", meta());
    const page = payments.sessions.at(-1)!, v = await invoice();
    await repo.table.write([repo.itemOp({ ...v, status: "void", version: v.version + 1 }, { version: v.version })]);
    at("re_1", 10_000, "succeeded");
    payments.heard = [{ id: "look_1", type: "checkout.session.completed", created: sec(-30), refunded: true, session: { id: page.id, paymentStatus: "paid", amountTotal: WHOLE, paymentIntent: "pi_1", methods: ["card"], mode: "payment", metadata: meta() } }];
    await sweepMissedPayments({ repo, cfg, d: { payments, mailer } } as never, new Date());
    expect(told(/Payment on a void invoice/)).toHaveLength(1);
    expect(told(/Payment on a void invoice/)[0]!.text).toContain("Give the rest back");
  });
});


describe("without its notice", () => {
  const k = () => ({ repo, cfg, d: { payments, mailer } }) as never;
  const heardPaid = () => { const p = payments.sessions.at(-1)!; payments.heard = [{ id: "look_1", type: "checkout.session.completed", created: sec(-30), refunded: true, session: { id: p.id, paymentStatus: "paid", amountTotal: WHOLE, paymentIntent: "pi_1", methods: ["card"], mode: "payment", metadata: meta() } }]; };
  const later = (minutes: number) => new Date(Date.now() + minutes * 60_000);

  it("is found in Stripe's list, and no alert goes out", async () => {
    heardPaid();
    at("re_1", 50_000, "succeeded");
    await sweepMissedPayments(k(), later(0));
    expect(await kept()).toEqual([["re_1", 50_000, "succeeded"]]);
    await sweepMissedPayments(k(), later(70));
    await sweepMissedPayments(k(), later(140));
    expect(told(/Refund at Stripe/)).toHaveLength(0);
  });

  it("with a key that may not read refunds: the invoice stays, and neon1 is told", async () => {
    heardPaid();
    payments.refunded = undefined;
    expect(await says("refund.created", "re_1", 50_000, "succeeded")).toBe(200);
    expect(await says("refund.created", "re_1", 50_000, "succeeded")).toBe(200);
    expect(await kept()).toEqual([]);
    expect(told(/Refund at Stripe/)).toHaveLength(1);
    await sweepMissedPayments(k(), later(0));
    await sweepMissedPayments(k(), later(70));
    expect(told(/Refund at Stripe/)).toHaveLength(2);
  });

  it("before its payment is recorded: both are, by the next look", async () => {
    await issueDeposit();
    await call(s.raj.email, "POST", `${path}/invoices/${inv.id}/pay`, {});
    payments.intents.set("pi_1", meta());
    await refund("re_1", 50_000);
    expect((await items()).filter((i) => i.kind === "payment")).toEqual([]);
    heardPaid();
    await sweepMissedPayments(k(), later(0));
    expect(await kept()).toEqual([["re_1", 50_000, "succeeded"]]);
    expect(await now()).toMatchObject({ status: "paid", owed: 0 });
  });

  it("of another account's or environment's payment: nothing", async () => {
    payments.intents.set("pi_9", {});
    at("re_9", 100, "succeeded", { intent: "pi_9" });
    payments.refunded!.at(-1)!.metadata = {};
    expect(await sweepRefunds(k())).toBe(0);
  });
});


describe("what people read", () => {
  const M = "FLOW-1: $500.00 paid on INV-0007 was refunded on January 4, 2027 to the card it came from. It isn't owed again";
  const F = "FLOW-1: the refund of $500.00 on INV-0007 didn't go through, so that money hasn't been sent back";
  const mail = (action: string, summary: string) => noticeEmail({ orgName: "Acme", by: "Stripe", action, summary, projectKey: "FLOW-1", url: "https://example.invalid", settingsUrl: "https://example.invalid", important: true } as never);

  it("email, text, and accounts payable say what went back", () => {
    expect(mail("payment.refunded", M)).toMatchObject({ subject: expect.stringContaining("Payment refunded"), text: expect.stringContaining("not owed again") });
    expect(mail("payment.refund_failed", F).text).toContain("sent nothing back");
    expect(textSummary("payment.refunded", M)).toBe("FLOW-1: a payment on INV-0007 was refunded");
    expect(textSummary("payment.refund_failed", F)).toBe("FLOW-1: a refund on INV-0007 wasn't sent");
    const ap = (action: string, x: string) => payablesMail(inv.fields as never, { org: "Acme", voided: false, back: refundFacts(action, x), url: "https://example.invalid" });
    expect(ap("payment.refunded", M)).toMatchObject({ subject: expect.stringContaining("Payment refunded"), text: expect.stringContaining("January 4, 2027") });
    expect(ap("payment.refund_failed", F).subject).toContain("Refund not sent");
  });

  it("money a bank took back reaches accounts payable with its new day", async () => {
    await dispute("lost", "charge.dispute.closed");
    const due = plusDays(todayIn((await repo.getTenant(s.acme.id))!.timeZone), ANSWER_DAYS);
    const facts = reversalFacts((await log("payment.reversed"))[0]!);
    expect(facts).toMatchObject({ bank: true, amount: "$2,250.00", again: "$2,250.00" });
    expect((await invoice()).fields.dueDate).toBe(due);
    expect(payablesMail(inv.fields as never, { org: "Acme", voided: false, undone: facts, url: "https://example.invalid" })).toMatchObject({ subject: expect.stringContaining("Payment taken back"), text: expect.stringContaining(facts!.due!) });
  });
});
