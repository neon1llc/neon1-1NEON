// apps/api/src/test/reversal-steps.ts - What the two files of reversal tests share: FLOW-1's $2,250 deposit, paid and reversed by hand.


import { balanceOf, duePartsOn, plusDays, todayIn, type Item } from "@1neon/domain";
import { expect } from "vitest";
import { OP, call, inv, issueDeposit, items, path, repo, s } from "./card-invoice.ts";


export let today: string;
export const WHY = "The check was returned unpaid";
export const on = (n: number) => plusDays(today, n);
export const at = (n: number) => new Date(`${on(n)}T16:00:00Z`);
export const invoice = async () => (await items()).find((i) => i.id === inv.id)!;
export const project = async () => (await repo.getProject(s.acme.id, inv.projectId))!;
export const change = async (fields: Record<string, unknown>, more: Partial<Item> = {}) => {
  const i = await invoice();
  await repo.table.write([repo.itemOp({ ...i, ...more, fields: { ...i.fields, ...fields }, version: i.version + 1 }, { version: i.version })]);
};
export const pay = (amountCents: number, more: object = {}) => call(OP, "POST", `${path}/invoices/${inv.id}/payments`, { amountCents, method: "check", ref: "1042", receivedAt: today, ...more });
export const paid = async (amountCents: number, more: object = {}): Promise<Item> => { const r = await pay(amountCents, more); expect(r.status, JSON.stringify(r.json)).toBe(201); return r.json.payment; };
export const reverse = (p: Pick<Item, "id" | "version">, more: object = {}, as = OP) => call(as, "POST", `${path}/invoices/${inv.id}/payments/${p.id}/reverse`, { version: p.version, reason: WHY, ...more });
export const said = async (action = "payment.reversed") => (await repo.listAudit(s.acme.id)).filter((e) => e.action === action && e.target === inv.id).map((e) => e.summary);
export const parts = async () => duePartsOn(await invoice(), await items());
export const owed = async () => balanceOf(await invoice(), await items());

/** Before each test: a fresh store with what these tests stand on */
export async function setup() {
  await issueDeposit();
  today = todayIn(s.acme.timeZone);
  await change({ dueDate: on(-10) });
}
