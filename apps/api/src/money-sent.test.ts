// apps/api/src/money-sent.test.ts - Recording that a credit's money was sent back. Memory store, synthetic data.


import { Item, toSendBack } from "@1neon/domain";
import { beforeEach, describe, expect, it } from "vitest";
import { client, read, post, ok, issue, fields, pay, owed, billed, discount, startLedger } from "./test/ledger.ts";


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
});
