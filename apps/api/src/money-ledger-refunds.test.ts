// apps/api/src/money-ledger-refunds.test.ts - Refunds drafted before the scope changes, credits edited after they are drafted,
// voids, sales tax, and money received outside Stripe. Balances are read as the client reads them.


import { InvoiceFields, Item, balanceOf, creditRoomOn, currentDecision, figuresOn, invoiceState, invoiceTotal, linesLeftOn, payableOn, refundCredit, workAccount } from "@1neon/domain";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { MemoryPayments, MemoryRecords } from "./payments.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const operator = "billing@example.invalid";
const SIGN = { typedName: "Priya Raman", consent: true };
let path: string;
let client: string;
let request: (as: string, method: string, at: string, body?: unknown) => Promise<{ status: number; json: Record<string, unknown> }>;

beforeEach(async () => {
  const repo = new Repo(new MemoryTable());
  const s = await seed(repo, operator);
  client = s.raj.email;
  const app = createApp({
    cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [operator], devAuth: true },
    repo, payments: new MemoryPayments(), records: new MemoryRecords(), directory: new MemoryDirectory(),
    mailer: new MemoryMailer(), texter: new MemoryTexter(), storage: new MemoryStorage(),
  });
  request = async (as, method, at, body) => {
    const r = await app.request(`/1NEON/api/t/${s.acme.id}${at}`, {
      method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: r.status, json: await r.json() as Record<string, unknown> };
  };
  path = `/projects/${String((await request(operator, "POST", "/projects", { name: "Refunds", template: "blank" })).json.id)}`;
});

const read = async (as = client) => Item.array().parse((await request(as, "GET", path)).json.items);
const ask = (body: unknown) => request(operator, "POST", `${path}/invoices`, body);
const post = (at: string, body: unknown, as = operator) => request(as, "POST", `${path}/invoices/${at}`, body);
const ok = (r: { status: number; json: unknown }) => {
  expect(r.status, JSON.stringify(r.json)).toBeLessThan(300);
  return Item.parse(r.json);
};
const draft = async (body: unknown) => ok(await ask(body));
const edit = async (i: Item, body: Record<string, unknown>) => request(operator, "PATCH", `${path}/invoices/${i.id}`, { version: i.version, ...body });
const issue = (i: Item) => post(`${i.id}/issue`, { version: i.version });
const fields = (i: Item) => InvoiceFields.parse(i.fields);
const now = async (i: Item) => (await read(operator)).find((x) => x.id === i.id)!;
const pay = (i: Item, amountCents: number, more: Record<string, unknown> = {}) => post(`${i.id}/payments`, { amountCents, method: "check", ref: "1042", receivedAt: "2026-12-01", ...more });
const owed = async (i: Item) => { const items = await read(); return balanceOf(items.find((x) => x.id === i.id)!, items); };

/** Approve a fixed price, in place of any before it */
async function agree(dollars: number) {
  const o = ok(await request(operator, "POST", `${path}/items`, { kind: "option", title: `$${dollars}`, status: "proposed", fields: { pricing: "fixed", cost: `$${dollars} fixed`, depositPercent: 0 } }));
  await request(operator, "POST", `${path}/proposals`, {});
  const r = await request(client, "POST", `${path}/items/${o.id}/approve`, { version: (await now(o)).version, reason: "Changed the plan", signature: SIGN });
  expect(r.status, JSON.stringify(r.json)).toBe(201);
}
/** The whole price, issued, with 8% sales tax unless told otherwise */
async function billed(dollars: number, taxCents = dollars * 8) {
  await agree(dollars);
  const d = await draft({ type: "final" });
  return ok(await issue(taxCents ? ok(await edit(d, { taxCents })) : d));
}
const refund = (i: Item, lines?: unknown) => ask({ type: "credit", appliesTo: i.id, refund: true, ...(lines ? { lines } : {}) });
const discount = (i: Item, unitCents: number) => draft({ type: "credit", appliesTo: i.id, refund: false, lines: [{ text: "Discount", unitCents }] });


describe("the refund offered after the price drops", () => {
  const offered = async () => {
    const items = await read(operator);
    const back = refundCredit(currentDecision(items).decision!, items);
    return back ? [-invoiceTotal({ type: "credit", lines: back.lines, taxCents: back.taxCents }) - back.taxCents, back.taxCents] : undefined;
  };

  it("takes off what was never paid, with its sales tax", async () => {
    await billed(1000);
    await agree(700);
    expect(await offered()).toEqual([30_000, 2_400]);
  });

  it("takes it off a part-paid invoice too", async () => {
    const invoice = await billed(1000, 0);
    expect((await pay(invoice, 60_000)).status).toBe(201);
    await agree(700);
    expect(await offered()).toEqual([30_000, 0]);
  });

  it("carries the sales tax on a paid invoice", async () => {
    const invoice = await billed(1000);
    expect((await pay(invoice, 108_000)).status).toBe(201);
    await agree(700);
    expect(await offered()).toEqual([30_000, 2_400]);
  });

  it("doesn't count an earlier credit on an unpaid balance as money sent back", async () => {
    const invoice = await billed(1000, 0);
    await agree(700);
    ok(await issue(ok(await refund(invoice))));
    expect((await pay(await now(invoice), 70_000)).status).toBe(201);
    await agree(500);
    expect(await offered()).toEqual([20_000, 0]);
  });
});


describe("a refund drafted before the scope changes again", () => {
  it("doesn't count a hand-typed discount line against the approved work", async () => {
    await agree(1000);
    const draftInvoice = await draft({ type: "final" });
    const invoice = ok(await issue(ok(await edit(draftInvoice, {
      lines: [...fields(draftInvoice).lines, { text: "Unrelated extra", qty: 1, unitCents: 20_000 }],
    }))));
    ok(await issue(await discount(invoice, 20_000)));
    await agree(100);

    const items = await read(operator);
    const back = refundCredit(currentDecision(items).decision!, items)!;
    expect(invoiceTotal({ type: "credit", lines: back.lines, taxCents: back.taxCents })).toBe(-90_000);
  });

  it("counts a discount line explicitly linked to the approved work", async () => {
    const invoice = await billed(1000, 0);
    const decision = currentDecision(await read(operator)).decision!;
    ok(await issue(await draft({
      type: "credit",
      appliesTo: invoice.id,
      lines: [{ text: "Work discount", qty: 1, unitCents: 20_000, ref: decision.id }],
    })));
    await agree(100);

    const items = await read(operator);
    const back = refundCredit(currentDecision(items).decision!, items)!;
    expect(invoiceTotal({ type: "credit", lines: back.lines, taxCents: back.taxCents })).toBe(-80_000);
  });

  it("counts only the work-linked part of a discount with multiple lines", async () => {
    await agree(1000);
    const draftInvoice = await draft({ type: "final" });
    const invoice = ok(await issue(ok(await edit(draftInvoice, {
      lines: [...fields(draftInvoice).lines, { text: "Unrelated extra", qty: 1, unitCents: 20_000 }],
    }))));
    const decision = currentDecision(await read(operator)).decision!;
    ok(await issue(await draft({
      type: "credit",
      appliesTo: invoice.id,
      lines: [
        { text: "Unrelated discount", qty: 1, unitCents: 20_000 },
        { text: "Work discount", qty: 1, unitCents: 10_000, ref: decision.id },
      ],
    })));
    await agree(100);

    const items = await read(operator);
    expect(workAccount(currentDecision(items).decision!, items).discounts).toBe(10_000);
    const back = refundCredit(currentDecision(items).decision!, items)!;
    expect(invoiceTotal({ type: "credit", lines: back.lines, taxCents: back.taxCents })).toBe(-90_000);
  });

  it("can't be issued once the price is back up", async () => {
    const inv = await billed(1000);
    await agree(700);
    const back = ok(await refund(inv));
    expect(invoiceTotal(fields(back))).toBe(-32_400);
    await agree(1000);
    expect((await issue(back)).json.error).toBe("already_given");
    expect(await owed(inv)).toBe(108_000);
  });

  it("can't be issued for more than is still owed back, and a new one gives exactly that", async () => {
    const inv = await billed(1000);
    await agree(700);
    const back = ok(await refund(inv));
    await agree(900);
    expect((await issue(back)).json.error).toBe("already_given");
    await request(operator, "DELETE", `${path}/items/${back.id}?version=${back.version}`);
    ok(await issue(ok(await refund(inv))));
    expect(await owed(inv)).toBe(97_200);
  });

  it("leaves the rest to a second refund when the price falls further", async () => {
    const inv = await billed(1000);
    await agree(700);
    const first = ok(await refund(inv));
    await agree(400);
    const second = ok(await refund(inv));
    expect(invoiceTotal(fields(second))).toBe(-32_400);
    ok(await issue(first));
    ok(await issue(second));
    expect(await owed(inv)).toBe(43_200);
    expect((await refund(inv)).json.error).toBe("no_lines");
  });

  it("bills what was refunded again, with nothing lost, when the price goes back up", async () => {
    const inv = await billed(1000, 0);
    ok(await pay(inv, 100_000).then((r) => ({ status: r.status, json: r.json.invoice })));
    await agree(600);
    ok(await issue(ok(await refund(inv))));
    await agree(1000);
    const again = ok(await issue(await draft({ type: "final" })));
    expect(await owed(again)).toBe(40_000);
  });

  it("comes off the unpaid invoice before a paid one", async () => {
    await agree(1000);
    const lines = [{ text: "Half", unitCents: 50_000, ref: (await read()).find((i) => i.kind === "decision")!.id }];
    const paid = ok(await issue(await draft({ type: "progress", lines })));
    expect((await pay(paid, 50_000)).status).toBe(201);
    const open = ok(await issue(await draft({ type: "final" })));
    await agree(700);
    const items = await read(operator);
    const back = refundCredit(currentDecision(items).decision!, items)!;
    // The one still unpaid is named, so nothing has to be sent back
    expect(back.appliesTo).toBe(open.id);
    ok(await issue(ok(await refund(open))));
    expect([await owed(paid), await owed(open)]).toEqual([0, 20_000]);
    expect((await refund(paid)).json.error).toBe("no_lines");
  });

  it("isn't drafted a second time for what an earlier draft already gives back", async () => {
    const inv = await billed(1000);
    await agree(700);
    ok(await refund(inv));
    expect((await refund(inv)).json.error).toBe("no_lines");
  });
});


describe("a credit draft changed before it's issued", () => {
  it("can't take off more than the invoice's lines, with the rest called tax", async () => {
    const inv = await billed(100);
    const d = await discount(inv, 500);
    const edited = await edit(d, { lines: [{ text: "Discount", unitCents: 10_800 }] });
    expect([edited.status, edited.json.error]).toEqual([400, "invalid"]);
    expect(linesLeftOn(inv, await read(operator))).toBe(9_500);
  });

  it("can be raised to all that is left, with all of the tax", async () => {
    const inv = await billed(100);
    const d = ok(await edit(await discount(inv, 500), { lines: [{ text: "Discount", unitCents: 10_000 }] }));
    expect(fields(d).taxCents).toBe(800);
    ok(await issue(d));
    expect(await owed(inv)).toBe(0);
    expect((await now(inv)).status).toBe("paid");
  });

  it("takes the tax off with the lines when an amount is typed as a negative", async () => {
    const inv = await billed(100);
    ok(await issue(await discount(inv, -1_000)));
    expect(await owed(inv)).toBe(9_720);
  });
});


describe("tax through partial credits", () => {
  it("comes off with its lines, a third at a time, and leaves nothing behind when the last credit takes the rest", async () => {
    const inv = await billed(100, 888);
    for (const cents of [3_333, 3_333, 3_334]) ok(await issue(await discount(inv, cents)));
    const items = await read();
    const credits = items.filter((i) => i.fields.appliesTo === inv.id);
    expect(credits.reduce((n, c) => n + fields(c).taxCents, 0)).toBe(888);
    expect(creditRoomOn(inv, items)).toBe(0);
    expect(await owed(inv)).toBe(0);
  });
});


describe("voiding", () => {
  it("a credit on a part-paid invoice puts the money back on what the client owes, and no more", async () => {
    const inv = await billed(100);
    const c = ok(await issue(await discount(inv, 5_000)));
    expect((await pay(inv, 5_400)).status).toBe(201);
    expect((await now(inv)).status).toBe("paid");
    ok(await post(`${c.id}/void`, { version: (await now(c)).version, reason: "Entered in error" }));
    expect((await now(inv)).status).toBe("issued");
    expect(await owed(inv)).toBe(5_400);
    expect((await pay(inv, 5_401, { ref: "1043" })).json.error).toBe("too_much");
    expect((await pay(inv, 5_400, { ref: "1043" })).status).toBe(201);
    expect(await owed(inv)).toBe(0);
  });

  it("a part-paid invoice is refused, and a draft credit can't outlive a voided one", async () => {
    const inv = await billed(100);
    const c = await discount(inv, 1_000);
    ok(await post(`${inv.id}/void`, { version: (await now(inv)).version, reason: "Entered in error" }));
    expect((await issue(c)).json.error).toBe("not_open");
    const next = ok(await issue(await draft({ type: "final" })));
    expect((await pay(next, 1)).status).toBe(201);
    expect((await post(`${next.id}/void`, { version: (await now(next)).version, reason: "Entered in error" })).json.error).toBe("has_payments");
  });
});


describe("money received outside Stripe", () => {
  it("adds up part by part to the cent, never past what is owed, and the client sees each part", async () => {
    const inv = await billed(100, 1);
    for (const [n, cents] of [3_334, 3_334, 3_332].entries()) expect((await pay(inv, cents, { ref: `Part ${n}` })).status).toBe(201);
    expect((await pay(inv, 2, { ref: "Over" })).json.error).toBe("too_much");
    const items = await read(), mine = items.find((i) => i.id === inv.id)!;
    expect(figuresOn(mine, items)).toEqual({ total: 10_001, held: 0, balance: 1 });
    expect(invoiceState(mine, items, "2026-12-02")).toBe("partly_paid");
    expect((await pay(inv, 1, { ref: "Last" })).status).toBe(201);
    expect((await now(inv)).status).toBe("paid");
    expect((await pay(inv, 1, { ref: "Again" })).json.error).toBe("not_open");
    expect((await read()).filter((i) => i.kind === "payment").reduce((n, i) => n + Number(i.fields.amountCents), 0)).toBe(10_001);
  });

  it("is refused on a draft, a credit, and a void invoice, and from the client", async () => {
    const inv = await billed(100);
    const c = await discount(inv, 1_000);
    expect((await pay(c, 100)).json.error).toBe("not_open");
    expect((await pay(ok(await issue(c)), 100)).json.error).toBe("not_open");
    expect((await post(`${inv.id}/payments`, { amountCents: 100, method: "check", ref: "", receivedAt: "2026-12-01" }, client)).status).toBe(403);
    ok(await post(`${inv.id}/void`, { version: (await now(inv)).version, reason: "Entered in error" }));
    expect((await pay(inv, 100)).json.error).toBe("not_open");
  });

  it("can settle a disputed part, which then can't be credited as if it were still owed", async () => {
    const inv = await billed(100);
    ok(await post(`${inv.id}/dispute`, { version: (await now(inv)).version, cents: 5_000, reason: "Not agreed" }, client));
    expect((await pay(inv, 10_800)).status).toBe(201);
    const cur = await now(inv);
    expect((await post(`${inv.id}/dispute/resolve`, { version: cur.version, note: "Agreed", creditCents: 5_000 })).json.error).toBe("too_much");
    const items = await read();
    expect(payableOn(items.find((i) => i.id === inv.id)!, items)).toBe(0);
    expect(figuresOn(items.find((i) => i.id === inv.id)!, items).held).toBe(0);
  });
});
