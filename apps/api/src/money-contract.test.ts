// apps/api/src/money-contract.test.ts - The path from a proposal to the records kept, where two things happen close together
// or a figure is typed loosely: an approval sent from a proposal revision replaced since, an answered dispute raised again,
// a purchase's cost against what is billed for it, an invoice that asks for nothing, a payment dated ahead, and money
// given back at Stripe with nothing on the invoice. Memory store, synthetic data.


import { balanceOf, plusDays, priceTextProblem, reimbursementLines, todayIn, type Item } from "@1neon/domain";
import { beforeEach, describe, expect, it } from "vitest";
import { noticeEmail } from "./emails.ts";
import { sweepMissedPayments } from "./settle.ts";
import { OP, call, cfg, inv, issueDeposit, items, mailer, notice, path, payments, pays, repo, s } from "./test/card-invoice.ts";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";
import { caller } from "./test/api.ts";
import { flowOf } from "./test/flow.ts";


const SIGN = { typedName: "Priya Raman", consent: true };


describe("an approval sent from a proposal revision that was replaced meanwhile", () => {
  async function replaced() {
    const repo = new Repo(new MemoryTable());
    const s = await seed(repo, OP);
    const app = createApp({ cfg, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), texter: new MemoryTexter(), storage: new MemoryStorage() });
    const call = caller(() => app);
    const f = await flowOf(repo, s);
    const read = f.items.filter((i) => i.kind === "proposal").at(-1)!;
    // neon1 adds to the scope and issues the next revision. Option B itself is as it was
    expect((await call(OP, "POST", `${f.path}/items`, { kind: "requirement", title: "Also move the old archive", fields: { priority: "must" } })).status).toBe(201);
    const next = await call(OP, "POST", `${f.path}/proposals`, { note: "The scope grew" });
    expect(next.status).toBe(201);
    return { repo, s, call, f, read, next: next.json as Item, b: f.opt("B") };
  }

  it("is refused, so nobody signs a revision they haven't read", async () => {
    const { repo, s, call, f, read, b } = await replaced();
    const r = await call(s.raj.email, "POST", `${f.path}/items/${b.id}/approve`, { version: b.version, proposal: read.id, signature: SIGN });
    expect(r.status).toBe(409);
    expect(r.json.error).toBe("proposal_changed");
    expect((await repo.listItems(f.p.tenantId, f.p.id)).filter((i) => i.kind === "decision")).toHaveLength(0);
  });

  it("goes through once the revision in force is the one named", async () => {
    const { s, call, f, next, b } = await replaced();
    const r = await call(s.raj.email, "POST", `${f.path}/items/${b.id}/approve`, { version: b.version, proposal: next.id, signature: SIGN });
    expect(r.status).toBe(201);
    expect(r.json.decision.fields.proposalId).toBe(next.id);
  });
});


describe("a dispute neon1 has answered", () => {
  beforeEach(issueDeposit);

  it("stays on the invoice, and the invoice isn't held a second time", async () => {
    const url = `${path}/invoices/${inv.id}/dispute`;
    const first = await call(s.raj.email, "POST", url, { version: inv.version, cents: 50_000, reason: "Not what we agreed" });
    expect(first.status).toBe(200);
    const answered = await call(OP, "POST", `${url}/resolve`, { version: first.json.version, note: "Agreed in part", creditCents: 20_000 });
    expect(answered.status).toBe(200);
    const again = await call(s.raj.email, "POST", url, { version: answered.json.version, cents: 205_000, reason: "Still not right" });
    expect(again.status).toBe(409);
    expect(again.json.error).toBe("answered");
    const now = (await items()).find((i) => i.id === inv.id)!;
    expect(now.fields.dispute).toMatchObject({ cents: 50_000, reason: "Not what we agreed", resolved: { creditCents: 20_000 } });
    expect(balanceOf(now, await items())).toBe(205_000);
  });
});


describe("what neon1 paid for a purchase, and what is billed for it", () => {
  beforeEach(issueDeposit);

  /** A purchase the client agreed neon1 buys, bought at `actual` */
  async function bought(title: string, actual: string) {
    const made = await call(OP, "POST", `${path}/items`, { kind: "purchase", title, fields: { buyer: "neon1", estimate: "$100", amount: 100 } });
    const agreed = await call(s.raj.email, "POST", `${path}/items/${made.json.id}/agree`, { version: made.json.version, initials: "PR" });
    expect(agreed.status).toBe(200);
    return call(OP, "PATCH", `${path}/items/${agreed.json.id}`, { version: agreed.json.version, status: "bought", fields: { ...agreed.json.fields, actual } });
  }
  const issue = (d: Item) => call(OP, "POST", `${path}/invoices/${d.id}/issue`, { version: d.version });

  it("is billed when the cost was typed without a dollar sign", async () => {
    expect((await bought("Label printer", "180")).status).toBe(200);
    const draft = await call(OP, "POST", `${path}/invoices`, { type: "reimbursement" });
    expect(draft.status).toBe(201);
    expect(draft.json.fields.lines).toMatchObject([{ unitCents: 18_000 }]);
  });

  it("isn't saved as bought with a cost nobody can read as an amount", async () => {
    const r = await bought("Label printer", "see receipt");
    expect(r.status).toBe(400);
    expect(reimbursementLines([{ id: "i1", kind: "purchase", status: "bought", title: "x", fields: { buyer: "neon1", actual: "1,234.5" } }])).toMatchObject([{ unitCents: 123_450 }]);
  });

  it("is never billed for more than the receipt", async () => {
    const p = (await bought("Cable", "$19.99")).json as Item;
    const draft = await call(OP, "POST", `${path}/invoices`, { type: "reimbursement", lines: [{ text: "Cable (at cost)", unitCents: 4_999, ref: p.id }] });
    const r = await issue(draft.json);
    expect(r.status).toBe(409);
    expect(r.json.error).toBe("over_receipt");
  });

  it("is checked again when the cost was corrected after the invoice was drafted", async () => {
    const p = (await bought("Label printer", "$180")).json as Item;
    const draft = await call(OP, "POST", `${path}/invoices`, { type: "reimbursement" });
    expect((await call(OP, "PATCH", `${path}/items/${p.id}`, { version: p.version, fields: { ...p.fields, actual: "$150" } })).status).toBe(200);
    expect((await issue(draft.json)).json.error).toBe("over_receipt");
  });

  it("keeps its cost once an issued invoice bills it", async () => {
    const p = (await bought("Label printer", "$180")).json as Item;
    const draft = await call(OP, "POST", `${path}/invoices`, { type: "reimbursement" });
    expect((await issue(draft.json)).status).toBe(200);
    const r = await call(OP, "PATCH", `${path}/items/${p.id}`, { version: p.version, fields: { ...p.fields, actual: "$90" } });
    expect(r.status).toBe(409);
    expect(r.json.error).toBe("billed");
    // Everything else about it can still change
    expect((await call(OP, "PATCH", `${path}/items/${p.id}`, { version: p.version, fields: { ...p.fields, vendor: "Staples" } })).status).toBe(200);
  });
});


describe("an invoice that asks for nothing, or less", () => {
  beforeEach(issueDeposit);

  it.each([[-50_000, "takes money off"], [0, "comes to nothing"]])("isn't issued when it %s", async (unitCents) => {
    const d = (await items()).find((i) => i.kind === "decision")!;
    const draft = await call(OP, "POST", `${path}/invoices`, { type: "progress", lines: [{ text: "Adjustment", unitCents, ref: d.id }] });
    expect(draft.status).toBe(201);
    const r = await call(OP, "POST", `${path}/invoices/${draft.json.id}/issue`, { version: draft.json.version });
    expect(r.status).toBe(409);
    expect(r.json.error).toBe("nothing_due");
  });
});


describe("the day a payment by hand, or money sent back, is dated", () => {
  beforeEach(issueDeposit);

  it("can't be a day that hasn't come", async () => {
    const pay = (receivedAt: string) => call(OP, "POST", `${path}/invoices/${inv.id}/payments`, { amountCents: 1_000, method: "check", ref: receivedAt, receivedAt });
    const today = todayIn(s.acme.timeZone);
    expect((await pay(plusDays(today, 30))).status).toBe(400);
    // neon1 can be a day ahead of the client's clock
    expect((await pay(plusDays(today, 1))).status).toBe(201);
    expect((await pay(today)).status).toBe(201);
  });

  it("holds for money sent back on a credit too", async () => {
    expect(await pays()).toBe(200);
    const draft = await call(OP, "POST", `${path}/invoices`, { type: "credit", appliesTo: inv.id, lines: [{ text: "Goodwill", unitCents: -40_000 }] });
    expect((await call(OP, "POST", `${path}/invoices/${draft.json.id}/issue`, { version: draft.json.version })).status).toBe(200);
    const credit = (await items()).find((i) => i.id === draft.json.id)!;
    const sent = (sentOn: string) => call(OP, "POST", `${path}/invoices/${credit.id}/sent`, { version: credit.version, method: "check", ref: "88", sentOn });
    expect((await sent(plusDays(todayIn(s.acme.timeZone), 30))).status).toBe(400);
    expect((await sent(todayIn(s.acme.timeZone))).status).toBe(200);
  });
});


describe("a fixed price typed without a dollar sign", () => {
  it("is refused, since nothing could be drafted or checked against it", () => {
    expect(priceTextProblem({ pricing: "fixed", cost: "4,800 fixed" })).toMatch(/dollar sign/);
    expect(priceTextProblem({ pricing: "fixed", cost: "$4,800 fixed" })).toBeUndefined();
    // A price still in words, or not written yet, stays allowed
    expect(priceTextProblem({ pricing: "fixed", cost: "Depends on the number of seats" })).toBeUndefined();
    expect(priceTextProblem({ pricing: "fixed", cost: "" })).toBeUndefined();
    expect(priceTextProblem({ pricing: "estimate", cost: "20 to 24 hours" })).toBeUndefined();
  });
});


describe("money given back at Stripe with nothing on the invoice", () => {
  beforeEach(issueDeposit);
  const k = () => ({ repo, cfg, d: { repo, cfg, payments, mailer } }) as unknown as Parameters<typeof sweepMissedPayments>[0];
  const t0 = Date.parse("2026-12-10T15:00:00Z");
  const sweep = (minutes: number) => sweepMissedPayments(k(), new Date(t0 + minutes * 60_000));
  const told = () => mailer.sent.filter((m) => m.to.includes(OP) && /refund/i.test(m.subject));

  async function refundedAtStripe() {
    expect(await pays()).toBe(200);
    const page = payments.sessions.at(-1)!;
    payments.heard = [{ id: "look_1", type: "checkout.session.completed", created: Math.floor(t0 / 1000) - 3_600, refunded: true, session: { id: page.id, mode: "payment", amountTotal: page.amountCents, paymentStatus: "paid", paymentIntent: "pi_1", metadata: page.metadata } }] as never;
  }

  it("is told to neon1 once, after an hour to record it", async () => {
    await refundedAtStripe();
    await sweep(0);
    expect(told()).toHaveLength(0);
    await sweep(65);
    expect(told()).toHaveLength(1);
    await sweep(130);
    expect(told()).toHaveLength(1);
  });

  it("is no news when a credit's money is recorded as sent back", async () => {
    await refundedAtStripe();
    const draft = await call(OP, "POST", `${path}/invoices`, { type: "credit", appliesTo: inv.id, lines: [{ text: "Goodwill", unitCents: -40_000 }] });
    expect((await call(OP, "POST", `${path}/invoices/${draft.json.id}/issue`, { version: draft.json.version })).status).toBe(200);
    const credit = (await items()).find((i) => i.id === draft.json.id)!;
    expect((await call(OP, "POST", `${path}/invoices/${credit.id}/sent`, { version: credit.version, method: "card", ref: "re_1", sentOn: todayIn(s.acme.timeZone) })).status).toBe(200);
    await sweep(0);
    await sweep(65);
    expect(told()).toHaveLength(0);
  });
});

describe("a payment method saved after its admin was removed", () => {
  beforeEach(issueDeposit);
  it("isn't kept, and the one on file stays", async () => {
    const T = `/t/${s.acme.id}`;
    const open = async (email: string) => {
      const m = await call(email, "GET", `${T}/billing/method`);
      expect((await call(email, "POST", `${T}/billing/method/setup`, { hash: m.json.authorization.hash, consent: true })).status).toBe(200);
      return payments.setups.at(-1)!;
    };
    const first = await open(s.raj.email);
    payments.complete(first.id, "card");
    await notice("setup_intent.succeeded", { object: "setup_intent", id: first.id });
    const onFile = (await repo.getTenant(s.acme.id))!.payMethod!;
    expect(onFile).toBeTruthy();
    // Priya opens Stripe's page for another card, and is removed before finishing it
    const tomas = (await repo.getMember(s.acme.id, s.dana.id))!;
    await repo.table.write([repo.memberOp({ ...tomas, access: "admin", version: tomas.version + 1 }, { version: tomas.version })]);
    const second = await open(s.raj.email);
    expect((await call(OP, "POST", `/orgs/${s.acme.id}/members/${s.raj.id}/off`, {})).status).toBe(200);
    payments.complete(second.id, "card");
    await notice("setup_intent.succeeded", { object: "setup_intent", id: second.id });
    expect((await repo.getTenant(s.acme.id))!.payMethod!.id).toBe(onFile.id);
  });
});

describe("the answer to an invoice dispute", () => {
  const base = { orgName: "Harborline", trial: false, by: "neon1", url: "https://example.invalid", action: "invoice.dispute_resolved" };
  const next = "If you don't agree with the answer, write to neon1 in the project's chat or by email.";

  it("tells the client where to go when they don't agree, also when the answer is long", () => {
    for (const note of ["The hours are as logged", "The hours are as logged, and the log for the week of December 14 is attached to the handover with each entry and who worked it"]) {
      const mail = noticeEmail({ ...base, summary: `FLOW-1: answered the dispute on INV-0041: ${note}` } as never);
      expect(mail.text).toContain(next);
      expect(mail.html).toContain("write to neon1 in the project");
    }
  });

  it("doesn't tell neon1 to write to itself", () => {
    expect(noticeEmail({ ...base, operator: true, summary: "FLOW-1: answered the dispute on INV-0041: The hours are as logged" } as never).text).not.toContain(next);
  });
});
