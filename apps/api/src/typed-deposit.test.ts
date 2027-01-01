// apps/api/src/typed-deposit.test.ts - Invoices neon1 types by hand against an approved price: each counts toward it, so the
// drafted deposit or final can't ask for the same money again, in turn or from two tabs at once. Honest cases still go out.


import { InvoiceFields, finalLines, invoiceChanges, invoiceTotal, lineCents, refundCredit, type Item } from "@1neon/domain";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { MemoryPayments } from "./payments.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { Repo } from "./store/repo.ts";
import type { WriteOp } from "./store/types.ts";
import { caller } from "./test/api.ts";
import { testTable } from "./test/table.ts";


const OP = "pradeep@neon1.tech";
let repo: Repo;
let app: ReturnType<typeof createApp>;
let s: Awaited<ReturnType<typeof seed>>;
let path: string;
let pid: string;
// 1NEON's own deposit draft, made when the option was approved
let drafted: Item;

const call = caller(() => app);
const items = () => repo.listItems(s.acme.id, pid);
const now = async (id: string) => (await items()).find((i) => i.id === id)!;
const typed = async (type: string, unitCents: number, more: Record<string, unknown> = {}): Promise<Item> => {
  const r = await call(OP, "POST", `${path}/invoices`, { type, lines: [{ text: "By hand", unitCents }], ...more });
  expect(r.status).toBe(201);
  return r.json;
};
const issue = async (d: Item) => call(OP, "POST", `${path}/invoices/${d.id}/issue`, { version: (await now(d.id)).version });
const voids = async (d: Item) => call(OP, "POST", `${path}/invoices/${d.id}/void`, { version: (await now(d.id)).version, reason: "Entered in error" });
const out = async (d: Item) => { const r = await issue(d); expect(r.json.message ?? "").toBe(""); expect(r.status).toBe(200); return r.json as Item; };
const refused = async (d: Item) => { const r = await issue(d); expect(r).toMatchObject({ status: 409, json: { error: "already_billed" } }); return String(r.json.message); };
const decision = async () => (await items()).find((i) => i.kind === "decision")!;
const sum = (lines: Parameters<typeof lineCents>[0][]) => lines.reduce((n, l) => n + lineCents(l), 0);
const standing = async () => (await items()).filter((i) => i.kind === "invoice" && (i.status === "issued" || i.status === "paid"));
const billed = async () => (await standing()).reduce((n, i) => n + sum(InvoiceFields.parse(i.fields).lines), 0);
/** Price the approved work another way, as if it had been approved so */
const price = async (terms: Record<string, unknown>) => {
  const d = await decision();
  await repo.table.write([repo.itemOp({ ...d, fields: { ...d.fields, terms: { ...(d.fields.terms as object), ...terms } }, version: d.version + 1 }, { version: d.version })]);
};
const estimate = () => price({ pricing: "estimate", rateCents: 10_000, hoursLow: 10, hoursHigh: 80, depositPercent: 50 });
const hours = async (n: number) => {
  await new Promise((r) => setTimeout(r, 5));
  const d = await decision();
  await repo.table.write([repo.itemOp({ ...d, id: "i_hours", kind: "time", title: "Build", status: "done", version: 1, createdAt: new Date().toISOString(), fields: { date: "2026-12-01", hours: n } }, { create: true })]);
};
const change = async (fields: Record<string, unknown>) => {
  const made = await call(OP, "POST", `${path}/items`, { kind: "change", title: "Extra report", fields });
  const r = await call(s.raj.email, "POST", `${path}/items/${made.json.id}/approve-change`, { version: made.json.version, initials: "PR" });
  expect(r.status).toBe(200);
  return r.json as Item;
};
/** Runs `other` to its end just before the write that saves `d` with this status */
function meanwhile(d: Item, status: string, other: () => Promise<unknown>) {
  const write = repo.table.write.bind(repo.table);
  let ran = false;
  repo.table.write = async (ops: WriteOp[]) => {
    if (!ran && ops.some((op) => "put" in op && op.put.id === d.id && op.put.status === status)) { ran = true; await other(); }
    return write(ops);
  };
  return () => ran;
}

// FLOW-1's option B: $4,500 fixed, with a $2,250 deposit drafted and not issued
const PRICE = 450_000, DEPOSIT = 225_000;
beforeEach(async () => {
  repo = new Repo(await testTable());
  s = await seed(repo, OP);
  app = createApp({ cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), texter: new MemoryTexter(), storage: new MemoryStorage(), payments: new MemoryPayments() });
  const p = (await repo.listProjects(s.acme.id)).find((x) => x.key === "FLOW-1")!;
  pid = p.id;
  path = `/t/${p.tenantId}/projects/${p.id}`;
  const b = (await items()).find((i) => i.kind === "option" && i.title.startsWith("B."))!;
  expect((await call(s.raj.email, "POST", `${path}/items/${b.id}/approve`, { version: b.version, signature: { typedName: "Priya Raman", consent: true } })).status).toBe(201);
  drafted = (await items()).find((i) => i.kind === "invoice")!;
  expect(invoiceTotal(InvoiceFields.parse(drafted.fields))).toBe(DEPOSIT);
});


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
const older = async (type: string, number: string, lines: Record<string, unknown>[], more: Record<string, unknown> = {}) => {
  await new Promise((r) => setTimeout(r, 5));
  const r = await call(OP, "POST", `${path}/invoices`, { type, lines: lines.map((l) => (Number(l.unitCents) < 0 ? { ...l, off: "billed" } : l)), ...more });
  expect(r.status).toBe(201);
  const fields = { ...r.json.fields, lines: lines.map((l) => ({ qty: 1, ...l })), number, issuedAt: new Date().toISOString() };
  await repo.table.write([repo.itemOp({ ...r.json, status: "issued", fields, version: 2 }, { version: 1 })]);
  return now(r.json.id);
};
const refund = async () => { const r = refundCredit(await decision(), await items()); return r ? sum(r.lines) : 0; };
const left = async () => sum(finalLines(await decision(), await items()));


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
