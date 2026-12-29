// apps/api/src/notify.test.ts - neon1's own alerts through the alert service: the chat alert carries a signed reply
// thread and a push that says who without quoting them, other mail only neon1 receives goes through it, and an emailed reply posts
// into the chat as neon1 only when an operator sent it.
import { beforeEach, describe, expect, it } from "vitest";
import type { ChatView } from "@1neon/domain";
import { createApp } from "./app.ts";
import { alertNeon1 } from "./lib/alert.ts";
import { chatReplyByEmail } from "./routes/chat.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryNotifier, MemoryPusher, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const OP = "pradeep@neon1.tech";
const PRIYA = "priya@harborlineoutfitters.example";
let repo: Repo;
let mailer: MemoryMailer;
let pusher: MemoryPusher;
let notifier: MemoryNotifier;
let s: Awaited<ReturnType<typeof seed>>;
let app: ReturnType<typeof createApp>;
const cfg = { env: "local" as const, publicUrl: "https://neon1.tech", operatorEmails: [OP], devAuth: true };

beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  mailer = new MemoryMailer();
  pusher = new MemoryPusher();
  notifier = new MemoryNotifier();
  s = await seed(repo, OP);
  app = createApp({ cfg, repo, directory: new MemoryDirectory(), mailer, pusher, notifier, storage: new MemoryStorage() });
});

const as = (email: string, path: string, method = "GET", b?: unknown) =>
  app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": email }, body: b === undefined ? undefined : JSON.stringify(b) });


describe("chat alerts through the service", () => {
  it("sends one notice with the email, a signed reply thread and a push that quotes no one", async () => {
    await as(PRIYA, `/t/${s.acme.id}/chat`, "POST", { text: "Can you look at the restore results?" });
    expect(notifier.sent).toHaveLength(1);
    const n = notifier.sent[0]!;
    expect(n).toMatchObject({ severity: "important", source: "chat", email: { to: [OP], as: "reach", replyThread: { kind: "chat", ref: s.acme.id } } });
    expect(n.email!.text).toContain("restore results");
    expect(n.email!.text).toContain("Reply to this email");
    // What reaches the push provider says who and which organization, and quotes no one
    expect(n.title).toBe("Chat: Harborline Outfitters");
    expect(n.text).toContain("Priya");
    expect(`${n.title} ${n.text}`).not.toMatch(/restore/);
    // Nothing is also sent directly
    expect(mailer.sent.filter((m) => m.to === OP)).toHaveLength(0);
    expect(pusher.sent).toHaveLength(0);
  });

  it("alerts nobody about a test organization, only logs it marked test", async () => {
    const t = (await repo.getTenant(s.acme.id))!;
    await repo.saveTenant({ ...t, test: true, version: t.version + 1 }, t.version);
    await as(PRIYA, `/t/${s.acme.id}/chat`, "POST", { text: "Scenario replay." });
    expect(notifier.sent).toHaveLength(1);
    expect(notifier.sent[0]).toMatchObject({ source: "chat", test: true, channels: [] });
    expect(notifier.sent[0]!.email).toBeUndefined();
    expect(JSON.stringify(notifier.sent[0])).not.toContain("Scenario replay");
    expect(pusher.sent).toHaveLength(0);
    expect(mailer.sent.filter((m) => m.to === OP)).toHaveLength(0);
  });
});


describe("alertNeon1", () => {
  const alert = { testRun: false, severity: "info" as const, title: "T", text: "x", source: "test", to: ["hello@neon1.tech"], mail: { subject: "S", text: "t", html: "<p>h</p>", as: "bugs" as const, replyTo: "a@b.example", attachments: [{ name: "a.png", type: "image/png", bytes: new Uint8Array([1, 2, 3]), cid: "c1" }] } };

  it("passes attachments as base64 and keeps Reply-To", async () => {
    await alertNeon1({ mailer, pusher, notifier }, alert);
    expect(notifier.sent[0]!.email).toMatchObject({ replyTo: "a@b.example", attachments: [{ name: "a.png", b64: "AQID", cid: "c1" }] });
  });

  it("sends directly without the service, and pushes only when asked", async () => {
    await alertNeon1({ mailer, pusher }, alert);
    expect(mailer.sent).toHaveLength(1);
    expect(mailer.sent[0]).toMatchObject({ to: "hello@neon1.tech", replyTo: "a@b.example", as: "bugs" });
    expect(pusher.sent).toHaveLength(0);
    await alertNeon1({ mailer, pusher }, { ...alert, directPush: true });
    expect(pusher.sent).toHaveLength(1);
  });

  it("logs a test run's alert marked test, with no channels, email or message words; nothing without the service", async () => {
    await alertNeon1({ mailer, pusher, notifier }, { ...alert, testRun: true });
    expect(notifier.sent).toEqual([{ severity: "info", title: "T", text: "x", source: "test", channels: [], test: true }]);
    await alertNeon1({ mailer, pusher }, { ...alert, testRun: true, directPush: true });
    expect(mailer.sent).toHaveLength(0);
    expect(pusher.sent).toHaveLength(0);
  });

  it("never fails a test run when the service is down", async () => {
    const down = { notify: async () => { throw new Error("down"); } };
    await expect(alertNeon1({ mailer, notifier: down }, { ...alert, testRun: true })).resolves.toBeUndefined();
  });

  it("emails directly when the service is down, refuses, or can't send, and fails only when that fails too", async () => {
    const answer = (email: string) => ({ notify: async () => ({ delivered: { email, push: "sent", sms: "x" }, deduped: false }) });
    const down = { notify: async () => { throw new Error("notify failed"); } };
    for (const service of [answer("error"), answer("skipped:no_allowed_recipient"), down]) await alertNeon1({ mailer, notifier: service }, alert);
    expect(mailer.sent.map((m) => [m.to, m.replyTo])).toEqual(Array(3).fill(["hello@neon1.tech", "a@b.example"]));
    const refusing = { send: async () => { throw new Error("mailer down"); } };
    await expect(alertNeon1({ mailer: refusing, notifier: down }, alert)).rejects.toThrow("mailer down");
  });

  it("leaves a caller whose own time ran out to try again", async () => {
    const slow = { notify: async (_n: unknown, signal?: AbortSignal) => { signal?.throwIfAborted(); return new Promise<never>(() => undefined); } };
    await expect(alertNeon1({ mailer, notifier: slow }, alert, AbortSignal.abort(new Error("out of time")))).rejects.toThrow("out of time");
    expect(mailer.sent).toHaveLength(0);
  });
});


describe("a reply by email", () => {
  const kit = () => ({ repo, d: { cfg, repo } as never, cfg, drainNow: async () => undefined });

  it("posts as neon1 in that organization's chat, once", async () => {
    await as(PRIYA, `/t/${s.acme.id}/chat`, "POST", { text: "Question" });
    expect(await chatReplyByEmail(kit(), s.acme.id, "Looking now.", OP)).toEqual({ posted: true });
    const v = (await (await as(OP, `/t/${s.acme.id}/chat`)).json()) as ChatView;
    expect(v.messages.map((m) => [m.from, m.body])).toEqual([["member", "Question"], ["neon1", "Looking now."]]);
    expect(v.thread).toMatchObject({ lastFrom: "neon1", ownerUnread: 0 });
  });

  it("lets an operator address with no account of its own speak as the first operator who has one", async () => {
    const shared = { ...cfg, operatorEmails: ["shared@neon1.tech", OP] };
    expect(await chatReplyByEmail({ ...kit(), cfg: shared }, s.acme.id, "From the shared mailbox.", "shared@neon1.tech")).toEqual({ posted: true });
    const v = (await (await as(OP, `/t/${s.acme.id}/chat`)).json()) as ChatView;
    expect(v.messages[0]).toMatchObject({ from: "neon1", body: "From the shared mailbox." });
  });

  it("refuses a sender who is not an operator, an unknown chat and empty text", async () => {
    expect(await chatReplyByEmail(kit(), s.acme.id, "hi", PRIYA)).toEqual({ posted: false, reason: "not_operator" });
    expect(await chatReplyByEmail(kit(), "nope", "hi", OP)).toEqual({ posted: false, reason: "no_chat" });
    expect(await chatReplyByEmail(kit(), s.acme.id, "", OP)).toMatchObject({ posted: false });
    const v = (await (await as(OP, `/t/${s.acme.id}/chat`)).json()) as ChatView;
    expect(v.messages).toHaveLength(0);
  });
});


describe("neon1's admin feed", () => {
  const sign = async () => {
    const t = (await repo.getTenant(s.acme.id))!;
    await repo.saveTenant({ ...t, agreements: [], choices: [], version: t.version + 1 }, t.version);
    const got = await (await as(PRIYA, `/t/${s.acme.id}/agreement`)).json() as { edition: string; hash: string };
    const r = await as(PRIYA, `/t/${s.acme.id}/agreement/sign`, "POST", { edition: got.edition, hash: got.hash, typedName: "Priya Raman", consent: true, legalName: "Harborline Freight LLC", address: "12 Harbor Road, Portland, ME 04101", authority: true, choices: { caseStudies: "later", naming: "ask" } });
    expect(r.status).toBe(201);
  };

  it("is told when a client signs the agreement: one line, logged and sent nowhere", async () => {
    await sign();
    const told = notifier.sent.filter((n) => n.source === "agreement-signed");
    expect(told).toHaveLength(1);
    expect(told[0]).toMatchObject({ severity: "info", title: "Agreement signed: Harborline Outfitters", channels: [], quiet: true });
    expect(told[0]!.email).toBeUndefined();
    expect(told[0]!.test).toBeUndefined();
    expect(told[0]!.dedupeKey).toBeTruthy();
  });

  it("marks a test organization's line test", async () => {
    const t = (await repo.getTenant(s.acme.id))!;
    await repo.saveTenant({ ...t, test: true, version: t.version + 1 }, t.version);
    await sign();
    expect(notifier.sent.filter((n) => n.source === "agreement-signed")).toMatchObject([{ test: true, channels: [] }]);
  });
});
