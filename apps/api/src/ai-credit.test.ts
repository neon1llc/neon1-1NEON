// apps/api/src/ai-credit.test.ts - Neo and Trin on the shared AI credit ledger: an answer is charged what it used and says what it
// cost, a refusal is a 402 that names where to add credit and gives the day's question back, a failed answer costs nothing, paid
// credit extends the free allowance, and without a ledger nothing changes. Scripted models stand in for Bedrock.


import type Anthropic from "@anthropic-ai/sdk";
import { Credits, MemoryCreditStore, costOf, MICRO } from "@neon1llc/credits";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import type { NeoModel } from "./neo/agent.ts";
import { DEFAULT_BUDGET } from "./routes/neo.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";
import type { TrinModel } from "./trin/trin.ts";


const OP = "pradeep@neon1.tech";
const TOMAS = "tomas@harborlineoutfitters.example";
const NEO_MODEL = "us.anthropic.claude-sonnet-4-6";
const TRIN_MODEL = "qwen.qwen3-next-80b-a3b";
const TOP_UP = "/bright/account/#credits";

let repo: Repo;
let s: Awaited<ReturnType<typeof seed>>;
let store: MemoryCreditStore;
let ledger: Credits;
let app: ReturnType<typeof createApp>;
let failNext: boolean;
let usage: Anthropic.Usage;

const neoModel: NeoModel = async () => {
  if (failNext) { failNext = false; throw new Error("bedrock down"); }
  return { id: "m", type: "message", role: "assistant", model: "fake", stop_reason: "end_turn", stop_sequence: null, usage, content: [{ type: "text", text: "You're in Harborline Outfitters.", citations: null }] } as Anthropic.Message;
};
const trinModel: TrinModel = {
  async embed(texts) { return texts.map(() => [1, 0, 0, 0]); },
  async answer() {
    if (failNext) { failNext = false; throw new Error("bedrock down"); }
    return { text: "Nothing yet.", inputTokens: 3000, outputTokens: 200 };
  },
};

function build(credits: boolean, models: { neo?: string; trin?: string } = {}) {
  app = createApp({
    cfg: { env: "local", publicUrl: "https://neon1.tech", operatorEmails: [OP], devAuth: true },
    repo,
    directory: new MemoryDirectory(),
    mailer: new MemoryMailer(),
    storage: new MemoryStorage(),
    neo: { model: neoModel, modelId: models.neo ?? NEO_MODEL, budget: { ...DEFAULT_BUDGET, monthlyUsd: 0.000001 } },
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
  usage = { input_tokens: 1000, output_tokens: 100, cache_creation_input_tokens: 5000, cache_read_input_tokens: 0 } as Anthropic.Usage;
  build(true);
});

const call = async (method: string, path: string, body?: unknown, as = TOMAS) => {
  const r = await app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  return { status: r.status, json: text ? JSON.parse(text) : undefined };
};
const neo = (as = TOMAS) => call("POST", "/neo", { messages: [{ role: "user", content: "Where am I?" }], where: "/" }, as);
const trin = (as = TOMAS, org = s.acme.id) => call("POST", `/t/${org}/trin`, { question: "What's stuck?" }, as);
const accountOf = async (email: string) => (await repo.getUser((await repo.userIdForEmail(email))!))!.id;
// Spends an account's whole free allowance, so the next call has to be paid for
const spendFree = async (id: string) => { await ledger.balance(id); await ledger.charge(id, `spent:${id}`, { ...costOf("us.anthropic.claude-haiku-4-5-20251001-v1:0", 0, 0), total: 750_000, bedrock: 750_000, infra: 0 }); };


describe("Neo on the AI credit ledger", () => {
  it("charges what the answer used, free credit first, and says what it cost and what is left", async () => {
    const r = await neo();
    expect(r.status).toBe(200);
    const used = costOf(NEO_MODEL, 1000, 100, 0, 5000).total;
    expect(r.json.cost).toEqual({ micro: used, leftMicro: 750_000 - used });
    const id = await accountOf(TOMAS);
    expect((await ledger.balance(id)).available).toBe(750_000 - used);
    const entry = (await ledger.history(id)).find((e) => e.kind === "usage")!;
    expect(entry).toMatchObject({ bucket: "free", micro: -used });
    expect(entry.ref).toMatchObject({ feature: "neo", model: NEO_MODEL, cacheWriteTokens: 5000 });
    // Never what was asked or answered
    expect(JSON.stringify(entry)).not.toMatch(/Where am I|Harborline/);
  });

  it("shows the balance and where to add credit", async () => {
    const r = await call("GET", "/me/ai-credit");
    expect(r.status).toBe(200);
    expect(r.json).toMatchObject({ availableMicro: 750_000, freeMicro: 750_000, paidMicro: 0, topUpUrl: TOP_UP });
    expect(r.json.resetsOn).toMatch(/^\d{4}-\d{2}-01$/);
  });

  it("refuses with 402 once the free credit is gone, names where to add credit, and gives the day's question back", async () => {
    await spendFree(await accountOf(TOMAS));
    const r = await neo();
    expect(r.status).toBe(402);
    expect(r.json.error).toBe("credit_needed");
    expect(r.json.message).toMatch(/free AI credit/);
    expect(r.json.detail).toMatchObject({ reason: "insufficient", topUpUrl: TOP_UP });
    const day = new Date().toISOString().slice(0, 10);
    expect(Number((await repo.table.get("COUNTER", `NEO#${await accountOf(TOMAS)}#${day}`))?.n ?? 0)).toBe(0);
  });

  it("answers again once credit is added, and charges it after the free allowance", async () => {
    const id = await accountOf(TOMAS);
    await spendFree(id);
    expect((await neo()).status).toBe(402);
    await ledger.purchase(id, "cs_test_1", 10_610_000, 610_000, "card");
    const r = await neo();
    expect(r.status).toBe(200);
    const b = await ledger.balance(id);
    expect(b.paid).toBe(10 * MICRO - r.json.cost.micro);
    expect(r.json.cost.leftMicro).toBe(b.available);
  });

  it("gives the hold back when the model fails, so a failed answer costs nothing", async () => {
    failNext = true;
    const r = await neo();
    expect(r.status).toBe(503);
    const id = await accountOf(TOMAS);
    expect((await ledger.balance(id)).available).toBe(750_000);
    expect((await ledger.history(id)).filter((e) => e.kind === "usage")).toHaveLength(0);
    // The hold is closed, so the next question can use all of it
    expect((await neo()).status).toBe(200);
  });

  it("keeps each account's balance apart", async () => {
    await neo();
    const other = await call("GET", "/me/ai-credit", undefined, OP);
    expect(other.json.availableMicro).toBe(750_000);
  });

  it("does not stop a funded account at the month's old estimate (the ledger is the month's limit)", async () => {
    // The route's own monthly ceiling is set to a millionth of a dollar above: it would have refused the first question
    expect((await neo()).status).toBe(200);
    expect((await neo()).status).toBe(200);
  });

  it("refuses when the free pool is spent and nothing is paid, and says so", async () => {
    await store.addPool(new Date().toISOString().slice(0, 7), 15_000_000);
    const r = await neo();
    expect(r.status).toBe(402);
    expect(r.json.detail.reason).toBe("global_cap");
    expect(r.json.message).toMatch(/returns on the 1st/);
  });

  it("is off, and charges nothing, where no ledger is wired", async () => {
    build(false);
    expect((await call("GET", "/me/ai-credit")).status).toBe(404);
    const r = await neo();
    expect(r.status).toBe(200);
    expect(r.json.cost).toBeUndefined();
    // The old monthly ceiling holds again
    expect((await neo()).status).toBe(429);
  });

  it("will not call a model the ledger has no price for", async () => {
    build(true, { neo: "us.anthropic.claude-unknown-9" });
    expect((await neo()).status).toBe(503);
    expect((await ledger.balance(await accountOf(TOMAS))).available).toBe(750_000);
  });

  it("stops a question's later rounds when what it has spent reaches its hold", async () => {
    // Every round asks for a read; the hold covers about three rounds, so the fifth is never reached
    let rounds = 0;
    const reading: NeoModel = async () => {
      rounds++;
      return { id: "m", type: "message", role: "assistant", model: "fake", stop_reason: "tool_use", stop_sequence: null, usage: { input_tokens: 500, output_tokens: 50, cache_creation_input_tokens: rounds === 1 ? 30_000 : 0, cache_read_input_tokens: rounds === 1 ? 0 : 30_000 }, content: [{ type: "text", text: "Looking.", citations: null }, { type: "tool_use", id: `t${rounds}`, name: "read", input: { path: "/me" }, caller: { type: "direct" } }] } as unknown as Anthropic.Message;
    };
    app = createApp({ cfg: { env: "local", publicUrl: "https://neon1.tech", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage(), neo: { model: reading, modelId: NEO_MODEL, budget: DEFAULT_BUDGET }, credits: { ledger, topUpUrl: TOP_UP } });
    const r = await neo();
    expect(r.status).toBe(200);
    expect(rounds).toBeGreaterThanOrEqual(2);
    expect(rounds).toBeLessThanOrEqual(5);
    const id = await accountOf(TOMAS);
    const spent = 750_000 - (await ledger.balance(id)).available;
    expect(spent).toBe(r.json.cost.micro);
    expect(spent).toBeGreaterThan(0);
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

  it("shares one balance with Neo", async () => {
    const a = await neo();
    const b = await trin();
    expect(b.json.cost.leftMicro).toBe(750_000 - a.json.cost.micro - b.json.cost.micro);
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
