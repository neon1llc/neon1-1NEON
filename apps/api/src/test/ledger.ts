// apps/api/src/test/ledger.ts - The setup for money on a blank project: a fixed price the client approves,
// invoices from draft to paid, and credits. Balances are read as the client reads them.


import { InvoiceFields, Item, balanceOf } from "@1neon/domain";
import { expect } from "vitest";
import { createApp } from "../app.ts";
import { MemoryPayments, MemoryRecords } from "../payments.ts";
import { seed } from "../seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "../services.ts";
import { MemoryTable } from "../store/memory.ts";
import { Repo } from "../store/repo.ts";


export const operator = "billing@example.invalid";
export const SIGN = { typedName: "Priya Raman", consent: true };

export let path: string;
export let client: string;
export let request: (as: string, method: string, at: string, body?: unknown) => Promise<{ status: number; json: Record<string, unknown> }>;


export async function startLedger() {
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
}

export const read = async (as = client) => Item.array().parse((await request(as, "GET", path)).json.items);
export const ask = (body: unknown) => request(operator, "POST", `${path}/invoices`, body);
export const post = (at: string, body: unknown, as = operator) => request(as, "POST", `${path}/invoices/${at}`, body);
export const ok = (r: { status: number; json: unknown }) => {
  expect(r.status, JSON.stringify(r.json)).toBeLessThan(300);
  return Item.parse(r.json);
};
export const draft = async (body: unknown) => ok(await ask(body));
export const edit = async (i: Item, body: Record<string, unknown>) => request(operator, "PATCH", `${path}/invoices/${i.id}`, { version: i.version, ...body });
export const issue = (i: Item) => post(`${i.id}/issue`, { version: i.version });
export const fields = (i: Item) => InvoiceFields.parse(i.fields);
export const now = async (i: Item) => (await read(operator)).find((x) => x.id === i.id)!;
export const pay = (i: Item, amountCents: number, more: Record<string, unknown> = {}) => post(`${i.id}/payments`, { amountCents, method: "check", ref: "1042", receivedAt: "2026-12-01", ...more });
export const owed = async (i: Item) => { const items = await read(); return balanceOf(items.find((x) => x.id === i.id)!, items); };

/** Approve a fixed price, in place of any before it */
export async function agree(dollars: number) {
  const o = ok(await request(operator, "POST", `${path}/items`, { kind: "option", title: `$${dollars}`, status: "proposed", fields: { pricing: "fixed", cost: `$${dollars} fixed`, depositPercent: 0 } }));
  await request(operator, "POST", `${path}/proposals`, {});
  const r = await request(client, "POST", `${path}/items/${o.id}/approve`, { version: (await now(o)).version, reason: "Changed the plan", signature: SIGN });
  expect(r.status, JSON.stringify(r.json)).toBe(201);
}
/** The whole price, issued, with 8% sales tax unless told otherwise */
export async function billed(dollars: number, taxCents = dollars * 8) {
  await agree(dollars);
  const d = await draft({ type: "final" });
  return ok(await issue(taxCents ? ok(await edit(d, { taxCents })) : d));
}
export const refund = (i: Item, lines?: unknown) => ask({ type: "credit", appliesTo: i.id, refund: true, ...(lines ? { lines } : {}) });
export const discount = (i: Item, unitCents: number) => draft({ type: "credit", appliesTo: i.id, refund: false, lines: [{ text: "Discount", unitCents }] });
