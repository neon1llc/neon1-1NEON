// apps/api/src/money-ledger.test.ts - Reconcile invoice changes with what the client reads and can pay.


import { InvoiceFields, Item, balanceOf } from "@1neon/domain";
import { expect, it } from "vitest";
import { createApp } from "./app.ts";
import { MemoryPayments, MemoryRecords } from "./payments.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const operator = "billing@example.invalid";
const line = (unitCents: number) => ({ text: "Adjustment", unitCents });


/** Each history starts on a project with no invoices. Read balances through the client's project endpoint */
async function ledger() {
  const repo = new Repo(new MemoryTable());
  const s = await seed(repo, operator);
  const payments = new MemoryPayments();
  const app = createApp({
    cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [operator], devAuth: true },
    repo, payments, records: new MemoryRecords(), directory: new MemoryDirectory(),
    mailer: new MemoryMailer(), texter: new MemoryTexter(), storage: new MemoryStorage(),
  });
  const p = (await repo.listProjects(s.acme.id)).find((x) => x.key === "FLOW-1");
  if (!p) throw new Error("Missing FLOW-1");
  const path = `/1NEON/api/t/${p.tenantId}/projects/${p.id}`;
  const client = s.raj.email;
  const call = async (suffix: string, body?: unknown, as = operator, method = "POST") =>
    app.request(path + suffix, {
      method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  const read = async () => {
    const response = await call("", undefined, client, "GET");
    expect(response.status).toBe(200);
    const data = await response.json() as { items: unknown[] };
    return Item.array().parse(data.items);
  };
  const post = async (suffix: string, body: unknown, as = operator, method = "POST") => {
    const response = await call("/invoices" + suffix, body, as, method);
    const data: unknown = await response.json();
    expect(response.ok, JSON.stringify(data)).toBe(true);
    return Item.parse(data);
  };
  const draft = (body: unknown) => post("", body);
  const issue = (i: Item) => post(`/${i.id}/issue`, { version: i.version });
  const bill = async (cents: number, taxCents = 0) => {
    const d = await draft({ type: "progress", lines: [line(cents)] });
    return issue(taxCents ? await post(`/${d.id}`, { version: d.version, taxCents }, operator, "PATCH") : d);
  };
  const discount = (i: Item, cents: number) =>
    draft({ type: "credit", appliesTo: i.id, refund: false, lines: [line(cents)] });
  const resolve = async (i: Item, cents: number, reason = "Work omitted") => {
    const open = await post(`/${i.id}/dispute`, { version: i.version, cents, reason }, client);
    return post(`/${i.id}/dispute/resolve`, { version: open.version, creditCents: cents, note: "Agreed" });
  };
  return { read, bill, discount, resolve, draft, issue, call, post, client, payments };
}


it("keeps an unissued discount out of the tax split on a dispute credit", async () => {
  const l = await ledger();
  const bill = await l.bill(10_000);
  await l.discount(bill, 9_000);
  const answered = await l.resolve(bill, 5_000);
  const items = await l.read();
  expect(balanceOf(answered, items)).toBe(5_000);
  const credits = items.filter((i) => i.fields.appliesTo === bill.id);
  expect(credits).toHaveLength(1);
  expect(InvoiceFields.parse(credits[0]?.fields)).toMatchObject({ taxCents: 0, lines: [{ unitCents: 5_000 }] });
});


it("credits a long dispute without losing the full explanation on the invoice", async () => {
  const l = await ledger();
  const bill = await l.bill(10_000, 800);
  const reason = "These entries describe the same work. ".repeat(12).trim();
  const answered = await l.resolve(bill, 5_400, reason);
  const items = await l.read();
  expect(InvoiceFields.parse(answered.fields).dispute?.reason).toBe(reason);
  expect(balanceOf(answered, items)).toBe(5_400);
  const credit = items.find((i) => i.fields.appliesTo === bill.id);
  expect(InvoiceFields.parse(credit?.fields)).toMatchObject({ taxCents: 400, lines: [{ unitCents: 5_000 }] });
});


it("derives credit tax from the invoice even when an edit supplies its own tax", async () => {
  const l = await ledger();
  const bill = await l.bill(10_000, 800);
  const credit = await l.discount(bill, 500);
  const edited = await l.post(`/${credit.id}`, {
    version: credit.version, lines: [line(1_000)], taxCents: 9_800,
  }, operator, "PATCH");
  await l.issue(edited);
  const items = await l.read();
  expect(balanceOf(bill, items)).toBe(9_720);
  expect(items.find((i) => i.id === credit.id)?.fields.taxCents).toBe(80);
});
