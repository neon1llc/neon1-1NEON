// apps/api/src/money-edges.test.ts - Money at its edges: a payment that lands on a void invoice, a bank taking back a
// payment after part of it was already sent back, and the day a payment is dated. Memory store, synthetic data.


import { AUTOPAY_TEXT, InvoiceFields, balanceOf, plusDays, sha256Hex, todayIn, type Item } from "@1neon/domain";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sweepAutopay } from "./charges.ts";
import { readEvent } from "./payments.ts";
import { sweepMissedPayments } from "./settle.ts";
import { OP, call, cfg, dispute, inv, issueDeposit, items, mailer, notice, path, payments, pays, repo, s } from "./test/card-invoice.ts";


const invoice = async () => (await items()).find((i) => i.id === inv.id)!;
const paid = async () => (await items()).filter((i) => i.kind === "payment" && i.fields.invoiceId === inv.id);


beforeEach(issueDeposit);
afterEach(() => vi.useRealTimers());


describe("a payment that lands on a void invoice", () => {
  it("is recorded, never called paid in full, and neon1 is told to give it back", async () => {
    const it0 = await invoice();
    // The page stayed open at Stripe while the invoice was voided
    expect((await call(s.raj.email, "POST", `${path}/invoices/${inv.id}/pay`, {})).status).toBe(200);
    await repo.table.write([repo.itemOp({ ...it0, status: "void", version: it0.version + 1 }, { version: it0.version })]);
    const page = payments.sessions.at(-1)!;
    expect(await notice("checkout.session.completed", { object: "checkout.session", id: page.id, amount_total: page.amountCents, payment_status: "paid", payment_intent: "pi_1", payment_method_types: ["card"], metadata: page.metadata })).toBe(200);
    expect(await paid()).toMatchObject([{ status: "done", fields: { amountCents: 225_000 } }]);
    expect((await invoice()).status).toBe("void");
    const said = (await repo.listAudit(s.acme.id)).find((a) => a.action === "payment.received")!;
    expect(said.summary).not.toMatch(/paid in full/);
    expect(said.summary).toMatch(/void/);
    expect(mailer.sent.filter((m) => m.to.includes(OP) && /void/i.test(m.subject))).toHaveLength(1);
  });
});


describe("a bank taking back a payment after part of it was sent back", () => {
  it("leaves the client owing what they were sent as well as what the invoice still asks", async () => {
    expect(await pays()).toBe(200);
    // A $400 credit on the paid invoice, and its money recorded as sent back by check
    const draft = (await call(OP, "POST", `${path}/invoices`, { type: "credit", appliesTo: inv.id, lines: [{ text: "Goodwill", unitCents: -40_000 }] })).json as Item;
    expect(draft.id, JSON.stringify(draft)).toBeTruthy();
    expect((await call(OP, "POST", `${path}/invoices/${draft.id}/issue`, { version: draft.version })).status).toBe(200);
    const credit = (await items()).find((i) => i.id === draft.id)!;
    expect((await call(OP, "POST", `${path}/invoices/${credit.id}/sent`, { version: credit.version, method: "check", ref: "88", sentOn: "2026-12-03" })).status).toBe(200);
    expect(balanceOf(await invoice(), await items())).toBe(0);
    // The bank takes the whole $2,250 back
    expect(await notice("charge.dispute.updated", { object: "dispute", id: "du_1", payment_intent: "pi_1", amount: 225_000, status: "lost", reason: "fraudulent" })).toBe(200);
    // Nothing is paid now, and $400 went out by check: the invoice's $1,850 and the $400 are both owed
    expect(balanceOf(await invoice(), await items())).toBe(225_000);
  });
});


describe("voiding a credit that had settled an invoice", () => {
  it("gives the invoice its terms again from today, and a reminder of its own", async () => {
    const draft = (await call(OP, "POST", `${path}/invoices`, { type: "credit", appliesTo: inv.id, lines: [{ text: "Goodwill", unitCents: -225_000 }] })).json as Item;
    expect((await call(OP, "POST", `${path}/invoices/${draft.id}/issue`, { version: draft.version })).status).toBe(200);
    const settled = await invoice();
    expect(settled.status).toBe("paid");
    // Its old date is long gone, and its one overdue reminder went out back then
    await repo.table.write([repo.itemOp({ ...settled, fields: { ...settled.fields, dueDate: "2026-01-05" }, version: settled.version + 1 }, { version: settled.version })]);
    const reminded = { PK: `T#${s.acme.id}`, SK: `REMIND#inv#${inv.id}` };
    await repo.table.write([{ put: reminded, guard: { always: true } }]);
    const credit = (await items()).find((i) => i.id === draft.id)!;
    expect((await call(OP, "POST", `${path}/invoices/${credit.id}/void`, { version: credit.version, reason: "Given by mistake" })).status).toBe(200);
    const open = await invoice();
    expect(open.status).toBe("issued");
    expect(open.fields.dueDate).toBe(plusDays(todayIn(s.acme.timeZone), Number(open.fields.termsDays) || 15));
    expect(await repo.table.get(reminded.PK, reminded.SK)).toBeUndefined();
  });
});


describe("what neon1 paid for a purchase", () => {
  const purchase = (as: string, fields: object) => call(as, "POST", `${path}/items`, { kind: "purchase", title: "Label printer", fields });
  const edit = (as: string, i: Item, fields: object) => call(as, "PATCH", `${path}/items/${i.id}`, { version: i.version, fields });

  it("is typed by neon1 alone, since the client is billed at that cost", async () => {
    expect((await purchase(s.raj.email, { buyer: "neon1", actual: "$1" })).json.error).toBe("neon1_only");
    const made = (await purchase(OP, { buyer: "neon1", actual: "$189.99" })).json as Item;
    expect((await edit(s.raj.email, made, { actual: "$1" })).json.error).toBe("neon1_only");
    // Everything else on it stays theirs to change
    const why = await edit(s.raj.email, made, { why: "For the packing table" });
    expect(why.json.fields).toMatchObject({ actual: "$189.99", why: "For the packing table" });
  });

  it("stays owed once neon1 has bought it, whoever the client names as the buyer", async () => {
    const made = (await purchase(OP, { buyer: "neon1", actual: "$189.99" })).json as Item;
    expect((await edit(s.raj.email, made, { buyer: "client" })).json.error).toBe("neon1_only");
    // Bought before its cost is in: the client can't set it back to change who bought it
    const early = (await purchase(OP, { buyer: "neon1", estimate: "$90" })).json as Item;
    const got: Item = { ...early, status: "bought", fields: { ...early.fields, agreed: { by: s.raj.id, name: "Priya Raman", initials: "PR", at: new Date().toISOString() } }, version: early.version + 1 };
    await repo.table.write([repo.itemOp(got, { version: early.version })]);
    expect((await call(s.raj.email, "PATCH", `${path}/items/${got.id}`, { version: got.version, status: "open" })).json.error).toBe("neon1_only");
    // Before it's bought, who buys is still open
    const open = (await purchase(OP, { buyer: "neon1", estimate: "$200" })).json as Item;
    expect((await edit(s.raj.email, open, { buyer: "client" })).json.fields.buyer).toBe("client");
  });

  it("doesn't start from what the client typed while they were the buyer", async () => {
    const made = (await purchase(s.raj.email, { buyer: "client", actual: "$1" })).json as Item;
    const taken = await edit(s.raj.email, made, { buyer: "neon1" });
    expect(taken.json.fields.buyer).toBe("neon1");
    expect(taken.json.fields.actual ?? "").toBe("");
  });
});


describe("the day a payment from Stripe is dated", () => {
  it("is the organization's day, not the UTC day", async () => {
    // 9 PM on December 31 in New York is already January 1 in UTC
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2027-01-01T02:00:00Z") });
    expect((await repo.getTenant(s.acme.id))!.timeZone ?? "America/New_York").toBe("America/New_York");
    expect(await pays()).toBe(200);
    expect((await paid()).map((p) => p.fields.receivedAt)).toEqual(["2026-12-31"]);
    expect(InvoiceFields.parse((await invoice()).fields).number).toBeTruthy();
  });

  it("is the day it was paid there, when its notice was lost and Stripe's list is read later", async () => {
    expect((await call(s.raj.email, "POST", `${path}/invoices/${inv.id}/pay`, {})).status).toBe(200);
    const page = payments.sessions.at(-1)!;
    payments.used.add(page.id);
    // Paid at 9 PM on December 31 in New York; the list is read the next morning
    const paidAt = Date.parse("2027-01-01T02:00:00Z") / 1000;
    const event = { id: "evt_lost", type: "checkout.session.completed", data: { object: { object: "checkout.session", id: page.id, amount_total: page.amountCents, payment_status: "paid", payment_intent: "pi_1", payment_method_types: ["card"], metadata: page.metadata } } };
    payments.heard = [{ ...readEvent(JSON.stringify(event)), created: paidAt, paidAt }];
    const k = { repo, cfg, d: { repo, cfg, payments, mailer } } as unknown as Parameters<typeof sweepMissedPayments>[0];
    expect(await sweepMissedPayments(k, new Date("2027-01-01T14:00:00Z"))).toMatchObject({ recorded: 1 });
    expect((await paid()).map((p) => p.fields.receivedAt)).toEqual(["2026-12-31"]);
  });
});


describe("an organization being reset", () => {
  it("is charged nothing until the reset is finished", async () => {
    // A saved card, then an invoice issued with its automatic charge scheduled
    await call(s.raj.email, "POST", `/t/${s.acme.id}/billing/method/setup`, { hash: await sha256Hex(AUTOPAY_TEXT), consent: true });
    const setup = payments.setups.at(-1)!.id;
    payments.complete(setup);
    expect((await call(s.raj.email, "POST", `/t/${s.acme.id}/billing/method/confirm`, { saved: setup })).status).toBe(200);
    const draft = (await call(OP, "POST", `${path}/invoices`, { type: "final", lines: [{ text: "Migration", unitCents: 120_000 }] })).json as Item;
    expect((await call(OP, "POST", `${path}/invoices/${draft.id}/issue`, { version: draft.version })).status).toBe(200);
    const on = InvoiceFields.parse((await items()).find((i) => i.id === draft.id)!.fields).autopay!.on;
    const k = { repo, cfg, d: { repo, cfg, payments, mailer } } as unknown as Parameters<typeof sweepAutopay>[0];
    const sweep = async () => sweepAutopay(k, new Date(`${on}T15:00:00Z`), { only: (await repo.getTenant(s.acme.id))! });
    const t = (await repo.getTenant(s.acme.id))!;
    await repo.saveTenant({ ...t, resetting: "20261230T000000Z", version: t.version + 1 } as typeof t, t.version);
    await sweep();
    expect(payments.charges.filter((c) => !c.hold)).toHaveLength(0);
    // Once the reset is over, the charge goes ahead
    const held = (await repo.getTenant(s.acme.id))!;
    await repo.saveTenant({ ...held, resetting: undefined, version: held.version + 1 } as typeof held, held.version);
    await sweep();
    expect(payments.charges.filter((c) => !c.hold)).toHaveLength(1);
  });
});
