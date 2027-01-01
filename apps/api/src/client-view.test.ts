// apps/api/src/client-view.test.ts - The class, not the case: a marker in every field of a draft option and a draft
// invoice must reach no client, through any read the router has, any email, or what Neo is sent. Reads are taken from
// the router itself, so a new route is covered without anyone adding it here. Chat flags and reports likewise

import { beforeEach, describe, expect, it, vi } from "vitest";
import { plusDays, todayIn } from "@1neon/domain";
import { createApp } from "./app.ts";
import { drainOutbox } from "./outbox.ts";
import { sweepOutlineNudges } from "./routes/nudges.ts";
import { sweepDecisionReminders, sweepOverdueInvoices } from "./routes/reminders.ts";
import { sweepWorkDue } from "./routes/workdue.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";
import type { TrinModel } from "./trin/trin.ts";


const OP = "pradeep@neon1.tech";
const MARK = "zzhidden";
const cfg = { env: "local" as const, publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true };
let repo: Repo;
let mailer: MemoryMailer;
let asked: string[];
let app: ReturnType<typeof createApp>;
let s: Awaited<ReturnType<typeof seed>>;

const model: TrinModel = {
  async embed(texts) { asked.push(...texts); return texts.map((t) => Array.from({ length: 8 }, (_, i) => (t.charCodeAt(i % t.length) % 7) + 1)); },
  async answer(system, messages) { asked.push(system, ...messages.map((m) => m.text)); return { text: "Nothing yet.", inputTokens: 1, outputTokens: 1 }; },
};

beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  mailer = new MemoryMailer();
  asked = [];
  app = createApp({ cfg, repo, directory: new MemoryDirectory(), mailer, texter: new MemoryTexter(), storage: new MemoryStorage(), trin: { model, monthlyUsd: 5 } as never });
});

async function call(as: string, method: string, path: string, body?: unknown) {
  const r = await app.request(path.startsWith("/1NEON") ? path : `/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  return { status: r.status, text, json: (() => { try { return JSON.parse(text); } catch { return undefined; } })() };
}

/** Every GET the router has, each parameter filled with every value that could reach something */
function reads(values: Record<string, string[]>): string[] {
  const paths = [...new Set(app.routes.filter((r) => r.method === "GET" && !r.path.includes("*")).map((r) => r.path))];
  return paths.flatMap((path) => (path.match(/:[A-Za-z]+/g) ?? []).reduce((made, p) => made.flatMap((m) => (values[p.slice(1)] ?? ["x"]).map((v) => m.replace(p, v))), [path]));
}


describe("a draft option and a draft invoice", () => {
  it("reach no client by any read, email, or question to Neo", async () => {
    const T = `/t/${s.acme.id}`;
    const today = todayIn("America/New_York");
    const p = (await call(OP, "POST", `${T}/projects`, { name: "Plain project", template: "blank" })).json;
    const path = `${T}/projects/${p.id}`;
    const task = (await call(OP, "POST", `${path}/items`, { kind: "task", title: "A visible task" })).json;
    const option = (await call(OP, "POST", `${path}/items`, { kind: "option", title: `${MARK}-option-title`, body: `${MARK}-option-body`, dueDate: today, startDate: today, fields: { pros: `${MARK}-pros`, cons: `${MARK}-cons` }, estimateHours: 3 })).json;
    expect(option.id, JSON.stringify(option)).toBeTruthy();
    expect((await call(OP, "PATCH", `${path}/items/${option.id}`, { assigneeId: s.raj.id, version: option.version })).status).toBe(200);
    const invoice = (await call(OP, "POST", `${path}/invoices`, { type: "final", note: `${MARK}-note`, lines: [{ text: `${MARK}-line`, unitCents: 98_765_43 }] })).json;
    expect(invoice.id, JSON.stringify(invoice)).toBeTruthy();
    for (const id of [option.id, invoice.id]) {
      expect((await call(OP, "POST", `${path}/items/${id}/comments`, { body: `${MARK}-comment` })).status).toBe(201);
      await call(OP, "GET", `${path}/items/${id}/comments`);
    }
    const relation = (await call(OP, "POST", `${path}/relations`, { from: task.id, to: option.id, type: "relates_to" })).json;
    const doc = { tenantId: s.acme.id, id: "d_hidden", projectId: p.id, itemId: option.id, name: `${MARK}-file.pdf`, size: 1, type: "application/pdf", key: "k", uploaded: true, uploadedBy: s.raj.id, version: 1, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), updatedBy: s.raj.id };
    await repo.table.write([repo.docOp(doc as never, { create: true })]);

    const hidden = [MARK, "98,765.43", "98765.43", "9876543", option.id, invoice.id];
    const leaks = (text: string) => hidden.filter((h) => text.includes(h));

    // Every client of the organization: an admin, who also exports, and an editor
    const values = { tid: [s.acme.id], pid: [p.id], iid: [option.id, invoice.id, task.id], rid: [relation.id], did: ["d_hidden"], uid: [s.raj.id] };
    const paths = reads(values);
    expect(paths.length).toBeGreaterThan(60);
    const found: string[] = [];
    const read = new Set<string>();
    for (const email of [s.raj.email, s.dana.email]) for (const url of paths) {
      const r = await call(email, "GET", url);
      expect(r.status, `${email} ${url}: ${r.text.slice(0, 200)}`).toBeLessThan(500);
      if (r.status < 300) read.add(url);
      // An answer to the address asked for may say its ids back; nothing else of the draft may be in it
      const said = leaks(r.text).filter((h) => !(url.includes(h) && r.status >= 400));
      if (said.length) found.push(`${email} ${url}: ${said.join(", ")}`);
    }
    expect(found).toEqual([]);
    expect(read.has(`/1NEON/api${T}/export/history`)).toBe(true);
    expect(read.has(`/1NEON/api${T}/calendar`)).toBe(true);

    await call(s.raj.email, "POST", `${T}/trin`, { question: `What is waiting on ${"the project"}?`, projectId: p.id });
    expect(asked.length).toBeGreaterThan(0);
    expect(leaks(asked.join("\n"))).toEqual([]);

    // Every email the events and the daily passes send them
    const k = { repo, cfg, d: { mailer, texter: new MemoryTexter() } } as never;
    await drainOutbox({ repo, mailer, cfg });
    for (let day = 0; day < 8; day++) {
      const at = new Date(`${plusDays(today, day)}T15:00:00Z`);
      await sweepWorkDue(k, at);
      await sweepDecisionReminders(k, at);
      await sweepOverdueInvoices(k, at);
      await sweepOutlineNudges(k, at);
    }
    await drainOutbox({ repo, mailer, cfg });
    const theirs = mailer.sent.filter((m) => m.to !== OP);
    expect(theirs.length).toBeGreaterThan(0);
    expect(theirs.filter((m) => leaks(`${m.subject}\n${m.text}`).length).map((m) => `${m.to} ${m.subject}`)).toEqual([]);
    // neon1 has all of it
    expect((await call(OP, "GET", `${T}/export/history`)).text).toContain(`${MARK}-comment`);
  });
});


describe("a note written on a draft, once the option is shared", () => {
  it.each([false, true])("reaches no client by email or Neo (reply deleted before delivery: %s)", async (withdrawn) => {
    // Delivery waits for the pass below, as it does when the outbox has its own worker
    app = createApp({ cfg, repo, directory: new MemoryDirectory(), mailer, texter: new MemoryTexter(), storage: new MemoryStorage(), outbox: "worker", trin: { model, monthlyUsd: 5 } as never });
    const raj = (await repo.getUser(s.raj.id))!;
    await repo.saveUser({ ...raj, notify: { comments: { email: true, sms: false } }, version: raj.version + 1 }, raj.version);
    const T = `/t/${s.acme.id}`;
    const p = (await call(OP, "POST", `${T}/projects`, { name: "Noted", template: "blank" })).json;
    const path = `${T}/projects/${p.id}`;
    const o = (await call(OP, "POST", `${path}/items`, { kind: "option", title: "Option" })).json;
    await call(OP, "POST", `${path}/items/${o.id}/comments`, { body: `${MARK}-margin` });
    expect((await call(OP, "PATCH", `${path}/items/${o.id}`, { status: "proposed", version: o.version })).status).toBe(200);
    // The reply's notice quotes the reply, never the note written seconds before it
    const reply = (await call(OP, "POST", `${path}/items/${o.id}/comments`, { body: "a shared reply" })).json;
    if (withdrawn) expect((await call(OP, "DELETE", `${path}/items/${o.id}/comments/${reply.id}`)).status).toBe(200);
    await drainOutbox({ repo, mailer, cfg });
    const theirs = mailer.sent.filter((m) => m.to !== OP);
    expect(theirs.some((m) => m.subject.includes("comment") || m.text.includes("commented on"))).toBe(true);
    expect(theirs.some((m) => m.text.includes("a shared reply"))).toBe(!withdrawn);
    expect(theirs.filter((m) => m.text.includes(MARK))).toEqual([]);
    expect((await call(s.raj.email, "POST", `${T}/trin`, { question: "What was said on Option?", projectId: p.id })).status).toBe(200);
    expect(asked.join("\n")).not.toContain(MARK);
  });
});


describe("a comment deleted before its notice goes", () => {
  it("is left out, never replaced by another comment of the same person", async () => {
    vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-10T15:00:00.000Z") });
    try {
      app = createApp({ cfg, repo, directory: new MemoryDirectory(), mailer, texter: new MemoryTexter(), storage: new MemoryStorage(), outbox: "worker" });
      const raj = (await repo.getUser(s.raj.id))!;
      await repo.saveUser({ ...raj, notify: { comments: { email: true, sms: false } }, version: raj.version + 1 }, raj.version);
      const p = (await call(OP, "POST", `/t/${s.acme.id}/projects`, { name: "Quoted", template: "blank" })).json;
      const path = `/t/${s.acme.id}/projects/${p.id}`;
      const item = (await call(OP, "POST", `${path}/items`, { kind: "task", title: "Task" })).json;
      const first = (await call(OP, "POST", `${path}/items/${item.id}/comments`, { body: "the first words" })).json;
      vi.setSystemTime(new Date("2026-12-10T15:00:40.000Z"));
      await call(OP, "POST", `${path}/items/${item.id}/comments`, { body: "the second words" });
      expect((await call(OP, "DELETE", `${path}/items/${item.id}/comments/${first.id}`)).status).toBe(200);
      await drainOutbox({ repo, mailer, cfg });
      const theirs = mailer.sent.filter((m) => m.to !== OP);
      expect(theirs.filter((m) => m.text.includes("the first words"))).toEqual([]);
      // Only the second comment's own notice may quote it
      expect(theirs.filter((m) => m.text.includes("the second words")).length).toBeLessThanOrEqual(1);
    } finally {
      vi.useRealTimers();
    }
  });
});


describe("a shared option taken back to draft", () => {
  const ENDS = ["left a draft", "declined", "declined, then edited", "declined, then a draft again", "declined, then deleted", "declined, then shared again", "shared again", "shared with the change", "quoted again", "deleted", "shared again, then deleted"] as const;
  const hidden = [MARK, "14,000", "7,500"];
  const leaks = (text: string) => hidden.filter((h) => text.includes(h));

  // Every state an option can reach from there, after the client was emailed about it, with and without an issued proposal
  it.each(ENDS.flatMap((end) => [[end, false], [end, true]] as const))("keeps what was tried from every read, email, and Neo: %s (issued: %s)", async (end, issued) => {
    app = createApp({ cfg, repo, directory: new MemoryDirectory(), mailer, texter: new MemoryTexter(), storage: new MemoryStorage(), trin: { model, monthlyUsd: 5 } as never });
    const raj = (await repo.getUser(s.raj.id))!;
    await repo.saveUser({ ...raj, notify: { comments: { email: true, sms: false }, updates: { email: true, sms: false }, workflow: { email: true, sms: false } }, version: raj.version + 1 }, raj.version);
    const T = `/t/${s.acme.id}`;
    const quick = end === "quoted again";
    const p = (await call(OP, "POST", `${T}/projects`, quick ? { name: "Repriced", template: "quick_fix" } : { name: "Repriced", template: "blank" })).json;
    const path = `${T}/projects/${p.id}`;
    const task = (await call(OP, "POST", `${path}/items`, { kind: "task", title: "A visible task" })).json;
    let o = (await call(OP, "POST", `${path}/items`, { kind: "option", title: "Lists", body: "As shared.", fields: { cost: "$9,000 fixed", pricing: "fixed" } })).json;
    const wait = () => new Promise((ok) => setTimeout(ok, 3));
    const patch = async (change: Record<string, unknown>) => {
      await wait();
      const r = await call(OP, "PATCH", `${path}/items/${o.id}`, { ...change, version: o.version });
      expect(r.status, r.text).toBe(200);
      o = r.json;
    };
    const remove = async () => { await wait(); const r = await call(OP, "DELETE", `${path}/items/${o.id}?version=${o.version}`); expect(r.status, r.text).toBe(200); };
    await patch({ status: "proposed" });
    if (issued && !quick) expect((await call(OP, "POST", `${path}/proposals`, {})).status).toBe(201);
    await patch({ status: "draft" });
    await patch({ title: `${MARK}-title`, body: `${MARK}-floor is 7,500`, fields: { cost: "$14,000 fixed", pricing: "fixed" } });
    expect((await call(OP, "POST", `${path}/relations`, { from: task.id, to: o.id, type: "relates_to" })).status).toBe(201);
    expect((await call(OP, "POST", `${path}/items/${o.id}/comments`, { body: `${MARK}-note: ask 14,000 first` })).status).toBe(201);

    const final = { title: "Lists, revised", body: "As shared again.", fields: { cost: "$8,500 fixed", pricing: "fixed" } };
    const shown = /shared again|shared with|quoted/.test(end);
    if (end.startsWith("declined")) {
      await patch({ status: "declined" });
      if (end === "declined, then edited") await patch({ body: `${MARK}-second floor 7,500` });
      if (end === "declined, then a draft again") { await patch({ status: "draft" }); await patch({ body: `${MARK}-third floor 7,500` }); await patch({ status: "declined" }); }
      if (end === "declined, then deleted") await remove();
      if (end === "declined, then shared again") { await patch(final); await patch({ status: "proposed" }); }
    }
    if (end === "shared again" || end === "shared again, then deleted") { await patch(final); await patch({ status: "proposed" }); }
    if (end === "shared with the change") await patch({ ...final, status: "proposed" });
    if (end === "quoted again") {
      await wait();
      const r = await call(OP, "POST", `${path}/quote`, { optionId: o.id, version: o.version, title: final.title, body: final.body, pricing: "fixed", priceCents: 850_000 });
      expect(r.status, r.text).toBeLessThan(300);
    }
    if (end === "deleted" || end === "shared again, then deleted") await remove();

    const found: string[] = [];
    for (const email of [s.raj.email, s.dana.email]) for (const url of reads({ tid: [s.acme.id], pid: [p.id], iid: [o.id, task.id], uid: [s.raj.id] })) {
      const r = await call(email, "GET", url);
      expect(r.status, url).toBeLessThan(500);
      if (leaks(r.text).length) found.push(`${email} ${url}: ${leaks(r.text).join(", ")}`);
    }
    expect(found).toEqual([]);
    const history = await call(s.raj.email, "GET", `${T}/export/history`);
    expect(history.status).toBe(200);
    if (shown && !end.endsWith("deleted")) expect(history.text).toContain("Lists, revised");
    await call(s.raj.email, "POST", `${T}/trin`, { question: "What changed on Lists?", projectId: p.id });
    expect(leaks(asked.join("\n"))).toEqual([]);
    await drainOutbox({ repo, mailer, cfg });
    expect(mailer.sent.filter((m) => m.to !== OP && leaks(`${m.subject}\n${m.text}`).length).map((m) => m.subject)).toEqual([]);
    expect((await call(OP, "GET", `${T}/export/history`)).text).toContain("14,000");
  });
});


describe("chat flags and reports", () => {
  it("reach no member by any read", async () => {
    const T = `/t/${s.acme.id}`;
    const rude = await call(s.raj.email, "POST", `${T}/chat`, { text: "what a load of bullshit https://example.invalid" });
    expect(rude.status).toBe(201);
    expect((await call(s.dana.email, "POST", `${T}/chat/${rude.json.message.id}/report`, {})).status).toBe(200);
    const told = (text: string) => /"(flags":\["(offensive|links|reported)|reports":|reported"|offensive")/.test(text);
    expect(told((await call(OP, "GET", `${T}/chat`)).text)).toBe(true);
    expect(told(rude.text)).toBe(false);
    for (const email of [s.raj.email, s.dana.email]) for (const url of reads({ tid: [s.acme.id], mid: [rude.json.message.id] })) expect(told((await call(email, "GET", url)).text), url).toBe(false);
  });
});
