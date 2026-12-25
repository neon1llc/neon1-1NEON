// apps/api/src/money-sent.test.ts - Recording that a credit's money was sent back. Memory store, synthetic data.


import { InvoiceFields, Item, balanceOf, creditRoomOn, currentDecision, figuresOn, toSendBack, invoiceState, invoiceTotal, linesLeftOn, payableOn, refundCredit } from "@1neon/domain";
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


describe("money sent back for a credit", () => {
  const send = (i: Item) => post(`${i.id}/sent`, { version: i.version, method: "check", ref: "88", sentOn: "2026-12-03" });
  const back = async (i: Item) => { const items = await read(); return toSendBack(items.find((x) => x.id === i.id)!, items); };

  it("is recorded once, for what was overpaid, and the credit then stays", async () => {
    const inv = await billed(1000);
    expect((await pay(inv, 108_000)).status).toBeLessThan(300);
    const credit = ok(await issue(await discount(inv, 10_000)));
    expect(await back(inv)).toBe(10_800);
    const done = ok(await send(credit));
    expect(fields(done).sent).toMatchObject({ cents: 10_800, method: "check", ref: "88", on: "2026-12-03" });
    expect(await back(inv)).toBe(0);
    expect((await send(done)).json.error).toBe("not_owed");
    expect((await post(`${done.id}/void`, { version: done.version, reason: "Mistake" })).json.error).toBe("money_sent");
  });

  it("isn't asked for on a credit that only lowers what is still owed", async () => {
    const inv = await billed(1000);
    const credit = ok(await issue(await discount(inv, 10_000)));
    expect((await send(credit)).json.error).toBe("not_owed");
  });

  it("is refused to a client", async () => {
    const inv = await billed(1000);
    expect((await pay(inv, 108_000)).status).toBeLessThan(300);
    const credit = ok(await issue(await discount(inv, 10_000)));
    expect((await post(`${credit.id}/sent`, { version: credit.version, method: "check", sentOn: "2026-12-03" }, client)).status).toBe(403);
  });
});
