// apps/api/src/edit-history.test.ts - Editing a page or an invoice draft leaves history: who, what and
// when. A client never reads a draft's edits, even after the invoice is issued. Memory store, synthetic text.


import { beforeEach, describe, expect, it } from "vitest";
import * as Y from "yjs";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const OP = "pradeep@neon1.tech";
const DANA = "tomas@harborlineoutfitters.example";
let app: ReturnType<typeof createApp>;
let proj: string;
let org: string;


beforeEach(async () => {
  const repo = new Repo(new MemoryTable());
  const s = await seed(repo, OP);
  app = createApp({ cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), texter: new MemoryTexter(), storage: new MemoryStorage() });
  org = `/t/${s.acme.id}`;
  proj = `${org}/projects/${(await repo.listProjects(s.acme.id)).find((x) => x.key === "FLOW-1")!.id}`;
});


async function call(method: string, path: string, body?: unknown, as = OP) {
  const r = await app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  return { status: r.status, json: text ? JSON.parse(text) : undefined };
}


/** A browser's copy of a page whose paragraphs are set to `lines`, synced */
function writer(path: string, as: string) {
  const doc = new Y.Doc();
  return async (lines: string[]) => {
    const got = await call("POST", `${path}/sync`, { vector: Buffer.from(Y.encodeStateVector(doc)).toString("base64") }, as);
    Y.applyUpdate(doc, Buffer.from(got.json.update, "base64"));
    const before = Y.encodeStateVector(doc);
    const page = doc.getXmlFragment("page");
    doc.transact(() => {
      lines.forEach((line, i) => {
        const old = page.get(i) as Y.XmlElement | undefined;
        if (old) {
          const text = old.get(0) as Y.XmlText;
          if (text.toString() === line) return;
          text.delete(0, text.length);
          text.insert(0, line);
          return;
        }
        const p = new Y.XmlElement("paragraph");
        p.insert(0, [new Y.XmlText(line)]);
        page.insert(i, [p]);
      });
      if (page.length > lines.length) page.delete(lines.length, page.length - lines.length);
    });
    const r = await call("POST", `${path}/sync`, { update: Buffer.from(Y.encodeStateAsUpdate(doc, before)).toString("base64"), text: lines.join("\n\n") }, as);
    expect(r.status).toBe(200);
  };
}


describe("page history", () => {
  it("keeps one entry per writer that counts their lines and quotes only what the page still says", async () => {
    const page = `${proj}/pages/main`;
    await call("GET", page);
    const op = writer(page, OP);
    await op(["Call no"]);
    await op(["Call notes"]);
    await op(["Call notes", "Our floor is $40,000"]);
    const dana = writer(page, DANA);
    await dana(["Call notes, Tuesday", "Our floor is $40,000"]);
    const read = async () => (await call("GET", `${page}/history`, undefined, DANA)).json as { summary: string; details: string[] }[];
    let h = await read();
    // Each entry arrives signed, so the client needn't know its author
    expect((h as unknown as { by?: string }[]).every((e) => e.by)).toBe(true);
    expect(h.map((e) => e.summary)).toEqual([
      'FLOW-1: edited the page "Project page": changed 1 line',
      'FLOW-1: edited the page "Project page": added 2 lines',
    ]);
    expect(h[0]!.details).toEqual(['line now reads "Call notes, Tuesday"']);
    // Taking a line off the page takes its words out of history, and no feed ever held them
    await dana(["Call notes, Tuesday"]);
    h = await read();
    // Words with a space, which no random record id can hold by chance
    expect(JSON.stringify(h)).not.toContain("floor is");
    for (const path of [`${proj}/stream`, `${org}/activity`, `${org}/export/history`]) expect(JSON.stringify((await call("GET", path)).json)).not.toContain("floor is");
    expect(JSON.stringify((await call("GET", `${proj}/stream`, undefined, DANA)).json)).toContain("edited the page");
    expect(JSON.stringify((await call("GET", `${org}/notifications`, undefined, DANA)).json)).not.toContain("edited the page");
  });

  it("drops an entry once everything in it is undone", async () => {
    const page = `${proj}/pages/main`;
    await call("GET", page);
    const op = writer(page, OP);
    await op(["Never mind"]);
    await op([]);
    expect((await call("GET", `${page}/history`)).json).toEqual([]);
  });

  it("records a rename, on an organization page too", async () => {
    const made = await call("POST", `${org}/pages`, { title: "Plan" });
    const page = `${org}/pages/${made.json.id}`;
    await call("PATCH", page, { title: "Launch plan" });
    const h = (await call("GET", `${page}/history`)).json;
    expect(h[0].summary).toBe('renamed the page "Plan" → "Launch plan"');
    expect(JSON.stringify((await call("GET", `${org}/notifications`, undefined, DANA)).json)).not.toContain("renamed the page");
    expect((await call("GET", page)).json.log).toBeUndefined();
  });
});


describe("invoice history", () => {
  it("records a draft edit for neon1 and never shows it to the client", async () => {
    const made = await call("POST", `${proj}/invoices`, { type: "progress", lines: [{ text: "Setup", qty: 1, unitCents: 10_000 }] });
    expect(made.status).toBe(201);
    const inv = `${proj}/invoices/${made.json.id}`;
    const edited = await call("PATCH", inv, { version: made.json.version, lines: [{ text: "Setup", qty: 1, unitCents: 12_500 }], note: "Ask about tax first" });
    expect(edited.status).toBe(200);
    // Saving the same thing again records nothing
    await call("PATCH", inv, { version: edited.json.version });
    const history = async (as: string) => (await call("GET", `${proj}/items/${made.json.id}/comments`, undefined, as)).json.history;
    const mine = (await history(OP)).filter((e: { action: string }) => e.action === "invoice.updated");
    expect(mine).toHaveLength(1);
    expect(mine[0].details).toEqual(["total $100.00 → $125.00", 'line "Setup" $100.00 → $125.00', 'note now "Ask about tax first"']);
    // Search and links inside a project are built from this read, so a draft must not be in it for the client
    expect(JSON.stringify((await call("GET", proj)).json)).toContain(made.json.id);
    expect(JSON.stringify((await call("GET", proj, undefined, DANA)).json)).not.toContain(made.json.id);
    expect((await call("GET", `${proj}/items/${made.json.id}/comments`, undefined, DANA)).status).toBe(404);
    expect((await call("POST", `${inv}/issue`, { version: edited.json.version + 1 })).status).toBe(200);
    for (const path of [`${proj}/items/${made.json.id}/comments`, `${proj}/stream`, `${org}/activity`, `${org}/notifications`]) {
      const seen = await call("GET", path, undefined, DANA);
      expect(seen.status).toBe(200);
      expect(JSON.stringify(seen.json)).not.toContain("edited the progress");
    }
  });
});
