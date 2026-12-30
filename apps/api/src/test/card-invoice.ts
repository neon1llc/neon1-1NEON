// apps/api/src/test/card-invoice.ts - The setup for Stripe money: FLOW-1's option B approved, its $2,250
// deposit issued, and the notices Stripe sends about it. Memory store; Stripe is MemoryPayments.


import { balanceOf, invoiceState, payableOn, type Item } from "@1neon/domain";
import { expect } from "vitest";
import { createApp } from "../app.ts";
import { MemoryPayments } from "../payments.ts";
import { seed } from "../seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "../services.ts";
import { MemoryTable } from "../store/memory.ts";
import { Repo } from "../store/repo.ts";
import { caller } from "./api.ts";


export const OP = "pradeep@neon1.tech";
export const cfg = { env: "local" as const, publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true };

export let repo: Repo;
export let app: ReturnType<typeof createApp>;
export let s: Awaited<ReturnType<typeof seed>>;
export let payments: MemoryPayments;
export let mailer: MemoryMailer;
export let inv: Item;
export let path: string;
let n = 0;


export const call = caller(() => app);

/** One notice from Stripe, signed as Stripe signs it */
export async function notice(type: string, object: unknown) {
  const { body, header } = await payments.sign({ id: `evt_${++n}`, type, data: { object } });
  return (await app.request("/1NEON/api/billing/stripe", { method: "POST", headers: { "stripe-signature": header }, body })).status;
}

export const items = () => repo.listItems(s.acme.id, inv.projectId);

export async function issueDeposit() {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  payments = new MemoryPayments();
  mailer = new MemoryMailer();
  app = createApp({ cfg, repo, directory: new MemoryDirectory(), mailer, texter: new MemoryTexter(), storage: new MemoryStorage(), payments });
  const p = (await repo.listProjects(s.acme.id)).find((x) => x.key === "FLOW-1")!;
  path = `/t/${p.tenantId}/projects/${p.id}`;
  const all = () => repo.listItems(p.tenantId, p.id);
  const b = (await all()).find((i) => i.kind === "option" && i.title.startsWith("B."))!;
  expect((await call(s.raj.email, "POST", `${path}/items/${b.id}/approve`, { version: b.version, signature: { typedName: "Priya Raman", consent: true } })).status).toBe(201);
  const d = (await all()).find((i) => i.kind === "invoice")!;
  inv = (await call(OP, "POST", `${path}/invoices/${d.id}/issue`, { version: d.version })).json;
}

/** The client opens Stripe's page for the invoice and pays the whole $2,250 by card */
export async function pays() {
  expect((await call(s.raj.email, "POST", `${path}/invoices/${inv.id}/pay`, {})).status).toBe(200);
  const page = payments.sessions.at(-1)!;
  payments.intents.set("pi_1", page.metadata);
  return notice("checkout.session.completed", { object: "checkout.session", id: page.id, amount_total: page.amountCents, payment_status: "paid", payment_intent: "pi_1", payment_method_types: ["card"], metadata: page.metadata });
}

export const dispute = (status: string, type = "charge.dispute.updated", amount = 225_000, id = "du_1") =>
  notice(type, { object: "dispute", id, payment_intent: "pi_1", amount, status, reason: "insufficient_funds" });

export const now = async () => {
  const all = await items(), it = all.find((i) => i.id === inv.id)!;
  return { status: it.status, owed: balanceOf(it, all), payable: payableOn(it, all), state: invoiceState(it, all, "2020-01-01") };
};

export const alerts = () => mailer.sent.filter((m) => /Payment disputed|Disputed payment|Question about|disputed payment|AI credit/i.test(m.subject));

export async function paidByCard() {
  await issueDeposit();
  expect(await pays()).toBe(200);
  expect(await now()).toMatchObject({ status: "paid", owed: 0 });
}
