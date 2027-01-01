// apps/api/src/trin.test.ts - Trin answers from the organization's own work: the pieces it sends the model
// come from that organization only, links back are kept as sources, embeddings are made once, and the caps
// hold. A fake model stands in for Bedrock.


import { stagesFor, type Item } from "@1neon/domain";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";
import help from "./trin/help.json" with { type: "json" };
import { accountKind, cite, EMBED_CHARS, gather, helpChunks, IS_CLOSED, nudges, search, whole, type TrinModel } from "./trin/trin.ts";
import { caller } from "./test/api.ts";


const OP = "pradeep@neon1.tech";
let repo: Repo;
let s: Awaited<ReturnType<typeof seed>>;
let seen: { system: string; text: string }[];
let embedded: number;
let app: ReturnType<typeof createApp>;


// A model that records what it was sent and answers with a link to the first piece of the organization's work it got
const fake: TrinModel = {
  async embed(texts) { embedded += texts.length; return texts.map((t) => Array.from({ length: 8 }, (_, i) => (t.charCodeAt(i % t.length) % 7) + 1)); },
  async answer(system, messages) {
    const text = messages.at(-1)!.text;
    seen.push({ system, text });
    // The first piece of the organization's own work (the how-to pieces are the same for everyone)
    const first = /n="(\d+)" title="[^"]+" address="\/1NEON\/o\//.exec(text);
    return { text: first ? `See the first piece [${first[1]}].` : "Nothing yet.", inputTokens: 2000, outputTokens: 100 };
  },
};

beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  seen = [];
  embedded = 0;
  app = createApp({ cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), texter: new MemoryTexter(), storage: new MemoryStorage(), trin: { model: fake, modelId: "qwen.qwen3-next-80b-a3b", monthlyUsd: 5 } });
});

/** Call the API as someone */
const send = caller(() => app);
const call = (method: string, path: string, body?: unknown, as = OP) => send(as, method, path, body);


describe("trin", () => {
  it("caps free organizations below the shared month, leaving clients theirs", async () => {
    const free = (await repo.getTenant(s.acme.id))!;
    await repo.table.write([{ put: { PK: "COUNTER", SK: `TRIN#${new Date().toISOString().slice(0, 7)}#free`, n: 1_000_000 }, guard: { always: true } }]);
    const ask = () => call("POST", `/t/${free.id}/trin`, { question: "What's stuck?" });
    expect((await ask()).status).toBe(200);
    await repo.saveTenant({ ...free, prospect: { since: new Date().toISOString() } as never, version: free.version + 1 }, free.version);
    expect((await ask()).status).toBe(429);
  });

  it("answers from this organization only, with sources", async () => {
    const r = await call("POST", `/t/${s.acme.id}/trin`, { question: "What's waiting on the stock exports?" });
    expect(r.status).toBe(200);
    expect(r.json.sources.length).toBe(1);
    expect(r.json.sources[0].href).toMatch(/^\/1NEON\/o\/harborline-outfitters\//);
    const other = (await repo.listProjects(s.harbor.id)).map((p) => p.key);
    for (const key of other) expect(seen[0]!.text).not.toContain(`address="/1NEON/o/ridgeview-auto/projects/${key}`);
    expect(seen[0]!.system).toContain("You are Neo, here inside 1NEON");
  });

  it("shortens long titles in the list of what needs attention", async () => {
    const p = (await repo.listProjects(s.acme.id)).find((x) => x.key === "FLOW-1")!;
    const title = `Count ${"every shelf ".repeat(15)}`.trim();
    const listed = nudges([p], new Map([[p.id, [{ kind: "task", status: "blocked", title, fields: {} } as unknown as Item]]]), "2026-12-30");
    expect(listed.join()).toContain("Count every shelf");
    expect(listed.join().length).toBeLessThan(300);
  });

  it("sends no invoice, and says where invoices are", async () => {
    const p = (await repo.listProjects(s.acme.id)).find((x) => x.key === "FLOW-1")!;
    const base = `/t/${s.acme.id}/projects/${p.id}/invoices`;
    const draft = await call("POST", base, { type: "reimbursement", lines: [{ text: "Zebra printer ribbon", qty: 1, unitCents: 4_242_42 }] });
    expect(draft.status).toBe(201);
    expect((await call("POST", `${base}/${draft.json.id}/issue`, { version: draft.json.version })).status).toBe(200);
    expect((await call("POST", `/t/${s.acme.id}/trin`, { question: "Is anything still owed?", projectId: p.id })).status).toBe(200);
    // Titles are what gather() would send, so no piece may be an invoice's
    expect((await gather(repo, s.acme.id, s.acme.slug)).chunks.filter((c) => /INV-FLOW|^invoice in /m.test(`${c.title}\n${c.text}`))).toEqual([]);
    expect(seen[0]!.text).toContain("invoices, payments, and balances (in the Invoices section of the project's Execute page, named Workbench on some projects)");
  });

  it("counts a long piece's embedding only as far as it is sent", async () => {
    const long = { title: "Long", href: "/x", text: "word ".repeat(4_000), hash: "long" };
    const { embedChars } = await search(repo, fake, s.acme.id, [long], { question: "What?" });
    expect(embedChars).toBe("What?".length + EMBED_CHARS);
  });

  it("embeds each piece once", async () => {
    await call("POST", `/t/${s.acme.id}/trin`, { question: "first" });
    const first = embedded;
    await call("POST", `/t/${s.acme.id}/trin`, { question: "second" });
    expect(embedded - first).toBe(1);
  });

  it("finds what was written on a project's page", async () => {
    const p = (await repo.listProjects(s.acme.id)).find((x) => x.key === "FLOW-1")!;
    await repo.table.write([repo.pageOp({ tenantId: s.acme.id, projectId: p.id, id: "main", title: "Project page", state: "", text: "The loading dock closes at noon on Fridays", seen: {}, version: 1, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), updatedBy: "u" }, { create: true })]);
    await call("POST", `/t/${s.acme.id}/trin`, { question: "When does the loading dock close?" });
    expect(seen[0]!.text).toContain("loading dock closes at noon");
  });

  it("includes a risk's likelihood, impact, and mitigation in its project chunk", async () => {
    const p = (await repo.listProjects(s.acme.id)).find((x) => x.key === "FLOW-1")!;
    await repo.saveItem({ tenantId: s.acme.id, projectId: p.id, id: "i_risk", kind: "risk", title: "Card updates may fail", body: "", status: "open", rank: "z", assigneeId: s.dana.id, dueDate: "2026-12-20", fields: { likelihood: "high", impact: "high", mitigation: "Keep the existing billing route ready." }, version: 1, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), updatedBy: s.dana.id }, { create: true });
    const result = await gather(repo, s.acme.id, s.acme.slug);
    const chunk = result.chunks.find((x) => x.title === `${p.key}: Card updates may fail`)!;
    expect(chunk.text).toContain("Likelihood: high");
    expect(chunk.text).toContain("Impact: high");
    expect(chunk.text).toContain("Mitigation: Keep the existing billing route ready.");
  });

  it("passes a saved request decision and full explanation to the model", async () => {
    const p = (await repo.listProjects(s.acme.id)).find((x) => x.key === "FLOW-1")!;
    const note = "Per-step dates and hours are the time-and-billing side. This job is where objects are and what moved them. Worth a second phase if Marguerite wants it.";
    const at = new Date().toISOString();
    await repo.saveItem({ tenantId: s.acme.id, projectId: p.id, id: "i_billing_request", kind: "request", title: "Per-step billing", body: "Track the time for each conservation step", fields: {}, status: "open", rank: "z", version: 1, createdAt: at, updatedAt: at, updatedBy: s.dana.id }, { create: true });
    const before = (await gather(repo, s.acme.id, s.acme.slug)).chunks.find(x => x.title === `${p.key}: Per-step billing`)!;
    const triaged = await call("POST", `/t/${s.acme.id}/projects/${p.id}/items/i_billing_request/triage`, { version: 1, state: "declined", note });
    expect(triaged.status).toBe(200);
    const after = (await gather(repo, s.acme.id, s.acme.slug)).chunks.find(x => x.title === before.title)!;
    expect(after.hash).not.toBe(before.hash);
    await call("POST", `/t/${s.acme.id}/trin`, { question: "Why was per-step billing declined?", projectId: p.id });
    expect(seen.at(-1)!.text).toContain("Request decision: declined");
    expect(seen.at(-1)!.text).toContain(note);
    expect(after.href).toContain("#item-i_billing_request");
    // Sensitive projects must stop contributing decisions to future retrieval
    await repo.saveProject({ ...p, flags: ["pii"], version: p.version + 1 }, { version: p.version });
    const excluded = await gather(repo, s.acme.id, s.acme.slug);
    expect(excluded.chunks.some(chunk => chunk.projectId === p.id)).toBe(false);
    expect(excluded.items.has(p.id)).toBe(false);
  });

  it("leads with the project in view, and says its stage", async () => {
    const p = (await repo.listProjects(s.acme.id))[0]!;
    await call("POST", `/t/${s.acme.id}/trin`, { question: "Summarize this project", projectId: p.id });
    const first = /<piece n="1" title="([^"]+)"[^>]*>\n([^]*?)<\/piece>/.exec(seen[0]!.text)!;
    expect(first[1]).toBe(`${p.key} ${p.name}`);
    expect(first[2]).toMatch(/^Stage: \S/m);
  });

  it("doesn't call a finished project stuck", async () => {
    const t = (await repo.getTenant(s.acme.id))!;
    const p = (await repo.listProjects(s.acme.id)).find((x) => !x.archived)!;
    const old = { ...p, stageEnteredAt: "2026-01-01T00:00:00.000Z", version: p.version + 1 };
    await repo.saveProject(old, { version: p.version });
    const stuck = async () => {
      expect((await call("POST", `/t/${s.acme.id}/trin`, { question: "What's stuck right now?" })).status).toBe(200);
      return /<needs-attention>([^]*?)<\/needs-attention>/.exec(seen.at(-1)!.text)![1]!;
    };
    expect(await stuck()).toContain(`${p.key} "${p.name}"`);
    await repo.saveProject({ ...old, stageId: stagesFor(t, p).at(-1)!.id, version: old.version + 1 }, { version: old.version });
    expect(await stuck()).not.toContain(`${p.key} "${p.name}"`);
  });

  it("says work left open in a closed project isn't stuck", async () => {
    const projects = await repo.listProjects(s.acme.id);
    const task = (await Promise.all(projects.map((x) => repo.listItems(s.acme.id, x.id)))).flat().find((i) => i.kind === "task")!;
    const p = projects.find((x) => x.id === task.projectId)!;
    await repo.saveItem({ ...task, status: "blocked", version: task.version + 1 }, { version: task.version });
    const piece = async (over: boolean) => (await gather(repo, s.acme.id, s.acme.slug, [], () => over)).chunks.find((c) => c.href.endsWith(`#item-${task.id}`))!.text;
    expect(await piece(true)).toContain(`${p.key} ${IS_CLOSED}`);
    expect(await piece(false)).not.toContain(IS_CLOSED);
  });

  it("says a project marked sensitive is left out, rather than that nothing was found", async () => {
    const p = (await repo.listProjects(s.acme.id))[0]!;
    await repo.saveProject({ ...p, flags: ["pii"], version: p.version + 1 }, { version: p.version });
    await call("POST", `/t/${s.acme.id}/trin`, { question: "Summarize this project", projectId: p.id });
    expect(seen.at(-1)!.text).toContain(`The project in view, ${p.key}, is marked as holding sensitive data`);
    expect(seen.at(-1)!.text).not.toContain(p.name);
  });

  it("answers, and keeps the pieces it embedded, when there was no time for the rest", async () => {
    const some: TrinModel = { ...fake, embed: async (texts) => (await fake.embed(texts)).slice(0, 5) };
    const { chunks } = await gather(repo, s.acme.id, s.acme.slug);
    const { top } = await search(repo, some, s.acme.id, chunks, { question: "What did we decide?" });
    expect(top.length).toBeGreaterThan(0);
    expect((await repo.table.query(`T#${s.acme.id}#TRIN`, "V#")).length).toBe(4);
  });

  it("ends an answer stopped at its limit at a whole sentence or line, and says so", () => {
    expect(whole("It is due Friday. [2] The next st")).toBe("It is due Friday. [2]\n\nThat's as much as fits in one answer. Ask for the rest.");
    expect(whole("Open:\n- Pay the invoice\n- Send the lo")).toMatch(/^Open:\n- Pay the invoice\n\nThat's/);
  });

  it("stops at the month's limit", async () => {
    await repo.table.increment("COUNTER", `TRIN#${new Date().toISOString().slice(0, 7)}`, 5_000_000);
    expect((await call("POST", `/t/${s.acme.id}/trin`, { question: "anything" })).status).toBe(429);
  });

  it("counts only answered questions against a person's day", async () => {
    const day = new Date().toISOString().slice(0, 10);
    const me = (await repo.userIdForEmail(OP))!;
    const asked = async () => Number((await repo.table.get("COUNTER", `TRIN#${me}#${day}`))?.n ?? 0);
    await call("POST", `/t/${s.acme.id}/trin`, { question: "anything" });
    expect(await asked()).toBe(1);
    const answer = fake.answer;
    fake.answer = async () => { throw new Error("down"); };
    expect((await call("POST", `/t/${s.acme.id}/trin`, { question: "anything" })).status).toBe(503);
    fake.answer = answer;
    expect(await asked()).toBe(1);
    await repo.table.increment("COUNTER", `TRIN#${day.slice(0, 7)}`, 5_000_000);
    expect((await call("POST", `/t/${s.acme.id}/trin`, { question: "anything" })).status).toBe(429);
    expect(await asked()).toBe(1);
  });

  it("is off without a model", async () => {
    app = createApp({ cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), texter: new MemoryTexter(), storage: new MemoryStorage() });
    expect((await call("POST", `/t/${s.acme.id}/trin`, { question: "anything" })).status).toBe(503);
  });

  it("refuses people outside the organization", async () => {
    expect((await call("POST", `/t/${s.harbor.id}/trin`, { question: "anything" }, "tomas@harborlineoutfitters.example")).status).toBeGreaterThanOrEqual(403);
  });
});

describe("the month's limit", () => {
  const month = new Date().toISOString().slice(0, 7);
  const LIMIT = 5_000_000;
  const spent = async (key = "") => Number((await repo.table.get("COUNTER", `TRIN#${month}${key}`))?.n ?? 0);
  const ask = (tid = s.acme.id) => call("POST", `/t/${tid}/trin`, { question: "What's stuck?" });

  it("counts what an answer really cost, in the month's total alone for a client", async () => {
    expect((await ask()).status).toBe(200);
    // 2,000 tokens in at $0.14 a million and 100 out at $1.20, plus what was embedded, which the first question has most of
    const first = await spent();
    expect(first).toBeGreaterThan(400);
    expect(first).toBeLessThan(2_500);
    // Nothing new to embed but the question
    await ask();
    expect(await spent() - first).toBe(401);
    expect(await spent("#free")).toBe(0);
    expect((await repo.table.get("COUNTER", `TRIN#${month}`))!.ttl).toBeGreaterThan(Date.now() / 1000 + 60 * 86_400);
  });

  it("holds when questions are asked at once", async () => {
    await ask();
    // Room for one question at the most it could cost, not two
    await repo.table.increment("COUNTER", `TRIN#${month}`, LIMIT - 6_000 - await spent());
    const answer = fake.answer, finish: (() => void)[] = [];
    fake.answer = async (...x) => { await new Promise<void>((done) => { finish.push(done); }); return answer(...x); };
    try {
      const asked = [ask(), ask(), ask()];
      await vi.waitFor(() => expect(finish.length).toBeGreaterThan(0));
      expect(await spent()).toBeLessThanOrEqual(LIMIT);
      await new Promise((r) => setTimeout(r, 50));
      expect(finish.length).toBe(1);
      finish[0]!();
      expect((await Promise.all(asked)).map((r) => r.status).sort()).toEqual([200, 429, 429]);
    } finally { fake.answer = answer; }
    expect(await spent()).toBe(LIMIT - 6_000 + 401);
  });

  it("gives back what a failed or refused question had counted", async () => {
    const answer = fake.answer;
    fake.answer = async () => { throw Object.assign(new Error("busy"), { name: "ThrottlingException" }); };
    // The first question embeds the work; the second finds it embedded and costs next to nothing
    try { for (const _ of [1, 2]) expect((await ask()).status).toBe(503); } finally { fake.answer = answer; }
    const kept = await spent();
    expect(kept).toBeLessThan(1_000);
    await repo.table.increment("COUNTER", `TRIN#${(await repo.userIdForEmail(OP))!}#${new Date().toISOString().slice(0, 10)}`, 40);
    expect(await ask()).toMatchObject({ status: 429, json: { error: "trin_daily" } });
    expect(await spent()).toBe(kept);
  });

  it("counts a question that failed after a model may have run, and leaves the person's day alone", async () => {
    const answer = fake.answer, day = `TRIN#${(await repo.userIdForEmail(OP))!}#${new Date().toISOString().slice(0, 10)}`;
    fake.answer = async () => { throw Object.assign(new Error("late"), { name: "TimeoutError" }); };
    try { expect((await ask()).status).toBe(503); } finally { fake.answer = answer; }
    expect(await spent()).toBeGreaterThan(3_000);
    expect(await repo.table.increment("COUNTER", day, 0)).toBe(0);
  });

  it("asks nothing when a question can't be counted", async () => {
    const { table } = repo, increment = table.increment.bind(table);
    table.increment = async (pk, sk, by, at) => { if (sk.startsWith("TRIN#u")) throw new Error("throttled"); return increment(pk, sk, by, at); };
    expect((await ask()).status).toBe(503);
    expect(seen).toEqual([]);
    expect(await spent()).toBe(0);
  });

  it("stops one free organization at its own share", async () => {
    const free = (await repo.getTenant(s.acme.id))!;
    await repo.saveTenant({ ...free, prospect: { since: new Date().toISOString() } as never, version: free.version + 1 }, free.version);
    expect((await ask()).status).toBe(200);
    expect([await spent("#free"), await spent(`#${free.id}`)]).toEqual([await spent(), await spent()]);
    await repo.table.increment("COUNTER", `TRIN#${month}#${free.id}`, 100_000);
    const before = [await spent(), await spent("#free")];
    expect((await ask()).status).toBe(429);
    expect([await spent(), await spent("#free")]).toEqual(before);
    expect((await ask(s.harbor.id)).status).toBe(200);
  });

  it("answers a page opened before AI credit went, with no price", async () => {
    const r = await call("POST", `/t/${s.acme.id}/trin`, { question: "What's stuck?", requestId: "7b0f6c3e-2a57-4a7e-9d0a-1f6f2c9d8e11" });
    expect(r.status).toBe(200);
    expect(r.json).not.toHaveProperty("cost");
    // Its credit card and balance line hide on a 404
    for (const path of ["/me/credits", "/me/ai-credit"]) expect((await app.request(`/1NEON/api${path}`, { headers: { "x-dev-user": OP } })).status).toBe(404);
  });
});


describe("trin cite", () => {
  it("links numbers and drops made-up word markers", () => {
    const top = [{ title: "Roof", href: "/p/1", text: "", hash: "a" }];
    const { answer, sources } = cite("Roof is late [1]. Two items are blocked [stuck].", top);
    expect(answer).toBe("Roof is late ([1](/p/1)). Two items are blocked.");
    expect(sources).toEqual([{ title: "Roof", href: "/p/1" }]);
  });

  it("links a comma list inside one bracket", () => {
    const top = [{ title: "A", href: "/a", text: "", hash: "a" }, { title: "B", href: "/b", text: "", hash: "b" }];
    expect(cite("Both are open [1,2].", top).answer).toBe("Both are open ([1](/a), [2](/b)).");
  });

  it("drops a number that points at another project than the sentence names", () => {
    const top = [{ title: "PRJ-2: Export", href: "/o/x/projects/PRJ-2/execute#item-1", text: "", hash: "a" }, { title: "PRJ-10: Login", href: "/o/x/projects/PRJ-10/execute#item-2", text: "", hash: "b" }];
    const say = (text: string) => cite(text, top, ["PRJ-1", "PRJ-2", "PRJ-10"]).answer;
    expect(say("- PRJ-1 has a blocked task: \"Login\" [1]\n- PRJ-2 is closed [1].")).toBe("- PRJ-1 has a blocked task: \"Login\"\n- PRJ-2 is closed ([1](/o/x/projects/PRJ-2/execute#item-1)).");
    expect(say("PRJ-1 waits. [2] The export is late [1].")).toBe("PRJ-1 waits. The export is late ([1](/o/x/projects/PRJ-2/execute#item-1)).");
    // A code that isn't a project, and a sentence naming both, keep their numbers
    expect(say("ISO-27001 is the goal [1].")).toContain("[1](");
    expect(say("PRJ-1 waits on PRJ-2 [1].")).toContain("[1](");
  });
});

describe("how-to pieces", () => {
  const titles = (text: string) => [...text.matchAll(/<piece n="\d+" title="([^"]+)"/g)].map((m) => m[1]!);

  it("finds 1NEON's own how-to pieces for a how-to question, at most three, with the work still first", async () => {
    const r = await call("POST", `/t/${s.acme.id}/trin`, { question: "How do I get in with a passkey or a code from the sign-in screen?" });
    expect(r.status).toBe(200);
    const ts = titles(seen.at(-1)!.text);
    const help = ts.filter((t) => /^1NEON (help|guide)/.test(t));
    expect(help.length).toBeGreaterThan(0);
    expect(help.length).toBeLessThanOrEqual(3);
    expect(ts.length).toBeLessThanOrEqual(10);
  });

  it("tells the model they are how 1NEON works, not facts about the organization", async () => {
    await call("POST", `/t/${s.acme.id}/trin`, { question: "How do I invite someone?" });
    expect(seen.at(-1)!.system).toContain("1NEON help");
  });

  it("sends every part of the help whole, however long its section is", () => {
    const pieces = helpChunks();
    // material() sends the first 1,600 characters of a piece
    expect(pieces.filter((p) => p.text.length > 1600).map((p) => p.title)).toEqual([]);
    // Every line of the bundle is in a piece, but for one too long for any
    const all = pieces.map((p) => p.text).join("\n");
    for (const x of help.pieces) for (const line of x.text.split("\n").filter((l) => l.length < 1400)) expect(all).toContain(line.trim());
    const prices = pieces.filter((p) => p.title.endsWith("Options and the proposal"));
    expect(prices.length).toBeGreaterThan(1);
    expect(prices.some((p) => p.text.includes("up to a year"))).toBe(true);
    expect(prices.every((p) => p.text.startsWith("Options and the proposal\n"))).toBe(true);
  });

  it("says whether a client or a free account is asking", async () => {
    await call("POST", `/t/${s.acme.id}/trin`, { question: "Who can reopen a closed project?" });
    expect(seen.at(-1)!.text).toContain("This organization is a neon1 client.");
    expect(accountKind({ slug: "a", prospect: {} })).toContain("is a free account");
  });

  it("embeds them once for everyone, not once for each organization", async () => {
    await call("POST", `/t/${s.acme.id}/trin`, { question: "How do I invite someone?" });
    const first = embedded;
    expect(first).toBeGreaterThan(100);
    await call("POST", `/t/${s.harbor.id}/trin`, { question: "How do I invite someone?" });
    // The second organization embeds only the question and its own pieces, not the help again
    expect(embedded - first).toBeLessThan(first / 2);
  });
});
