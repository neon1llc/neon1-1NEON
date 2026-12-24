// apps/api/src/payments.test.ts - StripePayments against a stubbed Stripe: the request it sends, and
// card-only Checkout when the account can't take bank (ACH) payments yet, and finding a charge whose answer was lost.


import { afterEach, describe, expect, it, vi } from "vitest";
import { StripeCheckout } from "./credits-checkout.ts";
import { readEvent, STRIPE_VERSION, StripePayments } from "./payments.ts";


const REQ = { invoiceNumber: "INV-0039-01", amountCents: 85000, description: "Deposit", successUrl: "https://x/ok", cancelUrl: "https://x/no", metadata: { invoiceId: "i1", tenantId: "t1", projectId: "p1" } };
afterEach(() => vi.unstubAllGlobals());


describe("Stripe Checkout", () => {
  it("offers bank first, then card, and names the invoice on the statement", async () => {
    const sent: URLSearchParams[] = [];
    const versions: string[] = [];
    vi.stubGlobal("fetch", async (_u: string, init: RequestInit) => {
      sent.push(init.body as URLSearchParams);
      versions.push((init.headers as Record<string, string>)["stripe-version"]!);
      return new Response(JSON.stringify({ id: "cs_1", url: "https://checkout.stripe.com/c/1" }));
    });
    expect(await new StripePayments("sk_x", "whsec_x").checkout(REQ as never)).toEqual({ id: "cs_1", url: "https://checkout.stripe.com/c/1" });
    // Every call names the API version it was tested on
    expect(versions).toEqual([STRIPE_VERSION]);
    expect(sent[0]!.getAll("allowed_payment_method_types[]")).toEqual(["us_bank_account", "card"]);
    expect(sent[0]!.get("wallet_options[link][display]")).toBe("never");
    expect(sent[0]!.get("payment_intent_data[statement_descriptor_suffix]")).toBe("INV003901");
  });

  it("falls back to card alone when ACH isn't active on the account", async () => {
    const sent: URLSearchParams[] = [];
    vi.stubGlobal("fetch", async (_u: string, init: RequestInit) => {
      sent.push(init.body as URLSearchParams);
      return sent.length === 1
        ? new Response(JSON.stringify({ error: { message: "Invalid allowed_payment_method_types[0]: must be one of card, us_bank_account, or link" } }), { status: 400 })
        : new Response(JSON.stringify({ id: "cs_2", url: "https://checkout.stripe.com/c/2" }));
    });
    expect((await new StripePayments("sk_x", "whsec_x").checkout(REQ as never)).id).toBe("cs_2");
    expect(sent[1]!.getAll("allowed_payment_method_types[]")).toEqual(["card"]);
  });

  it("doesn't retry other failures", async () => {
    vi.stubGlobal("fetch", async () => new Response(JSON.stringify({ error: { message: "Invalid API Key provided" } }), { status: 401 }));
    await expect(new StripePayments("sk_x", "whsec_x").checkout(REQ as never)).rejects.toThrow(/401/);
  });
});


describe("a charge whose answer was lost", () => {
  const pay = new StripePayments("sk_test_x", "whsec_test");
  const list = (data: unknown[]) => vi.stubGlobal("fetch", async (u: string) => new Response(JSON.stringify(u.includes("payment_intents?customer=cus_1") ? { data } : data[0])));

  it("is found by its key among the customer's newest", async () => {
    list([{ id: "pi_2", status: "succeeded", amount: 100, amount_received: 100, metadata: { charge: "ap-i-2" } }, { id: "pi_1", status: "requires_payment_method", amount: 100, last_payment_error: { code: "card_declined", decline_code: "lost_card" }, metadata: { charge: "ap-i-1" } }]);
    expect(await pay.lookup({ key: "ap-i-2", customer: "cus_1" })).toEqual({ intent: "pi_2", status: "succeeded", amountCents: 100, code: undefined });
    expect(await pay.lookup({ key: "ap-i-1", customer: "cus_1" })).toEqual({ intent: "pi_1", status: "failed", amountCents: 100, code: "lost_card" });
    expect(await pay.lookup({ key: "ap-i-3", customer: "cus_1" })).toBeUndefined();
  });

  it("counts what a capture took, not what was held, in the lookup and in Stripe's event", async () => {
    const pi = { object: "payment_intent", id: "pi_1", status: "succeeded", amount: 300, amount_received: 225 };
    list([pi]);
    expect(await pay.lookup({ intent: "pi_1" })).toMatchObject({ status: "succeeded", amountCents: 225 });
    expect(readEvent(JSON.stringify({ id: "evt_1", type: "payment_intent.succeeded", data: { object: pi } })).intent!.amount).toBe(225);
  });
});


describe("payment pages for an invoice", () => {
  const pay = new StripePayments("sk_test_x", "whsec_test");

  it("are shared by a double click, and made anew once the invoice changed", async () => {
    const keys: string[] = [];
    vi.stubGlobal("fetch", async (_u: string, init: RequestInit) => { keys.push((init.headers as Record<string, string>)["idempotency-key"]!); return new Response(JSON.stringify({ id: "cs_1", url: "https://x" })); });
    for (const version of [2, 2, 3]) await pay.checkout({ ...REQ, version });
    expect(keys[1]).toBe(keys[0]);
    expect(keys[2]).not.toBe(keys[0]);
  });

  it("are read a page of a hundred at a time, and closed only while open", async () => {
    const asked: string[] = [];
    vi.stubGlobal("fetch", async (u: string) => {
      asked.push(u);
      if (u.endsWith("/cs_1/expire")) return new Response("{}");
      if (u.endsWith("/cs_3")) return new Response(JSON.stringify({ id: "cs_3", status: "complete" }));
      if (u.endsWith("/cs_4")) return new Response(JSON.stringify({ id: "cs_4", status: "expired" }));
      if (u.endsWith("/expire")) return new Response(JSON.stringify({ error: { message: "Only Checkout Sessions with a status in [\"open\"] can be expired" } }), { status: 400 });
      return new Response(JSON.stringify(u.includes("starting_after=cs_2") ? { data: [{ id: "cs_3", status: "complete", created: 1, metadata: { invoiceId: "i1" } }, { id: "cs_4", status: "expired", metadata: { invoiceId: "i1" } }], has_more: false } : { data: [{ id: "cs_1", status: "open", created: 2, metadata: { invoiceId: "i1" } }, { id: "cs_2", status: "open", metadata: { invoiceId: "i2" } }], has_more: true }));
    });
    expect(await pay.pages("i1")).toEqual([{ id: "cs_1", status: "open", created: 2 }, { id: "cs_3", status: "complete", created: 1 }]);
    expect(asked).toHaveLength(2);
    // cs_4 was closed by someone else a moment before
    expect([await pay.closePage("cs_1"), await pay.closePage("cs_3"), await pay.closePage("cs_4")]).toEqual([true, false, true]);
  });

  it("aren't taken for closed when Stripe won't close one that is still open", async () => {
    vi.stubGlobal("fetch", async (u: string) => (u.endsWith("/expire") ? new Response(JSON.stringify({ error: { message: "not expireable" } }), { status: 400 }) : new Response(JSON.stringify({ id: "cs_1", status: "open" }))));
    await expect(pay.closePage("cs_1")).rejects.toThrow("not expireable");
  });

  it("are made anew when Stripe repeats one that was closed, and handed back when it was paid on", async () => {
    const made = new Map<string, string>(), status: Record<string, string> = {};
    vi.stubGlobal("fetch", async (u: string, init: RequestInit) => {
      if (init.method === "GET") { const id = u.split("/").at(-1)!; return new Response(JSON.stringify({ id, status: status[id] })); }
      const key = (init.headers as Record<string, string>)["idempotency-key"]!, had = made.get(key), id = had ?? `cs_${made.size + 1}`;
      made.set(key, id); status[id] ??= "open";
      return new Response(JSON.stringify({ id, url: `https://x/${id}` }), { headers: had ? { "idempotent-replayed": "true" } : {} });
    });
    const open = async () => (await pay.checkout({ ...REQ, version: 2 })).id;
    expect([await open(), await open()]).toEqual(["cs_1", "cs_1"]);
    status.cs_1 = "expired";
    expect([await open(), await open()]).toEqual(["cs_2", "cs_2"]);
    status.cs_2 = "expired";
    expect(await open()).toBe("cs_3");
    status.cs_3 = "complete";
    expect(await open()).toBe("cs_3");
  });
});


describe("the organization's Stripe customer", () => {
  it("is asked for the same way whichever admin saves a method, since Stripe refuses a key used with other details", async () => {
    const asked = new Map<string, string>();
    vi.stubGlobal("fetch", async (u: string, init: RequestInit) => {
      const key = (init.headers as Record<string, string>)["idempotency-key"], body = String(init.body);
      if (key && (asked.get(key) ?? body) !== body) return new Response(JSON.stringify({ error: { message: "Keys for idempotent requests can only be used with the same parameters" } }), { status: 400 });
      if (key) asked.set(key, body);
      return new Response(JSON.stringify(u.includes("customers") ? { id: "cus_1" } : { id: "cs_1", url: "https://x" }));
    });
    const by = { id: "u1", name: "Priya", email: "", edition: "1", hash: "h" };
    for (const email of ["priya@example.com", "tomas@example.com"]) {
      expect((await new StripePayments("sk_test_x", "whsec").setup({ tenantId: "t1", orgName: "Harborline", email, successUrl: "https://x", cancelUrl: "https://x", by })).customer).toBe("cus_1");
    }
    vi.unstubAllGlobals();
  });
});


describe("an AI credit session Stripe calls complete but unpaid", () => {
  it("is processing while the bank debit is on its way, and failed once the bank refuses it", async () => {
    let status = "processing";
    vi.stubGlobal("fetch", async () => new Response(JSON.stringify({ id: "cs_1", status: "complete", payment_status: "unpaid", amount_total: 1000, metadata: { kind: "ai_credits", accountId: "u1" }, payment_intent: { status } })));
    const checkout = new StripeCheckout(async () => "sk_test_x");
    expect((await checkout.read("cs_1"))!.status).toBe("processing");
    status = "requires_payment_method";
    expect((await checkout.read("cs_1"))!.status).toBe("failed");
    vi.unstubAllGlobals();
  });
});
