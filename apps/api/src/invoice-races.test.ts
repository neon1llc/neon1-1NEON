// apps/api/src/invoice-races.test.ts - Two things reaching one invoice at the same moment: a payment, a credit, another
// credit, or a void. Each test lets the second finish inside the first, between what the first read and what it writes.
// Whoever writes last must work from what the other left, so money is never counted twice and a paid invoice never stays open.


import { InvoiceFields, balanceOf, invoiceTotal, plusDays, todayIn, type Item } from "@1neon/domain";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { chargeInvoice } from "./charges.ts";
import { DemoPayments, MemoryPayments } from "./payments.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";
import { ConflictError, type WriteOp } from "./store/types.ts";
import { caller } from "./test/api.ts";


const OP = "pradeep@neon1.tech";
let repo: Repo;
let app: ReturnType<typeof createApp>;
let s: Awaited<ReturnType<typeof seed>>;
let payments: MemoryPayments;
let path: string;
let inv: Item;

const call = caller(() => app);

const project = async () => (await repo.listProjects(s.acme.id)).find((x) => x.key === "FLOW-1")!;
const items = async () => repo.listItems(s.acme.id, (await project()).id);
const now = async (id = inv.id) => (await items()).find((i) => i.id === id)!;
const credits = async () => (await items()).filter((i) => i.fields.type === "credit" && i.status === "issued");
const paidIn = async () => (await items()).filter((i) => i.kind === "payment" && i.status === "done").reduce((n, i) => n + Number(i.fields.amountCents), 0);

const check = (amountCents: number, ref = "Check 1") => call(OP, "POST", `${path}/invoices/${inv.id}/payments`, { amountCents, method: "check", ref, receivedAt: "2026-12-01" });
const draftCredit = async (unitCents: number): Promise<Item> => {
  const r = await call(OP, "POST", `${path}/invoices`, { type: "credit", appliesTo: inv.id, lines: [{ text: "Goodwill", unitCents }] });
  expect(r.status).toBe(201);
  return r.json;
};
const issue = (d: Item) => call(OP, "POST", `${path}/invoices/${d.id}/issue`, { version: d.version });
const voids = (x: Item) => call(OP, "POST", `${path}/invoices/${x.id}/void`, { version: x.version, reason: "Entered in error" });

// The client opens Stripe's page for the invoice, and leaves it open
const page = async (as = s.raj.email) => { expect((await call(as, "POST", `${path}/invoices/${inv.id}/pay`, {})).status).toBe(200); return payments.sessions.at(-1)!.id; };
// Another page still open, as an earlier version left them
const extra = async () => (await payments.checkout({ ...payments.sessions.at(-1)! })).id;

/** Runs `other` to its end just before the first write that `is` picks out */
function meanwhile(is: (rows: Record<string, unknown>[]) => boolean, other: () => Promise<unknown>) {
  const write = repo.table.write.bind(repo.table);
  let ran = false;
  repo.table.write = async (ops: WriteOp[]) => {
    if (!ran && is(ops.flatMap((op) => ("put" in op ? [op.put] : [])))) { ran = true; await other(); }
    return write(ops);
  };
  return () => ran;
}
const isPayment = (rows: Record<string, unknown>[]) => rows.some((r) => r.kind === "payment");
const holds = (d: Item, status: string) => (rows: Record<string, unknown>[]) => rows.some((r) => r.id === d.id && r.status === status);

// FLOW-1's $2,250 deposit, issued
beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  payments = new MemoryPayments();
  app = createApp({ cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), texter: new MemoryTexter(), storage: new MemoryStorage(), payments });
  const p = await project();
  path = `/t/${p.tenantId}/projects/${p.id}`;
  const b = (await items()).find((i) => i.kind === "option" && i.title.startsWith("B."))!;
  expect((await call(s.raj.email, "POST", `${path}/items/${b.id}/approve`, { version: b.version, signature: { typedName: "Priya Raman", consent: true } })).status).toBe(201);
  const r = await issue((await items()).find((i) => i.kind === "invoice")!);
  expect(r.status).toBe(200);
  inv = r.json;
});


describe("a part payment and a credit on one invoice at the same moment", () => {
  it("refuses the credit that didn't see the payment, and settles the invoice when it's issued again", async () => {
    const credit = await draftCredit(50_000);
    const ran = meanwhile(holds(credit, "issued"), async () => expect((await check(175_000)).status).toBe(201));
    expect((await issue(credit)).status).toBe(409);
    expect(ran()).toBe(true);
    expect(await credits()).toEqual([]);
    expect((await issue(credit)).status).toBe(200);
    expect(await now()).toMatchObject({ status: "paid" });
  });

  it("refuses the payment that didn't see the credit, and settles the invoice when it's recorded again", async () => {
    const credit = await draftCredit(50_000);
    const ran = meanwhile(isPayment, async () => expect((await issue(credit)).status).toBe(200));
    expect((await check(175_000)).status).toBe(409);
    expect(ran()).toBe(true);
    expect(await paidIn()).toBe(0);
    expect((await check(175_000)).status).toBe(201);
    expect(await now()).toMatchObject({ status: "paid" });
  });

  it("never records a payment for more than the credit left owing", async () => {
    const credit = await draftCredit(50_000);
    meanwhile(isPayment, () => issue(credit));
    expect((await check(200_000)).status).toBe(409);
    expect(await check(200_000)).toMatchObject({ status: 400, json: { error: "too_much" } });
    expect(await paidIn()).toBe(0);
  });
});


describe("two credits on one invoice at the same moment", () => {
  it("never take off more than the invoice, or share a number", async () => {
    const one = await draftCredit(100_000), two = await draftCredit(100_000);
    const ran = meanwhile(holds(one, "issued"), async () => expect((await issue(two)).status).toBe(200));
    // The second to be saved is worked out again from what the first left
    expect((await issue(one)).status).toBe(200);
    expect(ran()).toBe(true);
    expect(new Set((await credits()).map((i) => i.fields.number)).size).toBe(2);
    expect(balanceOf(await now(), await items())).toBe(25_000);
  });

  it("refuses the second when the first left too little to credit", async () => {
    const one = await draftCredit(100_000), two = await draftCredit(100_000);
    // Both are drafted while there is room; a third is issued for most of what is left
    const big = await repo.getItem(s.acme.id, inv.projectId, two.id);
    await repo.table.write([repo.itemOp({ ...big!, fields: { ...big!.fields, lines: [{ text: "Goodwill", qty: 1, unitCents: -200_000 }] }, version: big!.version + 1 }, { version: big!.version })]);
    meanwhile(holds(one, "issued"), async () => expect((await issue(await now(two.id))).status).toBe(200));
    expect(await issue(one)).toMatchObject({ status: 409, json: { error: "over_credit" } });
    expect(balanceOf(await now(), await items())).toBe(25_000);
  });
});


describe("two invoices issued in one project at the same moment", () => {
  const draftInvoice = async (unitCents: number): Promise<Item> => {
    const r = await call(OP, "POST", `${path}/invoices`, { type: "progress", lines: [{ text: "Design", unitCents }] });
    expect(r.status).toBe(201);
    return r.json;
  };
  const numbers = async () => (await items()).filter((i) => i.kind === "invoice" && i.fields.number).map((i) => String(i.fields.number)).sort();

  it("take a number each, without either being refused", async () => {
    const one = await draftInvoice(10_000), two = await draftInvoice(20_000);
    const ran = meanwhile(holds(one, "issued"), async () => expect((await issue(two)).status).toBe(200));
    expect((await issue(one)).status).toBe(200);
    expect(ran()).toBe(true);
    expect((await numbers()).map((n) => n.slice(-3))).toEqual(["-01", "-02", "-03"]);
  });

  it("never bill the same hours twice, together, one after the other, or after a draft's note changed", async () => {
    const b = (await items()).find((i) => i.kind === "decision")!;
    await repo.table.write([repo.itemOp({ ...b, fields: { ...b.fields, terms: { ...(b.fields.terms as object), pricing: "estimate", rateCents: 10_000, hoursLow: 10, hoursHigh: 80 } }, version: b.version + 1 }, { version: b.version })]);
    await repo.table.write([repo.itemOp({ ...b, id: "i_hours", kind: "time", title: "Build", status: "done", version: 1, createdAt: new Date(Date.now() - 1000).toISOString(), fields: { date: "2026-12-01", hours: 40 } }, { create: true })]);
    const suggested = async () => { const r = await call(OP, "POST", `${path}/invoices`, { type: "progress" }); expect(r.status).toBe(201); return r.json as Item; };
    const one = await suggested(), two = await suggested(), three = await suggested(), typed = await draftInvoice(5_000);
    const travel = await call(OP, "POST", `${path}/invoices`, { type: "reimbursement", lines: [{ text: "Travel", unitCents: 5_000 }] });
    const ran = meanwhile(holds(one, "issued"), async () => expect((await issue(two)).status).toBe(200));
    expect(await issue(one)).toMatchObject({ status: 409, json: { error: "already_billed" } });
    expect(ran()).toBe(true);
    const noted = await call(OP, "PATCH", `${path}/invoices/${three.id}`, { version: three.version, note: "Thank you" });
    expect(noted.status).toBe(200);
    expect(await issue(noted.json)).toMatchObject({ status: 409, json: { error: "already_billed" } });
    // Nor on a line typed by hand
    expect(await issue(typed)).toMatchObject({ status: 409, json: { error: "already_billed" } });
    // One for something else is no reason to refuse, either way round
    expect((await issue(travel.json)).status).toBe(200);
    expect(await numbers()).toHaveLength(3);
  });

  it("never ask for more than a fixed price, across a deposit and a final, or bill again what was credited", async () => {
    const suggested = async (type: string) => { const r = await call(OP, "POST", `${path}/invoices`, { type }); expect(r.status).toBe(201); return r.json as Item; };
    const early = await suggested("progress"), last = await suggested("final");
    expect((await issue(last)).status).toBe(200);
    expect(await issue(early)).toMatchObject({ status: 409, json: { error: "already_billed" } });
    // Credited in full, it still isn't billed again
    const total = balanceOf(await now(last.id), []);
    const credit = await call(OP, "POST", `${path}/invoices`, { type: "credit", appliesTo: last.id, lines: [{ text: "Billed too soon", unitCents: total }] });
    expect(credit.status).toBe(201);
    expect((await issue(credit.json)).status).toBe(200);
    expect(await issue(early)).toMatchObject({ status: 409, json: { error: "already_billed" } });
  });

  it("take a credit off the invoice that replaces the voided one it was on", async () => {
    const suggested = async () => (await call(OP, "POST", `${path}/invoices`, { type: "progress" })).json as Item;
    const total = (it: Item) => invoiceTotal(InvoiceFields.parse(it.fields));
    const stale = await suggested();
    const before = total(await now());
    const credit = await call(OP, "POST", `${path}/invoices`, { type: "credit", appliesTo: inv.id, lines: [{ text: "Agreed", unitCents: 25_000 }] });
    expect((await issue(credit.json)).status).toBe(200);
    expect((await voids(await now())).status).toBe(200);
    // A draft from before the credit, or typed without it, is refused
    expect((await issue(stale)).status).toBe(409);
    const fresh = await suggested();
    expect(total(fresh)).toBe(total(stale) + before - 25_000);
    const issued = await issue(fresh);
    expect(issued.json).toMatchObject({ status: "issued" });
    // Passed on once: nothing is left to bill on that work
    expect((await call(OP, "POST", `${path}/invoices`, { type: "progress" })).json.error).toBe("no_lines");
  });

  it("never bill too little because an earlier invoice was voided after the draft was made", async () => {
    const suggested = async () => { const r = await call(OP, "POST", `${path}/invoices`, { type: "progress" }); expect(r.status).toBe(201); return r.json as Item; };
    const total = (it: Item) => invoiceTotal(InvoiceFields.parse(it.fields));
    const early = await suggested();
    // The void is told apart by time, and both can otherwise land in one millisecond
    await new Promise((r) => setTimeout(r, 5));
    expect((await voids(await now())).status).toBe(200);
    expect(await issue(early)).toMatchObject({ status: 409, json: { error: "under_billed" } });
    const fresh = await suggested();
    expect(total(fresh)).toBe(total(early) + 225_000);
    expect((await issue(fresh)).status).toBe(200);
  });

  it("issue a draft whose voided invoice was replaced by one for as much", async () => {
    const lines = (inv.fields.lines as { text: string; unitCents: number; ref?: string }[]);
    const early = (await call(OP, "POST", `${path}/invoices`, { type: "progress" })).json as Item;
    expect((await voids(await now())).status).toBe(200);
    const instead = await call(OP, "POST", `${path}/invoices`, { type: "progress", lines });
    expect(instead.status).toBe(201);
    expect((await issue(instead.json)).status).toBe(200);
    expect((await issue(early)).status).toBe(200);
  });

  // The draft reads the records, the void lands, and only then is the draft stamped: by the clock it was made after the void
  it("never bill too little when the void lands while the draft is being made", async () => {
    const list = repo.listItems.bind(repo);
    let ran = false;
    repo.listItems = async (...a: Parameters<typeof list>) => {
      const read = await list(...a);
      if (!ran) { ran = true; expect((await voids(await now())).status).toBe(200); await new Promise((r) => setTimeout(r, 5)); }
      return read;
    };
    const made = await call(OP, "POST", `${path}/invoices`, { type: "progress" });
    repo.listItems = list;
    expect(made.status).toBe(201);
    expect(Date.parse(made.json.createdAt)).toBeGreaterThan(Date.parse(String(((await now()).fields.voided as { at: string }).at)));
    expect(await issue(made.json)).toMatchObject({ status: 409, json: { error: "under_billed" } });
    // The one made in its place asks for all of it
    const fresh = (await call(OP, "POST", `${path}/invoices`, { type: "progress" })).json as Item;
    expect(invoiceTotal(InvoiceFields.parse(fresh.fields))).toBe(invoiceTotal(InvoiceFields.parse(made.json.fields)) + 225_000);
    expect((await issue(fresh)).status).toBe(200);
  });

  // The New invoice form works its lines out in the browser, and sends them when Save is pressed
  it("never bill too little when the void lands while the New invoice form is open", async () => {
    const lines = (await call(OP, "POST", `${path}/invoices`, { type: "progress" })).json.fields.lines as object[];
    expect((await voids(await now())).status).toBe(200);
    const made = await call(OP, "POST", `${path}/invoices`, { type: "progress", lines, sawIssued: [inv.id, "i_unknown"] });
    expect(made.status).toBe(201);
    expect(made.json.fields.sawIssued).toEqual([inv.id]);
    expect(await issue(made.json)).toMatchObject({ status: 409, json: { error: "under_billed" } });
  });

  it("never bill too little when a draft's lines were changed to take off an invoice that was then voided", async () => {
    const ref = (inv.fields.lines as { ref: string }[])[0]!.ref;
    const early = (await call(OP, "POST", `${path}/invoices`, { type: "progress" })).json as Item;
    const part = (await issue((await call(OP, "POST", `${path}/invoices`, { type: "progress", lines: [{ text: "Part", unitCents: 100_000, ref }] })).json)).json as Item;
    const less = [{ ...(early.fields.lines as { unitCents: number }[])[0]!, unitCents: (early.fields.lines as { unitCents: number }[])[0]!.unitCents - 100_000 }];
    const edited = await call(OP, "PATCH", `${path}/invoices/${early.id}`, { version: early.version, lines: less });
    expect(edited.status).toBe(200);
    expect(edited.json.fields.sawIssued).toEqual([inv.id, part.id]);
    expect((await voids(part)).status).toBe(200);
    expect(await issue(edited.json)).toMatchObject({ status: 409, json: { error: "under_billed" } });
  });

  it.each([["saved from a form opened before the void", false], ["whose lines were changed afterwards", true]])("issue a draft for part of the work %s, once the voided invoice was replaced by one for as much", async (_which, edit) => {
    const whole = inv.fields.lines as { text: string; unitCents: number; ref: string }[];
    const part = [{ ...whole[0]!, qty: 1, unitCents: 10_000 }];
    const early = edit ? (await call(OP, "POST", `${path}/invoices`, { type: "progress", lines: part })).json as Item : undefined;
    expect((await voids(await now())).status).toBe(200);
    await new Promise((r) => setTimeout(r, 5));
    const instead = await issue((await call(OP, "POST", `${path}/invoices`, { type: "progress", lines: whole })).json);
    expect(instead.status).toBe(200);
    const draft = early
      ? await call(OP, "PATCH", `${path}/invoices/${early.id}`, { version: early.version, lines: [{ ...part[0]!, unitCents: 20_000 }] })
      : await call(OP, "POST", `${path}/invoices`, { type: "progress", lines: part, sawIssued: [inv.id] });
    expect(draft.json.fields.sawIssued).toEqual([inv.id, instead.json.id]);
    expect((await issue(draft.json)).status).toBe(200);
  });

  it("never bill too little because an earlier replacement is counted against a later void", async () => {
    const whole = inv.fields.lines as { text: string; unitCents: number; ref: string }[];
    const made = async (unitCents: number) => { const r = await issue((await call(OP, "POST", `${path}/invoices`, { type: "progress", lines: [{ ...whole[0]!, qty: 1, unitCents }] })).json); expect(r.status).toBe(200); return r.json as Item; };
    const tick = () => new Promise((r) => setTimeout(r, 5));
    const small = await made(50_000);
    expect((await voids(await now())).status).toBe(200);
    await tick();
    // In place of the voided one, and for more
    await made(275_000);
    await tick();
    // A form opened before the first void asks for exactly what is left
    const left = (await call(OP, "POST", `${path}/invoices`, { type: "progress" })).json.fields.lines as object[];
    const draft = await call(OP, "POST", `${path}/invoices`, { type: "progress", lines: left, sawIssued: [inv.id, small.id] });
    expect((await voids(small)).status).toBe(200);
    expect(await issue(draft.json)).toMatchObject({ status: 409, json: { error: "under_billed" } });
  });

  it("never bill too little on the final drafted at handover when the void lands as it is drafted", async () => {
    const p = await project();
    const list = repo.listItems.bind(repo);
    let ran = false;
    repo.listItems = async (...a: Parameters<typeof list>) => {
      const read = await list(...a);
      if (!ran) { ran = true; expect((await voids(await now())).status).toBe(200); await new Promise((r) => setTimeout(r, 5)); }
      return read;
    };
    const handed = await call(OP, "POST", `${path}/handover`, { version: p.version, note: "Done, over to you" });
    repo.listItems = list;
    expect(handed.status).toBeLessThan(300);
    const final = (await items()).find((i) => i.kind === "invoice" && i.status === "draft" && i.fields.type === "final")!;
    expect(final.fields.sawIssued).toEqual([inv.id]);
    expect(await issue(final)).toMatchObject({ status: 409, json: { error: "under_billed" } });
  });

  it.each([["in the same instant as", 0], ["a second before, by another server's clock,", -1_000], ["four seconds after", 4_000]])("issue a draft for part of the work made after a void, stamped %s the void", async (_when, after) => {
    expect((await voids(await now())).status).toBe(200);
    const at = Date.parse(String(((await now()).fields.voided as { at: string }).at));
    // The voided invoice had stood for an hour
    const gone = await now();
    await repo.table.write([repo.itemOp({ ...gone, fields: { ...gone.fields, issuedAt: new Date(at - 3_600_000).toISOString() }, version: gone.version + 1 }, { version: gone.version })]);
    // The draft read the void, and asks for less than is left on purpose
    const part = (await call(OP, "POST", `${path}/invoices`, { type: "progress", lines: [{ ...(inv.fields.lines as { text: string; ref: string }[])[0]!, qty: 1, unitCents: 10_000 }] })).json as Item;
    expect(part.fields.lines).toMatchObject([{ ref: expect.any(String) }]);
    await repo.table.write([repo.itemOp({ ...part, createdAt: new Date(at + after).toISOString(), version: part.version + 1 }, { version: part.version })]);
    expect((await issue(await now(part.id))).status).toBe(200);
  });

  it("go by the clock for a draft from before drafts recorded what they read", async () => {
    const early = (await call(OP, "POST", `${path}/invoices`, { type: "progress" })).json as Item;
    const { sawIssued: _, ...fields } = early.fields;
    await repo.table.write([repo.itemOp({ ...early, fields, version: early.version + 1 }, { version: early.version })]);
    await new Promise((r) => setTimeout(r, 5));
    expect((await voids(await now())).status).toBe(200);
    expect(await issue(await now(early.id))).toMatchObject({ status: 409, json: { error: "under_billed" } });
  });

  it("hand back the first draft when its request is sent again after a void, and refuse to issue it", async () => {
    const ask = { type: "progress", requestId: "3f0c2c1e-6c55-4c06-9d0b-0d6f6c7f2a11" };
    const first = await call(OP, "POST", `${path}/invoices`, ask);
    expect((await voids(await now())).status).toBe(200);
    const again = await call(OP, "POST", `${path}/invoices`, ask);
    expect(again.json.id).toBe(first.json.id);
    expect(await issue(again.json)).toMatchObject({ status: 409, json: { error: "under_billed" } });
    // The void sent again changes nothing
    expect((await voids(inv)).status).toBe(409);
    expect((await now()).version).toBe(inv.version + 1);
  });

  it("keep no list of what a draft read on the issued invoice", async () => {
    const part = await draftInvoice(10_000);
    expect(part.fields.sawIssued).toEqual([inv.id]);
    expect((await issue(part)).json.fields.sawIssued).toBeUndefined();
  });

  it("issue one draft once when it's sent twice", async () => {
    const one = await draftInvoice(10_000);
    meanwhile(holds(one, "issued"), async () => expect((await issue(one)).status).toBe(200));
    expect((await issue(one)).status).toBe(409);
    expect(await numbers()).toHaveLength(2);
  });
});


describe("a void at the same moment", () => {
  it("doesn't void an invoice a part payment just reached", async () => {
    meanwhile(holds(inv, "void"), async () => expect((await check(50_000)).status).toBe(201));
    expect((await voids(inv)).status).toBe(409);
    expect(await voids(await now())).toMatchObject({ status: 409, json: { error: "has_payments" } });
  });

  it("records no payment on an invoice voided as the check was being entered", async () => {
    const ran = meanwhile(isPayment, async () => expect((await voids(await now())).status).toBe(200));
    expect((await check(50_000)).status).toBe(409);
    expect(ran()).toBe(true);
    expect(await paidIn()).toBe(0);
    expect(await now()).toMatchObject({ status: "void" });
    expect((await check(50_000)).status).toBe(409);
    expect(await paidIn()).toBe(0);
  });

  it("leaves the invoice owing when its credit is voided as the rest is paid", async () => {
    const credit = (await issue(await draftCredit(50_000))).json as Item;
    meanwhile(isPayment, async () => expect((await voids(credit)).status).toBe(200));
    expect((await check(175_000)).status).toBe(409);
    expect((await check(175_000)).status).toBe(201);
    expect(await now()).toMatchObject({ status: "issued" });
    expect(balanceOf(await now(), await items())).toBe(50_000);
  });
});


describe("a payment Stripe already took", () => {
  const hook = async () => {
    const { body, header } = await payments.sign({ id: "evt_1", type: "checkout.session.completed", data: { object: { object: "checkout.session", id: "cs_1", payment_status: "paid", amount_total: 175_000, payment_intent: "pi_1", payment_method_types: ["card"], metadata: { tenantId: s.acme.id, projectId: inv.projectId, invoiceId: inv.id } } } });
    return (await app.request("/1NEON/api/billing/stripe", { method: "POST", headers: { "stripe-signature": header }, body })).status;
  };

  it("is recorded in the same event when a credit reaches the invoice first", async () => {
    const credit = await draftCredit(50_000);
    const ran = meanwhile(isPayment, async () => expect((await issue(credit)).status).toBe(200));
    expect(await hook()).toBe(200);
    expect(ran()).toBe(true);
    expect(await paidIn()).toBe(175_000);
    expect(await now()).toMatchObject({ status: "paid" });
  });

  it("is refused to Stripe, never dropped, when it can't be recorded, and recorded once when Stripe sends it again", async () => {
    const write = repo.table.write.bind(repo.table);
    repo.table.write = async (ops) => { if (isPayment(ops.flatMap((op) => ("put" in op ? [op.put] : [])))) throw new ConflictError(undefined); return write(ops); };
    expect(await hook()).toBeGreaterThanOrEqual(400);
    repo.table.write = write;
    expect([await hook(), await hook()]).toEqual([200, 200]);
    expect(await paidIn()).toBe(175_000);
  });
});


/** The deposit, due to be charged to a saved card today */
async function charge() {
  const t = (await repo.getTenant(s.acme.id))!;
  const saved = { ...t, payMethod: { customer: "cus_x", id: "pm_x", kind: "card" as const, brand: "visa", last4: "4242", by: s.raj.id, name: "Priya Raman", email: s.raj.email, at: new Date().toISOString(), edition: "1.0", hash: "0".repeat(64) } };
  // The charge rereads the organization before taking money, so the method has to be saved
  await repo.saveTenant({ ...saved, version: t.version + 1 }, t.version);
  const it = await now();
  await repo.table.write([repo.itemOp({ ...it, fields: { ...it.fields, dueDate: "2026-12-01", autopay: { on: "2026-12-01", method: "Visa •••• 4242", pm: "pm_x", status: "scheduled", tries: 0 } }, version: it.version + 1 }, { version: it.version })]);
  return chargeInvoice({ repo, d: { payments }, cfg: { operatorEmails: [OP] } } as never, saved, await project(), inv.id, "2026-12-01");
}
/** The hourly pass, over a try that is past waiting for */
async function again(day = "2026-12-01") {
  const t = (await repo.getTenant(s.acme.id))!;
  const saved = { ...t, payMethod: { customer: "cus_x", id: "pm_x", kind: "card" as const, brand: "visa", last4: "4242", by: s.raj.id, name: "Priya Raman", email: s.raj.email, at: new Date().toISOString(), edition: "1.0", hash: "0".repeat(64) } };
  return chargeInvoice({ repo, d: { payments }, cfg: { operatorEmails: [OP] } } as never, saved, await project(), inv.id, day, { stale: new Date().toISOString() });
}
/** Moves the running try's start back past CHARGE_MINUTES */
async function earlier() {
  const it = await now();
  await repo.table.write([repo.itemOp({ ...it, fields: { ...it.fields, autopay: { ...(it.fields.autopay as object), since: new Date(Date.now() - 11 * 60_000).toISOString() } }, version: it.version + 1 }, { version: it.version })]);
}
/** Stripe's event for a charge that went through, or for a hold (or a charge) it refused with `code` */
async function intent(id: string, amount: number, code?: string, hold = true) {
  const { body, header } = await payments.sign({ id: `evt_${id}`, type: code ? "payment_intent.payment_failed" : "payment_intent.succeeded", data: { object: { object: "payment_intent", id, status: code ? "requires_payment_method" : "succeeded", amount, payment_method_types: ["card"], ...(code ? { last_payment_error: { code } } : {}), metadata: { autopay: "1", ...(code && hold ? { hold: "1" } : {}), tenantId: s.acme.id, projectId: inv.projectId, invoiceId: inv.id } } } });
  return (await app.request("/1NEON/api/billing/stripe", { method: "POST", headers: { "stripe-signature": header }, body })).status;
}
/** A payment made on Stripe's page, which nothing here can hold back; a bank transfer that hasn't arrived yet otherwise */
async function checkout(amount: number, arrived = true) {
  const { body, header } = await payments.sign({ id: "evt_1", type: "checkout.session.completed", data: { object: { object: "checkout.session", id: "cs_1", payment_status: arrived ? "paid" : "unpaid", amount_total: amount, payment_intent: "pi_1", payment_method_types: [arrived ? "card" : "us_bank_account"], metadata: { tenantId: s.acme.id, projectId: inv.projectId, invoiceId: inv.id } } } });
  return (await app.request("/1NEON/api/billing/stripe", { method: "POST", headers: { "stripe-signature": header }, body })).status;
}

describe("while a saved card is being charged", () => {
  it("refuses a check, a void, a credit, and another payment, so the client pays once", async () => {
    const credit = await draftCredit(50_000);
    const real = payments.charge.bind(payments);
    const tried: unknown[] = [];
    payments.charge = async (r) => {
      for (const x of [await check(100_000), await voids(await now()), await issue(credit), await call(s.raj.email, "POST", `${path}/invoices/${inv.id}/pay`, {})]) tried.push([x.status, x.json.error]);
      return real(r);
    };
    expect(await charge()).toBe("charged");
    expect(tried).toEqual(Array(4).fill([409, "charging"]));
    expect(await paidIn()).toBe(225_000);
    expect(await credits()).toEqual([]);
    expect(await now()).toMatchObject({ status: "paid" });
  });

  it("refuses to answer a dispute with a credit, and takes the answer once the charge is through", async () => {
    const d = await call(s.raj.email, "POST", `${path}/invoices/${inv.id}/dispute`, { version: (await now()).version, cents: 25_000, reason: "Not what we agreed" });
    expect(d.status).toBe(200);
    const answer = async () => call(OP, "POST", `${path}/invoices/${inv.id}/dispute/resolve`, { version: (await now()).version, note: "Agreed", creditCents: 25_000 });
    const real = payments.charge.bind(payments);
    let during = 0;
    payments.charge = async (r) => { during = (await answer()).status; return real(r); };
    expect(await charge()).toBe("charged");
    expect([during, await paidIn()]).toEqual([409, 200_000]);
    expect((await answer()).status).toBe(200);
    expect(await now()).toMatchObject({ status: "paid" });
  });

  const moved = (rows: Record<string, unknown>[]) => asked && rows.some((r) => r.id === inv.id && ((r.fields as Item["fields"]).autopay as { status?: string } | undefined)?.status === "scheduled");
  let asked = false;
  beforeEach(() => { asked = false; });

  it("keeps why a card was refused when a payment arrives from Stripe's page meanwhile, and tries again later", async () => {
    payments.charge = async () => { asked = true; return { status: "failed", code: "card_declined" }; };
    const ran = meanwhile(moved, async () => expect(await checkout(100_000)).toBe(200));
    expect(await charge()).toBe("failed");
    expect(ran()).toBe(true);
    expect((await now()).fields.autopay).toMatchObject({ status: "scheduled", tries: 1, last: { reason: expect.any(String) } });
    expect(await paidIn()).toBe(100_000);
  });

  it("opens the invoice again when a charge never answers, and asks Stripe again under the same key", async () => {
    const keys: string[] = [];
    const real = payments.charge.bind(payments);
    payments.charge = async (r) => { keys.push(r.key); if (keys.length === 1) throw new Error("no answer"); return real(r); };
    expect(await charge()).toBe("error");
    expect((await check(100_000)).status).toBe(409);
    await earlier();
    // With all of it disputed there is nothing to ask for, and the answer isn't held up
    const d = await call(s.raj.email, "POST", `${path}/invoices/${inv.id}/dispute`, { version: (await now()).version, cents: 225_000, reason: "Not what we agreed" });
    expect(d.status).toBe(200);
    expect(await again()).toBe("waiting");
    expect((await call(OP, "POST", `${path}/invoices/${inv.id}/dispute/resolve`, { version: (await now()).version, note: "Agreed in part", creditCents: 25_000 })).status).toBe(200);
    // Its day passed during the dispute, so the answer gives it a new one with the usual notice, and it is charged then
    const today = todayIn(s.acme.timeZone);
    expect(await again(today)).toBe("skipped");
    expect(keys).toHaveLength(1);
    expect(await again(plusDays(today, 10))).toBe("charged");
    expect(keys[1]).toBe(keys[0]);
    expect(await paidIn()).toBe(200_000);
    expect(await now()).toMatchObject({ status: "paid" });
  });

  it("counts money Stripe took when only its answer was lost, and takes no check meanwhile", async () => {
    payments.charge = async () => { throw new Error("no answer"); };
    expect(await charge()).toBe("error");
    expect((await check(225_000)).status).toBe(409);
    expect(await intent("pi_lost", 225_000)).toBe(200);
    expect(await paidIn()).toBe(225_000);
    expect(await now()).toMatchObject({ status: "paid", fields: { autopay: { status: "done" } } });
  });

  it("lets the client pay another way once a charge that never answered is past waiting for", async () => {
    payments.charge = async () => { throw new Error("no answer"); };
    expect(await charge()).toBe("error");
    const off = () => call(s.raj.email, "POST", `${path}/invoices/${inv.id}/autopay/off`, {});
    expect(await off()).toMatchObject({ status: 409, json: { error: "charging" } });
    await earlier();
    expect(await off()).toMatchObject({ status: 200, json: { fields: { autopay: { status: "off" } } } });
    expect(await again()).toBe("skipped");
  });

  it("doesn't hold the invoice when Stripe refuses the request, and asks afresh after the balance changed", async () => {
    // As Stripe does: the same key with another amount is refused
    const asked = new Map<string, number>();
    const real = payments.charge.bind(payments);
    payments.charge = async (r) => {
      const was = asked.get(r.key);
      asked.set(r.key, was ?? r.amountCents);
      if (was === undefined && asked.size === 1) throw new Error("no answer");
      if (was !== undefined && was !== r.amountCents) throw Object.assign(new Error("idempotency"), { status: 400 });
      return real(r);
    };
    expect(await charge()).toBe("error");
    await earlier();
    expect((await check(100_000)).status).toBe(201);
    expect(await again()).toBe("error");
    expect((await check(25_000, "Check 2")).status).toBe(201);
    expect(await again()).toBe("charged");
    expect(await paidIn()).toBe(225_000);
  });

  it("finds a charge whose answer and event were both lost, instead of charging again", async () => {
    const real = payments.charge.bind(payments);
    payments.charge = async (r) => { await real(r); throw new Error("no answer"); };
    expect(await charge()).toBe("error");
    await earlier();
    // The balance changes meanwhile, so the same request can't simply be repeated
    expect((await call(s.raj.email, "POST", `${path}/invoices/${inv.id}/dispute`, { version: (await now()).version, cents: 5_000, reason: "Not what we agreed" })).status).toBe(200);
    expect(await again()).toBe("charged");
    expect(await again()).toBe("skipped");
    expect(payments.charges).toHaveLength(1);
    expect(await paidIn()).toBe(225_000);
  });

  it("closes a payment page the client left open, and waits for one just paid on", async () => {
    const open = async () => { const r = await call(s.raj.email, "POST", `${path}/invoices/${inv.id}/pay`, {}); expect(r.status).toBe(200); return payments.sessions.at(-1)!.id; };
    const left = await open(), paidOn = await extra();
    payments.used.add(paidOn);
    // Stripe has that payment and its event hasn't come: nothing is charged on top
    expect(await charge()).toBe("waiting");
    expect(payments.charges).toHaveLength(0);
    expect((await now()).fields.autopay).toMatchObject({ status: "scheduled", tries: 0 });
    expect(payments.closed.has(left)).toBe(true);
    payments.used.delete(paidOn);
    expect(await again()).toBe("charged");
    expect(payments.closed.has(paidOn)).toBe(true);
    expect(await paidIn()).toBe(225_000);
  });

  it("closes a payment page made as the charge began", async () => {
    const real = payments.checkout.bind(payments);
    payments.checkout = async (r) => {
      const page = await real(r);
      const sessions = payments.sessions;
      // The charge looked before this page was there
      payments.sessions = [];
      payments.charge = async () => { throw new Error("no answer"); };
      expect(await charge()).toBe("error");
      payments.sessions = sessions;
      return page;
    };
    expect(await call(s.raj.email, "POST", `${path}/invoices/${inv.id}/pay`, {})).toMatchObject({ status: 409, json: { error: "charging" } });
    expect(payments.closed.size).toBe(1);
  });

  it("charges nothing when Stripe can't say whether a page is open, and tries again", async () => {
    const real = payments.pages.bind(payments);
    payments.pages = async () => { throw new Error("unreachable"); };
    expect(await charge()).toBe("error");
    expect(payments.charges).toHaveLength(0);
    expect((await check(25_000)).status).toBe(201);
    payments.pages = real;
    expect(await again()).toBe("charged");
    expect(await paidIn()).toBe(225_000);
  });

  const change = {
    void: async () => voids(await now()),
    check: async () => check(25_000),
    credit: async () => issue(await draftCredit(25_000)),
    dispute: async () => call(s.raj.email, "POST", `${path}/invoices/${inv.id}/dispute`, { version: (await now()).version, cents: 25_000, reason: "Not what we agreed" }),
  };

  for (const [name, act] of Object.entries(change)) {
    it(`closes the client's open payment page on a ${name}`, async () => {
      const open = await page();
      expect((await act()).status).toBeLessThan(300);
      expect(payments.closed.has(open)).toBe(true);
    });

    it(`stops a ${name} when the client has just paid on the page, until the payment shows`, async () => {
      const left = await page(), paidOn = await extra();
      payments.used.add(paidOn);
      expect(await act()).toMatchObject({ status: 409, json: { error: "payment_found" } });
      expect(await now()).toMatchObject({ status: "issued" });
      expect(await credits()).toHaveLength(0);
      expect(await paidIn()).toBe(0);
      expect(payments.closed.has(left)).toBe(true);
    });

    it(`closes a page opened in the moment before a ${name} is saved`, async () => {
      let open = "";
      const write = repo.table.write.bind(repo.table);
      repo.table.write = async (ops: WriteOp[]) => {
        const touches = ops.some((op) => "put" in op && op.put.id === inv.id);
        if (touches && !open) open = await page();
        return write(ops);
      };
      expect((await act()).status).toBeLessThan(300);
      expect(open).not.toBe("");
      expect(payments.closed.has(open)).toBe(true);
    });

    it(`saves a ${name} when Stripe can't be reached`, async () => {
      await page();
      payments.pages = async () => { throw new Error("unreachable"); };
      const { version } = await now();
      expect((await act()).status).toBeLessThan(300);
      const after = await now();
      expect(after.version).toBeGreaterThan(version);
      expect([after.status, await paidIn(), (await credits()).length, Boolean(after.fields.dispute)]).toEqual([name === "void" ? "void" : "issued", name === "check" ? 25_000 : 0, name === "credit" ? 1 : 0, name === "dispute"]);
    });
  }

  it("closes the other pages, and still sees one paid on, when one page can't be closed", async () => {
    const stuck = await page(), other = await extra(), paidOn = await extra();
    const real = payments.closePage.bind(payments);
    payments.closePage = async (id) => { if (id === stuck) throw new Error("timed out"); return real(id); };
    payments.used.add(paidOn);
    expect(await change.void()).toMatchObject({ status: 409, json: { error: "payment_found" } });
    expect(payments.closed.has(other)).toBe(true);
    payments.used.delete(paidOn);
    expect((await change.void()).status).toBe(200);
    expect(payments.closed.has(paidOn)).toBe(true);
  });

  it("tells the second of two voids sent together that the invoice changed, not that the client paid", async () => {
    await page();
    const v = await now(), both = await Promise.all([voids(v), voids(v)]);
    expect(both.map((r) => r.status).sort()).toEqual([200, 409]);
    expect(both.find((r) => r.status === 409)!.json.error).not.toBe("payment_found");
  });

  it("leaves the client's page alone when the void is refused", async () => {
    const open = await page();
    expect((await voids({ ...(await now()), version: 1 })).status).toBe(409);
    expect((await check(999_999_00)).status).toBe(400);
    expect(payments.closed.has(open)).toBe(false);
  });

  it("finds a lost charge before the client pays another way, or neon1 records a check or voids", async () => {
    const real = payments.charge.bind(payments);
    payments.charge = async (r) => { await real(r); throw new Error("no answer"); };
    for (const next of [() => call(s.raj.email, "POST", `${path}/invoices/${inv.id}/autopay/off`, {}), () => call(s.raj.email, "POST", `${path}/invoices/${inv.id}/pay`, {}), () => check(225_000), async () => voids(await now())]) {
      const before = await now();
      expect(await charge()).toBe("error");
      await earlier();
      expect(await next()).toMatchObject({ status: 409, json: { error: "charge_found", message: expect.stringContaining("went through") } });
      expect(await now()).toMatchObject({ status: "paid", fields: { autopay: { status: "done" } } });
      // Back to an open invoice for the next one
      const paid = (await items()).find((i) => i.kind === "payment")!;
      await repo.deleteItem(s.acme.id, inv.projectId, paid.id, paid.version);
      const v = await now();
      await repo.table.write([repo.itemOp({ ...before, version: v.version + 1 }, { version: v.version })]);
      payments.charges = [];
    }
  });

  it("holds a new Stripe page, but not neon1's own records, while Stripe can't say what became of a charge", async () => {
    payments.charge = async () => { throw new Error("no answer"); };
    payments.lookup = async () => { throw new Error("unreachable"); };
    expect(await charge()).toBe("error");
    await earlier();
    expect(await call(s.raj.email, "POST", `${path}/invoices/${inv.id}/pay`, {})).toMatchObject({ status: 503, json: { error: "stripe_unreachable" } });
    expect(payments.sessions).toHaveLength(0);
    // The charge itself isn't a record to make by hand: it's found again once Stripe answers, and would count twice
    const v = await now();
    expect(await call(OP, "POST", `${path}/invoices/${v.id}/payments`, { amountCents: 100_000, method: "card", ref: "Stripe pi_77", receivedAt: "2026-12-01" })).toMatchObject({ status: 503, json: { error: "stripe_unreachable" } });
    expect((await check(225_000)).status).toBe(201);
  });

  it("finds a hold's capture whose answer was lost, for what it took", async () => {
    const it0 = await now();
    await repo.table.write([repo.itemOp({ ...it0, fields: { ...it0.fields, hold: { intent: "pi_hold", amountCents: 300_000, method: "Visa •••• 4242", pm: "pm_x", at: new Date().toISOString(), until: "2026-12-05", status: "held" } }, version: it0.version + 1 }, { version: it0.version })]);
    payments.holds.set("pi_hold", 300_000);
    const real = payments.capture.bind(payments);
    payments.capture = async (i, n) => { await real(i, n); throw new Error("no answer"); };
    expect(await charge()).toBe("error");
    await earlier();
    const d = await call(s.raj.email, "POST", `${path}/invoices/${inv.id}/dispute`, { version: (await now()).version, cents: 5_000, reason: "Not what we agreed" });
    expect(d.status).toBe(200);
    expect(await again()).toBe("charged");
    expect(payments.charges).toHaveLength(0);
    expect(await paidIn()).toBe(225_000);
  });

  it("stays off when the client chose to pay another way and the lost charge turns out refused", async () => {
    payments.charge = async () => { throw new Error("no answer"); };
    expect(await charge()).toBe("error");
    await earlier();
    expect((await call(s.raj.email, "POST", `${path}/invoices/${inv.id}/autopay/off`, {})).status).toBe(200);
    expect(await intent("pi_late", 225_000, "insufficient_funds", false)).toBe(200);
    expect((await now()).fields.autopay).toMatchObject({ status: "off" });
  });

  it("isn't opened by the late refusal of a card hold", async () => {
    const real = payments.charge.bind(payments);
    let during = 0;
    payments.charge = async (r) => { expect(await intent("pi_hold", 225_000, "lost_card")).toBe(200); during = (await check(100_000)).status; return real(r); };
    expect(await charge()).toBe("charged");
    expect([during, await paidIn()]).toEqual([409, 225_000]);
  });

  it("can take the rest once a dispute is answered without a credit", async () => {
    await repo.table.write([repo.itemOp({ ...(await now()), fields: { ...(await now()).fields, type: "progress" }, version: (await now()).version + 1 }, { version: (await now()).version })]);
    expect((await call(s.raj.email, "POST", `${path}/invoices/${inv.id}/dispute`, { version: (await now()).version, cents: 50_000, reason: "Not what we agreed" })).status).toBe(200);
    expect(await charge()).toBe("charged");
    expect(await paidIn()).toBe(175_000);
    expect((await call(OP, "POST", `${path}/invoices/${inv.id}/dispute/resolve`, { version: (await now()).version, note: "It was in the agreement" })).status).toBe(200);
    expect(await call(OP, "POST", `${path}/invoices/${inv.id}/autopay/charge`, {})).toMatchObject({ status: 200, json: { result: "scheduled" } });
    expect(await paidIn()).toBe(175_000);
    expect(await again(plusDays(todayIn(s.acme.timeZone), 10))).toBe("charged");
    expect(await paidIn()).toBe(225_000);
    expect(await now()).toMatchObject({ status: "paid" });
  });

  it("asks afresh when neon1 charges again after a card was refused for good", async () => {
    const seen: string[] = [];
    payments.charge = async (r) => { seen.push(r.key); return { intent: `pi_${r.key}`, status: seen.length === 1 ? "failed" : "succeeded", code: seen.length === 1 ? "lost_card" : undefined }; };
    await repo.table.write([repo.itemOp({ ...(await now()), fields: { ...(await now()).fields, type: "progress" }, version: (await now()).version + 1 }, { version: (await now()).version })]);
    expect(await charge()).toBe("failed");
    // Not again on the card that was refused; on the one that replaces it, under a new key
    expect((await call(OP, "POST", `${path}/invoices/${inv.id}/autopay/charge`, {})).json.error).toBe("tried");
    const tenant = (await repo.getTenant(s.acme.id))!;
    await repo.table.write([repo.tenantOp({ ...tenant, payMethod: { ...tenant.payMethod!, id: "pm_new" }, version: tenant.version + 1 }, { version: tenant.version })]);
    const r = await call(OP, "POST", `${path}/invoices/${inv.id}/autopay/charge`, {});
    expect(r).toMatchObject({ status: 200, json: { result: "charged" } });
    expect(new Set(seen).size).toBe(2);
    expect(await now()).toMatchObject({ status: "paid" });
  });

  it("keeps a held card's result when Stripe's event comes before the hold is saved, so a refund can be credited", async () => {
    const it0 = await now();
    await repo.table.write([repo.itemOp({ ...it0, fields: { ...it0.fields, hold: { intent: "pi_hold", amountCents: 225_000, method: "Visa •••• 4242", pm: "pm_x", at: new Date().toISOString(), until: "2026-12-05", status: "held" } }, version: it0.version + 1 }, { version: it0.version })]);
    payments.capture = async () => { expect(await intent("pi_hold", 225_000)).toBe(200); return { intent: "pi_hold", status: "succeeded" }; };
    expect(await charge()).toBe("charged");
    expect(await now()).toMatchObject({ status: "paid", fields: { autopay: { status: "done" }, hold: { status: "captured" } } });
    expect(await paidIn()).toBe(225_000);
    expect((await issue(await draftCredit(50_000))).status).toBe(200);
  });
});


describe("a charge while a bank transfer is clearing", () => {
  it("takes all that the transfer doesn't cover", async () => {
    expect(await checkout(30_000, false)).toBe(200);
    expect((await items()).filter((i) => i.kind === "payment").map((i) => i.status)).toEqual(["pending"]);
    expect(await charge()).toBe("charged");
    expect(payments.charges.at(-1)!.amountCents).toBe(195_000);
  });
});


describe("a credit drafted before its invoice was voided", () => {
  it("isn't issued", async () => {
    const credit = await draftCredit(50_000);
    expect((await voids(await now())).status).toBe(200);
    expect(await issue(credit)).toMatchObject({ status: 409, json: { error: "not_open" } });
    expect(await credits()).toEqual([]);
  });
});


describe("a page opened before a payment arrived", () => {
  it("hears what is owed now when it disputes, or credits a dispute for, more than that", async () => {
    const dispute = (version: number, cents: number) => call(s.raj.email, "POST", `${path}/invoices/${inv.id}/dispute`, { version, cents, reason: "Not what we agreed" });
    const opened = (await now()).version;
    expect((await check(200_000)).status).toBe(201);
    const tooMuch = await dispute(opened, 100_000);
    expect(tooMuch).toMatchObject({ status: 400, json: { error: "too_much" } });
    // An amount that still fits is asked again from the invoice as it is now
    expect((await dispute(opened, 10_000)).status).toBe(409);
    const d = await dispute((await now()).version, 25_000);
    expect(d.status).toBe(200);
    expect((await check(20_000, "Check 2")).status).toBe(201);
    const answer = (version: number, creditCents?: number) => call(OP, "POST", `${path}/invoices/${inv.id}/dispute/resolve`, { version, note: "Agreed", creditCents });
    expect(await answer(d.json.version, 25_000)).toMatchObject({ status: 400, json: { error: "too_much" } });
    expect((await answer(d.json.version, 5_000)).status).toBe(409);
    expect((await answer(d.json.version)).status).toBe(409);
    expect(await credits()).toEqual([]);
    expect((await answer((await now()).version, 5_000)).status).toBe(200);
    expect(await now()).toMatchObject({ status: "paid" });
  });
});


describe("an invoice has one payment page open at a time", () => {
  const pay = (as = s.raj.email) => call(as, "POST", `${path}/invoices/${inv.id}/pay`, {});
  const live = () => payments.sessions.map((x) => x.id).filter((id) => !payments.closed.has(id));

  it("closes the page opened before when another is asked for", async () => {
    const first = await page(), second = await page(s.dana.email);
    expect(payments.closed.has(first)).toBe(true);
    expect(live()).toEqual([second]);
  });

  it("opens no second page once the first was paid on, before the payment shows", async () => {
    payments.used.add(await page());
    expect(await pay(s.dana.email)).toMatchObject({ status: 409, json: { error: "payment_found" } });
    expect(live()).toHaveLength(1);
  });

  it("leaves one page when two people ask at the same moment", async () => {
    const real = payments.checkout.bind(payments);
    let both!: () => void, made = 0;
    const ready = new Promise<void>((r) => { both = r; });
    payments.checkout = async (r) => { const x = await real(r); if (++made === 2) both(); await ready; return x; };
    const r = await Promise.all([pay(), pay(s.dana.email)]);
    expect(r.map((x) => x.status).sort()).toEqual([200, 409]);
    expect(live()).toHaveLength(1);
    expect(r.find((x) => x.status === 200)!.json.url).toContain(live()[0]);
  });

  it("doesn't hand back a page that a later request has already closed", async () => {
    const real = payments.checkout.bind(payments);
    let later = "";
    payments.checkout = async (r) => { const x = await real(r); if (!later) { later = "opening"; later = await page(s.dana.email); } return x; };
    expect(await pay()).toMatchObject({ status: 409, json: { error: "page_replaced" } });
    expect(live()).toEqual([later]);
  });

  it("hands back no page when an earlier one can't be closed", async () => {
    const first = await page();
    const real = payments.closePage.bind(payments);
    payments.closePage = async (id) => { if (id === first) throw new Error("timed out"); return real(id); };
    expect(await pay(s.dana.email)).toMatchObject({ status: 503, json: { error: "stripe_unreachable" } });
    expect(live()).toEqual([first]);
  });

  it("opens a new page for what is left after a payment made on the last one", async () => {
    const first = await page();
    payments.used.add(first);
    const e = { id: "evt_1", type: "checkout.session.completed", data: { object: { object: "checkout.session", id: first, amount_total: 100_000, payment_status: "paid", metadata: { tenantId: s.acme.id, projectId: inv.projectId, invoiceId: inv.id } } } };
    const { body, header } = await payments.sign(e);
    expect((await app.request("/1NEON/api/billing/stripe", { method: "POST", headers: { "stripe-signature": header }, body })).status).toBe(200);
    expect(await paidIn()).toBe(100_000);
    expect((await pay()).status).toBe(200);
    expect(payments.sessions.at(-1)!.amountCents).toBe(125_000);
  });

  it("opens in the browser demo too, again after the page was left, and for the rest after a payment", async () => {
    app = createApp({ cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), texter: new MemoryTexter(), storage: new MemoryStorage(), payments: new DemoPayments() });
    expect((await pay()).status).toBe(200);
    const r = await pay(s.dana.email);
    expect(r.status).toBe(200);
    const id = new URLSearchParams(r.json.url.split("?")[1]).get("session")!;
    const e = { id: "evt_1", type: "checkout.session.completed", data: { object: { object: "checkout.session", id, amount_total: 100_000, payment_status: "paid", metadata: { tenantId: s.acme.id, projectId: inv.projectId, invoiceId: inv.id } } } };
    expect((await app.request("/1NEON/api/billing/stripe", { method: "POST", headers: { "stripe-signature": "demo" }, body: JSON.stringify(e) })).status).toBe(200);
    expect(await paidIn()).toBe(100_000);
    expect((await pay()).json.url).toContain("amount=125000");
  });
});
