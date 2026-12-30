// apps/api/src/files.test.ts - A file's states from upload link to ready: a late scan finishes without
// a second upload, and missing bytes, a wrong size, refused metadata, a threat, an unreadable file, a
// provider hiccup, and a stuck scan each end where they should. Memory storage, synthetic files.


import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "./app.ts";
import { loadConfig } from "./config.ts";
import { settleFile, sweepFiles } from "./files.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter, S3Storage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";
import { caller } from "./test/api.ts";


const OP = "pradeep@neon1.tech";
let repo: Repo;
let storage: MemoryStorage;
let app: ReturnType<typeof createApp>;
let s: Awaited<ReturnType<typeof seed>>;


// Fresh store per test; the clock is real unless a test moves it
beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  storage = new MemoryStorage();
  s = await seed(repo, OP);
  app = createApp({ cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), texter: new MemoryTexter(), storage });
});
afterEach(() => vi.useRealTimers());


/** Call the API as the operator */
const send = caller(() => app);
const call = (method: string, path: string, body?: unknown) => send(OP, method, path, body);

/** A "file needed" item on FLOW-1 and a 4-byte upload started for it */
async function start() {
  const p = (await repo.listProjects(s.acme.id)).find((x) => x.key === "FLOW-1")!;
  const ask = await call("POST", `/t/${s.acme.id}/projects/${p.id}/items`, { kind: "file_request", title: "Signed form" });
  const r = await call("POST", `/t/${s.acme.id}/docs`, { name: "form.pdf", contentType: "application/pdf", size: 4, layer: "needs", projectId: p.id, itemId: ask.json.id });
  expect(r.status).toBe(201);
  const doc = r.json.doc;
  const q = `?p=${p.id}`;
  return {
    doc,
    put: (n = 4) => storage.files.set(doc.key, { type: "application/pdf", bytes: new Uint8Array(n) }),
    done: () => call("POST", `/t/${s.acme.id}/docs/${doc.id}/done${q}`),
    download: () => call("GET", `/t/${s.acme.id}/docs/${doc.id}/download${q}`),
    item: async () => (await repo.getItem(s.acme.id, p.id, ask.json.id))!,
    audits: async () => (await repo.listAudit(s.acme.id)).filter((e) => e.action === "doc.uploaded" && e.target === doc.id),
  };
}

/** Run the scheduled sweep */
function sweep() {
  return sweepFiles({ repo, storage });
}

/** Move the clock forward */
function later(ms: number) {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(Date.now() + ms);
}


describe("file states", () => {
  it("shows a file as checking while the scan runs, then makes it ready on a sweep without another upload", async () => {
    const f = await start();
    f.put();
    storage.verdicts.set(f.doc.key, "pending");
    expect((await f.done()).json.state).toBe("checking");
    expect((await f.download()).status).toBe(409);
    expect((await f.item()).status).not.toBe("done");
    // Still scanning: nothing changes
    await sweep();
    expect((await repo.getDoc(s.acme.id, f.doc.projectId, f.doc.id))!.state).toBe("checking");
    // The scan passes: the sweep finishes it, checks the item off, and records one upload
    storage.verdicts.set(f.doc.key, "clean");
    expect(await sweep()).toMatchObject({ settled: 1 });
    expect((await repo.getDoc(s.acme.id, f.doc.projectId, f.doc.id))).toMatchObject({ state: "ready", uploaded: true, scan: "clean" });
    expect((await f.item()).status).toBe("done");
    expect((await f.download()).status).toBe(200);
    // Repeats change nothing: no second audit event, no second item write
    const itemVersion = (await f.item()).version;
    await f.done();
    await sweep();
    expect(await f.audits()).toHaveLength(1);
    expect((await f.item()).version).toBe(itemVersion);
    expect(await repo.table.query("DOCWATCH")).toHaveLength(0);
  });

  it("removes bytes that land after their file was deleted, while its upload link still worked", async () => {
    const f = await start();
    expect((await call("DELETE", `/t/${s.acme.id}/docs/${f.doc.id}?p=${f.doc.projectId}`)).status).toBe(200);
    f.put();
    later(5 * 60_000);
    await sweep();
    later(11 * 60_000);
    await sweep();
    expect([...storage.files.keys()]).not.toContain(f.doc.key);
    expect(await repo.table.query("DOCWATCH")).toHaveLength(0);
  });

  it("goes on past a late upload that can't be removed yet", async () => {
    const f = await start();
    await call("DELETE", `/t/${s.acme.id}/docs/${f.doc.id}?p=${f.doc.projectId}`);
    const other = await start();
    other.put();
    later(11 * 60_000);
    const remove = storage.remove.bind(storage);
    storage.remove = async () => { throw new Error("denied"); };
    expect((await sweep()).settled).toBe(1);
    storage.remove = remove;
    await sweep();
    expect(await repo.table.query("DOCWATCH")).toHaveLength(0);
  });

  it("gets to every file when there are more than one pass takes", async () => {
    // Five files still waiting for their bytes, and one behind them that is ready to settle
    for (let i = 0; i < 5; i++) await start();
    const all = (await repo.table.query("DOCWATCH")).map((r) => String(r.id));
    const last = (await repo.getDoc(s.acme.id, (await repo.listProjects(s.acme.id)).find((x) => x.key === "FLOW-1")!.id, all.at(-1)!))!;
    storage.files.set(last.key, { type: "application/pdf", bytes: new Uint8Array(4) });
    let settled = 0;
    for (let i = 0; i < 3; i++) { later(60_000); settled += (await sweepFiles({ repo, storage }, { max: 2 })).settled; }
    expect(settled).toBe(1);
  });

  it("leaves the sweep for the next pass when the scheduled deadline has passed", async () => {
    const f = await start();
    f.put();
    storage.verdicts.set(f.doc.key, "pending");
    await f.done();
    storage.verdicts.set(f.doc.key, "clean");
    expect(await sweepFiles({ repo, storage }, { deadline: Date.now() - 1 })).toMatchObject({ settled: 0, deferred: true });
    expect((await repo.getDoc(s.acme.id, f.doc.projectId, f.doc.id))!.state).toBe("checking");
    expect(await sweep()).toMatchObject({ settled: 1 });
  });

  it("keeps a file receiving while bytes are in flight, then marks it missing", async () => {
    const f = await start();
    expect((await f.done()).json.state).toBe("receiving");
    later(16 * 60_000);
    await sweep();
    const x = await repo.getDoc(s.acme.id, f.doc.projectId, f.doc.id);
    expect(x).toMatchObject({ state: "failed", problem: "missing" });
    const dl = await f.download();
    expect(dl.status).toBe(410);
    expect(dl.json.error).toBe("file_failed");
    expect((await f.item()).status).not.toBe("done");
  });

  it("finishes a file whose browser never reported back", async () => {
    const f = await start();
    f.put();
    await sweep();
    expect((await repo.getDoc(s.acme.id, f.doc.projectId, f.doc.id))!.state).toBe("ready");
    expect((await f.item()).status).toBe("done");
  });

  it("fails a file of the wrong size, and never checks the item off", async () => {
    const f = await start();
    f.put(7);
    expect((await f.done()).json).toMatchObject({ state: "failed", problem: "size_mismatch" });
    expect((await f.item()).status).not.toBe("done");
    expect(await f.audits()).toHaveLength(0);
  });

  it("keeps checking when metadata is refused or the provider stumbles, then finishes", async () => {
    const f = await start();
    f.put();
    storage.inspections.set(f.doc.key, { kind: "denied" });
    expect((await f.done()).json.state).toBe("checking");
    storage.inspections.set(f.doc.key, { kind: "error", code: "SlowDown" });
    await sweep();
    expect((await repo.getDoc(s.acme.id, f.doc.projectId, f.doc.id))!.state).toBe("checking");
    storage.verdicts.set(f.doc.key, "error");
    await sweep();
    expect((await repo.getDoc(s.acme.id, f.doc.projectId, f.doc.id))!.state).toBe("checking");
    storage.inspections.delete(f.doc.key);
    storage.verdicts.delete(f.doc.key);
    await sweep();
    expect((await repo.getDoc(s.acme.id, f.doc.projectId, f.doc.id))!.state).toBe("ready");
  });

  it("rejects a flagged file and fails one the scan can't read, each with its own reason", async () => {
    const bad = await start();
    bad.put();
    storage.verdicts.set(bad.doc.key, "infected");
    expect((await bad.done()).json).toMatchObject({ state: "rejected", scan: "infected" });
    expect((await bad.download()).json.error).toBe("infected");
    expect((await bad.item()).status).not.toBe("done");
    const odd = await start();
    odd.put();
    storage.verdicts.set(odd.doc.key, "unsupported");
    expect((await odd.done()).json).toMatchObject({ state: "failed", problem: "scan_unsupported" });
  });

  it("gives up on a scan that never finishes", async () => {
    const f = await start();
    f.put();
    storage.verdicts.set(f.doc.key, "pending");
    await f.done();
    later(31 * 60_000);
    await sweep();
    expect(await repo.getDoc(s.acme.id, f.doc.projectId, f.doc.id)).toMatchObject({ state: "failed", problem: "timeout" });
  });
});


// Where no scan runs (dev), a finished upload must not wait for a verdict that never comes
describe("scanning switched off", () => {
  it("makes a finished upload ready right away, recorded as skipped and downloadable", async () => {
    const f = await start();
    f.put();
    storage.verdicts.set(f.doc.key, "unscanned");
    expect((await f.done()).json).toMatchObject({ state: "ready", scan: "skipped", uploaded: true });
    expect((await f.item()).status).toBe("done");
    expect((await f.download()).status).toBe(200);
  });

  it("still checks the size, and gives bytes that never arrive time before failing", async () => {
    const wrong = await start();
    wrong.put(9);
    storage.verdicts.set(wrong.doc.key, "unscanned");
    expect((await wrong.done()).json).toMatchObject({ state: "failed", problem: "size_mismatch" });
    const gone = await start();
    storage.verdicts.set(gone.doc.key, "unscanned");
    expect((await gone.done()).json).toMatchObject({ state: "receiving" });
    later(16 * 60_000);
    await sweep();
    expect(await repo.getDoc(s.acme.id, gone.doc.projectId, gone.doc.id)).toMatchObject({ state: "failed", problem: "missing" });
  });

  it("settles a file left checking before the fix on the next sweep", async () => {
    const f = await start();
    f.put();
    storage.verdicts.set(f.doc.key, "pending");
    expect((await f.done()).json).toMatchObject({ state: "checking" });
    storage.verdicts.set(f.doc.key, "unscanned");
    await sweep();
    expect(await repo.getDoc(s.acme.id, f.doc.projectId, f.doc.id)).toMatchObject({ state: "ready", scan: "skipped" });
  });
});


// Scanning on is the default, so a missing setting can never skip it
describe("scanning on or unset", () => {
  it("keeps waiting for the verdict, and refuses the download until it is clean", async () => {
    const f = await start();
    f.put();
    storage.verdicts.set(f.doc.key, "pending");
    expect((await f.done()).json).toMatchObject({ state: "checking", scan: "pending" });
    expect((await f.download()).status).toBe(409);
    storage.verdicts.set(f.doc.key, "clean");
    await sweep();
    expect(await repo.getDoc(s.acme.id, f.doc.projectId, f.doc.id)).toMatchObject({ state: "ready", scan: "clean" });
  });

  it("reads MALWARE_SCAN as on unless it is exactly off, and never off in prod", () => {
    expect(loadConfig({}).malwareScan).toBe(true);
    expect(loadConfig({ MALWARE_SCAN: "on" }).malwareScan).toBe(true);
    expect(loadConfig({ MALWARE_SCAN: "false" }).malwareScan).toBe(true);
    expect(loadConfig({ MALWARE_SCAN: "off", APP_ENV: "dev" }).malwareScan).toBe(false);
    expect(() => loadConfig({ MALWARE_SCAN: "off", APP_ENV: "prod" })).toThrow();
    expect(loadConfig({ APP_ENV: "dev" }).malwareScan).toBe(false);
    expect(loadConfig({ APP_ENV: "prod" }).malwareScan).toBe(true);
    expect(loadConfig({}).malwareScan).toBe(true);
  });

  it("S3 storage only reports unscanned when told scanning is off", async () => {
    expect(await new S3Storage("b", false).scan("k")).toBe("unscanned");
    const on = new S3Storage("b");
    // A bucket that answers with no tag yet is still running its scan
    (on as unknown as { s3: { send: () => Promise<unknown> } }).s3 = { send: async () => ({ TagSet: [] }) };
    expect(await on.scan("k")).toBe("pending");
  });
});


describe("file placement levels", () => {
  /** A ready 4-byte file filed as given, found again through the Files list */
  async function filed(place: Record<string, unknown>) {
    const r = await call("POST", `/t/${s.acme.id}/docs`, { name: "note.txt", contentType: "text/plain", size: 4, ...place });
    expect(r.status).toBe(201);
    storage.files.set(r.json.doc.key, { type: "text/plain", bytes: new Uint8Array(4) });
    const done = await call("POST", `/t/${s.acme.id}/docs/${r.json.doc.id}/done${r.json.doc.projectId ? `?p=${r.json.doc.projectId}` : ""}`);
    expect(done.json.state).toBe("ready");
    return r.json.doc as { id: string; projectId?: string; layer?: string };
  }
  const listed = async (id: string) => ((await call("GET", `/t/${s.acme.id}/docs`)).json.docs as { id: string; projectId?: string; layer?: string }[]).find((d) => d.id === id);

  it("files at organization level with no layer, even if one is sent, and at project level with a project alone", async () => {
    const org = await filed({ layer: "needs" });
    expect(org.layer).toBeUndefined();
    const p = (await repo.listProjects(s.acme.id))[0]!;
    const proj = await filed({ projectId: p.id });
    expect(proj.projectId).toBe(p.id);
    expect(proj.layer).toBeUndefined();
  });

  it("moves a file from organization to a project, to a layer, and back, without losing it", async () => {
    const p = (await repo.listProjects(s.acme.id))[0]!;
    const x = await filed({});
    expect((await call("PATCH", `/t/${s.acme.id}/docs/${x.id}`, { projectId: p.id, layer: null })).status).toBe(200);
    expect(await listed(x.id)).toMatchObject({ projectId: p.id });
    expect((await call("PATCH", `/t/${s.acme.id}/docs/${x.id}?p=${p.id}`, { projectId: p.id, layer: "execution" })).status).toBe(200);
    expect(await listed(x.id)).toMatchObject({ projectId: p.id, layer: "execution" });
    expect((await call("PATCH", `/t/${s.acme.id}/docs/${x.id}?p=${p.id}`, { projectId: null, layer: "execution" })).status).toBe(200);
    const back = await listed(x.id);
    expect(back?.projectId).toBeUndefined();
    expect(back?.layer).toBeUndefined();
    // Its bytes never moved, and it still downloads
    expect((await call("GET", `/t/${s.acme.id}/docs/${x.id}/download`)).status).toBe(200);
  });

  it("keeps a file that answers a request with its project", async () => {
    const f = await start();
    f.put();
    await f.done();
    const r = await call("PATCH", `/t/${s.acme.id}/docs/${f.doc.id}?p=${f.doc.projectId}`, { projectId: null, layer: null });
    expect(r.status).toBe(409);
  });
});


describe("a file replaced in place", () => {
  it("keeps the old copy until the new one is saved as ready", async () => {
    const { doc, put } = await start();
    put();
    const x = { ...(await repo.getDoc(s.acme.id, doc.projectId, doc.id))!, replaces: "old/copy" };
    await repo.table.write([repo.docOp(x, { version: x.version })]);
    storage.files.set("old/copy", { type: "application/pdf", bytes: new Uint8Array(4) });
    const write = repo.table.write;
    repo.table.write = async () => { throw new Error("busy"); };
    await expect(settleFile({ repo, storage }, x)).rejects.toThrow("busy");
    expect(storage.files.has("old/copy")).toBe(true);
    repo.table.write = write;
    expect((await settleFile({ repo, storage }, x)).state).toBe("ready");
    expect(storage.files.has("old/copy")).toBe(false);
  });
});


describe("a file on something other than a request for one", () => {
  it("is an attachment, and doesn't finish it", async () => {
    const p = (await repo.listProjects(s.acme.id)).find((x) => x.key === "FLOW-1")!;
    const buy = await call("POST", `/t/${s.acme.id}/projects/${p.id}/items`, { kind: "purchase", title: "Two switches" });
    const r = await call("POST", `/t/${s.acme.id}/docs`, { name: "notes.pdf", contentType: "application/pdf", size: 4, layer: "needs", projectId: p.id, itemId: buy.json.id });
    expect(r.status).toBe(201);
    storage.files.set(r.json.doc.key, { type: "application/pdf", bytes: new Uint8Array(4) });
    expect((await call("POST", `/t/${s.acme.id}/docs/${r.json.doc.id}/done?p=${p.id}`)).json.state).toBe("ready");
    expect((await repo.getItem(s.acme.id, p.id, buy.json.id))!.status).toBe(buy.json.status);
  });

  it("lets go of an earlier save's late upload once a later one is ready", async () => {
    const { doc, put } = await start();
    put();
    const x = { ...(await repo.getDoc(s.acme.id, doc.projectId, doc.id))!, dropped: ["late/copy"] };
    await repo.table.write([repo.docOp(x, { version: x.version })]);
    storage.files.set("late/copy", { type: "application/pdf", bytes: new Uint8Array(4) });
    expect((await settleFile({ repo, storage }, x)).state).toBe("ready");
    expect(storage.files.has("late/copy")).toBe(false);
  });
});
