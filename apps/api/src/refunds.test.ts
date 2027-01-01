// apps/api/src/refunds.test.ts - Refunds neon1 makes in Stripe (refund.*): recorded once whatever order the notices come
// in, never owed again, counted once beside a credit, and a refunded deposit is asked for again by the final invoice.


import { InvoiceFields, finalLines, invoiceTotal, refundsOn, todayIn, workAccount } from "@1neon/domain";
import { beforeEach, describe, expect, it } from "vitest";
import { sweepRefunds } from "./refunds.ts";
import { OP, call, cfg, dispute, inv, issueDeposit, items, mailer, notice, now, path, payments, repo, s } from "./test/card-invoice.ts";
import { WHOLE, at, back, credit, decision, invoice, issue, kept, log, payment, refund, says, sec, setup, told } from "./test/refund-steps.ts";


beforeEach(setup);


describe("a refund made in Stripe", () => {
  it("in full: shows on the payment, isn't owed again, and reads refunded", async () => {
    await refund("re_1", WHOLE);
    expect(await kept()).toEqual([["re_1", WHOLE, "succeeded"]]);
    expect(await now()).toEqual({ status: "paid", owed: 0, payable: 0, state: "refunded" });
    expect(await back()).toBe(0);
    expect(await log("payment.refunded")).toEqual([expect.stringMatching(/\$2,250\.00 paid on INV-\S+ was refunded on .+ to the card it came from\. It isn't owed on this invoice, and the final invoice doesn't take it off$/)]);
  });

  it("in part, twice: keeps both and stays paid", async () => {
    await refund("re_1", 50_000);
    await refund("re_2", 25_000);
    expect(await kept()).toEqual([["re_1", 50_000, "succeeded"], ["re_2", 25_000, "succeeded"]]);
    expect(await now()).toMatchObject({ status: "paid", owed: 0, state: "paid" });
    expect(refundsOn(await invoice(), await items())).toEqual({ sent: 0, waived: 75_000 });
    expect(await log("payment.refunded")).toHaveLength(2);
  });

  it("heard of again, or from pending to succeeded, writes and says nothing more", async () => {
    await refund("re_1", 50_000, "pending");
    await refund("re_1", 50_000, "succeeded", "refund.updated");
    const was = (await payment()).version;
    await says("refund.created", "re_1", 50_000, "pending");
    await says("refund.updated", "re_1", 50_000, "succeeded");
    await sweepRefunds({ repo, cfg, d: { payments, mailer } } as never);
    expect((await payment()).version).toBe(was);
    expect(await kept()).toEqual([["re_1", 50_000, "succeeded"]]);
    expect(await log("payment.refunded")).toHaveLength(1);
  });

  it("two notices at once record it once", async () => {
    at("re_1", 50_000, "succeeded");
    await Promise.all([says("refund.created", "re_1", 50_000, "succeeded"), says("refund.updated", "re_1", 50_000, "succeeded")]);
    expect(await log("payment.refunded")).toHaveLength(1);
  });

  it("an older answer from Stripe never lands on a newer one", async () => {
    at("re_1", 50_000, "succeeded");
    const real = payments.refunds.bind(payments);
    let first = true;
    payments.refunds = async (of) => {
      const answer = await real(of);
      // While the first look waits on Stripe, the refund fails and its notice is recorded
      if (first) { first = false; await refund("re_1", 50_000, "failed", "refund.failed"); }
      return answer;
    };
    expect(await says("refund.created", "re_1", 50_000, "succeeded")).toBe(200);
    expect(await kept()).toEqual([["re_1", 50_000, "failed"]]);
  });

  it("on a part-paid invoice leaves only the rest owed", async () => {
    await issueDeposit();
    await call(OP, "POST", `${path}/invoices/${inv.id}/payments`, { amountCents: 125_000, method: "check", ref: "88", receivedAt: todayIn(undefined) });
    expect((await call(s.raj.email, "POST", `${path}/invoices/${inv.id}/pay`, {})).status).toBe(200);
    const page = payments.sessions.at(-1)!;
    payments.intents.set("pi_1", page.metadata);
    // $1,000 of it is paid in Stripe, as if the page had asked for less
    await notice("checkout.session.completed", { object: "checkout.session", id: page.id, amount_total: 40_000, payment_status: "paid", payment_intent: "pi_1", payment_method_types: ["card"], metadata: page.metadata });
    expect(await now()).toMatchObject({ status: "issued", owed: 60_000 });
    await refund("re_1", 40_000);
    expect(await now()).toMatchObject({ status: "issued", owed: 60_000, payable: 60_000 });
  });
});


describe("a refund that fails", () => {
  it("after it succeeded: no longer counts, the client hears, and neon1 is told once", async () => {
    await refund("re_1", 50_000);
    await refund("re_1", 50_000, "failed", "refund.failed", { reason: "expired_or_canceled_card" });
    await says("refund.failed", "re_1", 50_000, "failed");
    // The notice that it succeeded comes last
    await says("refund.updated", "re_1", 50_000, "succeeded");
    expect(await kept()).toEqual([["re_1", 50_000, "failed"]]);
    expect(await now()).toMatchObject({ status: "paid", owed: 0, state: "paid" });
    expect(await log("payment.refund_failed")).toEqual([expect.stringContaining("the refund of $500.00 on INV-")]);
    expect(told(/Refund failed/)).toHaveLength(1);
    expect(told(/Refund failed/)[0]!.text).toContain("expired or canceled card");
  });

  it("never heard of before: is kept, alerts neon1, and tells the client nothing", async () => {
    await refund("re_1", 50_000, "canceled", "refund.updated");
    expect(await kept()).toEqual([["re_1", 50_000, "canceled"]]);
    expect(await log("payment.refund_failed")).toEqual([]);
    expect(told(/Refund canceled/)).toHaveLength(1);
  });

  it("because the bank was disputing it: says not to refund it again", async () => {
    await refund("re_1", WHOLE, "pending");
    await dispute("needs_response");
    await refund("re_1", WHOLE, "failed", "refund.failed", { reason: "charge_for_pending_refund_disputed" });
    expect(told(/Refund failed/)[0]!.text).toContain("don't refund it again");
    expect(told(/Refund failed/)[0]!.text).not.toContain("Stripe balance");
    await dispute("lost", "charge.dispute.closed");
    expect(await now()).toMatchObject({ status: "issued", owed: WHOLE });
  });

  it("is told again when the alert couldn't be sent", async () => {
    const send = mailer.send.bind(mailer);
    mailer.send = async () => { throw new Error("mail is down"); };
    at("re_1", 50_000, "failed");
    expect(await says("refund.failed", "re_1", 50_000, "failed")).toBe(500);
    mailer.send = send;
    expect(await says("refund.failed", "re_1", 50_000, "failed")).toBe(200);
    expect(told(/Refund failed/)).toHaveLength(1);
  });
});


describe("beside a credit", () => {
  it("given first: the refund is its money going back, with nothing left to send", async () => {
    await credit(50_000);
    expect(await back()).toBe(50_000);
    await refund("re_1", 50_000);
    expect(await back()).toBe(0);
    expect(refundsOn(await invoice(), await items())).toEqual({ sent: 50_000, waived: 0 });
    expect(await now()).toMatchObject({ status: "paid", owed: 0 });
  });

  it("already recorded as sent: counts once", async () => {
    const c = await credit(50_000);
    expect((await call(OP, "POST", `${path}/invoices/${c.id}/sent`, { version: c.version, method: "card", sentOn: todayIn(undefined) })).status).toBe(200);
    await refund("re_1", 50_000);
    expect(refundsOn(await invoice(), await items())).toEqual({ sent: 50_000, waived: 0 });
    expect(await now()).toMatchObject({ status: "paid", owed: 0 });
    expect(await back()).toBe(0);
  });

  it("sent by check, and another sum refunded in Stripe: both count", async () => {
    const c = await credit(50_000);
    await call(OP, "POST", `${path}/invoices/${c.id}/sent`, { version: c.version, method: "check", ref: "1002", sentOn: todayIn(undefined) });
    await refund("re_1", 30_000);
    expect(refundsOn(await invoice(), await items())).toEqual({ sent: 50_000, waived: 30_000 });
    expect(await now()).toMatchObject({ status: "paid", owed: 0 });
  });

  it("given after: takes the refund over, and can't be recorded as sent a second time", async () => {
    await refund("re_1", 50_000);
    const c = await credit(50_000);
    expect(refundsOn(await invoice(), await items())).toEqual({ sent: 50_000, waived: 0 });
    expect((await call(OP, "POST", `${path}/invoices/${c.id}/sent`, { version: c.version, method: "card", sentOn: todayIn(undefined) })).status).toBe(409);
  });

  it("whose refund fails: that money is to be sent back again", async () => {
    const c = await credit(50_000);
    await refund("re_1", 50_000);
    await refund("re_1", 50_000, "failed", "refund.failed");
    expect(await back()).toBe(50_000);
    expect(told(/Refund failed/)[0]!.text).toContain(`record it as sent on ${String(c.fields.number)}`);
  });
});


describe("a refunded deposit", () => {
  const price = async () => { const d = (await items()).find((i) => i.kind === "decision")!; return workAccount(d as never, await items()); };
  const total = (lines: { qty: number; unitCents: number }[]) => lines.reduce((n, l) => n + l.qty * l.unitCents, 0);

  it("doesn't come off the final invoice", async () => {
    const before = total(finalLines(await decision(), await items()));
    await refund("re_1", WHOLE);
    expect((await price()).billed).toBe(0);
    expect(total(finalLines(await decision(), await items()))).toBe(before + WHOLE);
    const { out } = await issue({ type: "final" });
    expect(out.status).toBe(200);
    expect(invoiceTotal(InvoiceFields.parse(out.json.fields))).toBe(before + WHOLE);
  });

  it("in part comes off by what was kept", async () => {
    const before = total(finalLines(await decision(), await items()));
    await refund("re_1", 50_000);
    expect(total(finalLines(await decision(), await items()))).toBe(before + 50_000);
  });

  it("stops a final drafted before it", async () => {
    const made = await call(OP, "POST", `${path}/invoices`, { type: "final" });
    expect(made.status).toBe(201);
    await refund("re_1", WHOLE);
    const out = await call(OP, "POST", `${path}/invoices/${made.json.id}/issue`, { version: made.json.version });
    expect(out.status).toBe(409);
  });

  it("after the final was issued lowers the price, and isn't billed again", async () => {
    const { out } = await issue({ type: "final" });
    expect(out.status).toBe(200);
    await refund("re_1", WHOLE, "succeeded", "refund.created", { created: sec(5) });
    expect(finalLines(await decision(), await items())).toEqual([]);
    expect(await price()).toMatchObject({ unbilled: 0, discounts: WHOLE });
  });

  it("that fails after the final asked for it again can't be billed on top", async () => {
    await refund("re_1", WHOLE);
    const made = await call(OP, "POST", `${path}/invoices`, { type: "final" });
    await refund("re_1", WHOLE, "failed", "refund.failed");
    expect((await call(OP, "POST", `${path}/invoices/${made.json.id}/issue`, { version: made.json.version })).status).toBe(409);
  });

  it("can be asked for again, and its invoice can be voided", async () => {
    await refund("re_1", WHOLE, "pending");
    expect((await call(OP, "POST", `${path}/invoices/${inv.id}/void`, { version: (await invoice()).version, reason: "Started over" })).status).toBe(409);
    await refund("re_1", WHOLE, "succeeded", "refund.updated");
    expect((await call(OP, "POST", `${path}/invoices/${inv.id}/void`, { version: (await invoice()).version, reason: "Started over" })).status).toBe(200);
    expect((await issue({ type: "deposit" })).out.status).toBe(200);
  });
});
