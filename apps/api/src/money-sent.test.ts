// apps/api/src/money-sent.test.ts - Recording that a credit's money was sent back. Memory store, synthetic data.


import { Item, sendBackFor, toSendBack } from "@1neon/domain";
import { beforeEach, describe, expect, it } from "vitest";
import { client, read, post, ok, issue, fields, pay, billed, discount, startLedger } from "./test/ledger.ts";


beforeEach(startLedger);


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

  it("splits what is owed back between two credits the same way, whichever is recorded first", async () => {
    for (const newestFirst of [true, false]) {
      await startLedger();
      const inv = await billed(1000, 0);
      expect((await pay(inv, 95_000)).status).toBeLessThan(300);
      const older = ok(await issue(await discount(inv, 10_000))), newer = ok(await issue(await discount(inv, 8_000)));
      const items = await read();
      // $1,000 less $180, with $950 paid: $130 goes back, $80 of it for the newer credit
      expect([older, newer].map((c) => sendBackFor(items.find((i) => i.id === c.id)!, items))).toEqual([5_000, 8_000]);
      for (const c of newestFirst ? [newer, older] : [older, newer]) ok(await send(c));
      const after = await read();
      expect([older, newer].map((c) => fields(after.find((i) => i.id === c.id)!).sent?.cents)).toEqual([5_000, 8_000]);
      expect(await back(inv)).toBe(0);
    }
  });

  it("isn't recorded for another sum than the one that was read", async () => {
    const inv = await billed(1000, 0);
    expect((await pay(inv, 100_000)).status).toBeLessThan(300);
    const credit = ok(await issue(await discount(inv, 10_000)));
    const sent = (cents: number) => post(`${credit.id}/sent`, { version: credit.version, method: "check", sentOn: "2026-12-03", cents });
    expect(await sent(9_000)).toMatchObject({ status: 409, json: { error: "conflict" } });
    expect(fields(ok(await sent(10_000))).sent?.cents).toBe(10_000);
  });
});
