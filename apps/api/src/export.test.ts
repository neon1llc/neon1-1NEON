// apps/api/src/export.test.ts - The export's admin routes: an admin reads trashed projects with their
// items and files and downloads those files through the usual malware checks, and reads every comment,
// the chat, and the whole audit trail; members who aren't admins, other organizations, and live projects are
// all refused. Memory store, synthetic files.


import { beforeEach, describe, expect, it } from "vitest";
import { Part } from "@1neon/domain";
import { createApp } from "./app.ts";
import { outboxForAudit } from "./outbox.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { StoreBusyError } from "./store/types.ts";
import { Repo } from "./store/repo.ts";


const OP = "pradeep@neon1.tech";
const PRIYA = "priya@harborlineoutfitters.example"; // Harborline admin, strong sign-in
const TOMAS = "tomas@harborlineoutfitters.example"; // Harborline editor
let repo: Repo;
let storage: MemoryStorage;
let app: ReturnType<typeof createApp>;
let s: Awaited<ReturnType<typeof seed>>;
let priya: { id: string; name: string };


beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  storage = new MemoryStorage();
  s = await seed(repo, OP);
  priya = (await repo.getUser((await repo.userIdForEmail(PRIYA))!))!;
  app = createApp({ cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), texter: new MemoryTexter(), storage });
});


/** Call the API as `who` */
async function call(who: string, method: string, path: string, body?: unknown) {
  const r = await app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": who }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  return { status: r.status, json: text ? JSON.parse(text) : undefined };
}

/** FLOW-1 with one ready 4-byte file, then moved to Trash; returns the project and the file */
async function trashWithFile(bytes = 4) {
  const p = (await repo.listProjects(s.acme.id)).find((x) => x.key === "FLOW-1")!;
  const up = await call(PRIYA, "POST", `/t/${s.acme.id}/docs`, { name: "form.pdf", contentType: "application/pdf", size: bytes, layer: "needs", projectId: p.id });
  expect(up.status).toBe(201);
  const doc = up.json.doc;
  storage.files.set(doc.key, { type: "application/pdf", bytes: new Uint8Array(bytes) });
  expect((await call(PRIYA, "POST", `/t/${s.acme.id}/docs/${doc.id}/done?p=${p.id}`)).json.state).toBe("ready");
  const cur = (await repo.getProject(s.acme.id, p.id))!;
  expect((await call(PRIYA, "DELETE", `/t/${s.acme.id}/projects/${p.id}`, { version: cur.version, confirm: p.key })).status).toBe(200);
  return { p, doc };
}


describe("export: trashed projects", () => {
  it("gives an admin every trashed project with its items and files", async () => {
    const { p, doc } = await trashWithFile();
    const r = await call(PRIYA, "GET", `/t/${s.acme.id}/export/trash`);
    expect(r.status).toBe(200);
    expect(r.json.projects).toHaveLength(1);
    const [t] = r.json.projects;
    expect(t.project.id).toBe(p.id);
    expect(t.project.deletedAt).toBeTruthy();
    expect(t.items.length).toBeGreaterThan(0);
    expect(t.docs.map((d: { id: string }) => d.id)).toEqual([doc.id]);
    // The normal reads still treat it as gone
    expect((await call(PRIYA, "GET", `/t/${s.acme.id}/projects/${p.id}`)).status).toBe(404);
  });

  it("includes the project's deliverables, parts, and pages", async () => {
    const p = (await repo.listProjects(s.acme.id)).find((x) => x.key === "FLOW-1")!;
    const ts = new Date().toISOString();
    const meta = { tenantId: s.acme.id, projectId: p.id, version: 1, createdAt: ts, updatedAt: ts, updatedBy: "u" };
    await repo.table.write([repo.partOp(Part.parse({ ...meta, id: "s1", name: "Part 1", startDate: "2026-12-01", endDate: "2026-12-14" }), { create: true }), repo.pageOp({ ...meta, id: "main", title: "Project page", state: "", text: "Rack notes", seen: {} }, { create: true })]);
    await trashWithFile();
    const [t] = (await call(PRIYA, "GET", `/t/${s.acme.id}/export/trash`)).json.projects;
    expect(t.pages).toMatchObject([{ id: "main", title: "Project page", text: "Rack notes" }]);
    expect(t.parts).toMatchObject([{ id: "s1", name: "Part 1", startDate: "2026-12-01", endDate: "2026-12-14" }]);
    expect(t.deliverables).toEqual([]);
  });

  it("answers an empty list when nothing is in Trash", async () => {
    const r = await call(PRIYA, "GET", `/t/${s.acme.id}/export/trash`);
    expect(r.status).toBe(200);
    expect(r.json.projects).toEqual([]);
  });

  it("refuses a member who isn't an admin", async () => {
    await trashWithFile();
    expect((await call(TOMAS, "GET", `/t/${s.acme.id}/export/trash`)).status).toBe(403);
  });

  it("refuses another organization's id", async () => {
    // Priya isn't a member of Harbor: 404, so outsiders can't tell it exists
    const r = await call(PRIYA, "GET", `/t/${s.harbor.id}/export/trash`);
    expect(r.status).toBe(404);
  });
});


describe("export: files in trashed projects", () => {
  it("downloads for an admin through the usual signed link", async () => {
    const { p, doc } = await trashWithFile();
    const r = await call(PRIYA, "GET", `/t/${s.acme.id}/export/trash/${p.id}/docs/${doc.id}/download`);
    expect(r.status).toBe(200);
    expect(r.json.url).toContain("/dev-files/");
    expect((await repo.listAudit(s.acme.id, 5)).filter((e) => e.action === "export.file_taken")).toMatchObject([{ actorId: priya.id, target: doc.id, summary: `${priya.name} downloaded "form.pdf" from Trash` }]);
    // The normal download still refuses: the project is gone as far as it's concerned
    expect((await call(PRIYA, "GET", `/t/${s.acme.id}/docs/${doc.id}/download?p=${p.id}`)).status).toBe(404);
  });

  it("refuses a member who isn't an admin", async () => {
    const { p, doc } = await trashWithFile();
    expect((await call(TOMAS, "GET", `/t/${s.acme.id}/export/trash/${p.id}/docs/${doc.id}/download`)).status).toBe(403);
  });

  it("keeps the malware checks: a file still being scanned isn't handed out", async () => {
    const { p, doc } = await trashWithFile();
    // A file whose scan hadn't finished when the project was trashed: re-marking it stands in for one
    const x = (await repo.getDoc(s.acme.id, p.id, doc.id))!;
    await repo.saveDoc({ ...x, state: "checking", scan: "pending", uploaded: false }, { always: true });
    storage.verdicts.set(x.key, "pending");
    expect((await call(PRIYA, "GET", `/t/${s.acme.id}/export/trash/${p.id}/docs/${doc.id}/download`)).status).toBe(409);
    storage.verdicts.set(x.key, "infected");
    expect((await call(PRIYA, "GET", `/t/${s.acme.id}/export/trash/${p.id}/docs/${doc.id}/download`)).status).toBe(410);
  });

  it("refuses a live project on the trash routes", async () => {
    const live = (await repo.listProjects(s.acme.id)).find((x) => x.key !== "FLOW-1")!;
    const up = await call(PRIYA, "POST", `/t/${s.acme.id}/docs`, { name: "a.pdf", contentType: "application/pdf", size: 4, layer: "needs", projectId: live.id });
    storage.files.set(up.json.doc.key, { type: "application/pdf", bytes: new Uint8Array(4) });
    await call(PRIYA, "POST", `/t/${s.acme.id}/docs/${up.json.doc.id}/done?p=${live.id}`);
    const r = await call(PRIYA, "GET", `/t/${s.acme.id}/export/trash/${live.id}/docs/${up.json.doc.id}/download`);
    expect(r.status).toBe(404);
  });
});


describe("export: comments and the audit trail", () => {
  it("gives an admin every comment, trashed projects included, and the whole audit trail", async () => {
    const p = (await repo.listProjects(s.acme.id)).find((x) => x.key === "SEC-1")!;
    const [item] = await repo.listItems(s.acme.id, p.id);
    expect((await call(PRIYA, "POST", `/t/${s.acme.id}/projects/${p.id}/items/${item!.id}/comments`, { body: "Live comment" })).status).toBe(201);
    const { p: gone } = await trashWithFile();
    const goneItem = (await repo.listItems(s.acme.id, gone.id))[0]!;
    await repo.table.write([repo.commentOp({ tenantId: s.acme.id, projectId: gone.id, itemId: goneItem.id, id: "c-old", at: new Date().toISOString(), authorId: "u", authorName: "Tomas Greer", body: "Before the trash" })]);
    // More events than the Activity page's 100
    for (let i = 0; i < 120; i++) await repo.table.write([repo.auditOp({ tenantId: s.acme.id, actorId: "u", action: "test.event", target: `x${i}`, summary: `Event ${i}` })]);
    const r = await call(PRIYA, "GET", `/t/${s.acme.id}/export/history`);
    expect(r.status).toBe(200);
    expect(r.json.comments.map((x: { body: string }) => x.body)).toEqual(expect.arrayContaining(["Live comment", "Before the trash"]));
    expect(r.json.audit.length).toBeGreaterThan(120);
    // Oldest first
    const ats = r.json.audit.map((e: { at: string }) => e.at);
    expect([...ats].sort()).toEqual(ats);
  });

  it("gives an admin the chat as the chat shows it to them: no one else's private messages, reports, or earlier versions", async () => {
    const say = async (who: string, text: string, priv = false) => {
      const r = await call(who, "POST", `/t/${s.acme.id}/chat`, { text, private: priv });
      expect(r.status).toBe(201);
      // The next message needn't wait out the cooldown
      await repo.table.write([repo.chatLastOp(s.acme.id, r.json.message.authorId, 0)]);
      return r.json.message.id as string;
    };
    const first = await say(TOMAS, "Can we meet on Friday?");
    await say(TOMAS, "Only for neon1", true);
    expect((await call(TOMAS, "PATCH", `/t/${s.acme.id}/chat/${first}`, { text: "Can we meet on Thursday?" })).status).toBe(200);
    expect((await call(PRIYA, "POST", `/t/${s.acme.id}/chat/${first}/report`)).status).toBe(200);
    const read = async (who: string) => (await call(who, "GET", `/t/${s.acme.id}/export/history`)).json.chat as Record<string, unknown>[];
    const mine = await read(PRIYA);
    expect(mine.map((m) => m.body)).toEqual(["Can we meet on Thursday?"]);
    expect(mine[0]).not.toHaveProperty("history");
    expect(mine[0]).not.toHaveProperty("reports");
    expect((await read(OP)).map((m) => m.body)).toEqual(["Can we meet on Thursday?", "Only for neon1"]);
  });

  it("refuses a member who isn't an admin, and another organization", async () => {
    // neon1's account numbering is its own: the organization's export names the change without it, neon1's keeps it
    await repo.table.write([repo.auditOp({ tenantId: s.acme.id, actorId: s.pradeep.id, action: "prospect.promoted", target: s.acme.id, summary: "Harborline Outfitters became a client (NP-0007 → N1-0039)" })]);
    const promoted = async (who: string) => ((await call(who, "GET", `/t/${s.acme.id}/export/history`)).json.audit as { action: string; summary: string }[]).find((e) => e.action === "prospect.promoted")!.summary;
    expect(await promoted(PRIYA)).toBe("Harborline Outfitters became a client");
    expect(await promoted(OP)).toContain("(NP-0007 → N1-0039)");
    expect((await call(TOMAS, "GET", `/t/${s.acme.id}/export/history`)).status).toBe(403);
    expect((await call(PRIYA, "GET", `/t/${s.harbor.id}/export/history`)).status).toBe(404);
  });
});


describe("export: its own record", () => {
  const taken = async () => (await repo.listAllAudit(s.acme.id)).filter((e) => e.action === "export.downloaded");

  it("says who took the organization's data, once for the reads one download makes", async () => {
    for (const path of ["trash", "history", "trash"]) expect((await call(PRIYA, "GET", `/t/${s.acme.id}/export/${path}`)).status).toBe(200);
    expect(await taken()).toMatchObject([{ actorId: priya.id, target: s.acme.id, tier: "audit", summary: `${priya.name} downloaded the organization's data` }]);
    // Someone else's is their own, neon1's included
    await call(OP, "GET", `/t/${s.acme.id}/export/history`);
    expect((await taken()).map((e) => e.actorId).sort()).toEqual([priya.id, s.pradeep.id].sort());
  });

  it("tells nobody by email, even someone who asked to hear of sign-ins and file opens", () => {
    const queued = (action: string) => outboxForAudit([repo.auditOp({ tenantId: s.acme.id, actorId: priya.id, action, target: "x", summary: "x" })]).length;
    expect(["export.downloaded", "export.file_taken", "member.signedout", "file.opened"].map(queued)).toEqual([0, 0, 0, 1]);
  });

  it("records one when two reads collide", async () => {
    const write = repo.table.write.bind(repo.table);
    let busy = true;
    repo.table.write = async (ops) => { if (busy && ops.length === 2) { busy = false; throw new StoreBusyError("TransactionConflict"); } return write(ops); };
    expect((await call(PRIYA, "GET", `/t/${s.acme.id}/export/history`)).status).toBe(200);
    expect(await taken()).toHaveLength(1);
  });

  it("records nothing for one refused, and gives nothing that can't be recorded", async () => {
    await call(TOMAS, "GET", `/t/${s.acme.id}/export/history`);
    expect(await taken()).toEqual([]);
    repo.recordExport = async () => { throw new Error("table down"); };
    expect((await call(PRIYA, "GET", `/t/${s.acme.id}/export/history`)).status).toBe(500);
  });
});
