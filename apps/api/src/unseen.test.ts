// apps/api/src/unseen.test.ts - Nothing neon1 said or did on an invoice before the client could see it reaches the
// client, after it's issued, after its draft is deleted, or from records made before drafts had their own action

import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const OP = "pradeep@neon1.tech";
let repo: Repo;
let app: ReturnType<typeof createApp>;
let s: Awaited<ReturnType<typeof seed>>;

beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  app = createApp({ cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage() });
});

async function call(as: string, method: string, path: string, body?: unknown) {
  const r = await app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  return { status: r.status, text, json: text ? JSON.parse(text) : undefined };
}


describe("a draft invoice the client never saw", () => {
  it("leaves no trace for them once deleted, and what they were shown stays", async () => {
    const T = `/t/${s.acme.id}`;
    const p = (await call(OP, "POST", `${T}/projects`, { name: "Unseen", template: "blank" })).json;
    const path = `${T}/projects/${p.id}`;
    const draft = async (text: string) => (await call(OP, "POST", `${path}/invoices`, { type: "final", lines: [{ text, unitCents: 10_000 }] })).json;
    const say = async (id: string, body: string) => {
      await call(OP, "GET", `${path}/items/${id}/comments`);
      expect((await call(OP, "POST", `${path}/items/${id}/comments`, { body })).status).toBe(201);
    };
    // As records were written before drafts had their own action
    const legacy = async (id: string, body: string, title: string) => {
      const who = (await repo.userIdForEmail(OP))!;
      await repo.table.write([repo.commentOp({ tenantId: s.acme.id, projectId: p.id, itemId: id, id: `c_${body}`, at: new Date().toISOString(), authorId: who, authorName: "neon1", body }), repo.auditOp({ tenantId: s.acme.id, actorId: who, action: "comment.created", target: id, summary: `${p.key}: neon1 commented on "${title}"` })]);
    };

    const gone = await draft("Gone");
    await say(gone.id, "secret-deleted");
    await legacy(gone.id, "secret-legacy", "Secret title");
    expect((await call(OP, "DELETE", `${path}/items/${gone.id}?version=${gone.version}`)).status).toBe(200);
    const open = await draft("Open");
    await say(open.id, "secret-open");
    await legacy(open.id, "secret-open-legacy", "Secret title");
    const issued = await draft("Issued");
    await say(issued.id, "secret-before-issue");
    expect((await call(OP, "POST", `${path}/invoices/${issued.id}/issue`, { version: issued.version })).status).toBe(200);
    await new Promise((r) => setTimeout(r, 5));
    await say(issued.id, "shown-after-issue");
    const task = (await call(OP, "POST", `${path}/items`, { kind: "task", title: "A task" })).json;
    await say(task.id, "shown-on-deleted-task");
    expect((await call(OP, "DELETE", `${path}/items/${task.id}?version=${task.version}`)).status).toBe(200);

    const exported = await call(s.raj.email, "GET", `${T}/export/history`);
    expect(exported.status).toBe(200);
    expect(exported.text).not.toContain("secret-");
    expect(exported.text).toContain("shown-after-issue");
    expect(exported.text).toContain("shown-on-deleted-task");
    const mentions = (rows: { target: string; action: string }[], id: string) => rows.filter((e) => e.target === id && !/^invoice\.issued$/.test(e.action));
    for (const id of [gone.id, open.id]) expect(mentions([...exported.json.audit, ...exported.json.access], id)).toEqual([]);
    for (const url of [`${T}/activity`, `${T}/activity?tier=audit`, `${T}/notifications`, `${T}/workspace`, `${path}/stream`, `${path}/items/${issued.id}/comments`]) {
      const r = await call(s.raj.email, "GET", url);
      expect(r.status, url).toBe(200);
      expect(r.text, url).not.toMatch(/secret-|Secret title/);
      for (const id of [gone.id, open.id]) expect(r.text, url).not.toContain(`"target":"${id}"`);
    }
    // neon1 keeps all of it
    expect((await call(OP, "GET", `${T}/export/history`)).text).toContain("secret-deleted");
  });
});


describe("a draft option", () => {
  it("is neon1's until it's shared, on every read", async () => {
    const T = `/t/${s.acme.id}`;
    const p = (await call(OP, "POST", `${T}/projects`, { name: "Unshared", template: "blank" })).json;
    const path = `${T}/projects/${p.id}`;
    const option = async (title: string) => (await call(OP, "POST", `${path}/items`, { kind: "option", title, body: `${title} price 9,999`, dueDate: new Date(Date.now() + 86_400_000).toISOString().slice(0, 10) })).json;
    const kept = await option("secret-option");
    const gone = await option("secret-dropped");
    await call(OP, "POST", `${path}/items/${gone.id}/comments`, { body: "secret-note" });
    expect((await call(OP, "DELETE", `${path}/items/${gone.id}?version=${gone.version}`)).status).toBe(200);
    for (const url of [path, `${T}/export/history`, `${T}/activity`, `${T}/notifications`, `${T}/workspace`, `${T}/upcoming`, `${path}/stream`]) {
      const r = await call(s.raj.email, "GET", url);
      expect(r.status, url).toBe(200);
      expect(r.text, url).not.toContain("secret-");
    }
    expect((await call(s.raj.email, "GET", `${path}/items/${kept.id}/comments`)).status).toBe(404);
    expect((await call(s.raj.email, "GET", `${path}`)).text).not.toContain(kept.id);
    // Shared, it's theirs
    expect((await call(OP, "PATCH", `${path}/items/${kept.id}`, { status: "proposed", version: kept.version })).status).toBe(200);
    expect((await call(s.raj.email, "GET", `${T}/export/history`)).text).toContain("secret-option");
  });

  const paths = {
    "shared, back to draft, then shared again": ["proposed", "draft", "note", "proposed"],
    "shared, back to draft, then declined": ["proposed", "draft", "note", "declined"],
    "a draft declined, then proposed": ["note", "declined", "proposed"],
    "a note while it's declined as a draft": ["declined", "note", "proposed"],
  };
  it.each(Object.entries(paths))("keeps a note written on the draft private: %s", async (_, steps) => {
    const T = `/t/${s.acme.id}`;
    const p = (await call(OP, "POST", `${T}/projects`, { name: "Paths", template: "blank" })).json;
    const path = `${T}/projects/${p.id}`;
    let o = (await call(OP, "POST", `${path}/items`, { kind: "option", title: "Option" })).json;
    for (const step of steps) {
      await new Promise((ok) => setTimeout(ok, 3));
      if (step === "note") expect((await call(OP, "POST", `${path}/items/${o.id}/comments`, { body: "secret-margin" })).status).toBe(201);
      else o = (await call(OP, "PATCH", `${path}/items/${o.id}`, { status: step, version: o.version })).json;
    }
    // Declined while a draft, the option stays neon1's, whether or not it was shared before
    if (steps.at(-1) === "declined") {
      expect((await call(s.raj.email, "GET", `${path}/items/${o.id}/comments`)).status).toBe(404);
      for (const url of [path, `${path}/stream`, `${T}/activity`, `${T}/notifications`, `${T}/export/history`]) expect((await call(s.raj.email, "GET", url)).text, url).not.toContain("secret-");
      return;
    }
    // A later comment is the client's to read, and its email quotes nothing from before
    expect((await call(OP, "POST", `${path}/items/${o.id}/comments`, { body: "a shared reply" })).status).toBe(201);
    for (const url of [`${path}/items/${o.id}/comments`, path, `${path}/stream`, `${T}/activity`, `${T}/notifications`, `${T}/export/history`]) {
      const r = await call(s.raj.email, "GET", url);
      expect(r.status, url).toBe(200);
      expect(r.text, url).not.toContain("secret-");
    }
    expect((await call(s.raj.email, "GET", `${path}/items/${o.id}/comments`)).text).toContain("a shared reply");
    expect((await call(OP, "GET", `${path}/items/${o.id}/comments`)).text).toContain("secret-margin");
  });

  it("hides an unmarked older note its audit line says went on a draft", async () => {
    const T = `/t/${s.acme.id}`;
    const p = (await call(OP, "POST", `${T}/projects`, { name: "Older", template: "blank" })).json;
    const path = `${T}/projects/${p.id}`;
    const o = (await call(OP, "POST", `${path}/items`, { kind: "option", title: "Option" })).json;
    await call(OP, "POST", `${path}/items/${o.id}/comments`, { body: "secret-old" });
    const note = (await repo.listComments(s.acme.id, p.id, o.id))[0]!;
    await repo.deleteComment(note);
    await repo.table.write([repo.commentOp({ ...note, neon1: undefined })]);
    // Shared, with no first-share time left to judge by
    await repo.table.write([repo.itemOp({ ...(await repo.getItem(s.acme.id, p.id, o.id))!, status: "proposed", version: o.version + 1 }, { version: o.version })]);
    expect((await call(s.raj.email, "GET", `${path}/items/${o.id}/comments`)).text).not.toContain("secret-");
  });

  it("keeps what neon1 said before sharing private, and keeps the client's own words after it's deleted", async () => {
    const T = `/t/${s.acme.id}`;
    const p = (await call(OP, "POST", `${T}/projects`, { name: "Shared later", template: "blank" })).json;
    const path = `${T}/projects/${p.id}`;
    const o = (await call(OP, "POST", `${path}/items`, { kind: "option", title: "Option" })).json;
    await call(OP, "POST", `${path}/items/${o.id}/comments`, { body: "secret-margin" });
    await new Promise((ok) => setTimeout(ok, 5));
    const shared = (await call(OP, "PATCH", `${path}/items/${o.id}`, { status: "proposed", version: o.version })).json;
    expect((await call(s.raj.email, "POST", `${path}/items/${o.id}/comments`, { body: "my own question" })).status).toBe(201);
    const comments = (await call(s.raj.email, "GET", `${path}/items/${o.id}/comments`)).text;
    expect(comments).toContain("my own question");
    expect(comments).not.toContain("secret-");
    expect((await call(OP, "DELETE", `${path}/items/${o.id}?version=${shared.version}`)).status).toBe(200);
    const exported = (await call(s.raj.email, "GET", `${T}/export/history`)).text;
    expect(exported).toContain("my own question");
    expect(exported).not.toContain("secret-");
  });
});


describe("an option a proposal carried, gone since", () => {
  it("shows what neon1 said once it was issued, and nothing said on the draft before", async () => {
    const T = `/t/${s.acme.id}`;
    const p = (await call(OP, "POST", `${T}/projects`, { name: "Carried", template: "blank" })).json;
    const path = `${T}/projects/${p.id}`;
    const o = (await call(OP, "POST", `${path}/items`, { kind: "option", title: "Option", status: "proposed", fields: { pricing: "fixed", cost: "$400 fixed", depositPercent: 0 } })).json;
    // An older note, from before comments said who wrote them
    const who = (await repo.userIdForEmail(OP))!;
    const note = (body: string, at: string) => repo.table.write([repo.commentOp({ tenantId: s.acme.id, projectId: p.id, itemId: o.id, id: `c_${body}`, at, authorId: who, authorName: "neon1", body })]);
    await note("secret-before", new Date(Date.now() - 60_000).toISOString());
    expect((await call(OP, "POST", `${path}/proposals`, {})).status).toBeLessThan(300);
    await new Promise((ok) => setTimeout(ok, 5));
    await note("said-after", new Date().toISOString());
    // Gone without a trail, as an old cleanup left some
    await repo.table.write([{ delete: { PK: `T#${s.acme.id}#P#${p.id}`, SK: `ITEM#${o.id}` } }]);
    const exported = (await call(s.raj.email, "GET", `${T}/export/history`)).text;
    expect(exported).toContain("said-after");
    expect(exported).not.toContain("secret-before");
  });
});
