// apps/api/src/reversals.test.ts - neon1 reverses a payment it recorded by hand: what is owed again and when, who may,
// which payments, and what the charge, reminder, credit, void, calendar, and client's words do afterward.
// Memory store, synthetic data. The invoice is FLOW-1's $2,250 deposit.


import { balanceOf, contractStates, duePartsOn, duesOn, hideMethod, invoiceState, longDay, plusBusinessDays, plusDays, toSendBack, todayIn, type CalEntry, type Item } from "@1neon/domain";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { chargeInvoice, recordCharge } from "./charges.ts";
import { noticeEmail, reversalFacts } from "./emails.ts";
import { payablesMail } from "./lib/payablesmail.ts";
import { drainOutbox } from "./outbox.ts";
import { sweepOverdueInvoices } from "./routes/reminders.ts";
import { MemoryTexter } from "./services.ts";
import { OP, call, cfg, inv, issueDeposit, items, mailer, notice, path, pays, payments, repo, s } from "./test/card-invoice.ts";


let today: string;
const WHY = "The check was returned unpaid";
const on = (n: number) => plusDays(today, n);
const at = (n: number) => new Date(`${on(n)}T16:00:00Z`);
const invoice = async () => (await items()).find((i) => i.id === inv.id)!;
const project = async () => (await repo.getProject(s.acme.id, inv.projectId))!;
const change = async (fields: Record<string, unknown>, more: Partial<Item> = {}) => {
  const i = await invoice();
  await repo.table.write([repo.itemOp({ ...i, ...more, fields: { ...i.fields, ...fields }, version: i.version + 1 }, { version: i.version })]);
};
const pay = (amountCents: number, more: object = {}) => call(OP, "POST", `${path}/invoices/${inv.id}/payments`, { amountCents, method: "check", ref: "1042", receivedAt: today, ...more });
const paid = async (amountCents: number, more: object = {}): Promise<Item> => { const r = await pay(amountCents, more); expect(r.status, JSON.stringify(r.json)).toBe(201); return r.json.payment; };
const reverse = (p: Pick<Item, "id" | "version">, more: object = {}, as = OP) => call(as, "POST", `${path}/invoices/${inv.id}/payments/${p.id}/reverse`, { version: p.version, reason: WHY, ...more });
const said = async (action = "payment.reversed") => (await repo.listAudit(s.acme.id)).filter((e) => e.action === action && e.target === inv.id).map((e) => e.summary);
const parts = async () => duePartsOn(await invoice(), await items());
const owed = async () => balanceOf(await invoice(), await items());

beforeEach(async () => {
  await issueDeposit();
  today = todayIn(s.acme.timeZone);
  await change({ dueDate: on(-10) });
});


describe("reversing a payment", () => {
  it("keeps the payment as it was typed, adds the reversal beside it, and opens the invoice again", async () => {
    const p = await paid(225_000);
    expect((await invoice()).status).toBe("paid");
    const r = await reverse(p);
    expect(r.status, JSON.stringify(r.json)).toBe(200);
    const kept = (await items()).find((i) => i.id === p.id)!;
    expect(kept.fields).toMatchObject({ amountCents: 225_000, method: "check", ref: "1042", receivedAt: today });
    expect(kept.fields.reversals).toEqual([expect.objectContaining({ cents: 225_000, state: "lost", at: today, hand: expect.objectContaining({ note: WHY }) })]);
    expect(await invoice()).toMatchObject({ status: "issued" });
    expect((await invoice()).completedAt).toBeUndefined();
    expect(await owed()).toBe(225_000);
    expect(await said()).toEqual([`FLOW-1: $2,250.00 recorded on ${String(inv.fields.number)} as received ${longDay(today)} was reversed, so $2,250.00 is owed again, due ${longDay(on(15))}: ${WHY}`]);
  });

  it("is due 15 days later, and the unpaid rest keeps its own day", async () => {
    const p = await paid(100_000);
    await reverse(p);
    expect(await parts()).toEqual([{ cents: 125_000, due: on(-10) }, { cents: 100_000, due: on(15), reversed: true }]);
    expect(invoiceState(await invoice(), await items(), today)).toBe("overdue");
  });

  it.each([[14, 15], [15, 15], [16, 16]])("is never due before the invoice's own day (%s days off gives %s)", async (own, due) => {
    await change({ dueDate: on(own) });
    await reverse(await paid(225_000));
    expect((await parts()).map((x) => [x.cents, x.due])).toEqual([[225_000, on(due)]]);
  });

  it("counts what came in since toward the earliest part, to the cent", async () => {
    await reverse(await paid(100_000));
    await paid(124_999, { ref: "1043" });
    expect(await parts()).toEqual([{ cents: 1, due: on(-10) }, { cents: 100_000, due: on(15), reversed: true }]);
    await paid(2, { ref: "1044" });
    expect(await parts()).toEqual([{ cents: 99_999, due: on(15), reversed: true }]);
    await paid(99_999, { ref: "1045" });
    expect((await invoice()).status).toBe("paid");
  });

  it("adds up payments reversed on one day, and keeps days apart otherwise", async () => {
    const a = await paid(50_000), b = await paid(60_000, { ref: "1043" }), c = await paid(70_000, { ref: "1044" });
    await reverse(a); await reverse(b); await reverse(c);
    expect(await parts()).toEqual([{ cents: 45_000, due: on(-10) }, { cents: 180_000, due: on(15), reversed: true }]);
    const was = (await items()).find((i) => i.id === a.id)!;
    await repo.table.write([repo.itemOp({ ...was, fields: { ...was.fields, reversals: [{ ...(was.fields.reversals as object[])[0], at: on(-5) }] }, version: was.version + 1 } as never, { version: was.version })]);
    expect(await parts()).toEqual([{ cents: 45_000, due: on(-10) }, { cents: 50_000, due: on(10), reversed: true }, { cents: 130_000, due: on(15), reversed: true }]);
    // Every list of dates names all three
    const docs = (await call(s.raj.email, "GET", `/t/${s.acme.id}/docs`)).json.invoices.find((x: { id: string }) => x.id === inv.id);
    expect(docs).toMatchObject({ dueDate: on(-10), later: { cents: 50_000, due: on(10) }, stillLater: [{ cents: 130_000, due: on(15) }] });
  });

  it("keeps the disputed part neon1 answered on its own day, beside what was reversed", async () => {
    const act = async (at: string, body: object, as = OP) => expect((await call(as, "POST", `${path}/invoices/${inv.id}/${at}`, { version: (await invoice()).version, ...body })).status).toBe(200);
    const p = await paid(100_000);
    await act("dispute", { cents: 50_000, reason: "Not what we agreed" }, s.raj.email);
    await reverse(p);
    // Only what isn't in dispute is asked for
    expect(await parts()).toEqual([{ cents: 75_000, due: on(-10) }, { cents: 100_000, due: on(15), reversed: true }]);
    await act("dispute/resolve", { note: "The work matches the option." });
    const d = (await invoice()).fields.dispute as { resolved: object };
    await change({ dispute: { ...d, resolved: { ...d.resolved, due: on(3) } } });
    expect(await parts()).toEqual([{ cents: 75_000, due: on(-10) }, { cents: 50_000, due: on(3), answered: true }, { cents: 100_000, due: on(15), reversed: true }]);
  });
});


describe("an invoice that was settled", () => {
  it("has its new day on the invoice itself, so an older release reads it too, and the rest when settled by two payments", async () => {
    const a = await paid(100_000), b = await paid(125_000, { ref: "1043" });
    await reverse(a);
    expect((await invoice()).fields.dueDate).toBe(on(15));
    await reverse(b);
    expect(await parts()).toEqual([{ cents: 225_000, due: on(15), reversed: true }]);
  });

  it("is one part when a part payment is reversed the day a 15-day invoice went out", async () => {
    await change({ dueDate: on(15) });
    await reverse(await paid(100_000));
    expect(await parts()).toEqual([{ cents: 225_000, due: on(15), reversed: true }]);
  });

  it("leaves an open invoice's own day alone", async () => {
    await reverse(await paid(100_000));
    expect((await invoice()).fields.dueDate).toBe(on(-10));
  });

  it("stops a final invoice drafted while the deposit was paid from saying so", async () => {
    const p = await paid(225_000);
    const d = (await call(OP, "POST", `${path}/invoices`, { type: "final" })).json as Item;
    // As the final on an hourly estimate words it (finalLines)
    const line = (d.fields.lines as { text: string }[])[0]!;
    await repo.table.write([repo.itemOp({ ...d, fields: { ...d.fields, lines: [{ ...line, text: `Work, less the deposit on ${String(inv.fields.number)}, paid ${longDay(today)}` }] }, version: d.version + 1 }, { version: d.version })]);
    await reverse(p);
    expect((await call(OP, "POST", `${path}/invoices/${d.id}/issue`, { version: d.version + 1 })).json.error).toBe("deposit_unpaid");
  });
});


describe("who and what", () => {
  it("is neon1's alone", async () => {
    const p = await paid(225_000);
    expect((await reverse(p, {}, s.raj.email)).status).toBe(403);
    expect(await owed()).toBe(0);
  });

  it.each([["", 400], ["  a ", 400], ["abc", 200], ["x".repeat(200), 200], ["x".repeat(201), 400]])("needs a reason of 3 to 200 characters (%j)", async (reason, status) => {
    expect((await reverse(await paid(225_000), { reason })).status).toBe(status);
  });

  it("leaves what Stripe took to Stripe", async () => {
    await pays();
    const p = (await items()).find((i) => i.kind === "payment" && i.fields.invoiceId === inv.id)!;
    expect(await reverse(p)).toMatchObject({ status: 409, json: { error: "not_by_hand" } });
    expect(await owed()).toBe(0);
  });

  it("leaves one Stripe's record was tied to, whatever its reference says", async () => {
    const p = await paid(225_000), was = (await items()).find((i) => i.id === p.id)!;
    await repo.table.write([repo.itemOp({ ...was, fields: { ...was.fields, stripe: { session: "cs_1", intent: "pi_1" } }, version: was.version + 1 }, { version: was.version })]);
    expect((await reverse({ id: p.id, version: was.version + 1 })).json.error).toBe("not_by_hand");
  });

  it("leaves one typed with a Stripe number to Stripe, and one still clearing or refused alone", async () => {
    const p = await paid(225_000, { method: "card", ref: "Stripe pi_77" });
    expect((await reverse(p)).json.error).toBe("not_by_hand");
    for (const status of ["pending", "failed"] as const) {
      const was = (await items()).find((i) => i.id === p.id)!;
      await repo.table.write([repo.itemOp({ ...was, status, fields: { ...was.fields, ref: "1042" }, version: was.version + 1 }, { version: was.version })]);
      expect((await reverse({ id: p.id, version: was.version + 1 })).json.error).toBe("not_by_hand");
    }
  });

  it("finds only a payment on that invoice", async () => {
    const p = await paid(225_000), other = (await items()).find((i) => i.kind === "invoice" && i.id !== inv.id);
    expect((await reverse({ id: "i_none", version: 1 })).status).toBe(404);
    if (other) expect((await call(OP, "POST", `${path}/invoices/${other.id}/payments/${p.id}/reverse`, { version: 1, reason: WHY })).status).toBe(404);
  });
});


describe("pressed twice, or from a stale page", () => {
  it("reverses once when sent again", async () => {
    const p = await paid(225_000);
    await reverse(p);
    expect(await reverse(p)).toMatchObject({ status: 409, json: { error: "already_reversed" } });
    expect(await owed()).toBe(225_000);
    expect(await said()).toHaveLength(1);
  });

  it("reverses once when sent five times at once", async () => {
    const p = await paid(100_000);
    const all = await Promise.all(Array.from({ length: 5 }, () => reverse(p)));
    expect(all.map((r) => r.status).sort()).toEqual([200, 409, 409, 409, 409]);
    expect(await owed()).toBe(225_000);
    expect(await said()).toHaveLength(1);
  });

  it("never loses a payment or a credit saved at the same moment", async () => {
    for (const _ of [1, 2, 3]) {
      await issueDeposit();
      const p = await paid(100_000);
      const [r, more] = await Promise.all([reverse(p), pay(25_000, { ref: "1043" })]);
      const gone = r.status === 200 ? 100_000 : 0, came = more.status === 201 ? 25_000 : 0;
      expect(gone + came).toBeGreaterThan(0);
      expect(await owed()).toBe(225_000 - 100_000 + gone - came);
    }
  });

  it("refuses a page that shows an older copy of the payment", async () => {
    const p = await paid(225_000);
    expect(await reverse({ id: p.id, version: p.version + 1 })).toMatchObject({ status: 409, json: { error: "conflict" } });
  });

  it("doesn't record the same payment again from a form left open, and takes it with its own day or reference", async () => {
    await reverse(await paid(225_000));
    const again = await pay(225_000);
    expect(again).toMatchObject({ status: 409, json: { error: "already_reversed" } });
    await paid(225_000, { ref: "1042, sent again" });
    expect(await owed()).toBe(0);
  });
});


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
