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
import { caller } from "./test/api.ts";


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
const call = caller(() => app);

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
    expect((await repo.listAudit(s.acme.id, 5)).filter((e) => e.action === "export.downloaded")).toMatchObject([{ actorId: priya.id, target: doc.id, summary: `${priya.name} downloaded "form.pdf" from Trash` }]);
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
    expect(["export.downloaded", "member.signedout", "file.opened"].map(queued)).toEqual([0, 0, 1]);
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


describe("export: a page at a time", () => {
  /** Every page of one part, and how many there were */
  const pages = async (who: string, route: "history" | "trash", part: string) => {
    const rows: any[] = [];
    let cursor: string | undefined, n = 0;
    do {
      const r = await call(who, "GET", `/t/${s.acme.id}/export/${route}?part=${part}${cursor ? `&cursor=${cursor}` : ""}`);
      expect(r.status).toBe(200);
      expect(r.json.part).toBe(part);
      rows.push(...(route === "trash" ? r.json.projects : r.json.rows));
      cursor = r.json.next;
      n++;
    } while (cursor);
    return { rows, n };
  };
  const big = "x".repeat(90_000);
  const stamp = (i: number) => new Date(Date.UTC(2026, 5, 1, 0, 0, i)).toISOString();

  /** Long history in two projects, one of them in Trash, with things only neon1 may read spread through it */
  async function longHistory() {
    const live = (await repo.listProjects(s.acme.id)).find((x) => x.key === "SEC-1")!;
    const { p: gone } = await trashWithFile();
    const ops = [];
    for (let i = 0; i < 60; i++) {
      const pid = i % 2 ? live.id : gone.id;
      ops.push(repo.commentOp({ tenantId: s.acme.id, projectId: pid, itemId: "thread", id: `c${i}`, at: stamp(i), authorId: "u", authorName: "Tomas Greer", body: `${i} ${big}` }));
      ops.push(repo.commentOp({ tenantId: s.acme.id, projectId: pid, itemId: "thread", id: `n${i}`, at: stamp(i), authorId: s.pradeep.id, authorName: "Neon", body: `neon1 only ${big}`, neon1: true }));
      ops.push(repo.auditOp({ tenantId: s.acme.id, actorId: s.pradeep.id, action: "prospect.promoted", target: s.acme.id, summary: `Became a client ${i} ${big} (NP-0007 → N1-0039)` }));
    }
    for (const op of ops) await repo.table.write([op]);
    for (let i = 0; i < 60; i++) await repo.table.write([...repo.chatOps({ tenantId: s.acme.id, lastAt: stamp(i), version: 1 } as never, { id: `m${String(i).padStart(2, "0")}`, at: stamp(i), authorId: "u", authorName: "U", from: "member", body: `${i} ${big.slice(0, 3000)}`, ...(i % 3 ? {} : { privateWith: "someone-else" }) }, undefined)].slice(1));
  }

  it("gives every row once, across pages, as the whole answer does", async () => {
    await longHistory();
    for (const who of [PRIYA, OP]) {
      const whole = (await call(who, "GET", `/t/${s.acme.id}/export/history`)).json;
      for (const part of ["comments", "audit", "access", "chat"]) {
        const got = await pages(who, "history", part);
        if (part === "comments" || part === "audit") expect(got.n).toBeGreaterThan(1);
        const key = (x: { id: string; at: string }) => `${x.at} ${x.id}`;
        expect(new Set(got.rows.map(key)).size).toBe(got.rows.length);
        // Reading records itself, so later answers may hold that one more entry
        const want = whole[part].filter((x: { action?: string }) => x.action !== "export.downloaded");
        const have = got.rows.filter((x) => x.action !== "export.downloaded");
        expect(have.sort((a, b) => key(a).localeCompare(key(b)))).toEqual(want.sort((a: never, b: never) => key(a).localeCompare(key(b))));
      }
    }
  });

  it("keeps neon1's words from a client's admin on every page", async () => {
    await longHistory();
    const first = await call(PRIYA, "GET", `/t/${s.acme.id}/export/history?part=comments`);
    const second = await call(PRIYA, "GET", `/t/${s.acme.id}/export/history?part=comments&cursor=${first.json.next}`);
    expect(second.json.rows.length).toBeGreaterThan(0);
    expect(JSON.stringify(second.json.rows)).not.toContain("neon1 only");
    expect((await pages(PRIYA, "history", "audit")).rows.some((e) => /NP-0007/.test(e.summary))).toBe(false);
    expect((await pages(PRIYA, "history", "chat")).rows.some((m) => m.privateWith === "someone-else")).toBe(false);
  });

  it("refuses a cursor from another organization, another part, or made up", async () => {
    await longHistory();
    const { next } = (await call(OP, "GET", `/t/${s.acme.id}/export/history?part=comments`)).json;
    const at = (tid: string, part: string, cursor: string) => call(OP, "GET", `/t/${tid}/export/history?part=${part}&cursor=${cursor}`);
    expect((await at(s.harbor.id, "comments", next)).status).toBe(400);
    expect((await at(s.acme.id, "audit", next)).status).toBe(400);
    expect((await at(s.acme.id, "comments", "nonsense")).status).toBe(400);
    const forged = (c: object) => Buffer.from(JSON.stringify(c)).toString("base64url");
    const real = JSON.parse(Buffer.from(next, "base64url").toString());
    expect((await at(s.acme.id, "comments", forged({ ...real, k: "ITEM#x" }))).status).toBe(400);
    // Another organization's project in the cursor only says how far this one's read has got
    const theirs = await at(s.acme.id, "comments", forged({ t: s.acme.id, part: "comments", s: "" }));
    expect(theirs.status).toBe(200);
    expect(theirs.json.rows.every((c: { tenantId: string }) => c.tenantId === s.acme.id)).toBe(true);
  });

  it("gives trashed projects a page at a time", async () => {
    const { p } = await trashWithFile();
    const other = (await repo.listProjects(s.acme.id)).find((x) => x.key === "SEC-1")!;
    await repo.saveProject({ ...other, deletedAt: stamp(1) }, { always: true });
    const ts = stamp(2);
    for (const pid of [p.id, other.id]) await repo.table.write([repo.pageOp({ tenantId: s.acme.id, projectId: pid, id: "long", version: 1, createdAt: ts, updatedAt: ts, updatedBy: "u", title: "Page", state: "", text: "y".repeat(1_500_000), seen: {} }, { create: true })]);
    const got = await pages(PRIYA, "trash", "projects");
    expect(got.n).toBe(2);
    expect(got.rows.map((r) => r.project.id)).toEqual([p.id, other.id].sort());
    expect((await repo.listAllAudit(s.acme.id)).filter((e) => e.action === "export.downloaded")).toHaveLength(1);
  });

  it("cuts a trashed project too big for one answer into pieces that join back whole", async () => {
    const { p } = await trashWithFile();
    const pk = `T#${s.acme.id}#P#${p.id}`;
    const [row] = await repo.table.query(pk, "ITEM#");
    // About 8 MB of items in the one project, more than Lambda can send at once
    for (let i = 0; i < 100; i++) {
      const id = `big-${String(i).padStart(3, "0")}`;
      await repo.table.write([{ put: { ...row!, SK: `ITEM#${id}`, id, body: "x".repeat(80_000) }, guard: { create: true } }]);
    }
    const got: { projectId: string; project?: { id: string }; items: { id: string }[]; docs: unknown[] }[] = [];
    let cursor: string | undefined, answers = 0;
    do {
      const r = await call(PRIYA, "GET", `/t/${s.acme.id}/export/trash?part=pieces${cursor ? `&cursor=${cursor}` : ""}`);
      expect(r.status).toBe(200);
      expect(JSON.stringify(r.json).length).toBeLessThan(3 * 1024 * 1024);
      got.push(...r.json.projects);
      cursor = r.json.next;
      answers++;
    } while (cursor);
    expect(answers).toBeGreaterThan(2);
    const whole = (await call(PRIYA, "GET", `/t/${s.acme.id}/export/trash`)).json.projects[0];
    expect(got.filter((x) => x.project)).toHaveLength(1);
    expect(got.flatMap((x) => x.items)).toEqual(whole.items);
    expect(got.flatMap((x) => x.docs)).toEqual(whole.docs);
  });

  it("refuses a member who isn't an admin, and a part that doesn't exist", async () => {
    expect((await call(TOMAS, "GET", `/t/${s.acme.id}/export/history?part=comments`)).status).toBe(403);
    expect((await call(TOMAS, "GET", `/t/${s.acme.id}/export/trash?part=projects`)).status).toBe(403);
    expect((await call(PRIYA, "GET", `/t/${s.acme.id}/export/history?part=other`)).status).toBe(400);
  });
});
