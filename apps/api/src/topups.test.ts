// apps/api/src/topups.test.ts - AI credit kept in step with Stripe: a paid top-up nobody booked, refunds, refunds that fail, and
// disputes, each counted once however often it is heard.


import { Credits, MemoryCreditStore, MICRO, quote } from "@neon1llc/credits";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "./app.ts";
import { FakeCheckout, StripeCheckout } from "./credits-checkout.ts";
import type { Kit } from "./lib/kit.ts";
import { MemoryPayments } from "./payments.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";
import { sweepTopUps } from "./topups.ts";


const OP = "pradeep@neon1.tech", SUB = "sub-1";
const TEN = quote(10 * MICRO, "card");

let repo: Repo, ledger: Credits, checkout: FakeCheckout, pay: MemoryPayments, mailer: MemoryMailer, app: ReturnType<typeof createApp>, k: Pick<Kit, "repo" | "d">;
let minutes = 0;

beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  await seed(repo, OP);
  ledger = new Credits(new MemoryCreditStore(), { freeMonthly: 0, freePool: 0, enabled: true, topUpUrl: "" });
  checkout = new FakeCheckout();
  pay = new MemoryPayments();
  mailer = new MemoryMailer();
  const deps = { cfg: { env: "local" as const, publicUrl: "https://neon1.tech", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer, storage: new MemoryStorage(), payments: pay, credits: { ledger, topUpUrl: "", checkout } };
  app = createApp(deps);
  k = { repo, d: deps };
});
afterEach(() => vi.unstubAllGlobals());

/** A page paid at Stripe that nothing here has heard of */
async function paidPage(accountId = SUB) {
  const { id } = await checkout.create({ chargeMicro: TEN.charge, method: "card", accountId, creditMicro: TEN.credit, successUrl: "", cancelUrl: "" });
  Object.assign(checkout.sessions.get(id)!, { status: "paid", feeMicro: TEN.fee });
  return id;
}
// Each look is its own five minutes
const look = () => sweepTopUps(k, new Date(Date.now() + 300_000 * ++minutes));
const paid = async (sub = SUB) => (await ledger.balance(sub)).paid;
const refund = (session: string, amountMicro: number, failed = false, id = "re_1") => ({ id, intent: `pi_${session}`, accountId: SUB, amountMicro, failed });


describe("A paid top-up whose notice never came", () => {
  it("is booked from Stripe's list, once, and never when it isn't paid", async () => {
    await paidPage();
    const waiting = await checkout.create({ chargeMicro: TEN.charge, method: "bank", accountId: SUB, creditMicro: TEN.credit, successUrl: "", cancelUrl: "" });
    checkout.sessions.get(waiting.id)!.status = "processing";
    expect(await look()).toEqual({ booked: 1, moved: 0, failed: 0 });
    expect(await look()).toEqual({ booked: 0, moved: 0, failed: 0 });
    expect(await paid()).toBe(10 * MICRO);
  });

  it("is looked for once every five minutes", async () => {
    const at = new Date(Date.now() + 300_000 * ++minutes);
    expect(await sweepTopUps(k, at)).toMatchObject({ booked: 0 });
    expect(await sweepTopUps(k, at)).toEqual({ skipped: true });
  });

  it("is booked even when Stripe won't list refunds, and that still fails out loud", async () => {
    await paidPage();
    checkout.refunds = async () => { throw new Error("stripe 403: not allowed"); };
    k.d.cfg = { ...k.d.cfg, env: "prod" };
    await expect(look()).rejects.toThrow("stripe 403");
    expect(await paid()).toBe(10 * MICRO);
  });

  it("is booked on dev with one warning a day when the key may not read refunds, and any other failure still fails", async () => {
    const warned = vi.spyOn(console, "warn").mockImplementation(() => {});
    k.d.cfg = { ...k.d.cfg, env: "dev" };
    checkout.refunds = async () => { throw new Error("stripe 403: not allowed"); };
    const noon = Date.parse("2027-01-05T17:00:00Z"), later = (minutes: number) => sweepTopUps(k, new Date(noon + minutes * 60_000));
    await paidPage();
    expect(await later(0)).toEqual({ booked: 1, moved: 0, failed: 0, refunds: "unreadable" });
    await later(5);
    expect(warned).toHaveBeenCalledTimes(1);
    await later(24 * 60);
    expect(warned).toHaveBeenCalledTimes(2);
    checkout.refunds = async () => { throw new Error("stripe 500: down"); };
    await expect(later(24 * 60 + 5)).rejects.toThrow("stripe 500");
    vi.restoreAllMocks();
  });

  it("doesn't hold up another one that can't be read", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const bad = await paidPage("sub-2");
    await paidPage();
    const read = checkout.read.bind(checkout);
    checkout.read = async (id) => { if (id === bad) throw new Error("stripe 500"); return read(id); };
    expect(await look()).toEqual({ booked: 1, moved: 0, failed: 1 });
    vi.restoreAllMocks();
  });
});


describe("A top-up's real fee", () => {
  it("is taken up when Stripe has it a little after the payment", async () => {
    const id = await paidPage();
    checkout.sessions.get(id)!.feeMicro = undefined;
    await look();
    expect(await paid()).toBe(10 * MICRO);
    checkout.sessions.get(id)!.feeMicro = TEN.fee + 10_000;
    expect(await look()).toEqual({ booked: 0, moved: 0, failed: 0 });
    expect(await paid()).toBe(10 * MICRO - 10_000);
    const read = vi.spyOn(checkout, "read");
    await look();
    expect(read).not.toHaveBeenCalled();
  });
});


describe("A refund made at Stripe", () => {
  it("takes the credit back once, booking the top-up first if it never was", async () => {
    const id = await paidPage();
    checkout.made = [refund(id, TEN.charge)];
    // Paid and refunded before anything here heard of either
    checkout.paid = async () => [];
    expect(await look()).toEqual({ booked: 0, moved: 1, failed: 0 });
    expect(await look()).toEqual({ booked: 0, moved: 0, failed: 0 });
    expect(await paid()).toBe(0);
    expect((await ledger.history(SUB)).map((e) => e.kind).filter((x) => x !== "grant").sort()).toEqual(["purchase", "refund"]);
  });

  it("takes only what was refunded, and returns it when the refund fails", async () => {
    const id = await paidPage();
    checkout.made = [refund(id, 4 * MICRO)];
    await look();
    expect(await paid()).toBe(6 * MICRO);
    checkout.made = [refund(id, 4 * MICRO, true)];
    expect(await look()).toMatchObject({ moved: 1 });
    expect(await look()).toMatchObject({ moved: 0 });
    expect(await paid()).toBe(10 * MICRO);
  });

  it("made again after one failed leaves the payer with the money and not the credit", async () => {
    const id = await paidPage();
    checkout.made = [refund(id, TEN.charge)];
    await look();
    // Stripe lists the newest first
    checkout.made = [refund(id, TEN.charge, false, "re_2"), refund(id, TEN.charge, true)];
    expect(await look()).toMatchObject({ moved: 2, failed: 0 });
    expect(await paid()).toBe(0);
  });

  it("heard of only after it failed changes nothing, and is asked about once", async () => {
    const id = await paidPage();
    checkout.made = [refund(id, 4 * MICRO, true)];
    expect(await look()).toMatchObject({ moved: 1 });
    expect(await look()).toMatchObject({ moved: 0 });
    expect(await paid()).toBe(10 * MICRO);
  });
});


describe("A disputed top-up", () => {
  const notice = async (status: string, session: string, id = "dp_1") => {
    pay.intents.set(`pi_${session}`, { kind: "ai_credits", accountId: SUB });
    const signed = await pay.sign({ id: `evt_${status}`, type: "charge.dispute.updated", data: { object: { object: "dispute", id, payment_intent: `pi_${session}`, amount: TEN.charge / 10_000, status, reason: "fraudulent" } } });
    return (await app.request("/1NEON/api/billing/stripe", { method: "POST", headers: { "stripe-signature": signed.header }, body: signed.body })).status;
  };

  it("loses its credit while the bank holds the money, and gets it back when neon1 wins", async () => {
    const id = await paidPage();
    await look();
    expect(await notice("needs_response", id)).toBe(200);
    expect(await notice("needs_response", id)).toBe(200);
    expect(await paid()).toBe(0);
    expect(await notice("won", id)).toBe(200);
    expect(await notice("needs_response", id)).toBe(200);
    expect(await paid()).toBe(10 * MICRO);
    const texts = mailer.sent.map((m) => m.text).join("\n");
    expect(texts).toContain("Its credit was taken back.");
    expect(texts).toContain("Its credit counts again, less anything refunded.");
  });

  it("keeps it when the win is heard before the dispute, and neon1 is told so", async () => {
    const id = await paidPage();
    await look();
    expect(await notice("won", id)).toBe(200);
    expect(await notice("needs_response", id)).toBe(200);
    expect(await paid()).toBe(10 * MICRO);
    expect(mailer.sent.at(-1)!.text).toContain("already decided it for neon1, so its credit is unchanged");
  });

  it("stays without it when the bank decides for the payer, and says how much was already used", async () => {
    const id = await paidPage();
    await look();
    await ledger.charge(SUB, "g1", { model: "m", bedrock: 7 * MICRO, infra: 0, total: 7 * MICRO, inputTokens: 1, outputTokens: 1, priceVersion: "t" });
    expect(await notice("lost", id)).toBe(200);
    expect(await paid()).toBe(0);
    expect(mailer.sent.at(-1)!.text).toContain("$7.00 of it was already used");
  });

  it("keeps it while the card issuer only asks", async () => {
    const id = await paidPage();
    await look();
    expect(await notice("warning_needs_response", id)).toBe(200);
    expect(await paid()).toBe(10 * MICRO);
  });
});


describe("Stripe's lists", () => {
  it("reads every page, and only AI credit", async () => {
    const asked: string[] = [];
    vi.stubGlobal("fetch", async (u: string) => {
      asked.push(u);
      const kind = { kind: "ai_credits", accountId: SUB };
      const data = u.includes("/refunds")
        ? [{ id: "re_1", amount: 500, status: "succeeded", payment_intent: { id: "pi_1", metadata: kind } }, { id: "re_2", amount: 300, status: "failed", payment_intent: { id: "pi_2", metadata: kind } }, { id: "re_3", amount: 900, status: "succeeded", payment_intent: { id: "pi_3", metadata: { invoiceId: "i" } } }, { id: "re_4", amount: 1, status: "succeeded", payment_intent: null }]
        : u.includes("starting_after=b") ? [{ id: "c", payment_status: "paid", metadata: kind }] : [{ id: "a", payment_status: "paid", metadata: { invoiceId: "i" } }, { id: "b", payment_status: "unpaid", metadata: kind }];
      return new Response(JSON.stringify({ data, has_more: u.includes("/checkout/sessions") && !u.includes("starting_after") }));
    });
    const stripe = new StripeCheckout(async () => "sk_test_x");
    expect(await stripe.paid(new Date(1_000_000))).toEqual([{ id: "c", accountId: SUB }]);
    expect(await stripe.refunds(new Date(1_000_000))).toEqual([
      { id: "re_1", intent: "pi_1", accountId: SUB, amountMicro: 5 * MICRO, failed: false }, { id: "re_2", intent: "pi_2", accountId: SUB, amountMicro: 3 * MICRO, failed: true },
    ]);
    expect(asked.every((u) => u.includes("created[gte]=1000"))).toBe(true);
  });
});
