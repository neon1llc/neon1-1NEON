// apps/api/src/repeated-requests.test.ts - A write sent twice (a double press, or again after its reply was lost)
// is made once. Memory store, synthetic data.


import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";

const OP = "pradeep@neon1.tech";
let repo: Repo;
let s: Awaited<ReturnType<typeof seed>>;
let app: ReturnType<typeof createApp>;
let mailer: MemoryMailer;

beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  mailer = new MemoryMailer();
  app = createApp({ cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer, texter: new MemoryTexter(), storage: new MemoryStorage() });
});

async function call(as: string, method: string, path: string, body?: unknown) {
  const r = await app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  return { status: r.status, json: text ? JSON.parse(text) : undefined };
}

const T = () => `/t/${s.acme.id}`;
const ID = "0f8fad5b-d9cb-469f-a165-70867728950e";

/** Both ways a repeat arrives: at the same moment, and after the first has answered */
async function twice(send: () => ReturnType<typeof call>) {
  const [a, b] = await Promise.all([send(), send()]);
  const later = await send();
  expect([a.status, b.status, later.status]).toEqual([201, 201, 201]);
  return [a.json, b.json, later.json];
}

describe("a repeated request", () => {
  it("posts one chat message and emails about it once", async () => {
    const sent = mailer.sent.length;
    const r = await twice(() => call(OP, "POST", `${T()}/chat`, { text: "The router is replaced", requestId: ID }));
    expect(new Set(r.map((x) => x.message.id)).size).toBe(1);
    expect((await repo.chatMessages(s.acme.id)).filter((m) => m.body === "The router is replaced")).toHaveLength(1);
    const once = mailer.sent.length - sent;
    await call(OP, "POST", `${T()}/chat`, { text: "The router is replaced", requestId: ID });
    expect(mailer.sent.length - sent).toBe(once);
    // A new requestId is a new message
    await call(OP, "POST", `${T()}/chat`, { text: "The router is replaced", requestId: `${ID}b` });
    expect((await repo.chatMessages(s.acme.id)).filter((m) => m.body === "The router is replaced")).toHaveLength(2);
  });

  it("posts a member's chat message once, without refusing it as a repeat", async () => {
    const r = await twice(() => call(s.raj.email, "POST", `${T()}/chat`, { text: "Can we move Friday's visit?", requestId: ID }));
    expect(new Set(r.map((x) => x.message.id)).size).toBe(1);
  });

  it("writes one project message and one set of emails", async () => {
    const p = (await call(OP, "POST", `${T()}/projects`, { name: "Move the file server", template: "blank" })).json;
    const path = `${T()}/projects/${p.id}/stream`;
    const sent = mailer.sent.length;
    const r = await twice(() => call(OP, "POST", path, { body: "Cabling is done", requestId: ID }));
    expect(new Set(r.map((x) => x.id)).size).toBe(1);
    expect((await repo.listAudit(s.acme.id)).filter((e) => e.action === "message.created")).toHaveLength(1);
    const once = mailer.sent.length - sent;
    await call(OP, "POST", path, { body: "Cabling is done", requestId: ID });
    expect(mailer.sent.length - sent).toBe(once);
  });

  it("creates one organization", async () => {
    const before = (await repo.listTenants()).length;
    const r = await twice(() => call(OP, "POST", "/orgs", { name: "Larkspur Dental", requestId: ID }));
    expect(new Set(r.map((x) => x.id)).size).toBe(1);
    expect(await repo.listTenants()).toHaveLength(before + 1);
    // Without the same requestId the address is simply taken
    expect((await call(OP, "POST", "/orgs", { name: "Larkspur Dental", requestId: `${ID}b` })).json.error).toBe("slug_taken");
  });
});
