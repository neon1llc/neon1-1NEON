// apps/api/src/demo-payments.test.ts - The demo's stand-in for Stripe keeps who agreed when a card is saved.


import { describe, expect, it } from "vitest";
import { DemoPayments } from "./payments.ts";


describe("saving a card in the demo", () => {
  it("reads back who agreed to the authorization", async () => {
    const pay = new DemoPayments();
    const by = { id: "u1", name: "Priya", email: "priya@example.com", edition: "1.0", hash: "h" };
    const { id } = await pay.setup({ tenantId: "t1", orgName: "Harborline", email: by.email, successUrl: "", cancelUrl: "", by });
    expect(await pay.saved(id)).toMatchObject({ tenantId: "t1", last4: "4242", by });
  });
});
