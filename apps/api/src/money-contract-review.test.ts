// apps/api/src/money-contract-review.test.ts - What a second reading of the money and contract rules found: a billed
// purchase's cost changed by way of who buys it, a billed purchase whose invoice was credited in full, and a card or bank
// account kept on the return from Stripe for someone no longer an admin. Memory store, synthetic data.


import type { Item } from "@1neon/domain";
import { beforeEach, describe, expect, it } from "vitest";
import { call, inv, issueDeposit, items, notice, path, payments, repo, s, OP } from "./test/card-invoice.ts";


describe("a purchase an issued invoice bills", () => {
  beforeEach(issueDeposit);

  /** A purchase the client agreed neon1 buys, bought for $180 and billed at that on an issued invoice */
  async function billed() {
    const made = await call(OP, "POST", `${path}/items`, { kind: "purchase", title: "Label printer", fields: { buyer: "neon1", estimate: "$200", amount: 200 } });
    const agreed = await call(s.raj.email, "POST", `${path}/items/${made.json.id}/agree`, { version: made.json.version, initials: "PR" });
    const p = (await call(OP, "PATCH", `${path}/items/${agreed.json.id}`, { version: agreed.json.version, status: "bought", fields: { ...agreed.json.fields, actual: "$180" } })).json as Item;
    const draft = await call(OP, "POST", `${path}/invoices`, { type: "reimbursement" });
    const issued = await call(OP, "POST", `${path}/invoices/${draft.json.id}/issue`, { version: draft.json.version });
    expect(issued.status).toBe(200);
    return { p, invoice: issued.json as Item };
  }
  const now = async (id: string) => (await items()).find((i) => i.id === id)!;

  it("keeps who bought it, so its cost can't be changed by way of the buyer", async () => {
    const { p } = await billed();
    // Set back to To buy and handed to the client, its cost would be anyone's to type, and the invoice would no longer match
    const back = await call(OP, "PATCH", `${path}/items/${p.id}`, { version: p.version, status: "open", fields: { ...p.fields, buyer: "client" } });
    expect(back.json.error).toBe("billed");
    expect(back.status).toBe(409);
    const moved = await call(OP, "PATCH", `${path}/items/${p.id}`, { version: p.version, fields: { ...p.fields, buyer: "client" } });
    expect(moved.status).toBe(409);
    expect((await now(p.id)).fields).toMatchObject({ buyer: "neon1", actual: "$180" });
  });

  it("can have its cost corrected once a credit has taken all of it off that invoice", async () => {
    const { p, invoice } = await billed();
    const draft = await call(OP, "POST", `${path}/invoices`, { type: "credit", appliesTo: invoice.id, lines: [{ text: "Label printer, billed at the wrong cost", unitCents: -18_000, ref: p.id }] });
    expect(draft.status).toBe(201);
    expect((await call(OP, "POST", `${path}/invoices/${draft.json.id}/issue`, { version: draft.json.version })).status).toBe(200);
    // The refusal said to credit the invoice. With that done, the receipt's real amount goes on, and is billed
    const fixed = await call(OP, "PATCH", `${path}/items/${p.id}`, { version: p.version, fields: { ...p.fields, actual: "$195" } });
    expect(fixed.status).toBe(200);
    const again = await call(OP, "POST", `${path}/invoices`, { type: "reimbursement", lines: [{ text: "Label printer (at cost)", unitCents: 19_500, ref: p.id }] });
    expect((await call(OP, "POST", `${path}/invoices/${again.json.id}/issue`, { version: again.json.version })).status).toBe(200);
  });

  it("still keeps its cost after a credit for only part of it", async () => {
    const { p, invoice } = await billed();
    const draft = await call(OP, "POST", `${path}/invoices`, { type: "credit", appliesTo: invoice.id, lines: [{ text: "Label printer, part", unitCents: -3_000, ref: p.id }] });
    expect((await call(OP, "POST", `${path}/invoices/${draft.json.id}/issue`, { version: draft.json.version })).status).toBe(200);
    const r = await call(OP, "PATCH", `${path}/items/${p.id}`, { version: p.version, fields: { ...p.fields, actual: "$150" } });
    expect(r.json.error).toBe("billed");
  });
});


describe("a payment method kept on the return from Stripe", () => {
  beforeEach(issueDeposit);

  it("isn't kept for someone who is no longer an admin, whoever brings it back", async () => {
    const T = `/t/${s.acme.id}`;
    const open = async (email: string) => {
      const m = await call(email, "GET", `${T}/billing/method`);
      expect((await call(email, "POST", `${T}/billing/method/setup`, { hash: m.json.authorization.hash, consent: true })).status).toBe(200);
      return payments.setups.at(-1)!;
    };
    // Dana is an admin too. Raj opens Stripe's page, is turned off, and finishes it
    const dana = (await repo.getMember(s.acme.id, s.dana.id))!;
    await repo.table.write([repo.memberOp({ ...dana, access: "admin", version: dana.version + 1 }, { version: dana.version })]);
    const page = await open(s.raj.email);
    expect((await call(OP, "POST", `/orgs/${s.acme.id}/members/${s.raj.id}/off`, {})).status).toBe(200);
    payments.complete(page.id, "card");
    // Its address reaches a current admin before Stripe's own notice does
    const r = await call(s.dana.email, "POST", `${T}/billing/method/confirm`, { saved: page.id });
    expect(r.status).toBe(409);
    expect(r.json.error).toBe("not_admin");
    expect((await repo.getTenant(s.acme.id))!.payMethod).toBeUndefined();
    // Stripe's notice, repeated, changes nothing
    await notice("setup_intent.succeeded", { object: "setup_intent", id: page.id });
    await notice("setup_intent.succeeded", { object: "setup_intent", id: page.id });
    expect((await repo.getTenant(s.acme.id))!.payMethod).toBeUndefined();
    expect(inv.id).toBeTruthy();
  });
});
