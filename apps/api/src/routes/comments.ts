// apps/api/src/routes/comments.ts - Comments and history on one item: read with its audit trail,
// add (with its audit event in the same transaction), and remove.


import { actionOn, hideMethod, neon1Only, newId, saidOnDraft, type Project, unshared } from "@1neon/domain";
import type { Context } from "hono";
import { z } from "zod";
import { actorId, body, fail, need, now, who, type Env } from "../lib/http.ts";
import type { App, Kit } from "../lib/kit.ts";
import { asClient } from "../lib/viewer.ts";
import { recordView } from "../lib/read-access.ts";
import { withAuthors } from "../lib/author-names.ts";
import { Named, once } from "../lib/once.ts";


// Item comment routes: list, add and delete
export function commentRoutes(app: App, k: Kit) {
  const { repo, project } = k;

  /** Invoice drafts and their discussions are visible only to neon1. */
  async function visibleItem(c: Context<Env>, p: Project) {
    const item = await repo.getItem(p.tenantId, p.id, c.req.param("iid")!);
    if (!item || (unshared(item) && !who(c).actor.operator)) fail(404, "not_found", "That item no longer exists.");
    return item;
  }

  // Comments and history on one item. Anyone who can comment may add one; authors and admins remove them
  app.get("/t/:tid/projects/:pid/items/:iid/comments", async (c) => {
    need(c, "read");
    const p = await project(c);
    const iid = c.req.param("iid")!;
    const item = await visibleItem(c, p);
    const [all, items] = await Promise.all([repo.listComments(p.tenantId, p.id, iid), repo.listItems(p.tenantId, p.id)]);
    const comments = who(c).actor.operator ? all : all.filter((x) => !saidOnDraft(item, x.at));
    // An option's history includes its decisions (approved, changed) as well as its own edits
    const related = new Set([iid, ...items.filter((i) => i.kind === "decision" && i.fields.optionId === iid).map((i) => i.id)]);
    const history = await repo.listChanges(p.tenantId, 40, (e) =>
      !e.to && (who(c).actor.operator || !neon1Only(e.action)), related);
    const response = c.json({ comments, history: await withAuthors(repo, p.tenantId, who(c).actor.operator || c.get("access") === "admin" ? history : history.map((e) => ({ ...e, summary: hideMethod(e.summary) }))) });
    await recordView(c, repo, item.kind === "invoice" ? "invoice.opened" : "item.viewed", item.id);
    return response;
  });

  app.post("/t/:tid/projects/:pid/items/:iid/comments", async (c) => {
    need(c, "comment");
    const p = await project(c);
    const item = await visibleItem(c, p);
    const { body: text } = await body(c, z.object({ body: z.string().trim().min(1).max(4000) }));
    const u = who(c).user;
    const { requestId } = await body(c, Named);
    const made = await once(repo, p.tenantId, u.id, requestId, async (id) => (await repo.listComments(p.tenantId, p.id, item.id)).find((x) => x.id === id), async (claim) => {
    const comment = { tenantId: p.tenantId, projectId: p.id, itemId: item.id, id: newId("c"), at: now(), authorId: u.id, authorName: u.name || u.email, body: text, neon1: unshared(item) };
    // The comment and its audit event land in one transaction
    // On an unissued invoice or unshared option the event is neon1's alone, like the draft itself
    const action = unshared(item) ? "comment.drafted" : "comment.created";
    await repo.table.write([repo.commentOp(comment), repo.auditOp({ tenantId: p.tenantId, actorId: u.id, action, target: item.id, summary: `${p.key}: ${u.name || u.email} commented on "${item.title}"` }, comment.at), ...claim(comment.id)]);
      return comment;
    });
    return c.json(made, 201);
  });

  app.delete("/t/:tid/projects/:pid/items/:iid/comments/:cid", async (c) => {
    const p = await project(c);
    const item = await visibleItem(c, p);
    // DELETE runs outside the read filter. An admin may moderate only comments they can see
    const comments = () => repo.listComments(p.tenantId, p.id, item.id);
    const list = await (who(c).actor.operator ? comments() : asClient(actorId(c), k.cfg.operatorEmails, comments));
    const cm = list.find((x) => x.id === c.req.param("cid"));
    if (!cm) fail(404, "not_found", "That comment no longer exists.");
    need(c, actionOn(actorId(c), cm.authorId, "delete", "read"));
    await repo.deleteComment(cm);
    return c.json({ ok: true });
  });
}
