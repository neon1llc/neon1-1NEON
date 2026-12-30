// apps/api/src/pages.test.ts - Pages written together: two people typing at once both keep their words,
// the project's page appears on first open, readers stay current, and a deleted page is gone.
// Memory store, synthetic text.


import { beforeEach, describe, expect, it } from "vitest";
import * as Y from "yjs";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const OP = "pradeep@neon1.tech";
const DANA = "tomas@harborlineoutfitters.example";
let repo: Repo;
let storage: MemoryStorage;
let app: ReturnType<typeof createApp>;
let s: Awaited<ReturnType<typeof seed>>;
let base: string;


// Fresh store per test; pages on FLOW-1
beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  storage = new MemoryStorage();
  app = createApp({ cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), texter: new MemoryTexter(), storage });
  const p = (await repo.listProjects(s.acme.id)).find((x) => x.key === "FLOW-1")!;
  base = `/t/${s.acme.id}/projects/${p.id}/pages`;
});


/** Call the API as someone */
async function call(method: string, path: string, body?: unknown, as = OP) {
  const r = await app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  return { status: r.status, json: text ? JSON.parse(text) : undefined };
}

const b64 = (u: Uint8Array) => Buffer.from(u).toString("base64");
const un64 = (s: string) => new Uint8Array(Buffer.from(s, "base64"));

/** A browser's copy of a page: type into it, then sync what changed */
function browser(path: string, as = OP) {
  const doc = new Y.Doc();
  const text = doc.getText("t");
  let sent = Y.encodeStateVector(doc);
  return {
    text,
    type: (s: string, at = text.length) => text.insert(at, s),
    async sync() {
      const update = Y.encodeStateAsUpdate(doc, sent);
      const r = await call("POST", `${path}/sync`, { update: update.length > 2 ? b64(update) : undefined, vector: b64(Y.encodeStateVector(doc)), text: text.toString() }, as);
      if (r.status === 200) Y.applyUpdate(doc, un64(r.json.update));
      sent = Y.encodeStateVector(doc);
      return r;
    },
  };
}


describe("pages", () => {
  it("makes the project's page on first open, once", async () => {
    const [a, b] = await Promise.all([call("GET", `${base}/main`), call("GET", `${base}/main`, undefined, DANA)]);
    expect(a.status).toBe(200);
    expect(b.status).toBe(200);
    expect((await call("GET", base)).json.map((x: { id: string }) => x.id)).toEqual(["main"]);
  });

  it("keeps an edit that only deletes", async () => {
    const me = browser(`${base}/main`);
    me.type("Keep this. Not this.");
    await me.sync();
    me.text.delete(10, 10);
    expect((await me.sync()).status).toBe(200);
    const dana = browser(`${base}/main`, DANA);
    await dana.sync();
    expect(dana.text.toString()).toBe("Keep this.");
    expect((await call("GET", `${base}/main`)).json.text).toBe("Keep this.");
    // A sync with nothing new writes no new edit
    const at = (await call("GET", `${base}/main`)).json.updatedAt;
    await me.sync();
    expect((await call("GET", `${base}/main`)).json.updatedAt).toBe(at);
  });

  it("merges two people typing at the same time", async () => {
    const me = browser(`${base}/main`);
    const dana = browser(`${base}/main`, DANA);
    me.type("Roof quote. ");
    dana.type("Need it by May. ");
    // Both send before either has seen the other's words
    const [r1, r2] = await Promise.all([me.sync(), dana.sync()]);
    expect([r1.status, r2.status]).toEqual([200, 200]);
    await me.sync();
    await dana.sync();
    expect(me.text.toString()).toBe(dana.text.toString());
    expect(me.text.toString()).toContain("Roof quote.");
    expect(me.text.toString()).toContain("Need it by May.");
  });

  it("shows who else has the page open", async () => {
    const me = browser(`${base}/main`);
    await browser(`${base}/main`, DANA).sync();
    const r = await me.sync();
    expect(r.json.here.map((h: { name: string }) => h.name)).toEqual(["Tomas Greer"]);
  });

  it("keeps a plain copy for previews", async () => {
    const me = browser(`${base}/main`);
    me.type("Scope: two offices");
    await me.sync();
    expect((await call("GET", base)).json[0].preview).toBe("Scope: two offices");
  });

  it("creates, renames, and deletes an organization page; the project page stays", async () => {
    const made = await call("POST", `/t/${s.acme.id}/pages`, { title: "Ideas" });
    expect(made.status).toBe(201);
    const path = `/t/${s.acme.id}/pages/${made.json.id}`;
    expect((await call("PATCH", path, { title: "Ideas, sorted" })).json.title).toBe("Ideas, sorted");
    expect((await call("DELETE", path)).status).toBe(200);
    expect((await call("GET", path)).status).toBe(404);
    await call("GET", `${base}/main`);
    expect((await call("DELETE", `${base}/main`)).status).toBe(409);
  });

  it("refuses unreadable changes", async () => {
    expect((await call("POST", `${base}/main/sync`, { update: b64(new Uint8Array([9, 9, 9, 9])) })).status).toBe(400);
  });

  it("a page's file in Files is made once, updated in place, renamed with the page, and made again after it is deleted", async () => {
    const pageId = (await call("POST", `/t/${s.acme.id}/pages`, { title: "Store visit checklist" })).json.id;
    const path = `/t/${s.acme.id}/pages/${pageId}`;
    const save = (name: string, n: number) => call("POST", `/t/${s.acme.id}/docs`, { name, contentType: "text/markdown", size: n, pageId });
    // Two saves at once make one file
    const [a, b] = await Promise.all([save("Store visit checklist.md", 10), save("Store visit checklist.md", 10)]);
    expect([a.status, b.status]).toEqual([201, 201]);
    expect(a.json.doc.id).toBe(b.json.doc.id);
    const docs = (await repo.listDocs(s.acme.id, undefined)).filter((x) => x.pageId === pageId);
    expect(docs).toHaveLength(1);
    const id = docs[0]!.id;
    const arrive = async (r: { json: { doc: { key: string; id: string } } }, n: number) => {
      storage.files.set(r.json.doc.key, { type: "text/markdown", bytes: new Uint8Array(n) });
      return call("POST", `/t/${s.acme.id}/docs/${id}/done`);
    };
    const last = (await repo.listDocs(s.acme.id, undefined)).find((x) => x.id === id)!;
    storage.files.set(last.key, { type: "text/markdown", bytes: new Uint8Array(10) });
    expect((await call("POST", `/t/${s.acme.id}/docs/${id}/done`)).json.state).toBe("ready");
    const firstKey = (await repo.listDocs(s.acme.id, undefined)).find((x) => x.id === id)!.key;
    // The page shows its file, and the list marks it saved
    expect((await call("GET", path)).json.file).toMatchObject({ id, name: "Store visit checklist.md" });
    // Saving again updates the same record with a new key until the new copy is ready; the old copy goes when it is
    const again = await save("Store visit checklist.md", 22);
    expect(again.json.doc.id).toBe(id);
    expect(again.json.updated).toBe(true);
    expect(storage.files.has(firstKey)).toBe(true);
    expect((await arrive(again, 22)).json.state).toBe("ready");
    expect(storage.files.has(firstKey)).toBe(false);
    expect((await repo.listDocs(s.acme.id, undefined)).filter((x) => x.pageId === pageId)).toHaveLength(1);
    // Renaming the page renames its file
    await call("PATCH", path, { title: "Store visit checklist v2" });
    expect((await repo.listDocs(s.acme.id, undefined)).find((x) => x.id === id)!.name).toBe("Store visit checklist v2.md");
    // Deleting the file makes the next save a new one; deleting the page keeps the file as an ordinary file
    expect((await call("DELETE", `/t/${s.acme.id}/docs/${id}`)).status).toBe(200);
    const fresh = await save("Store visit checklist v2.md", 5);
    expect(fresh.status).toBe(201);
    expect(fresh.json.updated).toBe(false);
    await call("DELETE", path);
    const kept = (await repo.listDocs(s.acme.id, undefined)).filter((x) => x.name.startsWith("Store visit checklist"));
    expect(kept).toHaveLength(1);
    expect(kept[0]!.pageId).toBeUndefined();
  });
});


describe("a change sent without its words", () => {
  it("takes the plain copy from the page itself, so a preview or search never goes stale or empty", async () => {
    const doc = new Y.Doc(), root = doc.getXmlFragment("page");
    const para = (words: string) => { const p = new Y.XmlElement("paragraph"); p.insert(0, [new Y.XmlText(words)]); root.push([p]); };
    para("Two offices");
    expect((await call("POST", `${base}/main/sync`, { update: b64(Y.encodeStateAsUpdate(doc)), vector: b64(Y.encodeStateVector(doc)) })).status).toBe(200);
    expect((await call("GET", base)).json[0].preview).toContain("Two offices");
  });

  it("a page's file that was moved away doesn't stop the page, or another project's page, saving a new one", async () => {
    const pid = base.split("/")[4]!;
    const other = (await repo.listProjects(s.acme.id)).find((x) => x.id !== pid && !x.archived && !x.deletedAt)!;
    const save = (projectId: string) => call("POST", `/t/${s.acme.id}/docs`, { name: "Main.md", contentType: "text/markdown", size: 4, pageId: "main", projectId });
    await call("GET", `${base}/main`);
    await call("GET", `/t/${s.acme.id}/projects/${other.id}/pages/main`);
    const first = await save(pid);
    expect(first.status).toBe(201);
    storage.files.set(first.json.doc.key, { type: "text/markdown", bytes: new Uint8Array(4) });
    expect((await call("POST", `/t/${s.acme.id}/docs/${first.json.doc.id}/done?p=${pid}`)).json.state).toBe("ready");
    // Moved to the other project, it is an ordinary file there
    const moved = await call("PATCH", `/t/${s.acme.id}/docs/${first.json.doc.id}?p=${pid}`, { projectId: other.id, layer: null });
    expect(moved.status).toBe(200);
    expect(moved.json.pageId).toBeUndefined();
    // Both pages still save their own
    expect((await save(pid)).status).toBe(201);
    expect((await save(other.id)).status).toBe(201);
    expect((await repo.listDocs(s.acme.id, other.id)).filter((x) => x.name === "Main.md")).toHaveLength(2);
  });

  it("a free account saves a page to Files, and at its file limit still saves over that page's own file", async () => {
    const T = `/t/${s.calder.id}`, noor = s.noor.email;
    const p = (await repo.listProjects(s.calder.id))[0]!;
    expect((await call("GET", `${T}/projects/${p.id}/pages/main`, undefined, noor)).status).toBe(200);
    const save = (n: number) => call("POST", `${T}/docs`, { name: "Main.md", contentType: "text/markdown", size: n, pageId: "main", projectId: p.id }, noor);
    expect((await save(10)).status).toBe(201);
    // Filled to the limit with other files
    let files = (await repo.listDocs(s.calder.id, p.id)).length + (await repo.listDocs(s.calder.id, undefined)).length;
    while ((await call("POST", `${T}/docs`, { name: `note-${files}.txt`, contentType: "text/plain", size: 4 }, noor)).status === 201) files++;
    expect((await call("POST", `${T}/docs`, { name: "one-more.txt", contentType: "text/plain", size: 4 }, noor)).json.error).toBe("quota_files");
    // The page's file is replaced in place, so it needs no room
    const again = await save(12);
    expect([again.status, again.json.updated, again.json.error]).toEqual([201, true, undefined]);
  });
});
