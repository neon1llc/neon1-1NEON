// apps/api/src/routes/docs.ts - Documents: general and project files, uploaded through signed links,
// scanned before download, and the in-memory file links local dev uses instead of S3.


import { actionOn, CreateDocInput, DocumentRecord, duesOn, figuresOn, firstDueOn, InvoiceFields, invoiceState, invoiceTotal, MoveDocInput, fileState, newId, revisions, todayIn, VIEWABLE, type FileProblem } from "@1neon/domain";
import { ConflictError } from "../store/types.ts";
import type { Context } from "hono";
import { settling } from "../charges.ts";
import { settleFile, storedKeys, unwatchOp, watchOp } from "../files.ts";
import { actorId, body, fail, need, now, type Env } from "../lib/http.ts";
import type { App, Kit } from "../lib/kit.ts";
import { recordFile } from "../lib/read-access.ts";
import { fileQuota } from "../lib/guards.ts";
import { MemoryStorage } from "../local.ts";
import { keys } from "../store/repo.ts";


// Why a failed file can't be downloaded, in words; the codes are defined in the domain model
const FILE_PROBLEM: Record<FileProblem, string> = {
  missing: "The file never arrived in storage. Upload it again.",
  size_mismatch: "The stored file isn't the size that was sent. Upload it again.",
  scan_failed: "The malware scan couldn't finish on this file. Upload it again, or send it another way.",
  scan_unsupported: "The malware scan can't read this kind of file (often a password-protected archive). Send it another way.",
  timeout: "The malware scan took too long on this file. Upload it again.",
};


/**
 * The one way to a file's bytes: a signed link, only once the file is ready and its malware scan is
 * clean (or "skipped", which only an environment without scanning writes). Anything else gets a check now, then a plain refusal (410 for good, 409 for "not yet"). The
 * normal download and the admin's Trash export both come through here, so neither can skip the scan
 */
export async function downloadLink(k: Pick<Kit, "d" | "repo">, x: DocumentRecord, view = false) {
  const { d, repo } = k;
  const cur = await settleFile({ repo, storage: d.storage }, x);
  const state = fileState(cur);
  if (state === "rejected") fail(410, "infected", "This file was flagged by the malware scan and can't be downloaded.");
  if (state === "failed") fail(410, "file_failed", FILE_PROBLEM[cur.problem ?? "missing"]);
  if (state !== "ready" || (cur.scan !== "clean" && cur.scan !== "skipped")) fail(409, "scanning", "This file is still being checked. Try again in a minute.");
  // `view` opens a viewable file in the browser; other types (and every plain request) download
  const inline = view && VIEWABLE.has(cur.contentType) ? cur.contentType : undefined;
  return { url: await d.storage.getUrl(cur.key, cur.name, inline), inline: Boolean(inline) };
}


/** Local dev only, registered ahead of the CSRF check: the in-memory store's upload and download links */
export function devFileRoutes(app: App, k: Kit) {
  const { d, cfg } = k;
  const mem = d.storage instanceof MemoryStorage ? d.storage : undefined;
  if (mem && cfg.devAuth) {
    app.put("/dev-files/:key", async (c) => {
      mem.files.set(c.req.param("key"), { type: c.req.header("content-type") ?? "application/octet-stream", bytes: new Uint8Array(await c.req.arrayBuffer()) });
      return c.body(null, 200);
    });
    app.get("/dev-files/:key", (c) => {
      const f = mem.files.get(c.req.param("key"));
      return f ? new Response(new Uint8Array(f.bytes), { headers: { "content-type": f.type } }) : c.notFound();
    });
  }
}


// Document routes: list, upload, download, change and delete
export function docRoutes(app: App, k: Kit) {
  const { d, repo, allDocs } = k;

  // --- Documents: organization-level files, project-level files, and files filed by layer -------------

  // Where a file's bytes live: the organization's folder, then the project (or "_"), then the record
  const docKey = (x: DocumentRecord, rev?: string) => `t/${x.tenantId}/${x.projectId ?? "_"}/${x.id}/${rev ? `${rev}/` : ""}${x.name.replace(/[^\w.\- ]+/g, "_")}`;

  /** The record named by :did, in the project given as ?p= (none for general files); a trashed project's files are gone
   * too. To `change` it, its project must not be archived: an archived project's files stay as they were */
  async function doc(c: Context<Env>, change = false) {
    const tid = c.get("tenant").id, pid = c.req.query("p") || undefined;
    const [x, p] = await Promise.all([repo.getDoc(tid, pid, c.req.param("did")!), pid ? repo.getProject(tid, pid) : undefined]);
    if (!x || (pid && (!p || p.deletedAt))) fail(404, "not_found", "That file no longer exists.");
    if (change && p?.archived) fail(409, "archived", "This project is archived. Unarchive it to move or remove its files.");
    return x;
  }

  app.get("/t/:tid/docs", async (c) => {
    need(c, "read");
    const t = c.get("tenant");
    const projects = (await repo.listProjects(t.id)).filter((p) => !p.deletedAt);
    // Files → Proposals: every issued revision, with the option decided on it (the frozen copy stays
    // with the project; this is the index)
    const listed = await Promise.all(projects.map(async (p) => ({ p, items: await repo.listItems(t.id, p.id) })));
    // Files → Invoices: every issued bill in one place. Drafts are neon1's working copies, so they stay with the project
    const today = todayIn(t.timeZone);
    const invoices = listed.flatMap(({ p, items }) => items.filter((i) => i.kind === "invoice" && i.status !== "draft").map((i) => {
      const f = InvoiceFields.parse(i.fields);
      const { held, balance } = figuresOn(i, items), [, later, ...stillLater] = duesOn(i, items);
      return { id: i.id, projectId: p.id, key: p.key, number: f.number ?? "Invoice", state: invoiceState(i, items, today), cents: invoiceTotal(f), held, balance, issuedAt: f.issuedAt ?? i.createdAt, dueDate: firstDueOn(i, items), ...(later ? { later: { cents: later.cents, due: later.due ?? "" } } : {}), ...(stillLater.length ? { stillLater: stillLater.map((x) => ({ cents: x.cents, due: x.due ?? "" })) } : {}) };
    })).sort((a, b) => b.issuedAt.localeCompare(a.issuedAt));
    const proposals = listed.map(({ p, items }) => {
      return revisions(items).map((r) => ({
        id: r.id, projectId: p.id, key: p.key, title: r.title, number: r.p.number, rev: r.p.rev, status: r.status, issuedAt: r.p.issuedAt, issuerName: r.p.issuerName, note: r.p.note, checkBy: r.p.checkBy,
        decided: items.filter((i) => i.kind === "decision" && i.fields.proposalId === r.id).map((i) => String(i.fields.code ?? "")),
      }));
    }).flat().sort((a, b) => b.issuedAt.localeCompare(a.issuedAt));
    return c.json({ docs: await allDocs(t.id, projects.map((p) => p.id)), projects: projects.map((p) => ({ id: p.id, key: p.key, name: p.name, archived: Boolean(p.archived) })), proposals, invoices });
  });

  // Start an upload. Anyone who can comment may upload, so clients can send the files that are needed
  app.post("/t/:tid/docs", async (c) => {
    need(c, "comment");
    const t = c.get("tenant");
    const input = await body(c, CreateDocInput);
    // A prospect adds only documents and pictures, within a count and size (lib/guards.ts). A page saved again
    // replaces its own file, so that one isn't counted twice
    const saved = input.pageId ? (await repo.listDocs(t.id, input.projectId)).find((x) => x.pageId === input.pageId) : undefined;
    const quota = await fileQuota(k, c, input, saved?.id);
    if (input.projectId) {
      const p = await repo.getProject(t.id, input.projectId);
      if (!p || p.deletedAt) fail(404, "not_found", "That project doesn't exist.");
      if (p.archived) fail(409, "archived", "This project is archived. Unarchive it to add files.");
    }
    if (input.itemId) {
      const item = input.projectId ? await repo.getItem(t.id, input.projectId, input.itemId) : undefined;
      // A file answers a "file needed" item, is a purchase's receipt, or is a markup of a proposal revision
      if (!item || !["file_request", "purchase", "proposal"].includes(item.kind)) fail(400, "invalid", "Files can only answer a \"file needed\" item, a purchase, or a proposal in the same project.");
    }
    const ts = now();
    // A page's file: made once, then replaced in place (same record, new bytes, a new key until the new copy is ready)
    if (input.pageId) {
      need(c, "write");
      if (input.itemId) fail(400, "invalid", "A page's file can't answer an item.");
      if (!(await repo.getPage(t.id, input.projectId, input.pageId))) fail(404, "not_found", "That page doesn't exist or was deleted.");
      for (let tries = 0; tries < 3; tries++) {
        const have = (await repo.listDocs(t.id, input.projectId)).find((x) => x.pageId === input.pageId);
        const rev = newId("r");
        if (have) {
          const last = fileState(have) === "ready" ? have.key : have.replaces;
          const next = DocumentRecord.parse({ ...have, name: input.name, contentType: input.contentType, size: input.size, key: "", scan: "pending", uploaded: false, state: "receiving", problem: undefined, replaces: last, dropped: have.key !== last ? [...(have.dropped ?? []), have.key].slice(-20) : have.dropped, version: have.version + 1, createdAt: ts, updatedAt: ts, updatedBy: actorId(c) });
          next.key = docKey(next, rev);
          try {
            await repo.table.write([repo.docOp(next, { version: have.version }), watchOp(next), ...quota]);
          } catch (e) {
            if (e instanceof ConflictError) continue;
            throw e;
          }
          // A copy that never became ready is done with now; the ready one waits for this one
          if (have.key !== last) await d.storage.remove(have.key).catch((e) => console.error(JSON.stringify({ level: "error", message: "replaced upload not removed", file: have.id, error: (e as Error).name })));
          return c.json({ doc: next, upload: await d.storage.putUrl(next.key, next.contentType, next.size), updated: true }, 201);
        }
        // The first save: a record named by the page, so two saves at once make one file
        const x = DocumentRecord.parse({ ...input, projectId: input.projectId, layer: input.projectId ? input.layer : undefined, tenantId: t.id, id: `pf-${input.pageId}`.slice(0, 64), key: "", scan: "pending", uploaded: false, version: 1, createdAt: ts, updatedAt: ts, updatedBy: actorId(c) });
        x.key = docKey(x, rev);
        x.state = "receiving";
        try {
          await repo.table.write([repo.docOp(x, { create: true }), watchOp(x), ...quota]);
        } catch (e) {
          if (e instanceof ConflictError) continue;
          throw e;
        }
        return c.json({ doc: x, upload: await d.storage.putUrl(x.key, x.contentType, x.size), updated: false }, 201);
      }
      fail(409, "busy", "That page was being saved at the same moment. Try again.");
    }
    // Organization-level files take no layer
    if (!input.projectId) delete input.layer;
    const x = DocumentRecord.parse({ ...input, tenantId: t.id, id: newId("d"), key: "", scan: "pending", uploaded: false, version: 1, createdAt: ts, updatedAt: ts, updatedBy: actorId(c) });
    x.key = docKey(x);
    x.state = "receiving";
    // The watch row lets the sweep finish this file even if the browser never reports back
    await repo.table.write([repo.docOp(x, { create: true }), watchOp(x), ...quota]);
    return c.json({ doc: x, upload: await d.storage.putUrl(x.key, x.contentType, x.size) }, 201);
  });

  // The browser finished sending the bytes. The file becomes ready once the scan passes and the size
  // matches, now or on a later sweep; until then it shows as checking. Calling again is harmless
  app.post("/t/:tid/docs/:did/done", async (c) => {
    need(c, "comment");
    const x = await doc(c);
    return c.json(await settleFile({ repo, storage: d.storage }, x, { confirmed: true }));
  });

  // A download link, once the malware scan has passed
  app.get("/t/:tid/docs/:did/download", async (c) => {
    need(c, "read");
    const x = await doc(c);
    const link = await downloadLink(k, x, c.req.query("view") === "1");
    // A record of who opened which file, so an exposure can be bounded; it notifies nobody unless they chose sign-ins
    await recordFile(c, repo, x, link.inline);
    return c.json(link);
  });

  // Move a ready file between levels (organization, project, or a layer of a project). The bytes stay
  // where they are; only the record moves, in one transaction, so nothing is copied or lost. The
  // uploader and editors may move it; a file answering a "file needed" item stays with its project
  app.patch("/t/:tid/docs/:did", async (c) => {
    const x = await doc(c, true);
    need(c, actionOn(actorId(c), x.updatedBy, "write"));
    const to = await body(c, MoveDocInput);
    if (fileState(x) !== "ready") fail(409, "not_ready", "Wait until the file has been checked before moving it.");
    const projectId = to.projectId ?? undefined;
    const layer = projectId ? to.layer ?? undefined : undefined;
    if (x.itemId && projectId !== x.projectId) fail(409, "answers_item", "This file answers a request in its project. Move it to another layer there, or delete it.");
    if (projectId) {
      const p = await repo.getProject(x.tenantId, projectId);
      if (!p || p.deletedAt) fail(404, "not_found", "That project doesn't exist.");
      if (p.archived && projectId !== x.projectId) fail(409, "archived", "This project is archived. Unarchive it to add files.");
    }
    if (projectId === x.projectId && layer === x.layer) return c.json(x);
    // Changing project changes the record's key: drop the old one and write the new one together
    const moved = projectId !== x.projectId;
    // A page's file that is moved becomes an ordinary file, under an ordinary ID: the page's own ID stays free for
    // the fresh one the page makes where it was, here or wherever a page of the same name saves later
    const next = DocumentRecord.parse({ ...x, id: moved && x.pageId ? newId("d") : x.id, projectId, layer, pageId: moved ? undefined : x.pageId, version: x.version + 1, updatedAt: now() });
    await repo.table.write([
      ...(moved ? [{ delete: keys.doc(x.tenantId, x.projectId, x.id) }] : []),
      repo.docOp(next, moved ? { create: true } : { version: x.version }),
      repo.auditOp({ tenantId: x.tenantId, actorId: actorId(c), action: "doc.moved", target: x.id, summary: `Moved "${x.name}"` }),
    ]);
    return c.json(next);
  });

  // Remove a file: the person who uploaded it, or an admin
  app.delete("/t/:tid/docs/:did", async (c) => {
    // One replaced or settled at the same moment is read again, so no copy outlives the record
    await settling(async () => {
      const x = await doc(c, true);
      need(c, actionOn(actorId(c), x.updatedBy, "delete"));
      for (const key of storedKeys(x)) await d.storage.remove(key);
      // One transaction: the record, its sweep watch, and the audit event
      await repo.table.write([{ delete: keys.doc(x.tenantId, x.projectId, x.id), guard: { version: x.version } }, unwatchOp(x), repo.auditOp({ tenantId: x.tenantId, actorId: actorId(c), action: "doc.deleted", target: x.id, summary: `Removed "${x.name}"` })]);
    });
    return c.json({ ok: true });
  });
}
