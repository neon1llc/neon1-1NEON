// apps/api/src/credit-top-up.test.ts - Adding AI credit in 1NEON: the same prices as Bright's quote, a Checkout session that books once
// (when the person returns, and again if Stripe says so), the right fee for card and bank, and nothing for a session that isn't theirs.


import { Credits, MemoryCreditStore, MICRO, quote } from "@neon1llc/credits";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { FakeCheckout } from "./credits-checkout.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryPayments } from "./payments.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const OP = "pradeep@neon1.tech";
const TOMAS = "tomas@harborlineoutfitters.example";
const TOP_UP = "/1NEON/me#credits";

let repo: Repo;
let ledger: Credits;
let checkout: FakeCheckout;
let app: ReturnType<typeof createApp>;
let pay: MemoryPayments;

function build(withCheckout = true) {
  app = createApp({
    cfg: { env: "local", publicUrl: "https://neon1.tech", operatorEmails: [OP], devAuth: true },
    repo,
    directory: new MemoryDirectory(),
    mailer: new MemoryMailer(),
    storage: new MemoryStorage(),
    payments: pay,
    credits: { ledger, topUpUrl: TOP_UP, checkout: withCheckout ? checkout : undefined },
  });
}

beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  await seed(repo, OP);
  ledger = new Credits(new MemoryCreditStore(), { freeMonthly: 750_000, freePool: 15_000_000, enabled: true, topUpUrl: TOP_UP });
  checkout = new FakeCheckout();
  pay = new MemoryPayments();
  build();
});

const call = async (method: string, path: string, body?: unknown, as = TOMAS) => {
  const r = await app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  return { status: r.status, json: text ? JSON.parse(text) : undefined };
};
const accountOf = async (email: string) => (await repo.getUser((await repo.userIdForEmail(email))!))!.id;


describe("Prices", () => {
  it("quotes what Bright quotes, card and bank", async () => {
    const r = await call("GET", "/me/credits");
    expect(r.status).toBe(200);
    for (const m of ["card", "bank"] as const) {
      const q = quote(10 * MICRO, m);
      expect(r.json.topUp[m].find((x: { creditMicro: number }) => x.creditMicro === 10 * MICRO)).toMatchObject({ chargeMicro: q.charge, feeMicro: q.fee });
    }
    expect(r.json.topUpLimits).toEqual({ minDollars: 5, maxDollars: 500 });
  });

  it("prices any whole dollar in range, and refuses the rest", async () => {
    const ok = await call("GET", "/me/credits/quote?dollars=37");
    expect(ok.json.card.creditMicro).toBe(37 * MICRO);
    expect((await call("GET", "/me/credits/quote?dollars=4")).status).toBe(400);
    expect((await call("GET", "/me/credits/quote?dollars=12.5")).status).toBe(400);
    expect((await call("GET", "/me/credits/quote?dollars=501")).status).toBe(400);
  });

  it("offers nothing to buy where Stripe is off, but still shows the balance", async () => {
    build(false);
    const r = await call("GET", "/me/credits");
    expect(r.json.topUp).toBeUndefined();
    expect(r.json.availableMicro).toBe(750_000);
    expect((await call("POST", "/me/credits/checkout", { dollars: 10, method: "card" })).status).toBe(404);
  });
});


describe("Adding credit", () => {
  const start = async (dollars = 10, method: "card" | "bank" = "card", as = TOMAS) => {
    const r = await call("POST", "/me/credits/checkout", { dollars, method }, as);
    expect(r.status).toBe(201);
    return [...checkout.sessions.keys()].at(-1)!;
  };

  it("opens Checkout for the charge the server worked out, and waits", async () => {
    const id = await start(10, "card");
    const q = quote(10 * MICRO, "card");
    expect(checkout.sessions.get(id)).toMatchObject({ accountId: await accountOf(TOMAS), chargeMicro: q.charge, method: "card", status: "open" });
    const r = await call("GET", "/me/credits");
    expect(r.json.paidMicro).toBe(0);
  });

  it("takes only a listed amount and method", async () => {
    expect((await call("POST", "/me/credits/checkout", { dollars: 3, method: "card" })).status).toBe(400);
    expect((await call("POST", "/me/credits/checkout", { dollars: 10, method: "crypto" })).status).toBe(400);
    expect((await call("POST", "/me/credits/checkout", { dollars: 10, method: "card", chargeMicro: 1 })).status).toBe(400);
  });

  it("books the credit once the session is paid, when the person looks again", async () => {
    const id = await start(10, "card");
    checkout.sessions.get(id)!.status = "paid";
    checkout.sessions.get(id)!.feeMicro = quote(10 * MICRO, "card").fee;
    const first = await call("GET", "/me/credits");
    expect(first.json.paidMicro).toBe(10 * MICRO);
    expect(first.json.history).toContainEqual(expect.objectContaining({ kind: "purchase" }));
    // Again: nothing more is booked
    expect((await call("GET", "/me/credits")).json.paidMicro).toBe(10 * MICRO);
  });

  it("says a bank debit is still clearing, then books it when it lands", async () => {
    const id = await start(20, "bank");
    checkout.sessions.get(id)!.status = "processing";
    expect((await call("GET", "/me/credits")).json).toMatchObject({ pending: 1, paidMicro: 0 });
    checkout.sessions.get(id)!.status = "paid";
    const r = await call("GET", "/me/credits");
    expect(r.json).toMatchObject({ pending: 0, paidMicro: 20 * MICRO });
  });

  it("stops waiting for a bank debit the bank refused", async () => {
    await call("POST", "/me/credits/checkout", { dollars: 10, method: "bank" });
    const [id, session] = [...checkout.sessions][0]!;
    checkout.sessions.set(id, { ...session, status: "failed" });
    expect((await call("GET", "/me/credits")).json.pending).toBe(0);
    expect(await repo.table.query(`CREDITPEND#${await accountOf(TOMAS)}`)).toEqual([]);
  });

  it("forgets a session that expired", async () => {
    const id = await start(10, "card");
    checkout.sessions.get(id)!.status = "expired";
    expect((await call("GET", "/me/credits")).json).toMatchObject({ pending: 0, paidMicro: 0 });
    expect(await repo.table.query(`CREDITPEND#${await accountOf(TOMAS)}`)).toHaveLength(0);
  });

  it("never books a session on someone else's account", async () => {
    const id = await start(10, "card");
    checkout.sessions.get(id)!.status = "paid";
    expect((await call("GET", "/me/credits", undefined, OP)).json.paidMicro).toBe(0);
    expect((await call("GET", "/me/credits")).json.paidMicro).toBe(10 * MICRO);
  });
});


describe("Stripe's webhook", () => {
  const hook = async (type: string, id: string) => {
    const signed = await pay.sign({ id: `evt_${id}_${type}`, type, data: { object: { object: "checkout.session", id, mode: "payment", payment_status: "paid", amount_total: 1061, metadata: { kind: "ai_credits", accountId: "x" } } } });
    return app.request("/1NEON/api/billing/stripe", { method: "POST", headers: { "stripe-signature": signed.header }, body: signed.body });
  };

  it("books a paid session the person never came back for, once however often it is sent", async () => {
    await call("POST", "/me/credits/checkout", { dollars: 10, method: "card" });
    const id = [...checkout.sessions.keys()][0]!;
    checkout.sessions.get(id)!.status = "paid";
    expect((await hook("checkout.session.completed", id)).status).toBe(200);
    expect((await hook("checkout.session.completed", id)).status).toBe(200);
    expect((await ledger.balance(await accountOf(TOMAS))).paid).toBe(10 * MICRO);
    expect(await repo.table.query(`CREDITPEND#${await accountOf(TOMAS)}`)).toHaveLength(0);
    // And the page's own look, afterwards, adds nothing
    expect((await call("GET", "/me/credits")).json.paidMicro).toBe(10 * MICRO);
  });

  it("books nothing while a bank debit is still processing", async () => {
    await call("POST", "/me/credits/checkout", { dollars: 10, method: "bank" });
    const id = [...checkout.sessions.keys()][0]!;
    checkout.sessions.get(id)!.status = "processing";
    await hook("checkout.session.completed", id);
    expect((await ledger.balance(await accountOf(TOMAS))).paid).toBe(0);
  });
});
