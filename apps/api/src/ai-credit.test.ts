// apps/api/src/ai-credit.test.ts - Trin on the shared AI credit ledger: an answer is charged what it used and says what it
// cost, a refusal is a 402 that names where to add credit and gives the day's question back, a failed answer costs nothing, paid
// credit extends the free allowance, and without a ledger nothing changes. Scripted models stand in for Bedrock.


import { Credits, MemoryCreditStore, costOf, MICRO } from "@neon1llc/credits";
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
const TOP_UP = "/bright/account/#credits";

let repo: Repo;
let s: Awaited<ReturnType<typeof seed>>;
let store: MemoryCreditStore;
let ledger: Credits;
let app: ReturnType<typeof createApp>;
let failNext: boolean;

const trinModel: TrinModel = {
  async embed(texts) { return texts.map(() => [1, 0, 0, 0]); },
  async answer() {
    if (failNext) { failNext = false; throw new Error("bedrock down"); }
    return { text: "Nothing yet.", inputTokens: 3000, outputTokens: 200 };
  },
};

function build(credits: boolean, models: { trin?: string } = {}) {
  app = createApp({
    cfg: { env: "local", publicUrl: "https://neon1.tech", operatorEmails: [OP], devAuth: true },
    repo,
    directory: new MemoryDirectory(),
    mailer: new MemoryMailer(),
    storage: new MemoryStorage(),
    trin: { model: trinModel, modelId: models.trin ?? TRIN_MODEL, monthlyUsd: 0.000001 },
    credits: credits ? { ledger, topUpUrl: TOP_UP } : undefined,
  });
}

beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  store = new MemoryCreditStore();
  ledger = new Credits(store, { freeMonthly: 750_000, freePool: 15_000_000, enabled: true, topUpUrl: TOP_UP });
  failNext = false;
  build(true);
});

const call = async (method: string, path: string, body?: unknown, as = TOMAS) => {
  const r = await app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  return { status: r.status, json: text ? JSON.parse(text) : undefined };
};
const trin = (as = TOMAS, org = s.acme.id) => call("POST", `/t/${org}/trin`, { question: "What's stuck?" }, as);
const accountOf = async (email: string) => (await repo.getUser((await repo.userIdForEmail(email))!))!.id;
// Spends an account's whole free allowance, so the next call has to be paid for
const spendFree = async (id: string) => { await ledger.balance(id); await ledger.charge(id, `spent:${id}`, { ...costOf("us.anthropic.claude-haiku-4-5-20251001-v1:0", 0, 0), total: 750_000, bedrock: 750_000, infra: 0 }); };


describe("A question sent twice", () => {
  it("answers from the first and charges once", async () => {
    const ask = { question: "What's stuck?", requestId: "7b0f6c3e-2a57-4a7e-9d0a-1f6f2c9d8e11" };
    const first = await call("POST", `/t/${s.acme.id}/trin`, ask);
    const again = await call("POST", `/t/${s.acme.id}/trin`, ask);
    expect(again.json).toEqual(first.json);
    expect((await ledger.balance(await accountOf(TOMAS))).available).toBe(750_000 - first.json.cost.micro);
  });
});

describe("The balance", () => {
  it("shows the balance and where to add credit", async () => {
    const r = await call("GET", "/me/ai-credit");
    expect(r.status).toBe(200);
    expect(r.json).toMatchObject({ availableMicro: 750_000, freeMicro: 750_000, paidMicro: 0, topUpUrl: TOP_UP });
    expect(r.json.resetsOn).toMatch(/^\d{4}-\d{2}-01$/);
  });

  it("keeps each account's balance apart", async () => {
    await trin();
    const other = await call("GET", "/me/ai-credit", undefined, OP);
    expect(other.json.availableMicro).toBe(750_000);
  });

  it("answers again once credit is added, and charges it after the free allowance", async () => {
    const id = await accountOf(TOMAS);
    await spendFree(id);
    expect((await trin()).status).toBe(402);
    await ledger.purchase(id, "cs_test_1", 10_610_000, 610_000, "card");
    const r = await trin();
    expect(r.status).toBe(200);
    const b = await ledger.balance(id);
    expect(b.paid).toBe(10 * MICRO - r.json.cost.micro);
    expect(r.json.cost.leftMicro).toBe(b.available);
  });
});


describe("Trin on the AI credit ledger", () => {
  it("charges the answer and the embeddings it searched with, and says what it cost", async () => {
    const r = await trin();
    expect(r.status).toBe(200);
    const id = await accountOf(TOMAS);
    const entry = (await ledger.history(id)).find((e) => e.kind === "usage")!;
    expect(entry.ref).toMatchObject({ feature: "trin", model: TRIN_MODEL, inputTokens: 3000, outputTokens: 200 });
    expect(Number(entry.ref!.embedTokens)).toBeGreaterThan(0);
    expect(r.json.cost.micro).toBe(-entry.micro);
    expect(r.json.cost.leftMicro).toBe(750_000 + entry.micro);
  });

  it("refuses with 402 when there is no credit, and charges nothing", async () => {
    await spendFree(await accountOf(TOMAS));
    const r = await trin();
    expect(r.status).toBe(402);
    expect(r.json.detail).toMatchObject({ reason: "insufficient", topUpUrl: TOP_UP });
  });

  it("gives the hold and the day's question back when the model fails", async () => {
    failNext = true;
    expect((await trin()).status).toBe(503);
    const id = await accountOf(TOMAS);
    expect((await ledger.balance(id)).available).toBe(750_000);
    const day = new Date().toISOString().slice(0, 10);
    expect(Number((await repo.table.get("COUNTER", `TRIN#${id}#${day}`))?.n ?? 0)).toBe(0);
    expect((await trin()).status).toBe(200);
  });

  it("gives a free organization's people their own allowance, not a small shared cap", async () => {
    const free = (await repo.getTenant(s.acme.id))!;
    await repo.saveTenant({ ...free, prospect: { since: new Date().toISOString() } as never, version: free.version + 1 }, free.version);
    await repo.table.write([{ put: { PK: "COUNTER", SK: `TRIN#${new Date().toISOString().slice(0, 7)}#free`, n: 1_000_000 }, guard: { always: true } }]);
    expect((await trin()).status).toBe(200);
  });

  it("is uncharged where no ledger is wired", async () => {
    build(false);
    const first = await trin();
    expect(first.status).toBe(200);
    expect(first.json.cost).toBeUndefined();
    // The old monthly ceiling holds again
    expect((await trin()).status).toBe(429);
  });
});
