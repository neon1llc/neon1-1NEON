// apps/api/src/reversals.test.ts - neon1 reverses a payment it recorded by hand: what is owed again and when, who may, and
// which payments. Memory store, synthetic data. The invoice is FLOW-1's $2,250 deposit.


import { invoiceState, longDay, type Item } from "@1neon/domain";
import { beforeEach, describe, expect, it } from "vitest";
import { OP, call, inv, issueDeposit, items, path, pays, repo, s } from "./test/card-invoice.ts";
import { WHY, change, invoice, on, owed, paid, parts, pay, reverse, said, setup, today } from "./test/reversal-steps.ts";


beforeEach(setup);


describe("reversing a payment", () => {
  it("keeps the payment as it was typed, adds the reversal beside it, and opens the invoice again", async () => {
    const p = await paid(225_000);
    expect((await invoice()).status).toBe("paid");
    const r = await reverse(p);
    expect(r.status, JSON.stringify(r.json)).toBe(200);
    const kept = (await items()).find((i) => i.id === p.id)!;
    expect(kept.fields).toMatchObject({ amountCents: 225_000, method: "check", ref: "1042", receivedAt: today });
    expect(kept.fields.reversals).toEqual([expect.objectContaining({ cents: 225_000, state: "lost", at: today, hand: expect.objectContaining({ note: WHY }) })]);
    expect(await invoice()).toMatchObject({ status: "issued" });
    expect((await invoice()).completedAt).toBeUndefined();
    expect(await owed()).toBe(225_000);
    expect(await said()).toEqual([`FLOW-1: $2,250.00 recorded on ${String(inv.fields.number)} as received ${longDay(today)} was reversed, so $2,250.00 is owed again, due ${longDay(on(15))}: ${WHY}`]);
  });

  it("keeps whether the bank returned it or it was recorded by mistake, when said", async () => {
    const hand = async (id: string) => ((await items()).find((i) => i.id === id)!.fields.reversals as { hand: object }[])[0]!.hand;
    const a = await paid(100_000), b = await paid(50_000, { ref: "1043" }), c = await paid(25_000, { ref: "1044" });
    expect((await reverse(a, { why: "mistake" })).status).toBe(200);
    expect((await reverse(b)).status).toBe(200);
    expect((await reverse(c, { why: "other" })).status).toBe(400);
    expect(await hand(a.id)).toMatchObject({ why: "mistake" });
    expect(await hand(b.id)).not.toHaveProperty("why");
  });

  it("is due 15 days later, and the unpaid rest keeps its own day", async () => {
    const p = await paid(100_000);
    await reverse(p);
    expect(await parts()).toEqual([{ cents: 125_000, due: on(-10) }, { cents: 100_000, due: on(15), reversed: true }]);
    expect(invoiceState(await invoice(), await items(), today)).toBe("overdue");
  });

  it.each([[14, 15], [15, 15], [16, 16]])("is never due before the invoice's own day (%s days off gives %s)", async (own, due) => {
    await change({ dueDate: on(own) });
    await reverse(await paid(225_000));
    expect((await parts()).map((x) => [x.cents, x.due])).toEqual([[225_000, on(due)]]);
  });

  it("counts what came in since toward the earliest part, to the cent", async () => {
    await reverse(await paid(100_000));
    await paid(124_999, { ref: "1043" });
    expect(await parts()).toEqual([{ cents: 1, due: on(-10) }, { cents: 100_000, due: on(15), reversed: true }]);
    await paid(2, { ref: "1044" });
    expect(await parts()).toEqual([{ cents: 99_999, due: on(15), reversed: true }]);
    await paid(99_999, { ref: "1045" });
    expect((await invoice()).status).toBe("paid");
  });

  it("adds up payments reversed on one day, and keeps days apart otherwise", async () => {
    const a = await paid(50_000), b = await paid(60_000, { ref: "1043" }), c = await paid(70_000, { ref: "1044" });
    await reverse(a); await reverse(b); await reverse(c);
    expect(await parts()).toEqual([{ cents: 45_000, due: on(-10) }, { cents: 180_000, due: on(15), reversed: true }]);
    const was = (await items()).find((i) => i.id === a.id)!;
    await repo.table.write([repo.itemOp({ ...was, fields: { ...was.fields, reversals: [{ ...(was.fields.reversals as object[])[0], at: on(-5) }] }, version: was.version + 1 } as never, { version: was.version })]);
    expect(await parts()).toEqual([{ cents: 45_000, due: on(-10) }, { cents: 50_000, due: on(10), reversed: true }, { cents: 130_000, due: on(15), reversed: true }]);
    // Every list of dates names all three
    const docs = (await call(s.raj.email, "GET", `/t/${s.acme.id}/docs`)).json.invoices.find((x: { id: string }) => x.id === inv.id);
    expect(docs).toMatchObject({ dueDate: on(-10), later: { cents: 50_000, due: on(10) }, stillLater: [{ cents: 130_000, due: on(15) }] });
  });

  it("keeps the disputed part neon1 answered on its own day, beside what was reversed", async () => {
    const act = async (at: string, body: object, as = OP) => expect((await call(as, "POST", `${path}/invoices/${inv.id}/${at}`, { version: (await invoice()).version, ...body })).status).toBe(200);
    const p = await paid(100_000);
    await act("dispute", { cents: 50_000, reason: "Not what we agreed" }, s.raj.email);
    await reverse(p);
    // Only what isn't in dispute is asked for
    expect(await parts()).toEqual([{ cents: 75_000, due: on(-10) }, { cents: 100_000, due: on(15), reversed: true }]);
    await act("dispute/resolve", { note: "The work matches the option." });
    const d = (await invoice()).fields.dispute as { resolved: object };
    await change({ dispute: { ...d, resolved: { ...d.resolved, due: on(3) } } });
    expect(await parts()).toEqual([{ cents: 75_000, due: on(-10) }, { cents: 50_000, due: on(3), answered: true }, { cents: 100_000, due: on(15), reversed: true }]);
  });
});


describe("an invoice that was settled", () => {
  it("has its new day on the invoice itself, so an older release reads it too, and the rest when settled by two payments", async () => {
    const a = await paid(100_000), b = await paid(125_000, { ref: "1043" });
    await reverse(a);
    expect((await invoice()).fields.dueDate).toBe(on(15));
    await reverse(b);
    expect(await parts()).toEqual([{ cents: 225_000, due: on(15), reversed: true }]);
  });

  it("is one part when a part payment is reversed the day a 15-day invoice went out", async () => {
    await change({ dueDate: on(15) });
    await reverse(await paid(100_000));
    expect(await parts()).toEqual([{ cents: 225_000, due: on(15), reversed: true }]);
  });

  it("leaves an open invoice's own day alone", async () => {
    await reverse(await paid(100_000));
    expect((await invoice()).fields.dueDate).toBe(on(-10));
  });

  it("stops a final invoice drafted while the deposit was paid from saying so", async () => {
    const p = await paid(225_000);
    const d = (await call(OP, "POST", `${path}/invoices`, { type: "final" })).json as Item;
    // As the final on an hourly estimate words it (finalLines)
    const line = (d.fields.lines as { text: string }[])[0]!;
    await repo.table.write([repo.itemOp({ ...d, fields: { ...d.fields, lines: [{ ...line, text: `Work, less the deposit on ${String(inv.fields.number)}, paid ${longDay(today)}` }] }, version: d.version + 1 }, { version: d.version })]);
    await reverse(p);
    expect((await call(OP, "POST", `${path}/invoices/${d.id}/issue`, { version: d.version + 1 })).json.error).toBe("deposit_unpaid");
  });
});


describe("who and what", () => {
  it("is neon1's alone", async () => {
    const p = await paid(225_000);
    expect((await reverse(p, {}, s.raj.email)).status).toBe(403);
    expect(await owed()).toBe(0);
  });

  it.each([["", 400], ["  a ", 400], ["abc", 200], ["x".repeat(200), 200], ["x".repeat(201), 400]])("needs a reason of 3 to 200 characters (%j)", async (reason, status) => {
    expect((await reverse(await paid(225_000), { reason })).status).toBe(status);
  });

  it("leaves what Stripe took to Stripe", async () => {
    await pays();
    const p = (await items()).find((i) => i.kind === "payment" && i.fields.invoiceId === inv.id)!;
    expect(await reverse(p)).toMatchObject({ status: 409, json: { error: "not_by_hand" } });
    expect(await owed()).toBe(0);
  });

  it("leaves one Stripe's record was tied to, whatever its reference says", async () => {
    const p = await paid(225_000), was = (await items()).find((i) => i.id === p.id)!;
    await repo.table.write([repo.itemOp({ ...was, fields: { ...was.fields, stripe: { session: "cs_1", intent: "pi_1" } }, version: was.version + 1 }, { version: was.version })]);
    expect((await reverse({ id: p.id, version: was.version + 1 })).json.error).toBe("not_by_hand");
  });

  it("leaves one typed with a Stripe number to Stripe, and one still clearing or refused alone", async () => {
    const p = await paid(225_000, { method: "card", ref: "Stripe pi_77" });
    expect((await reverse(p)).json.error).toBe("not_by_hand");
    for (const status of ["pending", "failed"] as const) {
      const was = (await items()).find((i) => i.id === p.id)!;
      await repo.table.write([repo.itemOp({ ...was, status, fields: { ...was.fields, ref: "1042" }, version: was.version + 1 }, { version: was.version })]);
      expect((await reverse({ id: p.id, version: was.version + 1 })).json.error).toBe("not_by_hand");
    }
  });

  it("finds only a payment on that invoice", async () => {
    const p = await paid(225_000), other = (await items()).find((i) => i.kind === "invoice" && i.id !== inv.id);
    expect((await reverse({ id: "i_none", version: 1 })).status).toBe(404);
    if (other) expect((await call(OP, "POST", `${path}/invoices/${other.id}/payments/${p.id}/reverse`, { version: 1, reason: WHY })).status).toBe(404);
  });
});


describe("pressed twice, or from a stale page", () => {
  it("reverses once when sent again", async () => {
    const p = await paid(225_000);
    await reverse(p);
    expect(await reverse(p)).toMatchObject({ status: 409, json: { error: "already_reversed" } });
    expect(await owed()).toBe(225_000);
    expect(await said()).toHaveLength(1);
  });

  it("reverses once when sent five times at once", async () => {
    const p = await paid(100_000);
    const all = await Promise.all(Array.from({ length: 5 }, () => reverse(p)));
    expect(all.map((r) => r.status).sort()).toEqual([200, 409, 409, 409, 409]);
    expect(await owed()).toBe(225_000);
    expect(await said()).toHaveLength(1);
  });

  it("never loses a payment or a credit saved at the same moment", async () => {
    for (const _ of [1, 2, 3]) {
      await issueDeposit();
      const p = await paid(100_000);
      const [r, more] = await Promise.all([reverse(p), pay(25_000, { ref: "1043" })]);
      const gone = r.status === 200 ? 100_000 : 0, came = more.status === 201 ? 25_000 : 0;
      expect(gone + came).toBeGreaterThan(0);
      expect(await owed()).toBe(225_000 - 100_000 + gone - came);
    }
  });

  it("refuses a page that shows an older copy of the payment", async () => {
    const p = await paid(225_000);
    expect(await reverse({ id: p.id, version: p.version + 1 })).toMatchObject({ status: 409, json: { error: "conflict" } });
  });

  it("doesn't record the same payment again from a form left open, and takes it with its own day or reference", async () => {
    await reverse(await paid(225_000));
    const again = await pay(225_000);
    expect(again).toMatchObject({ status: 409, json: { error: "already_reversed" } });
    await paid(225_000, { ref: "1042, sent again" });
    expect(await owed()).toBe(0);
  });
});
