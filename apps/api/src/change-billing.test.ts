// apps/api/src/change-billing.test.ts - Approved changes on invoices: billed as they stand, in parts, and after the final. Memory store, synthetic data.


import { InvoiceFields, changeLeft, unbilledChanges, workPrice, type Item } from "@1neon/domain";
import { beforeEach, describe, expect, it } from "vitest";
import { DEPOSIT, OP, PRICE, call, decision, drafted, items, meanwhile, now, older, out, path, issue, s, setup, typed, voids } from "./test/typed-invoice.ts";


beforeEach(setup);


const made = async (title: string, amount: number) => (await call(OP, "POST", `${path}/items`, { kind: "change", title, fields: { amount, cost: `$${amount}` } })).json as Item;
const approve = async (c: Item) => {
  const r = await call(s.raj.email, "POST", `${path}/items/${c.id}/approve-change`, { version: (await now(c.id)).version, initials: "PR" });
  expect(r.status, JSON.stringify(r.json)).toBe(200);
  return r.json as Item;
};
const agreed = async (title: string, amount: number) => approve(await made(title, amount));
const patch = async (c: Item, body: Record<string, unknown>) => {
  const r = await call(OP, "PATCH", `${path}/items/${c.id}`, { version: (await now(c.id)).version, ...body });
  expect(r.status, JSON.stringify(r.json)).toBe(200);
};
const bills = (type: string, lines: Record<string, unknown>[]) => typed(type, 0, { lines });
const balance = { text: "Balance", unitCents: PRICE - DEPOSIT };
const line = (c: Item, unitCents: number) => ({ text: c.title, unitCents, ref: c.id });
const left = async (c: Item) => changeLeft(await now(c.id), await items());
const unbilled = async () => unbilledChanges(await items()).map((c) => c.title);
const no = async (d: Item, error: string) => {
  const r = await issue(d);
  expect(r).toMatchObject({ status: 409, json: { error } });
  return String(r.json.message);
};


describe("a final drafted before a change was approved", () => {
  it("isn't issued; one made since is, with the change or without it", async () => {
    await out(drafted);
    const early = await bills("final", [balance]);
    const extra = await agreed("Spanish form", 900);
    expect(await no(early, "change_since")).toContain('"Spanish form" was approved after this draft was made');
    await out(await bills("final", [balance]));
    expect(await unbilled()).toEqual(["Spanish form"]);
    expect(workPrice(await items())?.final).toBe(PRICE + 90_000);
    await out(await bills("progress", [line(extra, 90_000)]));
    expect(await unbilled()).toEqual([]);
    expect(workPrice(await items())?.final).toBe(PRICE + 90_000);
  });

  it("isn't made newer by an edit to its note", async () => {
    await out(drafted);
    const early = await bills("final", [balance]);
    await agreed("Spanish form", 900);
    expect((await call(OP, "PATCH", `${path}/invoices/${early.id}`, { version: early.version, note: "Thank you" })).status).toBe(200);
    await no(early, "change_since");
  });

  it("is issued when one of its lines bills the change", async () => {
    await out(drafted);
    const extra = await made("Spanish form", 900);
    const early = await bills("final", [balance, { text: "Spanish form", unitCents: 90_000 }]);
    await approve(extra);
    await out(early);
    expect(await left(extra)).toBe(0);
  });
});


describe("part of a change on a progress invoice", () => {
  it("leaves the rest to bill, named, and never more than the whole", async () => {
    await out(drafted);
    const extra = await agreed("Spanish form", 900);
    await out(await bills("progress", [line(extra, 40_000)]));
    expect(await left(extra)).toBe(50_000);
    expect(await unbilled()).toEqual(["Spanish form"]);
    await no(await bills("progress", [line(extra, 60_000)]), "already_billed");
    const final = await out(await bills("final", [balance, { text: "Spanish form, the rest", unitCents: 50_000 }]));
    expect(InvoiceFields.parse(final.fields).lines[1]!.ref).toBe(extra.id);
    expect(await unbilled()).toEqual([]);
    expect(workPrice(await items())?.final).toBe(PRICE + 90_000);
  });

  it("is billed again in full once the invoice that had it is voided", async () => {
    await out(drafted);
    const extra = await agreed("Spanish form", 900);
    const part = await out(await bills("progress", [line(extra, 40_000)]));
    expect((await voids(part)).status).toBe(200);
    expect(await left(extra)).toBe(90_000);
    const final = await out(await bills("final", [balance, line(extra, 90_000)]));
    expect((await voids(final)).status).toBe(200);
    await out(await bills("final", [balance, line(extra, 90_000)]));
    expect(await unbilled()).toEqual([]);
  });
});


describe("what doesn't bill a change", () => {
  it("a care plan or a reimbursement for the same amount", async () => {
    await out(drafted);
    await agreed("Spanish form", 900);
    for (const type of ["retainer", "reimbursement"]) await out(await bills(type, [{ text: "Care plan, January", unitCents: 90_000 }]));
    expect(await unbilled()).toEqual(["Spanish form"]);
  });

  it("but a final from before changes were billed apart settled it, in its price too", async () => {
    await out(drafted);
    await agreed("Spanish form", 900);
    await older("final", "INV-X-02", [{ text: "Balance with the Spanish form", unitCents: PRICE - DEPOSIT + 90_000 }]);
    expect(await unbilled()).toEqual([]);
    expect(workPrice(await items())?.final).toBe(PRICE + 90_000);
    // One approved since isn't in it
    await new Promise((r) => setTimeout(r, 5));
    await agreed("Photo gallery", 400);
    expect(await unbilled()).toEqual(["Photo gallery"]);
    expect(workPrice(await items())?.final).toBe(PRICE + 130_000);
  });
});


describe("a change that no longer stands as it was drafted", () => {
  const named = async () => {
    await out(drafted);
    const extra = await agreed("Spanish form", 900);
    return { extra, draft: await bills("progress", [line(extra, 90_000)]) };
  };

  it("isn't billed once it was dropped, whether its line names it or has its title", async () => {
    const { extra, draft } = await named();
    const byHand = await bills("progress", [{ text: "Spanish form", unitCents: 90_000 }]);
    await patch(extra, { status: "cancelled" });
    expect(await no(draft, "change_not_owed")).toContain("was dropped");
    expect(await no(byHand, "change_not_owed")).toContain("was dropped");
  });

  it("isn't billed while an edit waits for approval, nor for more than it was approved at again", async () => {
    const { extra, draft } = await named();
    await patch(extra, { fields: { amount: 500, cost: "$500" } });
    expect(await no(draft, "change_not_owed")).toContain("hasn't approved");
    await approve(extra);
    await no(draft, "already_billed");
    await out(await bills("progress", [line(extra, 50_000)]));
    expect(await left(extra)).toBe(0);
  });

  it("isn't billed when it is dropped while the invoice is being issued", async () => {
    const { extra, draft } = await named();
    const ran = meanwhile(draft, "issued", () => patch(extra, { status: "cancelled" }));
    await no(draft, "change_not_owed");
    expect(ran()).toBe(true);
    expect((await now(draft.id)).status).toBe("draft");
  });
});


describe("one line for two changes", () => {
  const both = { text: "Spanish form and photo gallery", unitCents: 130_000 };

  it("is refused when drafted and when edited, by its titles or its sum", async () => {
    await out(drafted);
    await agreed("Spanish form", 900);
    await agreed("Photo gallery", 400);
    const post = (lines: unknown[]) => call(OP, "POST", `${path}/invoices`, { type: "final", lines });
    for (const l of [both, { text: "Extras", unitCents: 130_000 }]) expect(await post([balance, l])).toMatchObject({ status: 400, json: { error: "one_change_a_line" } });
    const draft = await bills("final", [balance, { text: "Spanish form", unitCents: 90_000 }, { text: "Photo gallery", unitCents: 40_000 }]);
    expect(await call(OP, "PATCH", `${path}/invoices/${draft.id}`, { version: draft.version, lines: [{ ...balance, qty: 1 }, { ...both, qty: 1 }] })).toMatchObject({ status: 400, json: { error: "one_change_a_line" } });
    await out(draft);
    expect(await unbilled()).toEqual([]);
  });

  const refusedFor = async (...lines: Record<string, unknown>[]) => expect(await call(OP, "POST", `${path}/invoices`, { type: "final", lines: [{ ...balance, ref: (await decision()).id }, ...lines] })).toMatchObject({ status: 400, json: { error: "one_change_a_line" } });

  it("is refused beside one priced in words, for a second half, and when its amount is another change's", async () => {
    await out(drafted);
    const words = (await call(OP, "POST", `${path}/items`, { kind: "change", title: "Translation", fields: { cost: "about $900 to $1,000, by word count" } })).json as Item;
    await approve(words);
    await agreed("Spanish form", 900);
    await agreed("Photo gallery", 1800);
    await refusedFor({ text: "Translation, and photo gallery", unitCents: 270_000 });
    await refusedFor({ text: "Extras", unitCents: 270_000 });
    await refusedFor({ text: "Spanish form, first half", unitCents: 45_000 }, { text: "Second half of the Spanish form", unitCents: 45_000 });
    await refusedFor({ text: "First half of the photo gallery", unitCents: 90_000 });
  });

  it("is refused for the sum of all of them, and for part of one it doesn't start with", async () => {
    await out(drafted);
    for (const [title, amount] of [["Spanish form", 900], ["Photo gallery", 400], ["Blog", 200]] as const) await agreed(title, amount);
    const work = { ...balance, ref: (await decision()).id };
    for (const l of [{ text: "Extras", unitCents: 150_000 }, { text: "First half of the Spanish form", unitCents: 45_000 }]) expect(await call(OP, "POST", `${path}/invoices`, { type: "final", lines: [work, l] })).toMatchObject({ status: 400, json: { error: "one_change_a_line" } });
    // What only some of them come to can be something else
    await bills("final", [work, { text: "On-site training day", unitCents: 60_000 }]);
  });

  it("isn't meant by a line for the work that names them", async () => {
    await out(drafted);
    await agreed("Spanish form", 900);
    await agreed("Photo gallery", 400);
    await out(await bills("progress", [{ text: "Build up to the Spanish form and photo gallery", unitCents: 100_000 }]));
    expect(await unbilled()).toEqual(["Spanish form", "Photo gallery"]);
    await out(await bills("final", [{ text: "Balance, not counting Spanish form and photo gallery", unitCents: PRICE - DEPOSIT - 100_000 }, { text: "Spanish form", unitCents: 90_000 }, { text: "Photo gallery", unitCents: 40_000 }]));
    expect(await unbilled()).toEqual([]);
    expect(workPrice(await items())?.final).toBe(PRICE + 130_000);
  });

  it("is refused at issue when the changes were approved after it was drafted", async () => {
    await out(drafted);
    const one = await made("Spanish form", 900), two = await made("Photo gallery", 400);
    const draft = await bills("progress", [both]);
    await approve(one);
    await approve(two);
    expect(await no(draft, "one_change_a_line")).toContain("Delete this draft");
  });
});
