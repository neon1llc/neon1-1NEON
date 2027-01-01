// apps/api/src/typed-deposit.test.ts - Invoices neon1 types by hand against an approved price: each counts toward it, so the
// drafted deposit or final can't ask for the same money again, in turn or from two tabs at once. Honest cases still go out.


import { InvoiceFields, finalLines, refundCredit, type Item } from "@1neon/domain";
import { beforeEach, describe, expect, it } from "vitest";
import { DEPOSIT, OP, PRICE, billed, call, change, decision, drafted, estimate, hours, issue, items, meanwhile, now, out, path, price, refused, repo, setup, standing, sum, typed, voids } from "./test/typed-invoice.ts";


beforeEach(setup);


describe("a deposit typed by hand", () => {
  it("stops the drafted one, and says which invoice has it", async () => {
    const mine = await out(await typed("deposit", DEPOSIT));
    await out(await typed("progress", 10_000));
    const why = await refused(drafted);
    expect(why).toContain(String(mine.fields.number));
    expect(why).toContain("$2,250.00 deposit agreed");
    expect(await billed()).toBe(DEPOSIT + 10_000);
  });

  it("is stopped by the drafted one", async () => {
    const mine = await typed("deposit", DEPOSIT);
    await out(drafted);
    await refused(mine);
  });

  it("can't get past it from two tabs at once, whichever is saved first", async () => {
    const mine = await typed("deposit", DEPOSIT);
    const ran = meanwhile(drafted, "issued", () => out(mine));
    await refused(drafted);
    expect(ran()).toBe(true);
    expect(await standing()).toHaveLength(1);
  });

  it("goes out once when Issue is pressed many times over both drafts", async () => {
    const mine = await typed("deposit", DEPOSIT);
    const all = await Promise.all([mine, drafted, mine, drafted, mine, drafted].map((d) => issue(d)));
    expect(all.filter((r) => r.status === 200)).toHaveLength(1);
    expect(await billed()).toBe(DEPOSIT);
  });

  it("goes out once however often two tabs race", async () => {
    for (let n = 0; n < 5; n++) {
      const mine = await typed("deposit", DEPOSIT, { note: `Try ${n}` }), other = await typed("deposit", 200_000 + n);
      const all = await Promise.all([issue(mine), issue(other)]);
      expect(all.map((r) => r.status).sort()).toEqual([200, 409]);
      for (const r of all) if (r.status === 200) expect((await voids(r.json as Item)).status).toBe(200);
    }
  });

  it("counts on the final invoice, so the work comes to its price", async () => {
    await out(await typed("deposit", DEPOSIT));
    expect(sum(finalLines(await decision(), await items()))).toBe(PRICE - DEPOSIT);
    const last = await call(OP, "POST", `${path}/invoices`, { type: "final" });
    await out(last.json);
    expect(await billed()).toBe(PRICE);
    await refused(await typed("progress", 1));
  });

  it("isn't sent twice when the same part was drafted twice", async () => {
    const one = await typed("deposit", 100_000), two = await typed("deposit", 100_000);
    await out(one);
    expect(await issue(two)).toMatchObject({ status: 409, json: { error: "duplicate" } });
  });

  it("can be asked for in parts, and the next suggestion is what is left", async () => {
    const mine = await out(await typed("deposit", 100_000));
    expect(await refused(drafted)).toContain("$1,250.00 of it is left");
    const next = await call(OP, "POST", `${path}/invoices`, { type: "deposit" });
    expect(sum(next.json.fields.lines)).toBe(DEPOSIT - 100_000);
    expect(next.json.fields.lines[1].text).toBe(`Less ${String(mine.fields.number)} for this work`);
    await out(next.json);
    expect(await billed()).toBe(DEPOSIT);
  });

  it("frees the drafted one when it is voided or refunded", async () => {
    const mine = await out(await typed("deposit", DEPOSIT));
    await refused(drafted);
    expect((await voids(mine)).status).toBe(200);
    await out(drafted);
  });

  it("counts a line added beside the suggested one, and keeps a discount beside it", async () => {
    const edit = async (cents: number) => { const r = await call(OP, "PATCH", `${path}/invoices/${drafted.id}`, { version: (await now(drafted.id)).version, lines: [...InvoiceFields.parse(drafted.fields).lines, { text: "By hand", unitCents: cents }] }); expect(r.status).toBe(200); };
    await edit(PRICE);
    await refused(drafted);
    await edit(-25_000);
    await out(drafted);
    expect(sum(finalLines(await decision(), await items()))).toBe(PRICE - DEPOSIT);
  });

  it("leaves sales tax out of the count", async () => {
    const mine = await typed("deposit", 100_000);
    const taxed = await call(OP, "PATCH", `${path}/invoices/${mine.id}`, { version: mine.version, taxCents: 8_000 });
    await out(taxed.json);
    const rest = await call(OP, "POST", `${path}/invoices`, { type: "deposit" });
    const both = await call(OP, "PATCH", `${path}/invoices/${rest.json.id}`, { version: rest.json.version, taxCents: 10_000 });
    await out(both.json);
  });
});


describe("a progress or final invoice typed by hand", () => {
  it("can't take the work past its price", async () => {
    await out(drafted);
    expect(await refused(await typed("final", PRICE))).toContain("$2,250.00 left to bill");
    await out(await typed("final", PRICE - DEPOSIT));
    expect(refundCredit(await decision(), await items())).toBeUndefined();
  });

  it("is held to the price from two tabs too", async () => {
    await out(drafted);
    const one = await typed("progress", 200_000), two = await typed("final", 200_000);
    const ran = meanwhile(one, "issued", () => out(two));
    await refused(one);
    expect(ran()).toBe(true);
  });

  it("leaves purchases, a care plan, and something extra beside the balance alone", async () => {
    await out(drafted);
    const last = await call(OP, "POST", `${path}/invoices`, { type: "final" });
    const more = await call(OP, "PATCH", `${path}/invoices/${last.json.id}`, { version: 1, lines: [...last.json.fields.lines, { text: "Training day", unitCents: 30_000 }] });
    await out(more.json);
    await out(await typed("retainer", 50_000));
    await out(await typed("reimbursement", 5_000));
  });

  it("bills an approved change on a line of its own, once", async () => {
    await out(drafted);
    const extra = await change({ cost: "$400" });
    await out(await typed("final", 0, { lines: [{ text: "Balance", unitCents: PRICE - DEPOSIT }, { text: "Report", unitCents: 40_000 }] }));
    const again = await typed("progress", 0, { lines: [{ text: "Report", unitCents: 40_000, ref: extra.id }] });
    await refused(again);
    await refused(await typed("progress", 40_000));
    expect(refundCredit(await decision(), await items())).toBeUndefined();
    expect(await billed()).toBe(PRICE + 40_000);
  });

  it("asks for an approved change on its own line, never in one lump or for more than it was", async () => {
    await out(drafted);
    const extra = await change({ cost: "$400", amount: 400 });
    expect(await refused(await typed("final", PRICE - DEPOSIT + 40_000))).toContain("start its line with the change's title");
    await refused(await typed("progress", 0, { lines: [{ text: "Report", unitCents: 4_000_000, ref: extra.id }] }));
  });

  it("bills a change whose cost is only words on a line with its title, and nothing else past the price", async () => {
    await change({ cost: "Two or three more hours" });
    await out(drafted);
    const last = await out(await typed("final", 0, { lines: [{ text: "Balance", unitCents: PRICE - DEPOSIT }, { text: "Extra report, 3 hours", unitCents: 30_000 }] }));
    expect(InvoiceFields.parse(last.fields).lines.map((l) => l.ref)).toEqual([(await decision()).id, (await items()).find((i) => i.kind === "change")!.id]);
    await refused(await typed("progress", 10_000));
    expect(refundCredit(await decision(), await items())).toBeUndefined();
  });

  it("doesn't take the balance for a change that shares its words, or that adds no cost", async () => {
    await change({ time: "2 more days" });
    await change({ cost: "No extra cost" });
    await out(drafted);
    await refused(await typed("final", 0, { lines: [{ text: "Extra report, all of it", unitCents: PRICE }] }));
    await change({ cost: "$1,062.50", amount: 1062 });
    await out(await typed("final", 0, { lines: [{ text: "Extra report and the balance", unitCents: PRICE - DEPOSIT }, { text: "Extra report", unitCents: 106_250 }] }));
    expect(finalLines(await decision(), await items())).toEqual([]);
  });

  it.each(["Included", "$0 extra", "At no extra cost", "Zero", "N/A", "No extra cost"])("lets nothing past the price on a change that costs \"%s\"", async (cost) => {
    await change({ cost });
    await out(drafted);
    await refused(await typed("final", 0, { lines: [{ text: "Extra report", unitCents: PRICE }] }));
  });

  it.each(["No more than $400", "Nothing up front, $400 on delivery", "Free setup, then $400", "About 6 hours"])("bills a change that costs \"%s\" on its own line, once", async (cost) => {
    await change({ cost });
    await out(drafted);
    const both = { lines: [{ text: "Balance", unitCents: 100_000 }, { text: "Extra report", unitCents: 40_000 }] };
    const one = await typed("final", 0, both), two = await typed("final", 0, both);
    await out(one);
    expect(await issue(two)).toMatchObject({ status: 409, json: { error: "duplicate" } });
    expect(sum(finalLines(await decision(), await items()))).toBe(PRICE - DEPOSIT - 100_000);
  });

  it("gives a change to the line with its title before one that asks for the same amount", async () => {
    await change({ cost: "$2,250" });
    await out(drafted);
    await out(await typed("final", 0, { lines: [{ text: "Balance", unitCents: PRICE - DEPOSIT }, { text: "Extra report", unitCents: 225_000 }] }));
    expect(finalLines(await decision(), await items())).toEqual([]);
  });

  it("goes by the amount when the cost beside it is another figure", async () => {
    await change({ cost: "40", amount: 4000 });
    await out(await typed("progress", 0, { lines: [{ text: "Extra report", unitCents: 400_000 }] }));
  });

  it("counts what was billed while the price was only words, once it has a number", async () => {
    await call(OP, "DELETE", `${path}/items/${drafted.id}`, { version: drafted.version });
    const terms = { ...((await decision()).fields.terms as object) };
    await price({ cost: "Time and materials" });
    await out(await typed("progress", 200_000));
    await price(terms);
    expect(sum(finalLines(await decision(), await items()))).toBe(PRICE - 200_000);
  });

  it("counts the rest of a suggested balance split by hand", async () => {
    await out(drafted);
    const last = await call(OP, "POST", `${path}/invoices`, { type: "final" });
    const split = await call(OP, "PATCH", `${path}/invoices/${last.json.id}`, { version: 1, lines: [{ ...last.json.fields.lines[0], unitCents: 100_000 }, { text: "Build", unitCents: 125_000 }] });
    await out(split.json);
    expect(finalLines(await decision(), await items())).toEqual([]);
  });

  it("takes an older typed invoice off what is left", async () => {
    await out(drafted);
    const old = await typed("progress", 100_000);
    await repo.table.write([repo.itemOp({ ...old, status: "issued", fields: { ...old.fields, number: "INV-T-1", issuedAt: new Date().toISOString() }, version: 2 }, { version: 1 })]);
    expect(sum(finalLines(await decision(), await items()))).toBe(PRICE - DEPOSIT - 100_000);
  });

  it("never says an older typed invoice is owed back", async () => {
    await out(drafted);
    await out((await call(OP, "POST", `${path}/invoices`, { type: "final" })).json);
    const old = await typed("progress", 50_000);
    await repo.table.write([repo.itemOp({ ...old, status: "issued", fields: { ...old.fields, number: "INV-T-1", issuedAt: new Date().toISOString() }, version: 2 }, { version: 1 })]);
    expect(refundCredit(await decision(), await items())).toBeUndefined();
  });
});


describe("a deposit issued before its lines were named, or before the approval", () => {
  it("still counts toward the deposit and the final", async () => {
    const mine = await typed("deposit", DEPOSIT);
    await repo.table.write([repo.itemOp({ ...mine, status: "issued", fields: { ...mine.fields, number: "INV-T-1", issuedAt: "2020-01-01T00:00:00.000Z" }, version: 2 }, { version: 1 })]);
    await refused(drafted);
    expect(sum(finalLines(await decision(), await items()))).toBe(PRICE - DEPOSIT);
  });
});


describe("a second phase approved while the first is still being billed", () => {
  it("holds a draft to the phase it was made for", async () => {
    await out(drafted);
    const honest = await typed("final", PRICE - DEPOSIT), again = await typed("progress", PRICE - DEPOSIT);
    await new Promise((r) => setTimeout(r, 5));
    const d = await decision(), ts = new Date().toISOString();
    await repo.table.write([repo.itemOp({ ...d, id: "i_phase2", createdAt: ts, version: 1, fields: { ...d.fields, adds: d.id, approvedAt: ts, terms: { ...(d.fields.terms as object), cost: "$1,000 fixed" } } }, { create: true })]);
    await out(honest);
    await refused(again);
  });
});


describe("work on an estimate", () => {
  beforeEach(estimate);

  it("counts a typed deposit, and bills the hours less it", async () => {
    await out(await typed("deposit", 50_000));
    await hours(20);
    const last = await call(OP, "POST", `${path}/invoices`, { type: "final" });
    expect(sum(last.json.fields.lines)).toBe(150_000);
    await out(last.json);
    expect(await billed()).toBe(200_000);
  });

  it("holds a typed invoice to the hours logged, or to the high end when none are", async () => {
    await refused(await typed("final", 800_001));
    await out(await typed("final", 600_000));
    await refused(await typed("progress", 1_000));
    // Nobody logged hours, so nothing says the work came to less, nor do a few logged later
    expect(refundCredit(await decision(), await items())).toBeUndefined();
    await hours(2);
    expect(refundCredit(await decision(), await items())).toBeUndefined();
  });

  it("still refunds a deposit the work came in under, beside a typed progress invoice", async () => {
    await out(await typed("deposit", 50_000));
    await out(await typed("progress", 10_000));
    await hours(1);
    expect(sum(refundCredit(await decision(), await items())!.lines)).toBe(40_000);
  });

  it("suggests no refund while nobody has logged hours", async () => {
    await out(await typed("deposit", 50_000));
    await out(await typed("progress", 600_000));
    expect(refundCredit(await decision(), await items())).toBeUndefined();
  });

  it("refunds what a typed invoice was checked against, once those hours are cut", async () => {
    await hours(10);
    await out(await typed("deposit", 50_000));
    await out(await typed("progress", 50_000));
    const h = await now("i_hours");
    await repo.table.write([repo.itemOp({ ...h, fields: { ...h.fields, hours: 6 }, version: h.version + 1 }, { version: h.version })]);
    expect(sum(refundCredit(await decision(), await items())!.lines)).toBe(40_000);
  });

  it("is refused past the hours logged", async () => {
    await hours(20);
    await refused(await typed("progress", 200_001));
    await out(await typed("progress", 200_000));
  });
});
