// apps/api/src/ai-credit.test.ts - Trin on the shared AI credit ledger: an answer is charged what it used and says what it
// cost, a refusal is a 402 that names where to add credit and gives the day's question back, a failed answer costs nothing, paid
// credit extends the free allowance, and without a ledger nothing changes. Scripted models stand in for Bedrock.


import { Credits, MemoryCreditStore, costOf, MICRO } from "@neon1llc/credits";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";
import type { TrinModel } from "./trin/trin.ts";
import { caller } from "./test/api.ts";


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
let answerText: string;
let usage: { inputTokens: number; outputTokens: number };
// What the model waits for before it answers
let wait: (() => Promise<void>) | undefined;
let table: MemoryTable;

const trinModel: TrinModel = {
  async embed(texts) { return texts.map(() => [1, 0, 0, 0]); },
  async answer() {
    if (failNext) { failNext = false; throw new Error("bedrock down"); }
    await wait?.();
    return { text: answerText, ...usage };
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
  table = new MemoryTable();
  repo = new Repo(table);
  s = await seed(repo, OP);
  store = new MemoryCreditStore();
  ledger = new Credits(store, { freeMonthly: 750_000, freePool: 15_000_000, enabled: true, topUpUrl: TOP_UP });
  failNext = false;
  answerText = "Nothing yet.";
  usage = { inputTokens: 3000, outputTokens: 200 };
  wait = undefined;
  build(true);
});

const http = caller(() => app);
const call = (method: string, path: string, body?: unknown, as = TOMAS) => http(as, method, path, body);
const trin = (as = TOMAS, org = s.acme.id) => call("POST", `/t/${org}/trin`, { question: "What's stuck?" }, as);
const accountOf = async (email: string) => (await repo.getUser((await repo.userIdForEmail(email))!))!.id;
// Spends an account's whole free allowance, so the next call has to be paid for
const spendFree = async (id: string) => { await ledger.balance(id); await ledger.charge(id, `spent:${id}`, { ...costOf("us.anthropic.claude-haiku-4-5-20251001-v1:0", 0, 0), total: 750_000, bedrock: 750_000, infra: 0 }); };


describe("A question sent twice", () => {
  const ask = { question: "What's stuck in the quokka project?", requestId: "7b0f6c3e-2a57-4a7e-9d0a-1f6f2c9d8e11" };
  const send = (body: object = ask) => call("POST", `/t/${s.acme.id}/trin`, body);

  it("is answered again and charged once", async () => {
    const first = await send();
    const again = await send();
    expect(again.status).toBe(200);
    expect(again.json).toEqual(first.json);
    expect((await ledger.balance(await accountOf(TOMAS))).available).toBe(750_000 - first.json.cost.micro);
  });

  it("stores neither the question nor the answer", async () => {
    answerText = "The wombat shipment is late.";
    expect((await send()).json.answer).toContain("wombat");
    expect((await send()).json.answer).toContain("wombat");
    const stored = JSON.stringify(table.snapshot()) + JSON.stringify(await ledger.history(await accountOf(TOMAS)));
    expect(stored).toContain(ask.requestId);
    expect(stored).not.toMatch(/wombat|quokka/);
  });

  it("is answered again twice at most, then has to be asked as a new question", async () => {
    const first = await send();
    expect([(await send()).status, (await send()).status]).toEqual([200, 200]);
    expect(await send()).toMatchObject({ status: 409, json: { error: "trin_spent" } });
    const fresh = await send({ ...ask, requestId: "0c1f6c3e-2a57-4a7e-9d0a-1f6f2c9d8e22" });
    expect(fresh.status).toBe(200);
    expect(fresh.json.cost.leftMicro).toBe(first.json.cost.leftMicro - fresh.json.cost.micro);
  });

  it("isn't answered again long after it was charged", async () => {
    await send();
    vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 11 * 60 * 1000 });
    try { expect(await send()).toMatchObject({ status: 409, json: { error: "trin_spent" } }); } finally { vi.useRealTimers(); }
  });

  it("is answered again after the day's last question", async () => {
    const day = new Date().toISOString().slice(0, 10);
    await table.increment("COUNTER", `TRIN#${await accountOf(TOMAS)}#${day}`, 39);
    expect((await send()).status).toBe(200);
    expect((await send()).status).toBe(200);
    expect(await send({ ...ask, requestId: "0c1f6c3e-2a57-4a7e-9d0a-1f6f2c9d8e22" })).toMatchObject({ status: 429, json: { error: "trin_daily" } });
  });

  it("isn't used up by tries that were refused", async () => {
    await send();
    const finish: (() => void)[] = [];
    let running!: () => void;
    const both = new Promise<void>((done) => { running = done; });
    wait = () => new Promise<void>((done, lost) => { finish.push(() => lost(new Error("bedrock down"))); if (finish.length === 2) running(); });
    const tries = [send(), send()];
    await both;
    expect([(await send()).status, (await send()).status]).toEqual([409, 409]);
    finish.forEach((f) => f());
    expect((await Promise.all(tries)).map((r) => r.status)).toEqual([503, 503]);
    wait = undefined;
    expect((await send()).status).toBe(200);
  });

  it("can be asked again at once when the day's count couldn't be saved", async () => {
    const increment = table.increment.bind(table);
    table.increment = async (pk, sk, by, at) => { if (!sk.startsWith("TRIN#")) return increment(pk, sk, by, at); table.increment = increment; throw new Error("throttled"); };
    expect((await send()).status).toBe(503);
    expect((await send()).status).toBe(200);
  });

  it("still arrives when the month's count can't be saved", async () => {
    const increment = table.increment.bind(table);
    table.increment = async (pk, sk, by, at) => { if (/^TRIN#\d{4}-\d{2}$/.test(sk)) throw new Error("throttled"); return increment(pk, sk, by, at); };
    expect((await send()).json.answer).toBe("Nothing yet.");
  });

  it("still arrives when the balance can't be read", async () => {
    await send();
    const balance = ledger.balance.bind(ledger);
    // The reservation reads it first; the read after the answer is the one that fails
    let reads = 0;
    ledger.balance = async (sub) => { if (++reads > 1) throw new Error("throttled"); return balance(sub); };
    const again = await send();
    expect(again.status).toBe(200);
    expect(again.json.cost).toBeUndefined();
  });

  it("counts once toward the day, and can be sent again when the second answer fails", async () => {
    await send();
    for (let n = 0; n < 3; n++) { failNext = true; expect((await send()).status).toBe(503); }
    expect((await send()).status).toBe(200);
    const day = new Date().toISOString().slice(0, 10);
    expect((await table.get("COUNTER", `TRIN#${await accountOf(TOMAS)}#${day}`))!.n).toBe(1);
  });

  it("is still being answered while the first is running, and isn't answered free", async () => {
    let started!: () => void, finish!: () => void;
    const running = new Promise<void>((done) => { started = done; });
    wait = () => { started(); return new Promise<void>((done) => { finish = done; }); };
    const first = send();
    await running;
    expect(await send()).toMatchObject({ status: 409, json: { error: "trin_repeat" } });
    finish();
    expect((await first).status).toBe(200);
  });

  it("is a new question when it is about another organization", async () => {
    const ofOrg = (org: string) => call("POST", `/t/${org}/trin`, ask, OP);
    const first = await ofOrg(s.acme.id), other = await ofOrg(s.harbor.id);
    expect(other.status).toBe(200);
    expect(other.json.cost.leftMicro).toBe(first.json.cost.leftMicro - other.json.cost.micro);
  });

  it("is charged when the charge is saved on a second try", async () => {
    const settle = ledger.settle.bind(ledger);
    ledger.settle = async () => { ledger.settle = settle; throw new Error("throttled"); };
    const r = await send();
    expect(r.json.cost.leftMicro).toBe(750_000 - r.json.cost.micro);
  });

  it("is charged when it is asked again, when the first charge couldn't be saved", async () => {
    const settle = ledger.settle.bind(ledger);
    let left = 2;
    ledger.settle = async () => { if (!--left) ledger.settle = settle; throw new Error("throttled"); };
    expect((await send()).json.cost).toBeUndefined();
    const again = await send();
    expect(again.status).toBe(200);
    expect(again.json.cost.leftMicro).toBe(750_000 - again.json.cost.micro);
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
  it("never charges more than it set aside", async () => {
    const reserve = ledger.reserve.bind(ledger);
    let held = 0;
    ledger.reserve = async (x) => { const r = await reserve(x); if (r.ok) held = r.heldMicros; return r; };
    usage = { inputTokens: 900_000, outputTokens: 5_000 };
    const r = await trin();
    expect(r.status).toBe(200);
    expect(held).toBeGreaterThan(0);
    expect(r.json.cost.micro).toBeLessThanOrEqual(held);
  });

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

  it("reads every use, past the newest 500", async () => {
    const id = await accountOf(TOMAS);
    await ledger.balance(id);
    for (let i = 0; i < 510; i++) await ledger.charge(id, `use:${i}`, { ...costOf("us.anthropic.claude-haiku-4-5-20251001-v1:0", 0, 0), total: 1, bedrock: 1, infra: 0 });
    const first = (await call("GET", "/me/credits")).json;
    const rest = (await call("GET", `/me/credits?from=${first.history.length}`)).json;
    expect(first.history.length).toBe(500);
    expect(new Set([...first.history, ...rest.history].map((e: { id: string }) => e.id)).size).toBe(first.total);
    expect(first.total).toBeGreaterThan(510);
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
