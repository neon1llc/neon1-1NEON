// apps/api/src/routes/export.ts - Reads for the admin's "Download everything" export only, so it can
// hold everything the organization has: Trash (which every other route treats as gone) and its files,
// and the full history (every comment, the chat, and the whole audit trail where Activity shows the latest).
// Changes nothing, admins only. Each download is on the audit trail. With ?part= an answer is one page of that
// part (lib/export-pages.ts); without it, the whole, as pages loaded before paging still ask.


import { chatShown, chatVisibleTo, noticeSummary, type AuditEvent, type ChatMessage, type Project } from "@1neon/domain";
import type { Context } from "hono";
import { byRank, fail, need, who, type Env } from "../lib/http.ts";
import { page, pieces, type Segment } from "../lib/export-pages.ts";
import type { App, Kit } from "../lib/kit.ts";
import { recordExport, recordFile } from "../lib/read-access.ts";
import { downloadLink } from "./docs.ts";


// Export routes for history and trashed projects
export function exportRoutes(app: App, k: Kit) {
  const { repo } = k;

  /** The trashed project in :pid; a live project (or none) isn't on these routes */
  async function trashed(c: Context<Env>) {
    const p = await repo.getProject(c.get("tenant").id, c.req.param("pid")!);
    if (!p || !p.deletedAt) fail(404, "not_found", "That project isn't in Trash.");
    return p;
  }

  /** One trashed project with all it holds, as the project read gives a live one */
  async function whole(tid: string, project: Project) {
    const [items, docs, labels, relations, deliverables, parts] = await Promise.all([repo.listItems(tid, project.id), repo.listDocs(tid, project.id), repo.listLabels(tid, project.id), repo.listRelations(tid, project.id), repo.listDeliverables(tid, project.id), repo.listParts(tid, project.id)]);
    const pages = (await repo.listPages(tid, project.id)).map(({ id, title, text, updatedAt }) => ({ id, title, text, updatedAt }));
    // Invoice drafts are neon1's working copies, hidden from clients here as on a live project
    return { project, items: items.sort(byRank), docs, labels, relations, deliverables, parts, pages };
  }

  const byId = <T extends { id: string }>(list: T[]) => list.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

  // Every trashed project with its items, files, and pages' plain copies. Admins only:
  // the same check as Settings, so it also needs a confirmed (strong) sign-in
  app.get("/t/:tid/export/trash", async (c) => {
    need(c, "manage_settings");
    const t = c.get("tenant");
    const part = c.req.query("part");
    if (part === undefined) {
      const projects = await Promise.all((await repo.listTrashedProjects(t.id)).map((p) => whole(t.id, p)));
      await recordExport(c, repo);
      return c.json({ projects });
    }
    // "projects" sends each project whole, as pages loaded before "pieces" still ask; "pieces" cuts a big one up
    if (part !== "projects" && part !== "pieces") fail(400, "bad_request", "That part of the download doesn't exist.");
    const rowsOf = async (p: Project, after?: string) => {
      if (part === "projects") return [{ sk: p.id, value: await whole(t.id, p) }];
      const { project, ...lists } = await whole(t.id, p);
      // The sort key is the piece's place, padded so that places compare as text
      return pieces({ projectId: p.id }, { project }, lists).map((value, i) => ({ sk: String(i).padStart(6, "0"), value })).filter((r) => after === undefined || r.sk > after);
    };
    const segments: Segment[] = byId(await repo.listTrashedProjects(t.id)).map((p) => ({ id: p.id, prefix: "", read: async (after) => ({ rows: await rowsOf(p, after) }) }));
    const { rows, next } = await page(t.id, part, segments, c.req.query("cursor"), 50);
    // Every page, since nothing shows a first one was asked for; the trail still keeps one record a download
    await recordExport(c, repo);
    return c.json({ part, projects: rows, next });
  });

  // Every comment on every item (live and trashed projects), the chat, and the whole audit trail, oldest first
  app.get("/t/:tid/export/history", async (c) => {
    need(c, "manage_settings");
    const t = c.get("tenant");
    const { user, actor: { operator } } = who(c);
    const projects = async () => [...(await repo.listProjects(t.id)), ...(await repo.listTrashedProjects(t.id))];
    // What each reader gets of an entry and of a message, whole or a page at a time
    const told = (e: AuditEvent) => (operator ? e : { ...e, summary: noticeSummary(e.summary, false) });
    // As the chat shows it to this admin: another person's private messages, reports, and earlier versions stay out
    const shown = (m: ChatMessage) => (chatVisibleTo(m, user.id, operator) ? chatShown(m, operator) : undefined);
    const part = c.req.query("part");
    if (part === undefined) {
      const all = await projects();
      const [comments, audit, access, chat] = await Promise.all([
        Promise.all(all.map((p) => repo.listProjectComments(t.id, p.id))).then((x) => x.flat().sort((a, b) => a.at.localeCompare(b.at))),
        Promise.all([repo.listAllAudit(t.id), repo.listRefusals(t.id)]).then((x) => x.flat().sort((a, b) => a.at.localeCompare(b.at)).map(told)),
        repo.listAllAccess(t.id),
        repo.listAllChat(t.id).then((x) => x.flatMap((m) => shown(m) ?? [])),
      ]);
      await recordExport(c, repo);
      return c.json({ comments, audit, access, chat });
    }
    // A page's rows, each put as this reader gets it
    const as = <T,>(read: (after?: string) => Promise<{ rows: { sk: string; value?: T }[]; next?: string }>, put: (x: T) => unknown) => async (after?: string) => {
      const got = await read(after);
      return { ...got, rows: got.rows.map((r) => ({ sk: r.sk, value: r.value === undefined ? undefined : put(r.value) })) };
    };
    let segments: Segment[];
    if (part === "comments") segments = byId(await projects()).map((p) => ({ id: p.id, prefix: "COMMENT#", read: (after) => repo.pageProjectComments(t.id, p.id, after) }));
    else if (part === "audit") segments = [
      { id: "1", prefix: "", read: as((after) => repo.pageAudit(t.id, after), told) },
      { id: "2", prefix: "", read: as((after) => repo.pageRefusals(t.id, after), told) },
    ];
    else if (part === "access") segments = [{ id: "1", prefix: "", read: (after) => repo.pageAccess(t.id, after) }];
    else if (part === "chat") segments = [{ id: "1", prefix: "MSG#", read: as((after) => repo.pageChat(t.id, after), shown) }];
    else fail(400, "bad_request", "That part of the download doesn't exist.");
    const { rows, next } = await page(t.id, part, segments, c.req.query("cursor"), 4000);
    await recordExport(c, repo);
    return c.json({ part, rows, next });
  });

  // A file in a trashed project: the same signed link and malware checks as any download
  app.get("/t/:tid/export/trash/:pid/docs/:did/download", async (c) => {
    need(c, "manage_settings");
    const p = await trashed(c);
    const x = await repo.getDoc(p.tenantId, p.id, c.req.param("did")!);
    if (!x) fail(404, "not_found", "That file no longer exists.");
    const link = await downloadLink(k, x);
    await recordFile(c, repo, x, link.inline, true);
    return c.json(link);
  });
}
