// apps/api/src/ai-credit-flows.test.ts - Trin's spending end to end on the shared ledger: holds while an answer is in flight,
// parallel questions that cannot overspend, a low balance, and refunds. Neo's metered lines share the table and change nothing.
// A gated fake model keeps an answer open so the hold can be read mid-call.


import { Credits, MemoryCreditStore, report, MICRO } from "@neon1llc/credits";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";
import type { TrinModel } from "./trin/trin.ts";


const OP = "pradeep@neon1.tech";
const TOMAS = "tomas@harborlineoutfitters.example";
const TRIN_MODEL = "qwen.qwen3-next-80b-a3b";
const TOP_UP = "/1NEON/me#credits";

let repo: Repo;
let s: Awaited<ReturnType<typeof seed>>;
let store: MemoryCreditStore;
let ledger: Credits;
let app: ReturnType<typeof createApp>;
// Each answer waits on the next gate, so a test decides when it finishes
let gates: (() => void)[];
let fail: boolean;

const model: TrinModel = {
  async embed(texts) { return texts.map(() => [1, 0, 0, 0]); },
  async answer() {
    await new Promise<void>((open) => gates.push(open));
    if (fail) throw new Error("bedrock down");
    return { text: "Nothing yet.", inputTokens: 3000, outputTokens: 200 };
  },
};

// A fresh app over a ledger with this much free credit per account
function build(freeMonthly: number) {
  store = new MemoryCreditStore();
  ledger = new Credits(store, { freeMonthly, freePool: 15_000_000, enabled: true, topUpUrl: TOP_UP });
  app = createApp({
    cfg: { env: "local", publicUrl: "https://neon1.tech", operatorEmails: [OP], devAuth: true },
    repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage(),
    trin: { model, modelId: TRIN_MODEL, monthlyUsd: 0.000001 },
    credits: { ledger, topUpUrl: TOP_UP },
  });
}

beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  gates = [];
  fail = false;
  build(750_000);
});

const ask = async (as = TOMAS) => {
  const r = await app.request(`/1NEON/api/t/${s.acme.id}/trin`, { method: "POST", headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, body: JSON.stringify({ question: "What's stuck?" }) });
  const text = await r.text();
  return { status: r.status, json: text ? JSON.parse(text) : undefined };
};
const idOf = async (email: string) => (await repo.getUser((await repo.userIdForEmail(email))!))!.id;
// Waits until n answers are open at the model
const open = async (n: number) => { for (let i = 0; i < 200 && gates.length < n; i++) await new Promise((r) => setTimeout(r, 5)); expect(gates.length).toBe(n); };
const holds = async (sub: string) => {
  const all = await store.forAccount(sub);
  const ended = new Set(all.filter((e) => e.kind === "holdEnd").map((e) => String(e.ref?.hold)));
  return all.filter((e) => e.kind === "hold" && !ended.has(e.id));
};
// The size of one answer's hold, read from a question left open
async function holdSize() {
  const pending = ask();
  await open(1);
  const [hold] = await holds(await idOf(TOMAS));
  const held = Number(hold!.ref!.held);
  gates.splice(0).forEach((g) => g());
  await pending;
  return held;
}


describe("Holds", () => {
  it("sets the worst case aside while the answer is open, moves no balance, and closes it on the answer", async () => {
    const id = await idOf(TOMAS);
    const pending = ask();
    await open(1);
    const [hold] = await holds(id);
    expect(hold!.ref).toMatchObject({ feature: "trin", model: TRIN_MODEL });
    expect(Number(hold!.ref!.held)).toBeGreaterThan(0);
    expect((await ledger.balance(id)).available).toBe(750_000);
    gates.splice(0).forEach((g) => g());
    const r = await pending;
    expect(r.status).toBe(200);
    expect(await holds(id)).toHaveLength(0);
    expect((await ledger.balance(id)).available).toBe(750_000 - r.json.cost.micro);
  });

  it("gives the hold back when the answer fails, and charges nothing", async () => {
    fail = true;
    const id = await idOf(TOMAS);
    const pending = ask();
    await open(1);
    gates.splice(0).forEach((g) => g());
    expect((await pending).status).toBe(503);
    expect(await holds(id)).toHaveLength(0);
    expect((await ledger.balance(id)).available).toBe(750_000);
    expect((await store.forAccount(id)).filter((e) => e.kind === "usage")).toHaveLength(0);
  });
});


describe("A parallel spend", () => {
  it("lets only the questions the balance covers run, and refuses the other with nothing held", async () => {
    const held = await holdSize();
    // Room for one worst case and a half
    build(Math.floor(held * 1.5));
    gates = [];
    const id = await idOf(TOMAS);
    const first = ask();
    await open(1);
    const second = await ask();
    expect(second.status).toBe(402);
    expect(second.json.detail).toMatchObject({ reason: "insufficient", topUpUrl: TOP_UP });
    expect(await holds(id)).toHaveLength(1);
    gates.splice(0).forEach((g) => g());
    const ok = await first;
    expect(ok.status).toBe(200);
    const spent = (await store.forAccount(id)).filter((e) => e.kind === "usage").reduce((n, e) => n + -e.micro, 0);
    expect(spent).toBe(ok.json.cost.micro);
    expect((await ledger.balance(id)).available).toBe(Math.floor(held * 1.5) - spent);
  });

  it("keeps each account's holds and charges apart", async () => {
    const [a, b] = [ask(TOMAS), ask(OP)];
    await open(2);
    expect(await holds(await idOf(TOMAS))).toHaveLength(1);
    expect(await holds(await idOf(OP))).toHaveLength(1);
    gates.splice(0).forEach((g) => g());
    expect([(await a).status, (await b).status]).toEqual([200, 200]);
    expect((await ledger.balance(await idOf(TOMAS))).available).toBe(750_000 - (await a).json.cost.micro);
    expect((await ledger.balance(await idOf(OP))).available).toBe(750_000 - (await b).json.cost.micro);
  });

  it("releases only the failed answer's hold when two are open", async () => {
    const id = await idOf(TOMAS);
    const pair = [ask(), ask()];
    await open(2);
    expect(await holds(id)).toHaveLength(2);
    // The first answer fails, the second succeeds
    fail = true;
    gates.shift()!();
    await new Promise((r) => setTimeout(r, 20));
    fail = false;
    gates.shift()!();
    const done = await Promise.all(pair);
    expect(done.map((r) => r.status).sort()).toEqual([200, 503]);
    expect(await holds(id)).toHaveLength(0);
    expect((await store.forAccount(id)).filter((e) => e.kind === "usage")).toHaveLength(1);
  });
});


describe("A low balance", () => {
  it("refuses before the model runs, holds nothing, and says where to add credit", async () => {
    const held = await holdSize();
    build(held - 1);
    gates = [];
    const id = await idOf(TOMAS);
    const r = await ask();
    expect(r.status).toBe(402);
    expect(r.json.detail).toMatchObject({ reason: "insufficient", topUpUrl: TOP_UP });
    expect(gates).toHaveLength(0);
    expect((await store.forAccount(id)).filter((e) => e.kind === "hold" || e.kind === "usage")).toHaveLength(0);
  });

  it("answers again as soon as paid credit covers the worst case", async () => {
    const held = await holdSize();
    build(held - 1);
    gates = [];
    const id = await idOf(TOMAS);
    expect((await ask()).status).toBe(402);
    await ledger.purchase(id, "cs_test_low", 5_610_000, 610_000, "card");
    const pending = ask();
    await open(1);
    gates.splice(0).forEach((g) => g());
    const r = await pending;
    expect(r.status).toBe(200);
    expect((await ledger.balance(id)).paid).toBeGreaterThan(0);
  });
});


describe("Refunds", () => {
  it("returns the unused paid balance as cash once, and the books still balance", async () => {
    const id = await idOf(TOMAS);
    await ledger.purchase(id, "cs_test_refund", 10_610_000, 610_000, "card");
    const pending = ask();
    await open(1);
    gates.splice(0).forEach((g) => g());
    expect((await pending).status).toBe(200);
    const before = await ledger.balance(id);
    expect(await ledger.refund(id, "asked")).toBe(before.paid);
    expect((await ledger.balance(id)).paid).toBe(0);
    expect(await ledger.refund(id, "asked again")).toBe(0);
    const books = report(await ledger.entriesSince("2026-12"), new Date().toISOString().slice(0, 7));
    expect(books.refunded).toBe(before.paid);
    expect(books.margin).toBe(0);
  });

  it("refunds nothing to an account that only used free credit", async () => {
    const pending = ask();
    await open(1);
    gates.splice(0).forEach((g) => g());
    await pending;
    expect(await ledger.refund(await idOf(TOMAS), "asked")).toBe(0);
  });
});


describe("Neo's metered lines in the same table", () => {
  it("change no balance, no pool, no refund, and no margin", async () => {
    const id = await idOf(TOMAS);
    await ledger.purchase(id, "cs_test_neo", 10_610_000, 610_000, "card");
    const month = new Date().toISOString().slice(0, 7);
    const at = new Date().toISOString();
    for (const n of [1, 2, 3]) {
      await store.append({ id: `meter:r${n}`, sub: "neo", kind: "meter", bucket: "free", micro: 0, at, month, ref: { feature: "neo", gen: `r${n}`, cost: 10_005 } } as never);
    }
    expect((await ledger.balance(id)).paid).toBe(10 * MICRO);
    expect(await store.pool(month)).toBe(0);
    expect(await ledger.refund(id, "asked")).toBe(10 * MICRO);
    const books = report(await ledger.entriesSince(month), month);
    expect(books.margin).toBe(0);
    expect(books.calls).toBe(0);
  });
});
