// apps/api/src/test/refund-steps.ts - What the two files of refund tests share: refunds at a made-up Stripe, and what is read back.


import { PaymentFields, toSendBack, type Item } from "@1neon/domain";
import { expect } from "vitest";
import { OP, call, inv, items, mailer, notice, paidByCard, path, payments, repo, s } from "./card-invoice.ts";

export const WHOLE = 225_000;
export const sec = (minutes = 0) => Math.floor(Date.now() / 1000) + minutes * 60;
export const meta = () => ({ tenantId: s.acme.id, projectId: inv.projectId, invoiceId: inv.id });

/** What Stripe has for a refund now */
export function at(id: string, amount: number, status: string, o: { created?: number; reason?: string; intent?: string } = {}) {
  const had = payments.refunded!.find((r) => r.id === id);
  payments.refunded = [...payments.refunded!.filter((r) => r.id !== id), { id, intent: o.intent ?? "pi_1", amount, status, reason: o.reason, created: o.created ?? had?.created ?? sec(), metadata: meta() }];
}
/** Its notice, in the shape Stripe documents, saying what it said when it was written */
export const says = (type: string, id: string, amount: number, status: string) =>
  notice(type, { id, object: "refund", amount, balance_transaction: "txn_1", charge: "ch_1", created: sec(), currency: "usd", metadata: {}, payment_intent: "pi_1", reason: null, receipt_number: null, status });
/** Both: Stripe makes or changes a refund, and says so */
export const refund = async (id: string, amount: number, status = "succeeded", type = "refund.created", o: Parameters<typeof at>[3] = {}) => { at(id, amount, status, o); expect(await says(type, id, amount, status)).toBe(200); };

export const invoice = async (id = inv.id) => (await items()).find((i) => i.id === id)!;
export const payment = async () => (await items()).find((i) => i.kind === "payment")!;
export const kept = async () => (PaymentFields.parse((await payment()).fields).refunds ?? []).map((r) => [r.id, r.cents, r.state]);
export const log = async (action: string) => (await repo.listAudit(s.acme.id, 200)).filter((e) => e.action === action).map((e) => e.summary);
export const told = (subject: RegExp) => mailer.sent.filter((m) => subject.test(m.subject));
export const decision = async () => (await items()).find((i) => i.kind === "decision")! as never;
export const back = async () => toSendBack(await invoice(), await items());
export const credit = async (cents: number) => {
  const made = await call(OP, "POST", `${path}/invoices`, { type: "credit", appliesTo: inv.id, lines: [{ text: "Goodwill", qty: 1, unitCents: cents }] });
  expect(made.status).toBe(201);
  const out = await call(OP, "POST", `${path}/invoices/${made.json.id}/issue`, { version: made.json.version });
  expect(out.status).toBe(200);
  return out.json as Item;
};
export const issue = async (body: object) => {
  const made = await call(OP, "POST", `${path}/invoices`, body);
  return { made, out: made.status === 201 ? await call(OP, "POST", `${path}/invoices/${made.json.id}/issue`, { version: made.json.version }) : made };
};

/** Before each test */
export const setup = paidByCard;
