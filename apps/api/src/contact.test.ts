// apps/api/src/contact.test.ts - The public contact form: it mails neon1 only, honors the hidden
// field, validates input, and caps messages per sender each hour.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { Guard, memoryStore } from "@neon1llc/signup-guard";
import { createApp } from "./app.ts";
import { drainOutbox, keepUntilSent, outboxOp } from "./outbox.ts";
import { CONTACT_TO, COUNTER_KEEP_S, PER_SENDER_HOURLY } from "./routes/contact.ts";
import { PER_SENDER_DAILY } from "./lib/verify.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";

let app: ReturnType<typeof createApp>;
let mailer: MemoryMailer;
let table: MemoryTable;
beforeEach(() => {
  mailer = new MemoryMailer();
  table = new MemoryTable();
  app = createApp({ cfg: { env: "local", publicUrl: "https://neon1.tech", operatorEmails: [], devAuth: true }, repo: new Repo(table), directory: new MemoryDirectory(), mailer, storage: new MemoryStorage() });
});

const good = { name: "Tomas Greer", email: "tomas@example.com", topic: "business", today: "We retype orders from email every Friday." };
const send = (b: unknown, ip = "203.0.113.7") =>
  app.request("/1NEON/api/contact", { method: "POST", headers: { "content-type": "application/json", "x-1neon": "1", "x-forwarded-for": ip }, body: JSON.stringify(b) });

describe("contact form", () => {
  it("mails neon1, with the sender as Reply-To", async () => {
    const r = await send({ ...good, better: "Orders land in the sheet on their own." });
    expect(r.status).toBe(200);
    expect(mailer.sent).toHaveLength(1);
    expect(mailer.sent[0]).toMatchObject({ to: CONTACT_TO, replyTo: "tomas@example.com" });
    expect(mailer.sent[0]!.text).toContain("Orders land in the sheet");
    // From "neon1" the website, with one short tag and no sender name repeated in the subject
    expect(mailer.sent[0]).toMatchObject({ as: "requests", subject: expect.stringMatching(/^Contact message: Tomas Greer/) });
  });
  it("shows the sender's local time when their browser gave a real zone, and ignores junk", async () => {
    await send({ ...good, timeZone: "America/Chicago" });
    // The date shows too when their day differs from neon1's (late at night in Chicago, past midnight in New York)
    expect(mailer.sent[0]!.text).toMatch(/Their local time\s+([A-Z][a-z]{2} \d{1,2}, )?\d{1,2}:\d\d [AP]M in Chicago/);
    // The sign-off to neon1 reads in New York time
    expect(mailer.sent[0]!.html).toMatch(/>Sent<\/td><td[^>]*>.+ E[SD]T \(/);
    await send({ ...good, timeZone: "Mars/Olympus" });
    expect(mailer.sent[1]!.text).not.toContain("Their local time");
    await send({ ...good, timeZone: "" });
    expect(mailer.sent[2]!.text).not.toContain("Their local time");
  });
  it("names every topic picked and the visitor's own, or says none was picked", async () => {
    await send({ ...good, topic: undefined, topics: ["cloud", "security"], other: "Printer setup" });
    expect(mailer.sent[0]!.text).toMatch(/About\s+Cloud, DevOps, and AI, Security readiness and awareness, Printer setup/);
    await send({ ...good, topic: undefined });
    expect(mailer.sent[1]!.text).toMatch(/About\s+Not said/);
    expect((await send({ ...good, topics: ["nope"] })).status).toBe(400);
    // The seven services at once, then older keys a cached page still sends, which fold into one name each
    await send({ ...good, topic: undefined, topics: ["software", "workflows", "cloud", "modernization", "networks", "security", "support", "tutoring"], other: "" });
    expect(mailer.sent.at(-1)!.text).toContain("Custom software, Workflow automation, Cloud, DevOps, and AI, Modernization, Networks, connected devices, and IoT, Security readiness and awareness, General tech support");
    await send({ ...good, topic: undefined, topics: ["cloud", "ai", "networks", "devices"], other: "" });
    expect(mailer.sent.at(-1)!.text).toMatch(/About\s+Cloud, DevOps, and AI, Networks, connected devices, and IoT\s/);
    expect((await send({ ...good, topic: undefined, topics: ["business", "spaces"] })).status).toBe(200);
    expect((await send({ ...good, topics: ["workflows", "cloud", "ai", "networks", "devices", "software", "security", "business", "spaces", "other"] })).status).toBe(400);
  });
  it("says how they found neon1 when picked, and refuses an answer not on the list", async () => {
    await send({ ...good, found: "linkedin" });
    expect(mailer.sent[0]!.text).toMatch(/Found neon1 via\s+LinkedIn/);
    await send(good);
    expect(mailer.sent[1]!.text).not.toContain("Found neon1");
    expect((await send({ ...good, found: "billboard" })).status).toBe(400);
  });
  it("answers field by field, with a light name check and their words for Somewhere else", async () => {
    const r = await send({ ...good, email: "tomas@", name: "asdf", found: "other" });
    expect(r.status).toBe(400);
    const b = (await r.json()) as { current: { fields: Record<string, string> } };
    expect(Object.keys(b.current.fields).sort()).toEqual(["email", "foundOther", "name"]);
    expect((await send({ ...good, name: "Madonna", found: "other", foundOther: "A podcast" })).status).toBe(200);
    expect(mailer.sent[0]!.text).toMatch(/Found neon1 via\s+A podcast/);
  });
  it("refuses an empty or too-short message, name, or answer, each by its field", async () => {
    const r = await send({ ...good, today: "hi", name: "L", company: "x", found: "other", foundOther: "ab" });
    expect(r.status).toBe(400);
    const b = (await r.json()) as { current: { fields: Record<string, string> } };
    expect(b.current.fields).toMatchObject({ today: expect.stringMatching(/at least 10/), name: expect.stringMatching(/at least 2/), company: expect.stringMatching(/at least 2/), foundOther: expect.stringMatching(/at least 3/) });
    expect((await send({ ...good, today: "   " })).status).toBe(400);
    expect((await send({ ...good, name: "Li", company: "3M" })).status).toBe(200);
  });
  it("escapes what people type", async () => {
    await send({ ...good, today: "<script>x</script>" });
    expect(mailer.sent[0]!.html).not.toContain("<script>");
  });
  it("delivers a message whose hidden field was filled, marked", async () => {
    const r = await send({ ...good, website: "spam.example" });
    expect(r.status).toBe(200);
    expect(mailer.sent[0]!.subject).toContain("(possible spam)");
  });
  it("refuses a bad address or a missing message", async () => {
    expect((await send({ ...good, email: "nope" })).status).toBe(400);
    expect((await send({ ...good, today: "" })).status).toBe(400);
  });
  it("caps messages per sender each hour", async () => {
    for (let i = 0; i < PER_SENDER_HOURLY; i++) expect((await send(good)).status).toBe(200);
    expect((await send(good)).status).toBe(429);
    expect((await send(good, "198.51.100.9")).status).toBe(200);
  });
  it("caps messages per sender each day, and a refused one leaves the form's day alone", async () => {
    const day = new Date().toISOString().slice(0, 10);
    // The sender's day so far, from earlier hours: one left
    await send(good);
    const mine = (await table.query("COUNTER", "CONTACT#")).map((c) => String(c.SK)).find((sk) => sk.endsWith(`#${day}`) && sk !== `CONTACT#${day}`)!;
    await table.increment("COUNTER", mine, PER_SENDER_DAILY - 2);
    expect((await send(good)).status).toBe(200);
    const shared = async () => (await table.query("COUNTER", `CONTACT#${day}`))[0]!.n;
    const before = await shared();
    const refused = await send(good);
    expect(refused.status).toBe(429);
    expect(await refused.text()).toContain("hello@neon1.tech");
    expect(await shared()).toBe(before);
    expect((await send(good, "198.51.100.9")).status).toBe(200);
  });
  it("keeps its counters for a day after their first count, then lets them expire", async () => {
    const before = Math.floor(Date.now() / 1000);
    expect((await send(good)).status).toBe(200);
    const counters = await table.query("COUNTER", "CONTACT#");
    expect(counters).toHaveLength(3);
    for (const c of counters) {
      expect(c.ttl).toBeGreaterThanOrEqual(before + COUNTER_KEEP_S);
      expect(c.ttl).toBeLessThanOrEqual(before + COUNTER_KEEP_S + 5);
    }
    // A second message keeps the first count's expiry
    const first = counters.map((c) => c.ttl);
    expect((await send(good)).status).toBe(200);
    expect((await table.query("COUNTER", "CONTACT#")).map((c) => c.ttl)).toEqual(first);
  });
  it("needs the custom header, like every other change", async () => {
    const r = await app.request("/1NEON/api/contact", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(good) });
    expect(r.status).toBe(403);
  });

  const queued = () => table.query("OUTBOX", "M#");
  // The worker's pass, run as of `ms` from now
  const later = async (ms: number) => {
    vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + ms });
    try { return await drainOutbox({ repo: new Repo(table), mailer, cfg: { env: "local", publicUrl: "https://neon1.tech", operatorEmails: [], devAuth: true } }); }
    finally { vi.useRealTimers(); }
  };
  it("saves the message before sending, and keeps nothing once the email is taken", async () => {
    let during = 0;
    const real = mailer.send.bind(mailer);
    mailer.send = async (...args) => { during = (await queued()).length; return real(...args); };
    const r = await send(good);
    expect(await r.json()).toEqual({ ok: true });
    expect(during).toBe(1);
    expect(await queued()).toEqual([]);
  });
  it("keeps a message the mail service won't take, says so, and sends it later, once", async () => {
    const real = mailer.send.bind(mailer);
    mailer.send = async () => { throw new Error("mail down"); };
    const r = await send(good);
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ ok: true, queued: true });
    const [row] = await queued();
    expect(row).toMatchObject({ state: "pending" });
    expect(row!.ttl).toBeUndefined();
    mailer.send = real;
    // Not while the request that saved it may still be sending
    await later(0);
    expect(mailer.sent).toHaveLength(0);
    await later(2 * 60_000);
    expect(mailer.sent).toHaveLength(1);
    expect(mailer.sent[0]).toMatchObject({ to: CONTACT_TO, replyTo: "tomas@example.com", as: "requests" });
    expect(await queued()).toEqual([]);
    await later(5 * 60_000);
    expect(mailer.sent).toHaveLength(1);
  });
  it("never gives up on a message or lets it expire", async () => {
    mailer.send = async () => { throw new Error("mail down"); };
    await send(good);
    for (let day = 1; day <= 10; day++) expect((await later(day * 24 * 60 * 60_000)).failed).toBe(0);
    const [row] = await queued();
    expect(row).toMatchObject({ state: "pending", attempts: 10 });
    expect(row!.ttl).toBeUndefined();
  });
  it("never gives up on a record's locked copy or lets it expire, and copies it once the store is back", async () => {
    const key = "t/t_made_up/p/p1/payments/pay1.json", kept: Record<string, unknown> = {};
    let down = true;
    const records = { put: async (k: string, record: unknown) => { if (down) throw new Error("store down"); kept[k] = record; } };
    await table.write([outboxOp(`R#${key}`, { kind: "record", tenantId: "t_made_up", key, record: { amount: 100 } })]);
    const pass = async (ms: number) => {
      vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + ms });
      const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
      try { return await drainOutbox({ repo: new Repo(table), mailer, records: records as never, cfg: { env: "local", publicUrl: "https://neon1.tech", operatorEmails: [], devAuth: true } }); }
      finally { log.mockRestore(); vi.useRealTimers(); }
    };
    // Well past the five tries that end an ordinary row
    for (let day = 1; day <= 10; day++) expect((await pass(day * 24 * 60 * 60_000)).failed).toBe(0);
    const [row] = await table.query("OUTBOX", "R#");
    expect(row).toMatchObject({ state: "pending", attempts: 10 });
    expect(row!.ttl).toBeUndefined();
    down = false;
    await pass(11 * 24 * 60 * 60_000);
    expect(kept[key]).toEqual({ amount: 100 });
  });
  it("still sends when the message can't be saved, and errors only when neither works", async () => {
    const write = table.write.bind(table);
    table.write = async () => { throw new Error("table down"); };
    expect((await send(good)).status).toBe(200);
    expect(mailer.sent).toHaveLength(1);
    mailer.send = async () => { throw new Error("mail down"); };
    expect((await send(good)).status).toBe(500);
    table.write = write;
  });
  it("pushes neon1's phone on the first retry at most, then sends email only", async () => {
    const asked: (string[] | undefined)[] = [];
    const notifier = { notify: async (n: { channels?: string[] }) => { asked.push(n.channels); return { delivered: { email: "error", push: "sent", sms: "skipped:none" }, deduped: false }; } };
    mailer.send = async () => { throw new Error("mail down"); };
    const d = { repo: new Repo(table), mailer, notifier, cfg: { env: "local" as const, publicUrl: "https://neon1.tech", operatorEmails: [], devAuth: true } };
    await keepUntilSent(d, { testRun: false, severity: "important", title: "Contact: T", text: "x", source: "contact-form", to: [CONTACT_TO], mail: { subject: "S", text: "t", html: "<p>h</p>", as: "requests" } });
    for (const minutes of [2, 60]) {
      vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + minutes * 60_000 });
      try { await drainOutbox(d); } finally { vi.useRealTimers(); }
    }
    expect(asked).toEqual([undefined, undefined, ["email"]]);
  });
});


describe("an address neon1 blocked", () => {
  it("can't write through the form, and a list that can't be read stops nobody", async () => {
    const store = memoryStore(), guard = new Guard(store);
    await guard.block(good.email, "owner");
    app = createApp({ cfg: { env: "local", publicUrl: "https://neon1.tech", operatorEmails: [], devAuth: true }, repo: new Repo(table), directory: new MemoryDirectory(), mailer, storage: new MemoryStorage(), guard });
    const refused = await send({ ...good, email: "Tomas+again@example.com" });
    expect(refused.status).toBe(403);
    expect(await refused.json()).toMatchObject({ error: "email_refused" });
    expect(mailer.sent).toHaveLength(0);
    expect((await send({ ...good, email: "other@example.com" })).status).toBe(200);
    store.get = async () => { throw new Error("down"); };
    expect((await send(good, "203.0.113.9")).status).toBe(200);
  });
});
