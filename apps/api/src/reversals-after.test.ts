// apps/api/src/reversals-after.test.ts - What follows a payment neon1 reversed by hand: the charge, reminder, credit, void, calendar,
// and client's words. Memory store, synthetic data.


import { contractStates, duesOn, hideMethod, invoiceState, longDay, plusBusinessDays, toSendBack, type CalEntry, type Item } from "@1neon/domain";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { chargeInvoice, recordCharge } from "./charges.ts";
import { noticeEmail, reversalFacts } from "./emails.ts";
import { payablesMail } from "./lib/payablesmail.ts";
import { drainOutbox } from "./outbox.ts";
import { sweepOverdueInvoices } from "./routes/reminders.ts";
import { MemoryTexter } from "./services.ts";
import { OP, call, cfg, inv, issueDeposit, items, mailer, notice, path, payments, repo, s } from "./test/card-invoice.ts";
import { WHY, at, change, invoice, on, owed, paid, project, reverse, said, setup, today } from "./test/reversal-steps.ts";


beforeEach(setup);


describe("what follows", () => {
  it("is overdue, reminded of once, and counted for a pause by its own day", async () => {
    await reverse(await paid(225_000));
    await repo.table.write([{ put: { PK: `T#${s.acme.id}`, SK: `REMIND#inv#${inv.id}`, at: "2026-12-29T16:00:00.000Z" }, guard: { create: true } }]);
    const overdue = async (n: number) => contractStates(await project(), await items(), on(n), s.acme.timeZone).overdue;
    expect(invoiceState(await invoice(), await items(), on(15))).toBe("open");
    expect(invoiceState(await invoice(), await items(), on(16))).toBe("overdue");
    expect(await overdue(22)).toEqual([]);
    expect(await overdue(23)).toEqual([inv.id]);
    for (const n of [1, 14, 15]) await sweepOverdueInvoices({ repo }, at(n));
    expect(await said("invoice.reminded")).toEqual([]);
    for (const n of [16, 17, 18, 19, 20]) await sweepOverdueInvoices({ repo }, at(n));
    expect(await said("invoice.reminded")).toEqual([expect.stringContaining(`was due ${longDay(on(15))}, counting a payment that was reversed, and $2,250.00 of that is still owed`)]);
  });

  it("shows on the calendar on its own day, apart from the rest", async () => {
    await reverse(await paid(100_000));
    const month = (await call(s.raj.email, "GET", `/t/${s.acme.id}/calendar?month=${on(15).slice(0, 7)}`)).json;
    expect([...month.entries, ...month.overdue].filter((e: CalEntry) => e.itemId === inv.id && e.date === on(15))).toEqual([expect.objectContaining({ part: `reversed-${on(15)}`, overdue: false, title: expect.stringContaining("$1,000") })]);
  });

  it("stays settled when credits cover it, and nothing is left to send back", async () => {
    const p = await paid(225_000);
    const c = (await call(OP, "POST", `${path}/invoices`, { type: "credit", appliesTo: inv.id, refund: false, lines: [{ text: "Discount", unitCents: 225_000 }] })).json as Item;
    expect((await call(OP, "POST", `${path}/invoices/${c.id}/issue`, { version: c.version })).status).toBe(200);
    expect(toSendBack(await invoice(), await items())).toBe(225_000);
    await reverse(p);
    expect(await invoice()).toMatchObject({ status: "paid" });
    expect(invoiceState(await invoice(), await items(), today)).toBe("credited");
    expect(toSendBack(await invoice(), await items())).toBe(0);
    expect((await said())[0]).toContain(`was reversed. Nothing more is owed for it: ${WHY}`);
  });

  it("owes what was sent back for a credit too, since that money never came", async () => {
    const p = await paid(225_000);
    const c = (await call(OP, "POST", `${path}/invoices`, { type: "credit", appliesTo: inv.id, refund: false, lines: [{ text: "Discount", unitCents: 225_000 }] })).json as Item;
    await call(OP, "POST", `${path}/invoices/${c.id}/issue`, { version: c.version });
    const now = (await items()).find((i) => i.id === c.id)!;
    expect((await call(OP, "POST", `${path}/invoices/${c.id}/sent`, { version: now.version, method: "check", sentOn: today })).status).toBe(200);
    await reverse(p);
    expect(await owed()).toBe(225_000);
    expect(await invoice()).toMatchObject({ status: "issued" });
    // Voided, the money sent back would be owed by nobody
    expect((await call(OP, "POST", `${path}/invoices/${inv.id}/void`, { version: (await invoice()).version, reason: "Start over" })).json.error).toBe("money_sent");
  });

  it("lets neon1 void the invoice once every payment on it is reversed", async () => {
    const a = await paid(100_000), b = await paid(50_000, { ref: "1043" });
    const voids = async () => (await call(OP, "POST", `${path}/invoices/${inv.id}/void`, { version: (await invoice()).version, reason: "Wrong client" })).status;
    await reverse(a);
    expect(await voids()).toBe(409);
    await reverse(b);
    expect(await voids()).toBe(200);
  });

  it("still records a payment Stripe reports after one typed by hand was reversed", async () => {
    await call(s.raj.email, "POST", `${path}/invoices/${inv.id}/pay`, {});
    const page = payments.sessions.at(-1)!, real = payments.pages.bind(payments);
    payments.pages = async () => [];
    await reverse(await paid(225_000, { method: "card", ref: "" }));
    payments.pages = real;
    await notice("checkout.session.completed", { object: "checkout.session", id: page.id, amount_total: page.amountCents, payment_status: "paid", payment_intent: "pi_1", payment_method_types: ["card"], metadata: page.metadata, created: Math.floor(Date.now() / 1000) - 60 });
    expect(await owed()).toBe(0);
  });

  it("closes the payment page open for the old amount, and saves all the same when Stripe is out of reach", async () => {
    const p = await paid(100_000);
    await call(s.raj.email, "POST", `${path}/invoices/${inv.id}/pay`, {});
    const open = async () => (await payments.pages(inv.id)).filter((x) => x.status === "open").length;
    expect(await open()).toBe(1);
    await reverse(p);
    expect(await open()).toBe(0);
    const b = await paid(50_000, { ref: "1043" });
    payments.pages = async () => { throw new Error("Stripe is down"); };
    const quiet = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect((await reverse(b)).status).toBe(200);
    quiet.mockRestore();
    expect(await owed()).toBe(225_000);
  });

  it("changes nothing when the write fails", async () => {
    const p = await paid(225_000), write = repo.table.write.bind(repo.table);
    const quiet = vi.spyOn(console, "error").mockImplementation(() => undefined);
    repo.table.write = async (ops) => { if (ops.some((o) => "put" in o && o.put.action === "payment.reversed")) throw new Error("down"); return write(ops); };
    expect((await reverse(p)).status).toBeGreaterThanOrEqual(500);
    repo.table.write = write;
    quiet.mockRestore();
    expect(await owed()).toBe(0);
    expect((await reverse(p)).status).toBe(200);
  });
});


describe("an invoice charged to a saved card", () => {
  const usual = () => plusBusinessDays(today, 3);
  const autopay = async () => (await invoice()).fields.autopay as { on: string; status: string; tries: number };
  const charge = async (day: string) => chargeInvoice({ repo, cfg, d: { payments } } as never, (await repo.getTenant(s.acme.id))!, await project(), inv.id, day);
  const schedule = (day: string, more: object = {}) => change({ dueDate: day, autopay: { on: day, method: "Visa •••• 4242", pm: "pm_1", status: "scheduled", tries: 0, ...more } });
  const card = async (expYear: number) => {
    const t = (await repo.getTenant(s.acme.id))!;
    await repo.table.write([repo.tenantOp({ ...t, payMethod: { id: "pm_1", customer: "cus_1", kind: "card", brand: "visa", last4: "4242", expMonth: 12, expYear, by: { id: s.raj.id, name: "Priya" }, at: "2026-12-01T00:00:00.000Z" } as never, version: t.version + 1 }, { version: t.version })]);
  };
  beforeEach(async () => { await change({ type: "progress" }); await card(2099); });

  it.each([["passed while it was paid", -2], ["is today", 0], ["is tomorrow", 1]])("gives the usual notice when its day %s", async (_, n) => {
    await schedule(on(n));
    await reverse(await paid(225_000));
    expect(await autopay()).toMatchObject({ on: usual(), status: "scheduled" });
    expect(duesOn(await invoice(), await items())).toEqual([{ cents: 225_000, due: usual() }]);
    expect(await charge(today)).toBe("skipped");
    const words = (await said())[0]!;
    expect(words).toContain(`so $2,250.00 is owed again and is charged to Visa •••• 4242 on ${longDay(usual())}, unless you choose to pay another way: ${WHY}`);
    expect(hideMethod(words)).not.toContain("4242");
    expect(reversalFacts(hideMethod(words))).toMatchObject({ again: "$2,250.00", charge: `charged to a saved card or bank account on ${longDay(usual())}`, on: longDay(usual()), reason: WHY });
    expect(await charge(usual())).toBe("charged");
    expect(await owed()).toBe(0);
  });

  it("names the whole charge when more than the payment is owed, and keeps a day further off", async () => {
    await schedule(on(12));
    await reverse(await paid(100_000));
    expect(await autopay()).toMatchObject({ on: on(12) });
    expect((await said())[0]).toContain(`so $1,000.00 is owed again, and $2,250.00 in all is charged to Visa •••• 4242 on ${longDay(on(12))}, unless`);
  });

  it("says only when it's due while everything left is in dispute or the work isn't accepted", async () => {
    await schedule(on(12));
    const p = await paid(100_000);
    await call(s.raj.email, "POST", `${path}/invoices/${inv.id}/dispute`, { version: (await invoice()).version, cents: 125_000, reason: "Not what we agreed" });
    await change({ dispute: { ...(await invoice()).fields.dispute as object, cents: 225_000 } });
    await reverse(p);
    expect((await said())[0]).toContain(`so $1,000.00 is owed again: ${WHY}`);
    await issueDeposit();
    await change({ type: "progress" });
    await card(2099);
    await schedule(on(12));
    const pr = await project();
    await repo.table.write([repo.projectOp({ ...pr, template: "quick_fix", version: pr.version + 1 }, { version: pr.version })]);
    await reverse(await paid(225_000));
    expect((await said())[0]).toContain(`so $2,250.00 is owed again, due ${longDay(on(15))}: `);
    expect(duesOn(await invoice(), await items())[0]!.due).toBe(on(15));
  });

  it("names the whole amount when a debit under way fails after the reversal, and takes no more than that", async () => {
    await schedule(on(-1), { status: "started", tries: 1 });
    const p = await paid(100_000);
    await reverse(p);
    await recordCharge({ repo, cfg, d: { payments } } as never, s.acme.id, inv.projectId, inv.id, { intent: "pi_late", status: "failed", amountCents: 125_000, kind: "ach", code: "insufficient_funds" }, today);
    expect((await said("payment.failed"))[0]).toContain("for $2,250.00 in all, or you can pay another way");
    expect(await charge(on(1))).toBe("skipped");
  });

  it("tells accounts payable the part's own day when a later try fails", async () => {
    await call(s.raj.email, "PUT", `/t/${s.acme.id}/billing/details`, { payablesEmail: "neon1llc.test+ap@gmail.com" });
    await schedule(on(-10), { status: "failed", tries: 2 });
    await change({ dueDate: on(-10) });
    await reverse(await paid(100_000));
    // The rest is paid, so only the reversed part is left, and the invoice's own day is past
    await paid(125_000, { ref: "1044" });
    await recordCharge({ repo, cfg, d: { payments } } as never, s.acme.id, inv.projectId, inv.id, { intent: "pi_late", status: "failed", amountCents: 100_000, kind: "card", code: "expired_card" }, today);
    await drainOutbox({ cfg, repo, mailer, texter: new MemoryTexter() } as never);
    expect(mailer.sent.find((m) => m.to === "neon1llc.test+ap@gmail.com" && /failed/i.test(m.subject))!.text).toContain(longDay(on(15)));
  });

  it.each([[1, 225_000], [5, 225_000], [1, 100_000], [5, 100_000]])("takes nothing early when the work is accepted before a charge %s days off (%s cents)", async (n, cents) => {
    await schedule(on(n));
    const pr = await project();
    await repo.table.write([repo.projectOp({ ...pr, template: "quick_fix", version: pr.version + 1 }, { version: pr.version })]);
    await reverse(await paid(cents));
    expect((await said())[0]).toContain(`is owed again, due ${longDay(on(15))}: `);
    const now = await project();
    await repo.table.write([repo.projectOp({ ...now, template: "blank", version: now.version + 1 }, { version: now.version })]);
    for (const d of [1, 2, 6, 14]) expect(await charge(on(d))).toBe("skipped");
    expect(await charge(on(15))).toBe("charged");
  });

  it("leaves the charge alone when credits still cover the invoice", async () => {
    await schedule(on(-2));
    const p = await paid(225_000);
    const c = (await call(OP, "POST", `${path}/invoices`, { type: "credit", appliesTo: inv.id, refund: false, lines: [{ text: "Discount", unitCents: 225_000 }] })).json as Item;
    await call(OP, "POST", `${path}/invoices/${c.id}/issue`, { version: c.version });
    await reverse(p);
    expect(await autopay()).toMatchObject({ on: on(-2) });
  });

  it.each([["before its charge day, so no pause held it", -5, () => usual()], ["after it, so the pause still holds it", -1, () => on(-2)]])("was settled %s", async (_, settled, day) => {
    await schedule(on(-2));
    const p = await paid(225_000);
    await change({ issuedAt: `${on(-9)}T12:00:00.000Z` }, { completedAt: `${on(settled)}T16:00:00.000Z` });
    const t = (await repo.getTenant(s.acme.id))!;
    await repo.table.write([repo.tenantOp({ ...t, reopenedAt: `${on(-1)}T12:00:00.000Z`, version: t.version + 1 } as never, { version: t.version })]);
    await reverse(p);
    expect(await autopay()).toMatchObject({ on: day() });
  });

  it("can be reminded of afresh once its charge gave it a new day", async () => {
    await schedule(on(-2));
    await repo.table.write([{ put: { PK: `T#${s.acme.id}`, SK: `REMIND#inv#${inv.id}`, at: "2026-12-29T16:00:00.000Z" }, guard: { create: true } }]);
    await reverse(await paid(225_000));
    expect(await repo.table.get(`T#${s.acme.id}`, `REMIND#inv#${inv.id}`)).toBeUndefined();
  });

  it("turns the charge off when the card has expired, so the 15 days stand", async () => {
    await schedule(on(1));
    const p = await paid(225_000);
    await card(2020);
    await reverse(p);
    expect(await autopay()).toMatchObject({ status: "off" });
    expect((await said())[0]).toContain(`due ${longDay(on(15))}: `);
  });

  it("leaves a charge held over a pause waiting for neon1", async () => {
    await schedule(on(-2), { held: `${on(-2)}T12:00:00.000Z` });
    await reverse(await paid(225_000));
    expect(await autopay()).toMatchObject({ on: on(-2), status: "scheduled" });
    expect((await said())[0]).toContain(`due ${longDay(on(15))}: `);
  });

  it("isn't charged by neon1 without notice after an earlier charge", async () => {
    await schedule(on(-2), { status: "done", tries: 1 });
    await reverse(await paid(225_000));
    const r = await call(OP, "POST", `${path}/invoices/${inv.id}/autopay/charge`, {});
    expect(r.json).toMatchObject({ result: "scheduled", invoice: { fields: { dueDate: usual() } } });
  });

  it("waits while the invoice is being charged", async () => {
    const p = await paid(100_000);
    await schedule(today, { status: "charging", tries: 1, since: new Date().toISOString() });
    expect((await reverse(p)).json.error).toBe("charging");
  });
});


describe("the words in the mail", () => {
  const SUMMARY = (owed: string) => `FLOW-1: $1,200.00 recorded on INV-0007 as received December 4, 2026 was reversed${owed}: Typed $500.00 on INV-0009, due December 9, 2026`;
  const mail = (summary: string) => noticeEmail({ to: "a@example.com", orgName: "Acme", by: "neon1", action: "payment.reversed", summary, projectKey: "FLOW-1", url: "https://example.invalid", important: true } as never);

  it("leads with what is owed again and when, whatever the reason says", () => {
    const m = mail(SUMMARY(", so $1,200.00 is owed again, due December 25, 2026"));
    expect(m.subject).toContain("Payment reversed");
    expect(m.text).toContain("$1,200.00, owed again on INV-0007, due December 25, 2026");
    expect(m.text).toContain("Typed $500.00 on INV-0009");
  });

  it("says so when nothing is owed, or the saved method is charged", () => {
    expect(mail(SUMMARY(". Nothing more is owed for it")).text).toContain("nothing more is owed");
    const m = mail(SUMMARY(", so $1,200.00 is owed again, and $2,000.00 in all is charged to Visa •••• 4242 on December 9, 2026, unless you choose to pay another way"));
    expect(m.text).toContain("and $2,000.00 in all charged to Visa •••• 4242 on December 9, 2026");
    expect(m.text).toContain("choose it on the invoice before December 9, 2026");
  });

  it("tells the accounts-payable address what to pay, and never reads a bank's return as this", () => {
    const f = inv.fields as never, u = (owed: string) => payablesMail(f, { org: "Acme", voided: false, undone: reversalFacts(SUMMARY(owed)), url: "https://example.invalid" });
    expect(u(", so $1,200.00 is owed again, due December 25, 2026")).toMatchObject({ subject: expect.stringContaining("Payment reversed"), text: expect.stringContaining("December 25, 2026") });
    expect(u(", so $1,200.00 is owed again and is charged to Visa •••• 4242 on December 9, 2026, unless you choose to pay another way").text).toContain("nothing to send");
    expect(reversalFacts("FLOW-1: the bank took back $1,200.00 paid on INV-0007. $1,200.00 is owed, due December 25, 2026")).toBeUndefined();
  });

  it("goes to the client and to the accounts-payable address, once each", async () => {
    const ap = "neon1llc.test+ap@gmail.com";
    await call(s.raj.email, "PUT", `/t/${s.acme.id}/billing/details`, { payablesEmail: ap });
    const p = await paid(225_000), send = () => drainOutbox({ cfg, repo, mailer, texter: new MemoryTexter() } as never);
    await send();
    mailer.sent.length = 0;
    await reverse(p);
    await reverse(p);
    await send();
    const got = mailer.sent.filter((m) => m.subject.startsWith("Payment reversed"));
    expect(got.filter((m) => m.to === ap)).toHaveLength(1);
    expect(got.filter((m) => m.to === s.raj.email)).toHaveLength(1);
    for (const m of got) { expect(m.text).toContain(longDay(on(15))); expect(m.text).toContain(WHY); }
  });
});
