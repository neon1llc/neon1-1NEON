// apps/api/src/money-recovery.test.ts - Money and signatures when a write fails or two people act at once: a card hold taken,
// saved, or let go; a payment sent twice; more hours than one write holds; and a handover accepted step by step.
// Memory store, synthetic data; Stripe is MemoryPayments.


import { AUTOPAY_TEXT, InvoiceFields, plusBusinessDays, sha256Hex, todayIn, type Item } from "@1neon/domain";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { sweepAutopay } from "./charges.ts";
import type { Deps } from "./lib/kit.ts";
import { MemoryPayments, MemoryRecords } from "./payments.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { sweepMissedPayments } from "./settle.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";
import type { Row, WriteOp } from "./store/types.ts";


// A table whose writes fail while a test says so
class FailingTable extends MemoryTable {
  refuse?: (rows: Row[]) => boolean;
  override async write(ops: WriteOp[]) {
    if (this.refuse?.(ops.flatMap((o) => ("put" in o ? [o.put] : [])))) throw new Error("database down");
    return super.write(ops);
  }
}

const SIGN = { typedName: "Priya Raman", consent: true };
const OP = "pradeep@neon1.tech";
let table: FailingTable;
let repo: Repo;
let pay: MemoryPayments;
let records: MemoryRecords;
let deps: Deps;
let app: ReturnType<typeof createApp>;
let s: Awaited<ReturnType<typeof seed>>;

beforeEach(async () => {
  table = new FailingTable();
  repo = new Repo(table);
  s = await seed(repo, OP);
  pay = new MemoryPayments();
  records = new MemoryRecords();
  deps = { cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), texter: new MemoryTexter(), storage: new MemoryStorage(), payments: pay, records };
  app = createApp(deps);
});

async function call(as: string, method: string, path: string, body?: unknown) {
  const r = await app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  return { status: r.status, json: text ? JSON.parse(text) : undefined };
}

const T = () => `/t/${s.acme.id}`;
const today = () => todayIn("America/New_York");
const itemsOf = async (path: string) => (await call(OP, "GET", path)).json.items as Item[];
const invoiceOf = async (path: string) => (await itemsOf(path)).find((i) => i.kind === "invoice")!;
const fieldsOf = (i: Item) => InvoiceFields.parse(i.fields);
const sweep = async (day: string, time = "15:00:00") => sweepAutopay({ repo, d: deps, cfg: deps.cfg }, new Date(`${day}T${time}Z`), { only: (await repo.getTenant(s.acme.id))! });

/** Priya saves a card */
async function saveCard() {
  await call(s.raj.email, "POST", `${T()}/billing/method/setup`, { hash: await sha256Hex(AUTOPAY_TEXT), consent: true });
  const id = pay.setups.at(-1)!.id;
  pay.complete(id);
  expect((await call(s.raj.email, "POST", `${T()}/billing/method/confirm`, { saved: id })).status).toBe(200);
}

/** A blank project with a $2,000 fixed option approved, and `n` handover steps, all done */
async function project(n: number) {
  const path = `${T()}/projects/${(await call(OP, "POST", `${T()}/projects`, { name: "Move the file server", template: "blank" })).json.id}`;
  const option = (await call(OP, "POST", `${path}/items`, { kind: "option", title: "Lift and shift", status: "proposed", fields: { pricing: "fixed", cost: "$2,000 fixed", depositPercent: 0 } })).json as Item;
  expect((await call(OP, "POST", `${path}/proposals`, {})).status).toBe(201);
  const steps: Item[] = [];
  for (let i = 0; i < n; i++) {
    const step = (await call(OP, "POST", `${path}/items`, { kind: "handoff", title: `Step ${i + 1}` })).json as Item;
    steps.push((await call(OP, "PATCH", `${path}/items/${step.id}`, { version: step.version, status: "done" })).json as Item);
  }
  return { path, option, steps };
}
const approve = (path: string, option: Item) => call(s.raj.email, "POST", `${path}/items/${option.id}/approve`, { version: option.version, signature: SIGN });
const accept = (path: string, step: Item) => call(s.raj.email, "POST", `${path}/items/${step.id}/accept`, { version: step.version, signature: SIGN });

/** A $250 quick fix with a saved card, approved, its step done and not yet accepted */
async function quickFix() {
  await saveCard();
  const path = `${T()}/projects/${(await call(OP, "POST", `${T()}/projects`, { name: "Router keeps dropping", template: "quick_fix" })).json.id}`;
  const step = (await itemsOf(path)).find((i) => i.kind === "handoff")!;
  const { option } = (await call(OP, "POST", `${path}/quote`, { title: "Reset the router", pricing: "fixed", priceCents: 25_000 })).json;
  expect((await approve(path, option)).status).toBe(201);
  return { path, step: (await call(OP, "PATCH", `${path}/items/${step.id}`, { version: step.version, status: "done" })).json as Item };
}

/** The same, accepted, reviewed up past the quote, and issued: it waits its notice days with the hold still on the card */
async function issuedWithHold() {
  const { path, step } = await quickFix();
  await accept(path, step);
  const draft = await invoiceOf(path);
  const more = await call(OP, "PATCH", `${path}/invoices/${draft.id}`, { version: draft.version, lines: [...fieldsOf(draft).lines, { text: "Extra hour", qty: 1, unitCents: 14_000 }] });
  expect((await call(OP, "POST", `${path}/invoices/${draft.id}/issue`, { version: more.json.version })).status).toBe(200);
  const invoice = await invoiceOf(path);
  expect(fieldsOf(invoice)).toMatchObject({ hold: { status: "held" }, autopay: { status: "scheduled" } });
  return { path, invoice, intent: fieldsOf(invoice).hold!.intent };
}

/** An issued final invoice for $1,200 */
async function issued() {
  const path = `${T()}/projects/${(await call(OP, "POST", `${T()}/projects`, { name: "Move the mail", template: "blank" })).json.id}`;
  const draft = (await call(OP, "POST", `${path}/invoices`, { type: "final", lines: [{ text: "Migration", unitCents: 120_000 }] })).json as Item;
  expect((await call(OP, "POST", `${path}/invoices/${draft.id}/issue`, { version: draft.version })).status).toBe(200);
  return { path, invoice: await invoiceOf(path) };
}


describe("a card hold", () => {
  it("taken but not recorded is found and recorded, never charged again", async () => {
    const { path, step } = await quickFix();
    await accept(path, step);
    const draft = await invoiceOf(path);
    table.refuse = (rows) => rows.some((r) => r.kind === "payment");
    await call(OP, "POST", `${path}/invoices/${draft.id}/issue`, { version: draft.version });
    expect(pay.captured).toHaveLength(1);
    table.refuse = undefined;
    // A later pass, once the unanswered try is old enough
    const later = new Date(Date.now() + 86_400_000 * 3);
    while ([0, 6].includes(later.getUTCDay())) later.setUTCDate(later.getUTCDate() + 1);
    const at = new Date(`${later.toISOString().slice(0, 10)}T15:00:00Z`);
    await sweepAutopay({ repo, d: deps, cfg: deps.cfg }, at, { only: (await repo.getTenant(s.acme.id))! });
    expect(pay.charges.filter((c) => !c.hold)).toEqual([]);
    const invoice = await invoiceOf(path);
    expect(invoice.status).toBe("paid");
    expect(fieldsOf(invoice).hold!.status).toBe("captured");
  });

  it("is let go when it can't be saved on the draft", async () => {
    const { path, step } = await quickFix();
    table.refuse = (rows) => rows.some((r) => r.kind === "invoice" && (r.fields as { hold?: unknown }).hold);
    const r = await accept(path, step);
    expect(r.json).toMatchObject({ status: "done", held: "error" });
    expect(pay.holds.size).toBe(0);
    expect(pay.released).toHaveLength(1);
  });

  it("is saved on the draft as it stands when neon1 edits it meanwhile, and the acceptance says so", async () => {
    const { path, step } = await quickFix();
    const charge = pay.charge.bind(pay);
    pay.charge = async (r) => {
      const draft = await invoiceOf(path);
      await call(OP, "PATCH", `${path}/invoices/${draft.id}`, { version: draft.version, note: "Checked" });
      return charge(r);
    };
    expect((await accept(path, step)).json.held).toBe("held");
    expect(fieldsOf(await invoiceOf(path))).toMatchObject({ note: "Checked", hold: { status: "held" } });
    expect(pay.released).toEqual([]);
  });

  it("is let go when the invoice is paid another way, voided, or won't be charged", async () => {
    const one = await issuedWithHold();
    expect((await call(OP, "POST", `${one.path}/invoices/${one.invoice.id}/payments`, { amountCents: 39_000, method: "check", ref: "101", receivedAt: today() })).status).toBe(201);
    const two = await issuedWithHold();
    expect((await call(OP, "POST", `${two.path}/invoices/${two.invoice.id}/void`, { version: two.invoice.version, reason: "Wrong total" })).status).toBe(200);
    const three = await issuedWithHold();
    expect((await call(s.raj.email, "POST", `${three.path}/invoices/${three.invoice.id}/autopay/off`)).status).toBe(200);
    expect(pay.released).toEqual([one.intent, two.intent, three.intent]);
    for (const { path } of [one, two, three]) expect(fieldsOf(await invoiceOf(path)).hold!.status).toBe("released");
  });

  it("is let go when nothing is left owing by the day of the charge", async () => {
    const { path, invoice, intent } = await issuedWithHold();
    // Settled without the invoice having been marked paid
    const ts = new Date().toISOString();
    await table.write([repo.itemOp({ ...invoice, id: "i_paid", kind: "payment", status: "done", version: 1, createdAt: ts, fields: { invoiceId: invoice.id, amountCents: 39_000, method: "check", ref: "", receivedAt: today(), recordedBy: "u" } } as Item, { create: true })]);
    await sweep(fieldsOf(invoice).autopay!.on);
    expect(pay.released).toEqual([intent]);
    expect(fieldsOf(await invoiceOf(path))).toMatchObject({ hold: { status: "released" }, autopay: { status: "done" } });
  });
});


describe("a payment recorded by hand", () => {
  it("isn't added again when it's sent again, and a second one like it needs its own reference", async () => {
    const { path, invoice } = await issued();
    const send = (ref: string) => call(OP, "POST", `${path}/invoices/${invoice.id}/payments`, { amountCents: 40_000, method: "zelle", ref, receivedAt: today() });
    expect((await send("")).status).toBe(201);
    expect((await send("")).json.error).toBe("already_recorded");
    expect((await send("second")).status).toBe(201);
    expect((await itemsOf(path)).filter((i) => i.kind === "payment")).toHaveLength(2);
  });
});


describe("the scheduled charge", () => {
  it("waits while Stripe's payments can't be read, then runs", async () => {
    await saveCard();
    const { invoice } = await issued();
    const at = new Date(`${plusBusinessDays(today(), 3)}T15:00:00Z`), k = { repo, d: deps, cfg: deps.cfg };
    expect(fieldsOf(invoice).autopay!.on <= at.toISOString().slice(0, 10)).toBe(true);
    pay.recent = async () => { throw new Error("down"); };
    await sweepMissedPayments(k, at);
    expect(await sweepAutopay(k, at)).toMatchObject({ unread: true });
    expect(pay.charges).toEqual([]);
    delete (pay as { recent?: unknown }).recent;
    await sweepMissedPayments(k, new Date(at.getTime() + 5 * 60_000));
    expect(await sweepAutopay(k, new Date(at.getTime() + 5 * 60_000))).toEqual({ charged: 1 });
  });

  it("is turned off on every invoice when the card is removed, or the client is told and can try again", async () => {
    await saveCard();
    const { path } = await issued();
    table.refuse = (rows) => rows.some((r) => r.kind === "invoice");
    expect((await call(s.raj.email, "DELETE", `${T()}/billing/method`)).status).toBe(503);
    table.refuse = undefined;
    expect((await call(s.raj.email, "DELETE", `${T()}/billing/method`)).status).toBe(200);
    expect(fieldsOf(await invoiceOf(path)).autopay).toMatchObject({ status: "off", off: { why: "removed" } });
  });
});


describe("more hours than one write holds", () => {
  it("are all marked and freed with their invoice, and its locked copies are kept, when a later write fails once", async () => {
    const path = `${T()}/projects/${(await call(OP, "POST", `${T()}/projects`, { name: "Long work", template: "blank" })).json.id}`;
    const option = (await call(OP, "POST", `${path}/items`, { kind: "option", title: "By the hour", status: "proposed", fields: { pricing: "estimate", rateCents: 10_000, hoursLow: 50, hoursHigh: 200, depositPercent: 0 } })).json as Item;
    await call(OP, "POST", `${path}/proposals`, {});
    expect((await approve(path, option)).status).toBe(201);
    const pid = option.projectId, ts = new Date().toISOString();
    const hours = Array.from({ length: 100 }, (_, i) => ({ ...option, id: `i_h${i}`, kind: "time", title: "Work", status: "done", version: 1, createdAt: ts, updatedAt: ts, fields: { date: ts.slice(0, 10), hours: 1 } }) as Item);
    for (let at = 0; at < 100; at += 25) await table.write(hours.slice(at, at + 25).map((h) => repo.itemOp(h, { create: true })));
    const marked = async () => (await repo.listItems(s.acme.id, pid)).filter((i) => i.kind === "time" && i.fields.invoiceId);
    // The write of the hours past the first 89, and nothing else, fails the first time
    const failOnce = () => { let failed = false; table.refuse = (rows) => !failed && rows.length > 1 && rows.every((r) => r.kind === "time") && (failed = true); };
    const draft = (await call(OP, "POST", `${path}/invoices`, { type: "progress" })).json as Item;
    failOnce();
    const r = await call(OP, "POST", `${path}/invoices/${draft.id}/issue`, { version: draft.version });
    expect(r.status).toBe(200);
    expect(await marked()).toHaveLength(100);
    failOnce();
    expect((await call(OP, "POST", `${path}/invoices/${draft.id}/void`, { version: r.json.version, reason: "Wrong rate" })).status).toBe(200);
    expect(await marked()).toHaveLength(0);
    expect([...records.saved.keys()].filter((x) => x.includes("/invoices/"))).toHaveLength(2);
    // Hours an earlier void left marked are free for the next invoice
    table.refuse = undefined;
    const h = (await repo.getItem(s.acme.id, pid, "i_h99"))!;
    await table.write([repo.itemOp({ ...h, fields: { ...h.fields, invoiceId: draft.id }, version: h.version + 1 }, { version: h.version })]);
    const again = (await call(OP, "POST", `${path}/invoices`, { type: "progress" })).json as Item;
    expect((await call(OP, "POST", `${path}/invoices/${again.id}/issue`, { version: again.version })).status).toBe(200);
    expect(new Set((await marked()).map((i) => i.fields.invoiceId))).toEqual(new Set([again.id]));
  });
});


describe("accepting a handover step by step", () => {
  const finals = async (path: string) => (await itemsOf(path)).filter((i) => i.kind === "invoice" && i.fields.type === "final");

  it("drafts the final invoice only once every step is accepted", async () => {
    const { path, option, steps } = await project(2);
    await approve(path, option);
    expect((await accept(path, steps[0]!)).status).toBe(200);
    expect(await finals(path)).toHaveLength(0);
    expect((await accept(path, steps[1]!)).status).toBe(200);
    expect(await finals(path)).toHaveLength(1);
  });

  it("drafts exactly one when the last two are accepted at the same moment", async () => {
    const { path, option, steps } = await project(2);
    await approve(path, option);
    // Both read the project's items before either saves
    const list = repo.listItems.bind(repo);
    const waiting: (() => void)[] = [];
    let reads = 0;
    repo.listItems = async (...a) => {
      const items = await list(...a);
      if (++reads < 2) await new Promise<void>((go) => waiting.push(go));
      else waiting.forEach((go) => go());
      return items;
    };
    const rs = await Promise.all(steps.map((x) => accept(path, x)));
    expect(rs.map((r) => r.status)).toEqual([200, 200]);
    expect(await finals(path)).toHaveLength(1);
  });

  it("never replaces a signed acceptance or accepts a cancelled step", async () => {
    const { path, option, steps } = await project(2);
    await approve(path, option);
    const first = (await accept(path, steps[0]!)).json as Item;
    expect((await accept(path, first)).json.error).toBe("already_accepted");
    const x = (await repo.getItem(s.acme.id, option.projectId, steps[1]!.id))!;
    await table.write([repo.itemOp({ ...x, status: "cancelled", version: x.version + 1 }, { version: x.version })]);
    expect((await accept(path, { ...x, version: x.version + 1 })).json.error).toBe("invalid_status");
  });
});


describe("work that has ended", () => {
  it("takes no approval", async () => {
    const { path, option } = await project(0);
    const p = (await repo.getProject(s.acme.id, option.projectId))!;
    await table.write([repo.projectOp({ ...p, ended: { at: new Date().toISOString(), by: "u", name: "neon1", note: "Ended on notice", reason: "notice" }, version: p.version + 1 }, { version: p.version })]);
    expect((await approve(path, option)).json.error).toBe("ended");
    expect((await itemsOf(path)).some((i) => i.kind === "decision")).toBe(false);
  });
});
