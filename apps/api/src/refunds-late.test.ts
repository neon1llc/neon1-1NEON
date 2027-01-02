// apps/api/src/refunds-late.test.ts - Refunds neon1 makes in Stripe beside a chargeback, heard of late or not at all, and the
// words people read about them.


import { ANSWER_DAYS, InvoiceFields, PaymentFields, duesOn, finalLines, invoiceTotal, longDay, plusDays, todayIn } from "@1neon/domain";
import { beforeEach, describe, expect, it } from "vitest";
import { noticeEmail, refundFacts, reversalFacts } from "./emails.ts";
import { payablesMail } from "./lib/payablesmail.ts";
import { sweepRefunds } from "./refunds.ts";
import { sweepMissedPayments } from "./settle.ts";
import { textSummary } from "./sms.ts";
import { OP, call, cfg, dispute, inv, issueDeposit, items, mailer, notice, now, path, payments, repo, s } from "./test/card-invoice.ts";
import { WHOLE, at, credit, decision, invoice, issue, kept, log, meta, payment, refund, says, sec, setup, told } from "./test/refund-steps.ts";


beforeEach(setup);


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

  it("a deposit refund that fails after a progress invoice asked for it again is told of too", async () => {
    await refund("re_1", WHOLE, "pending", "refund.created", { created: sec(-60) });
    const { out } = await issue({ type: "progress", lines: finalLines(await decision(), await items()) });
    expect(out.status).toBe(200);
    await refund("re_1", WHOLE, "failed", "refund.failed");
    expect(told(/Deposit billed twice/)).toHaveLength(1);
    expect(told(/Deposit billed twice/)[0]!.text).toContain("$2,250.00");
    expect(told(/Refund failed/)).toHaveLength(0);
  });

  it("and the progress invoice that asked for the most of it is named, with no more than it asked for", async () => {
    await refund("re_1", WHOLE, "pending", "refund.created", { created: sec(-60) });
    const line = finalLines(await decision(), await items())[0]!, left = line.unitCents * line.qty;
    const bill = async (cents: number) => { const { out } = await issue({ type: "progress", lines: [{ ...line, qty: 1, unitCents: cents }] }); expect(out.status).toBe(200); return String((await invoice(out.json.id)).fields.number); };
    const most = await bill(200_000);
    for (let rest = left - 200_000; rest > 0; rest -= 150_000) await bill(Math.min(rest, 150_000));
    await refund("re_1", WHOLE, "failed", "refund.failed");
    expect(told(/Deposit billed twice/)).toHaveLength(1);
    expect(told(/Deposit billed twice/)[0]!.text).toContain(`Issue a credit for $2,000.00 on ${most}`);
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
    // A final that already took the deposit off: it isn't owed here, and neon1 may still bill it
    const H = M.replace("It isn't owed again", "It isn't owed on this invoice");
    for (const x of [mail("payment.refunded", H).text, ap("payment.refunded", H).text]) expect(x).not.toMatch(/owed again[^:]*$|not owed again/);
    expect(mail("payment.refunded", H).text).toContain("not owed on it");
    expect(ap("payment.refunded", H).text).toContain("Nothing on this invoice");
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
