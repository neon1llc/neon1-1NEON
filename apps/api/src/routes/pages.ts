// apps/api/src/routes/pages.ts - Pages: documents people write together, kept with the files. Each
// page is a Yjs document. A browser sends what it typed as a Yjs update with the state it has; the
// server merges it into the stored page and answers with whatever that browser hasn't seen yet. Edits
// made at the same moment merge, so nobody overwrites anyone, and no socket is needed: an open page
// syncs every couple of seconds. Organization pages live at /t/:tid/pages, a project's at
// /t/:tid/projects/:pid/pages.


import { actionOn, addPageWork, changeRecord, MAIN_PAGE, newId, pageCounts, pageQuotes, type Page } from "@1neon/domain";
import type { Context } from "hono";
import * as Y from "yjs";
import { z } from "zod";
import { actorId, body, fail, need, now, who, type Env } from "../lib/http.ts";
import type { App, Kit } from "../lib/kit.ts";
import { withAuthors } from "../lib/author-names.ts";
import { ConflictError, StoreBusyError, type WriteOp } from "../store/types.ts";


// Encoded state past this is refused (Page.state's limit, under DynamoDB's 400 KB row)
const MAX_STATE = 300_000;
// Someone counts as "here" this long after their last sync; their presence is rewritten at most this often
const HERE_MS = 12_000;
const RENEW_MS = 8_000;
// One history entry covers one person's writing for this long; then the next one starts
const ENTRY_MS = 30 * 60_000;
// A merge that loses a version race tries again this many times
const TRIES = 4;

// Base64 without Buffer, so the browser demo's copy of the API runs it too
const b64 = (s: string) => Uint8Array.from(atob(s), (ch) => ch.charCodeAt(0));
const enc = (u: Uint8Array) => {
  let s = "";
  for (let i = 0; i < u.length; i += 0x8000) s += String.fromCharCode(...u.subarray(i, i + 0x8000));
  return btoa(s);
};
const same = (a: Uint8Array, b: Uint8Array) => a.length === b.length && a.every((x, i) => x === b[i]);

// Inputs for syncing a page's shared edits, and its title
const Base64 = z.string().max(400_000).regex(/^[A-Za-z0-9+/]*={0,2}$/);
const Title = z.string().trim().min(1).max(120);
const SyncInput = z.object({
  // What this browser changed since its last sync, if anything
  update: Base64.optional(),
  // This browser's state vector, so the reply carries only what it lacks
  vector: Base64.optional(),
  // A plain copy of the page, sent with changes, for previews, search, and download
  text: z.string().max(40_000).optional(),
});


/** The page's words by block (paragraph, heading, or list entry), keyed by the block's own ID in the
 * shared document, so history never rests on what a browser says it changed. Typing in a line keeps
 * its ID; an empty line holds no words */
function blocksOf(doc: Y.Doc): Map<string, string> {
  const out = new Map<string, string>();
  const words = (n: unknown): string =>
    n instanceof Y.XmlText ? (n.toDelta() as { insert?: unknown }[]).map((d) => (typeof d.insert === "string" ? d.insert : "")).join("")
    // A chip for an item (itemRef) carries its title, a mention its label
    : n instanceof Y.XmlElement ? (n.getAttribute("title") ?? n.getAttribute("label") ?? "") + n.toArray().map(words).join("")
    : "";
  const walk = (n: unknown, mark: string) => {
    if (!(n instanceof Y.XmlElement)) return;
    if (n.nodeName === "paragraph" || n.nodeName === "heading" || n.nodeName === "codeBlock") {
      const id = n._item?.id;
      const line = words(n).trim();
      if (id) out.set(`${id.client}.${id.clock}`, line ? mark + line : "");
      return;
    }
    const checked: unknown = n.getAttribute("checked");
    const box = n.nodeName === "taskItem" ? (checked === true || checked === "true" ? "☑ " : "☐ ") : mark;
    for (const child of n.toArray()) walk(child, box);
  };
  for (const n of doc.getXmlFragment("page").toArray()) walk(n, "");
  return out;
}

// A project page's main page is "main" in every project, so its entries name the project too
const targetOf = (x: Page) => (x.projectId ? `${x.projectId}/${x.id}` : x.id);

/** A page without its content, for lists */
function meta(x: Page) {
  const { state: _s, text, seen: _p, log: _l, ...rest } = x;
  return { ...rest, preview: text.slice(0, 240) };
}

/** People who synced in the last few seconds, other than the one asking */
function here(x: Page, me: string) {
  const cut = Date.now() - HERE_MS;
  return Object.entries(x.seen).filter(([id, s]) => id !== me && Date.parse(s.at) > cut).map(([id, s]) => ({ id, name: s.name }));
}


// Page routes, for the organization's pages and a project's
export function pageRoutes(app: App, k: Kit) {
  const { repo, project } = k;

  /** "FLOW-1: " on a project page's entries, so they show in the project's updates */
  const prefix = async (c: Context<Env>) => (c.req.param("pid") ? `${(await project(c)).key}: ` : "");

  // Each route is registered for both scopes: the organization's pages and a project's
  const at = (rest = "") => [`/t/:tid/pages${rest}`, `/t/:tid/projects/:pid/pages${rest}`] as const;

  /** The project in the path (checked like any project route), or undefined for the organization */
  async function scopeOf(c: Context<Env>) {
    return c.req.param("pid") ? (await project(c)).id : undefined;
  }

  /** A page in the scope; the project's own page is made the first time it's asked for */
  async function pageOf(c: Context<Env>, pid: string | undefined): Promise<Page> {
    const tid = c.get("tenant").id;
    const pgid = c.req.param("pgid")!;
    const got = await repo.getPage(tid, pid, pgid);
    if (got) return got;
    if (pgid !== MAIN_PAGE || !pid) fail(404, "not_found", "That page doesn't exist or was deleted.");
    const ts = now();
    const fresh: Page = { tenantId: tid, projectId: pid, id: MAIN_PAGE, title: "Project page", state: "", text: "", seen: {}, version: 1, createdAt: ts, updatedAt: ts, updatedBy: actorId(c) };
    try {
      await repo.table.write([repo.pageOp(fresh, { create: true })]);
      return fresh;
    } catch (e) {
      // Two people opened it at once: the other one made it
      if (!(e instanceof ConflictError)) throw e;
      return (await repo.getPage(tid, pid, MAIN_PAGE))!;
    }
  }

  /** The page's saved copy in Files, if there is one: what the page and the Files row show each other */
  const fileOf = async (tid: string, pid: string | undefined, pgid: string) => {
    const f = (await repo.listDocs(tid, pid)).find((x) => x.pageId === pgid);
    return f ? { id: f.id, name: f.name, savedAt: f.updatedAt, state: f.state ?? (f.uploaded ? "ready" : "receiving") } : undefined;
  };

  // The scope's pages, newest first, without their content
  for (const path of at()) app.get(path, async (c) => {
    need(c, "read");
    const tid = c.get("tenant").id, pid = await scopeOf(c);
    const [list, docs] = await Promise.all([repo.listPages(tid, pid), repo.listDocs(tid, pid)]);
    return c.json(list.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).map((x) => ({ ...meta(x), saved: docs.some((d) => d.pageId === x.id) })));
  });

  // A new page
  for (const path of at()) app.post(path, async (c) => {
    need(c, "write");
    const pid = await scopeOf(c);
    const { title } = await body(c, z.object({ title: Title }));
    const u = who(c).user;
    const ts = now();
    const x: Page = { tenantId: c.get("tenant").id, projectId: pid, id: newId("pg"), title, state: "", text: "", seen: {}, version: 1, createdAt: ts, updatedAt: ts, updatedBy: u.id };
    await repo.table.write([repo.pageOp(x, { create: true }), repo.auditOp({ tenantId: x.tenantId, actorId: u.id, action: "page.created", target: x.id, summary: `${u.name || u.email} started the page "${title}"` })]);
    return c.json(meta(x), 201);
  });

  // One page in full: its content and who else has it open
  for (const path of at("/:pgid")) app.get(path, async (c) => {
    need(c, "read");
    const x = await pageOf(c, await scopeOf(c));
    return c.json({ ...meta(x), state: x.state, text: x.text, here: here(x, actorId(c)), file: await fileOf(x.tenantId, x.projectId, x.id) });
  });

  // Who changed it, what, and when, newest first
  for (const path of at("/:pgid/history")) app.get(path, async (c) => {
    need(c, "read");
    const x = await pageOf(c, await scopeOf(c));
    const targets = new Set([targetOf(x), ...(x.id === MAIN_PAGE ? [] : [x.id])]);
    const events = await repo.listChanges(x.tenantId, 40, (e) => e.action.startsWith("page."), targets);
    const doc = new Y.Doc();
    if (x.state) Y.applyUpdate(doc, b64(x.state));
    const now = blocksOf(doc);
    // Words are quoted here only, as the page reads today: what was taken off it, or a deleted page, shows none
    return c.json(await withAuthors(repo, x.tenantId, events.map(({ lines, details, ...e }) => ({ ...e, details: lines ? pageQuotes(lines, now) : details }))));
  });

  // Merge this browser's changes and return what it hasn't seen. Readers sync too (to see changes and
  // be seen) but can't change anything
  for (const path of at("/:pgid/sync")) app.post(path, async (c) => {
    need(c, "read");
    const pid = await scopeOf(c);
    const input = await body(c, SyncInput);
    if (input.update) need(c, "write");
    const u = who(c).user;
    for (let i = 0; i < TRIES; i++) {
      const x = await pageOf(c, pid);
      const doc = new Y.Doc();
      if (x.state) Y.applyUpdate(doc, b64(x.state));
      // The whole state, not its vector: a deletion doesn't move the vector on
      const before = input.update ? Y.encodeStateAsUpdate(doc) : undefined;
      try {
        if (input.update) Y.applyUpdate(doc, b64(input.update));
      } catch {
        fail(400, "invalid", "That change couldn't be read. Reload the page.");
      }
      const changed = before !== undefined && !same(before, Y.encodeStateAsUpdate(doc));
      let was = new Map<string, string>();
      if (changed) {
        const old = new Y.Doc();
        Y.applyUpdate(old, before!);
        was = blocksOf(old);
      }
      const ts = now();
      const mine = x.seen[u.id];
      const renew = !mine || Date.now() - Date.parse(mine.at) > RENEW_MS;
      let next = x;
      if (changed || renew) {
        const state = changed ? enc(Y.encodeStateAsUpdate(doc)) : x.state;
        if (state.length > MAX_STATE) fail(413, "too_large", "This page is full. Start a new page for the rest.");
        // Presence keeps only people seen recently, so the map stays small
        const cut = Date.now() - HERE_MS;
        const seen = Object.fromEntries(Object.entries(x.seen).filter(([, s]) => Date.parse(s.at) > cut));
        seen[u.id] = { name: (u.name || u.email).slice(0, 80), at: ts };
        next = { ...x, state, seen, version: x.version + 1, ...(changed ? { text: input.text || [...blocksOf(doc).values()].filter(Boolean).join("\n\n").slice(0, 40_000), updatedAt: ts, updatedBy: u.id } : {}) };
        // History: this person's open entry takes this save too, or a new one starts
        const entry: WriteOp[] = [];
        if (changed) {
          const open = Object.fromEntries(Object.entries(x.log ?? {}).filter(([, e]) => Date.parse(ts) - Date.parse(e.since) < ENTRY_MS));
          const mine = open[u.id];
          const work = addPageWork(mine ?? { added: [], changed: [], removed: 0 }, was, blocksOf(doc));
          const counts = pageCounts(work);
          delete open[u.id];
          // The entry moves to now; one that has nothing left in it goes
          if (mine && (mine.at !== ts || !counts.length)) entry.push(repo.auditDropOp(x.tenantId, mine.at, mine.id));
          const id = mine?.id ?? newId();
          if (counts.length) entry.push(repo.auditOp({ tenantId: x.tenantId, actorId: u.id, action: "page.edited", target: targetOf(x), ...changeRecord(`${await prefix(c)}edited the page "${x.title}"`, counts)!, lines: { added: work.added, changed: work.changed } }, ts, id));
          // Only the latest few writers' entries stay open, so the page's row stays small
          next.log = Object.fromEntries([...(counts.length ? [[u.id, { id, since: mine?.since ?? ts, at: ts, ...work }] as const] : []), ...Object.entries(open)].slice(0, 6));
        }
        try {
          await repo.table.write([repo.pageOp(next, { version: x.version }), ...entry]);
        } catch (e) {
          // Two writes in the same instant cancel a transaction without either being stale
          const busy = e instanceof StoreBusyError || (e as Error).name === "TransactionConflictException";
          if (!(e instanceof ConflictError) && !busy) throw e;
          // Someone else saved first: merge again on top of theirs
          if (i < TRIES - 1) {
            await new Promise((done) => setTimeout(done, Math.random() * 50 * (i + 1)));
            continue;
          }
          // Still busy is a 503, which a browser keeps retrying even after the page is left
          if (busy) throw e;
          fail(409, "busy", "Too many changes at once. Yours are kept and will be sent again.");
        }
      }
      let update: string;
      try {
        update = enc(Y.encodeStateAsUpdate(doc, input.vector ? b64(input.vector) : undefined));
      } catch {
        fail(400, "invalid", "This page's place couldn't be read. Reload the page.");
      }
      return c.json({ update, version: next.version, updatedAt: next.updatedAt, here: here(next, u.id) });
    }
    fail(409, "busy", "Too many changes at once. Yours are kept and will be sent again.");
  });

  // Rename
  for (const path of at("/:pgid")) app.patch(path, async (c) => {
    need(c, "write");
    const x = await pageOf(c, await scopeOf(c));
    const { title } = await body(c, z.object({ title: Title }));
    // `updatedBy` stays who last wrote in it: they may delete the page, and renaming it doesn't make it yours
    const next = { ...x, title, version: x.version + 1, updatedAt: now() };
    // The page's file in Files keeps the page's name, so the two never drift apart
    const f = (await repo.listDocs(x.tenantId, x.projectId)).find((d) => d.pageId === x.id);
    const name = `${title.replace(/[^\w .-]+/g, "").trim() || "Page"}.md`;
    const entry = title === x.title ? [] : [repo.auditOp({ tenantId: x.tenantId, actorId: actorId(c), action: "page.renamed", target: targetOf(x), summary: `${await prefix(c)}renamed the page "${x.title}" → "${title}"`.slice(0, 300) })];
    await repo.table.write([repo.pageOp(next, { version: x.version }), ...(f && f.name !== name ? [repo.docOp({ ...f, name, version: f.version + 1, updatedAt: now() }, { version: f.version })] : []), ...entry]);
    return c.json(meta(next));
  });

  // Delete a page: the last person who wrote in it, or someone who may delete.
  // The project's own page stays with the project
  for (const path of at("/:pgid")) app.delete(path, async (c) => {
    const x = await pageOf(c, await scopeOf(c));
    if (x.id === MAIN_PAGE) fail(409, "kept", "The project's page stays with the project.");
    need(c, actionOn(actorId(c), x.updatedBy, "delete", "write"));
    const u = who(c).user;
    // Its file in Files stays, as an ordinary file: nothing is deleted with the page
    const f = (await repo.listDocs(x.tenantId, x.projectId)).find((d) => d.pageId === x.id);
    await repo.table.write([
      { delete: { PK: `T#${x.tenantId}#P#${x.projectId ?? "_"}`, SK: `PAGE#${x.id}` }, guard: { version: x.version } },
      ...(f ? [repo.docOp({ ...f, pageId: undefined, version: f.version + 1, updatedAt: now() }, { version: f.version })] : []),
      repo.auditOp({ tenantId: x.tenantId, actorId: u.id, action: "page.deleted", target: x.id, summary: `${u.name || u.email} deleted the page "${x.title}"` }),
    ]);
    return c.json({ ok: true });
  });
}
