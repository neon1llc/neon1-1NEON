// apps/api/src/routes/export.ts - Reads for the admin's "Download everything" export only, so it can
// hold everything the organization has: Trash (which every other route treats as gone) and its files,
// and the full history (every comment, the chat, and the whole audit trail where Activity shows the latest).
// Read only, admins only.


import { chatVisibleTo, neon1Only, noticeSummary } from "@1neon/domain";
import type { Context } from "hono";
import { byRank, fail, need, who, type Env } from "../lib/http.ts";
import { eventOnItem, shownToClient } from "../lib/unseen.ts";
import type { App, Kit } from "../lib/kit.ts";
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

  // Every trashed project with its items, files, and pages' plain copies, as the project read gives a live one. Admins only:
  // the same check as Settings, so it also needs a confirmed (strong) sign-in
  app.get("/t/:tid/export/trash", async (c) => {
    need(c, "manage_settings");
    const t = c.get("tenant");
    const operator = who(c).actor.operator;
    const projects = await Promise.all((await repo.listTrashedProjects(t.id)).map(async (project) => {
      const [items, docs, labels, relations, deliverables, parts] = await Promise.all([repo.listItems(t.id, project.id), repo.listDocs(t.id, project.id), repo.listLabels(t.id, project.id), repo.listRelations(t.id, project.id), repo.listDeliverables(t.id, project.id), repo.listParts(t.id, project.id)]);
      const pages = (await repo.listPages(t.id, project.id)).map(({ id, title, text, updatedAt }) => ({ id, title, text, updatedAt }));
      // Invoice drafts are neon1's working copies, hidden from clients here as on a live project
      const shown = operator ? items : items.filter((i) => !(i.kind === "invoice" && i.status === "draft"));
      return { project, items: shown.sort(byRank), docs, labels, relations, deliverables, parts, pages };
    }));
    return c.json({ projects });
  });

  // Every comment on every item (live and trashed projects), the chat, and the whole audit trail, oldest first
  app.get("/t/:tid/export/history", async (c) => {
    need(c, "manage_settings");
    const t = c.get("tenant");
    const { user, actor: { operator } } = who(c);
    const all = [...(await repo.listProjects(t.id)), ...(await repo.listTrashedProjects(t.id))];
    // Comments and views of an invoice from before the client could see it stay with neon1, like the draft itself
    const forClient = <T>(rows: T[], of: Parameters<typeof shownToClient<T>>[3]) => (operator ? rows : shownToClient(repo, t.id, rows, of));
    const [comments, audit, access, chat] = await Promise.all([
      Promise.all(all.map((p) => repo.listProjectComments(t.id, p.id))).then((x) => forClient(x.flat().sort((a, b) => a.at.localeCompare(b.at)), (m) => ({ id: m.itemId, at: m.at }))),
      repo.listAllAudit(t.id).then(async (x) => (operator ? x : (await forClient(x.filter((e) => !neon1Only(e.action)), eventOnItem)).map((e) => ({ ...e, summary: noticeSummary(e.summary, false) })))),
      repo.listAllAccess(t.id).then((x) => forClient(x, eventOnItem)),
      // As the chat shows it to this admin: another person's private messages, reports, and earlier versions stay out
      repo.listAllChat(t.id).then((x) => x.filter((m) => chatVisibleTo(m, user.id, operator)).map((m) => (operator ? m : { ...m, history: undefined, flags: undefined, reports: undefined }))),
    ]);
    return c.json({ comments, audit, access, chat });
  });

  // A file in a trashed project: the same signed link and malware checks as any download
  app.get("/t/:tid/export/trash/:pid/docs/:did/download", async (c) => {
    need(c, "manage_settings");
    const p = await trashed(c);
    const x = await repo.getDoc(p.tenantId, p.id, c.req.param("did")!);
    if (!x) fail(404, "not_found", "That file no longer exists.");
    return c.json(await downloadLink(k, x));
  });
}
