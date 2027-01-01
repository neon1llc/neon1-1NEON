// apps/api/src/typed-again.test.ts - Invoices typed by hand after something was given back, or from before lines named their work:
// nothing is billed twice, and nothing agreed is lost.


import { InvoiceFields, invoiceChanges, refundCredit, type Item } from "@1neon/domain";
import { beforeEach, describe, expect, it } from "vitest";
import { DEPOSIT, OP, PRICE, billed, call, change, decision, drafted, estimate, hours, issue, items, left, meanwhile, now, older, out, path, refund, refused, repo, setup, sum, typed, voids } from "./test/typed-invoice.ts";


beforeEach(setup);


describe("a refund given and then billed again", () => {
  const given = async () => {
    const first = await out(drafted);
    const credit = await call(OP, "POST", `${path}/invoices`, { type: "credit", appliesTo: first.id, refund: true, lines: [{ text: "Refund on the deposit", unitCents: DEPOSIT, ref: (await decision()).id }] });
    // Nothing is owed back on a fixed price, so the refund is written as an older record holds it
    const c = credit.json as Item;
    await repo.table.write([repo.itemOp({ ...c, status: "issued", fields: { ...c.fields, number: "INV-R-1", issuedAt: new Date().toISOString() }, version: c.version + 1 }, { version: c.version })]);
    await new Promise((r) => setTimeout(r, 5));
    return { credit: await now(c.id), all: await typed("final", PRICE) };
  };

  it("stays once another invoice bills the work, and can be voided before that", async () => {
    const { credit, all } = await given();
    await out(all);
    expect(await voids(credit)).toMatchObject({ status: 409, json: { error: "already_billed" } });
    expect((await voids(all)).status).toBe(200);
    expect((await voids(credit)).status).toBe(200);
    await refused(await typed("final", PRICE));
  });

  it("can't be voided while that invoice is being issued, either way round", async () => {
    const { credit, all } = await given();
    const ran = meanwhile(all, "issued", () => voids(credit));
    await refused(all);
    expect(ran()).toBe(true);
    expect((await now(credit.id)).status).toBe("void");
  });

  it("isn't voided on a read from before that invoice went out", async () => {
    const { credit, all } = await given();
    const ran = meanwhile(credit, "void", () => out(all));
    expect((await voids(credit)).status).toBe(409);
    expect(ran()).toBe(true);
    expect((await now(credit.id)).status).toBe("issued");
  });
});


/** An invoice or credit as an older release left it: issued, with its lines as given */


describe("an older deposit typed by hand", () => {
  const first = () => older("deposit", "INV-T-1", [{ text: "Deposit", unitCents: DEPOSIT }]);

  it("isn't owed back once it was taken off the final by hand", async () => {
    await first();
    await older("final", "INV-T-2", [{ text: "Balance", unitCents: PRICE, ref: (await decision()).id }, { text: "Less deposit", unitCents: -DEPOSIT }]);
    expect(await refund()).toBe(0);
    expect(await left()).toBe(0);
  });

  it("isn't owed back once the full final was discounted by it", async () => {
    await first();
    const all = await older("final", "INV-T-2", [{ text: "Balance", unitCents: PRICE, ref: (await decision()).id }]);
    await older("credit", "INV-T-3", [{ text: "Deposit paid", unitCents: DEPOSIT }], { appliesTo: all.id });
    expect(await refund()).toBe(0);
    expect(await left()).toBe(0);
  });

  it("is still owed back in part when the work comes to less than it and the final that took it off", async () => {
    await first();
    await out((await call(OP, "POST", `${path}/invoices`, { type: "final" })).json);
    expect(await billed()).toBe(PRICE);
    const d = await decision(), smaller = { ...d, id: "i_smaller", version: 1, fields: { ...d.fields, supersedes: [d.id], approvedAt: new Date().toISOString(), terms: { ...(d.fields.terms as object), cost: "$4,000" } } };
    await repo.table.write([repo.itemOp(smaller, { create: true }), repo.itemOp({ ...d, fields: { ...d.fields, supersededBy: smaller.id }, version: d.version + 1 }, { version: d.version })]);
    const r = refundCredit(smaller as never, await items());
    expect(r && sum(r.lines)).toBe(50_000);
  });

  it("is still owed back on an estimate, when its hours are cut after the final took it off", async () => {
    await estimate();
    await first();
    await hours(40);
    await out((await call(OP, "POST", `${path}/invoices`, { type: "final" })).json);
    expect(await billed()).toBe(400_000);
    const h = await now("i_hours");
    await repo.table.write([repo.itemOp({ ...h, fields: { ...h.fields, hours: 30 }, version: h.version + 1 }, { version: h.version })]);
    expect(await refund()).toBe(100_000);
  });

  // Credited in full, it counts for nothing, so the final asks for the whole price
  const backed = async (more: Record<string, unknown> = {}) => {
    const mine = await first();
    const credit = await older("credit", "INV-T-2", [{ text: "Taken back", unitCents: DEPOSIT }], { appliesTo: mine.id, ...more });
    await new Promise((r) => setTimeout(r, 5));
    return { credit, all: (await call(OP, "POST", `${path}/invoices`, { type: "final" })).json as Item };
  };

  it("can't be brought back by voiding its credit once the final billed it again", async () => {
    const { credit, all } = await backed();
    expect(sum(InvoiceFields.parse(all.fields).lines)).toBe(PRICE);
    await out(all);
    expect(await voids(credit)).toMatchObject({ status: 409, json: { error: "already_billed" } });
    expect((await voids(all)).status).toBe(200);
    expect((await voids(credit)).status).toBe(200);
    expect(await left()).toBe(PRICE - DEPOSIT);
  });

  it("can't be brought back that way on an estimate either, when it was refunded", async () => {
    await estimate();
    const mine = await first();
    const credit = await older("credit", "INV-T-2", [{ text: "Refund on the deposit", unitCents: DEPOSIT, ref: (await decision()).id }], { appliesTo: mine.id, goodwill: undefined });
    await hours(40);
    await out((await call(OP, "POST", `${path}/invoices`, { type: "final" })).json);
    expect((await voids(credit)).status).toBe(409);
  });

  it("can't be brought back while that final is being issued", async () => {
    const { credit, all } = await backed();
    const ran = meanwhile(all, "issued", () => voids(credit));
    await refused(all);
    expect(ran()).toBe(true);
    expect((await now(credit.id)).status).toBe("void");
  });

  it("lets a part discount on it be voided, which brings nothing back", async () => {
    const mine = await first();
    const credit = await older("credit", "INV-T-2", [{ text: "Courtesy", unitCents: 10_000 }], { appliesTo: mine.id });
    await out((await call(OP, "POST", `${path}/invoices`, { type: "final" })).json);
    expect((await voids(credit)).status).toBe(200);
  });
});


describe("money off on an invoice typed by hand", () => {
  it("isn't billed back by the next invoice", async () => {
    await out(await typed("deposit", 0, { lines: [{ text: "Deposit", unitCents: DEPOSIT }, { text: "Discount", unitCents: -25_000 }] }));
    expect(await left()).toBe(PRICE - DEPOSIT);
  });

  it("is for the work when it takes off the deposit", async () => {
    await out(drafted);
    await out(await typed("progress", 0, { lines: [{ text: "Work so far", unitCents: 300_000 }, { text: "Less the deposit", unitCents: -DEPOSIT, off: "billed" }] }));
    expect(await left()).toBe(PRICE - 300_000);
    await out(await typed("final", 0, { lines: [{ text: "Full price", unitCents: PRICE }, { text: "Less what you were sent", unitCents: -300_000, off: "billed" }] }));
    expect(await billed()).toBe(PRICE);
    expect(await refund()).toBe(0);
  });
});


describe("checks found on the recheck", () => {
  it("says what is owed back on an estimate beside one typed progress invoice", async () => {
    await estimate();
    await hours(20);
    await out(await typed("progress", 50_000));
    await out((await call(OP, "POST", `${path}/invoices`, { type: "final" })).json);
    expect(await billed()).toBe(200_000);
    const h = await now("i_hours");
    await repo.table.write([repo.itemOp({ ...h, fields: { ...h.fields, hours: 15 }, version: h.version + 1 }, { version: h.version })]);
    expect(await refund()).toBe(50_000);
  });

  it("bills a change at its whole-dollar amount or at its cost with cents, and no more", async () => {
    const c = await change({ cost: "$1,062.50", amount: 1063 });
    await refused(await typed("progress", 0, { lines: [{ text: "Extra report", unitCents: 106_301, ref: c.id }] }));
    const d = await typed("progress", 0, { lines: [{ text: "Extra report", unitCents: 106_300, ref: c.id }] });
    await out(d);
    expect((await voids(d)).status).toBe(200);
    await out(await typed("progress", 106_250));
    expect(await left()).toBe(PRICE);
  });

  it("guards every refund it counts, however many there are", async () => {
    const first = await out(drafted), ref = (await decision()).id;
    let last: Item | undefined;
    for (let n = 1; n <= 25; n++) last = await older("credit", `INV-R-${n}`, [{ text: "Refund on the deposit", unitCents: DEPOSIT / 25, ref }], { appliesTo: first.id, refund: true });
    const all = await typed("final", PRICE);
    const ran = meanwhile(all, "issued", () => voids(last!));
    await refused(all);
    expect(ran()).toBe(true);
  });
});


describe("a line that takes money off once something was billed", () => {
  const by = (lines: Record<string, unknown>[], type = "progress") => call(OP, "POST", `${path}/invoices`, { type, lines });
  const out3 = async (type: string, ...lines: Record<string, unknown>[]) => { const r = await by(lines, type); expect(r.json.message ?? "").toBe(""); return out(r.json); };
  const billedBefore = async () => { await out(await typed("deposit", 100_000)); await out(await typed("progress", 50_000)); };

  it("has to say what it is, when it is drafted, edited, and issued", async () => {
    const early = await typed("progress", 0, { lines: [{ text: "Work", unitCents: 90_000 }, { text: "Less payment", unitCents: -10_000 }] });
    await out(await typed("deposit", 100_000));
    expect(await by([{ text: "Work", unitCents: 90_000 }, { text: "Less payment", unitCents: -10_000 }])).toMatchObject({ status: 400, json: { error: "say_what_is_off" } });
    expect(await issue(early)).toMatchObject({ status: 409, json: { error: "say_what_is_off" } });
    const edit = (off?: string) => call(OP, "PATCH", `${path}/invoices/${early.id}`, { version: early.version, lines: [{ text: "Work", unitCents: 90_000 }, { text: "Less payment", unitCents: -10_000, off }] });
    expect((await edit()).status).toBe(400);
    expect((await edit("discount")).status).toBe(200);
    await out(early);
  });

  it.each(["Less payment received", "Less down payment", "Less retainer", "Credit for upfront payment", "Discount"])("counts toward the work when it takes off earlier billing, whatever it says: %s", async (text) => {
    await billedBefore();
    await out3("progress", { text: "Work so far", unitCents: 200_000 }, { text, unitCents: -100_000, off: "billed" });
    expect(await left()).toBe(200_000);
  });

  it.each(["Waived deposit fee", "Reduction for prompt deposit", "Credit for the billed-hours mistake"])("isn't billed back when it is a discount, whatever it says: %s", async (text) => {
    await billedBefore();
    await out3("progress", { text: "Work so far", unitCents: 200_000 }, { text, unitCents: -10_000, off: "discount" });
    expect(await left()).toBe(100_000);
  });

  it("counts beside a line that still names the work", async () => {
    await billedBefore();
    const ref = (await decision()).id;
    await out3("progress", { text: "Work so far", unitCents: 300_000, ref }, { text: "Less the deposit", unitCents: -100_000, off: "billed" });
    expect(await left()).toBe(100_000);
    await out3("final", { text: "Full price", unitCents: PRICE, ref }, { text: "Less what was sent", unitCents: -350_000, off: "billed" }, { text: "Travel", unitCents: 5_000 });
    expect(await left()).toBe(0);
    expect(await refund()).toBe(0);
  });

  it("isn't left short when the deposit it takes off is voided before it is issued", async () => {
    const deposit = await out(drafted);
    const final = (await by([{ text: "Full price", unitCents: PRICE, ref: (await decision()).id }, { text: "Less the deposit", unitCents: -DEPOSIT, off: "billed" }], "final")).json as Item;
    expect((await voids(deposit)).status).toBe(200);
    expect(await issue(final)).toMatchObject({ status: 409, json: { error: "under_billed" } });
  });

  it("is the only line that says what it takes off", async () => {
    expect((await by([{ text: "Deposit", unitCents: DEPOSIT, off: "discount" }], "deposit")).status).toBe(400);
    expect((await by([{ text: "Deposit", unitCents: DEPOSIT }], "deposit")).status).toBe(201);
  });

  it("has a changed choice on record", () => {
    const f = (off: "discount" | "billed") => InvoiceFields.parse({ type: "progress", lines: [{ text: "Work", unitCents: 90_000 }, { text: "Less payment", unitCents: -10_000, off }] });
    expect(invoiceChanges(f("discount"), f("discount"))).toEqual([]);
    expect(invoiceChanges(f("discount"), f("billed"))).toEqual(['line "Less payment" -$100.00 (a discount) → -$100.00 (takes off earlier billing)']);
  });

  it("lets a line that names the work be a discount", async () => {
    await out(drafted);
    await out3("progress", { text: "Work so far", unitCents: 100_000 }, { text: "Discount", unitCents: -10_000, off: "discount", ref: (await decision()).id });
    expect(await left()).toBe(PRICE - DEPOSIT - 100_000);
  });

  it("never lets a discount make room for more work than is left", async () => {
    await out(drafted);
    await refused((await by([{ text: "Full price", unitCents: PRICE }, { text: "Discount", unitCents: -DEPOSIT, off: "discount" }])).json);
  });

  it("leaves the balance alone when it is off an approved change", async () => {
    await change({ cost: "$400", amount: 400 });
    await out(drafted);
    await out3("progress", { text: "Extra report", unitCents: 40_000 }, { text: "Discount", unitCents: -5_000, off: "discount" });
    expect(await left()).toBe(PRICE - DEPOSIT);
  });

  it("stays a discount on a deposit issued before the approval", async () => {
    const d = await decision();
    await call(OP, "DELETE", `${path}/items/${drafted.id}`, { version: drafted.version });
    await repo.table.write([repo.itemOp({ ...d, kind: "milestone", version: d.version + 1 }, { version: d.version })]);
    await out3("deposit", { text: "Deposit", unitCents: DEPOSIT }, { text: "Discount", unitCents: -25_000 });
    await repo.table.write([repo.itemOp({ ...d, fields: { ...d.fields, approvedAt: new Date().toISOString() }, version: d.version + 2 }, { version: d.version + 1 })]);
    expect(await left()).toBe(PRICE - DEPOSIT);
  });
});


describe("found on the second recheck", () => {
  it("lets each phase ask for the same deposit in the same words", async () => {
    const d = await decision();
    await call(OP, "DELETE", `${path}/items/${drafted.id}`, { version: drafted.version });
    await out(await typed("deposit", 50_000));
    await new Promise((r) => setTimeout(r, 5));
    await repo.table.write([repo.itemOp({ ...d, id: "i_phase2", version: 1, fields: { ...d.fields, adds: d.id, approvedAt: new Date().toISOString() } }, { create: true })]);
    await out(await typed("deposit", 50_000, { decisionId: "i_phase2" }));
    expect(await issue(await typed("deposit", 50_000, { decisionId: "i_phase2" }))).toMatchObject({ status: 409, json: { error: "duplicate" } });
  });

  it("owes back a deposit that a typed final took off, when an estimate's hours are cut", async () => {
    await estimate();
    await older("deposit", "INV-T-1", [{ text: "Deposit", unitCents: DEPOSIT }]);
    await hours(40);
    await out(await typed("final", 0, { lines: [{ text: "40 hours", unitCents: 400_000 }, { text: "Less the deposit", unitCents: -DEPOSIT, off: "billed" }] }));
    const h = await now("i_hours");
    await repo.table.write([repo.itemOp({ ...h, fields: { ...h.fields, hours: 30 }, version: h.version + 1 }, { version: h.version })]);
    expect(await refund()).toBe(100_000);
  });

  it("lets a change credited in full be asked for again in the same words", async () => {
    await change({ cost: "$400", amount: 400 });
    const first = await out(await typed("final", 0, { lines: [{ text: "Extra report", unitCents: 40_000 }] }));
    const credit = await call(OP, "POST", `${path}/invoices`, { type: "credit", appliesTo: first.id, refund: false, lines: [{ text: "Taken back", unitCents: 40_000 }] });
    const again = await typed("final", 0, { lines: [{ text: "Extra report", unitCents: 40_000 }] });
    expect((await issue(again)).status).toBe(409);
    await out(credit.json);
    await out(again);
  });

  it("bills a change that costs part of an hour", async () => {
    await change({ cost: "0.5 hours more" });
    await out(drafted);
    await out(await typed("final", 0, { lines: [{ text: "Balance", unitCents: PRICE - DEPOSIT }, { text: "Extra report", unitCents: 5_000 }] }));
  });

  it("keeps a refund once a suggested progress invoice billed an estimate's hours again", async () => {
    await estimate();
    const first = await out(await typed("deposit", 50_000));
    const credit = await older("credit", "INV-T-2", [{ text: "Refund on the deposit", unitCents: 50_000, ref: (await decision()).id }], { appliesTo: first.id, refund: true });
    await hours(20);
    const part = await out((await call(OP, "POST", `${path}/invoices`, { type: "progress" })).json);
    expect(await voids(credit)).toMatchObject({ status: 409, json: { error: "already_billed" } });
    expect((await voids(part)).status).toBe(200);
    expect((await voids(credit)).status).toBe(200);
  });

  it("lets a refund on a suggested deposit be voided while an estimate has no hours", async () => {
    await estimate();
    const first = await out(await typed("deposit", 0, { lines: undefined }));
    const credit = await older("credit", "INV-T-2", [{ text: "Refund on the deposit", unitCents: 10_000, ref: (await decision()).id }], { appliesTo: first.id, refund: true });
    await out(await typed("progress", 5_000));
    expect((await voids(credit)).status).toBe(200);
  });
});
