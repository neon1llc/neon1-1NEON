// apps/api/src/risk-gaps.test.ts - Routes that had no test of their own, ranked by what a mistake there would cost:
// another organization's records (calendar events, saved views), money (invoices and Checkout), neon1's own tools
// (chat moderation, the archive), and who may take back what someone else wrote (comments, project messages).
// The router-wide matrix (authorization-matrix.test.ts) checks these signed out and with guessed ids; these use real
// records. Prior art: OWASP API Security Top 10 (API1 broken object level authorization, API5 broken function level
// authorization) and OWASP ASVS 4.0 V4.1 and V4.2 (access control by role and by object).

import { newId, type Member, type User } from "@1neon/domain";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { MemoryPayments } from "./payments.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const OP = "pradeep@neon1.tech";
const SIGN = { typedName: "Priya Raman", consent: true };
// Ridgeview's own admin, joined, so a refusal below is about the organization and not about a pending invite
const RIDGE = "sam@ridgeviewauto.example";

let app: ReturnType<typeof createApp>;
let repo: Repo;
let payments: MemoryPayments;
let s: Awaited<ReturnType<typeof seed>>;

beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  payments = new MemoryPayments();
  app = createApp({
    cfg: { env: "local", publicUrl: "https://neon1.tech", operatorEmails: [OP], devAuth: true },
    repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage(), payments,
  });
  const at = new Date().toISOString();
  const sam: User = { id: newId("u"), email: RIDGE, name: "Sam Ortiz", title: "Owner", phone: "", operator: false, strongAuth: true, theme: "providence", menu: "default", version: 1, createdAt: at, updatedAt: at, updatedBy: "test" };
  await repo.createUser(sam);
  const m: Member = { tenantId: s.harbor.id, userId: sam.id, email: sam.email, name: sam.name, title: sam.title, access: "admin", status: "joined", invitedBy: s.pradeep.id, invitedAt: at, joinedAt: at, lastSeenAt: at, version: 1, createdAt: at, updatedAt: at, updatedBy: "test" };
  await repo.saveMember(m, { create: true });
});

/** Call the API as `as` and parse the JSON reply */
async function call(as: string, method: string, path: string, body?: unknown) {
  const r = await app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  return { status: r.status, json: text ? JSON.parse(text) : undefined };
}

/** A Harborline project by key, and its API path */
async function project(key: string) {
  const p = (await repo.listProjects(s.acme.id)).find((x) => x.key === key)!;
  return { p, path: `/t/${p.tenantId}/projects/${p.id}` };
}

/** Option B on FLOW-1 approved and its deposit invoice issued: an open invoice Harborline owes */
async function issuedInvoice() {
  const { p, path } = await project("FLOW-1");
  const b = (await repo.listItems(p.tenantId, p.id)).find((i) => i.kind === "option" && i.title.startsWith("B."))!;
  expect((await call(s.raj.email, "POST", `${path}/items/${b.id}/approve`, { version: b.version, signature: SIGN })).status).toBe(201);
  const draft = (await repo.listItems(p.tenantId, p.id)).find((i) => i.kind === "invoice")!;
  const issued = await call(OP, "POST", `${path}/invoices/${draft.id}/issue`, { version: draft.version });
  expect(issued.status).toBe(200);
  return { inv: issued.json, path, p };
}


describe("an invoice", () => {
  it("is neon1's to change, void, or mark paid by hand, and only its own organization opens Checkout for it", async () => {
    const { inv, path, p } = await issuedInvoice();
    // Harborline's own admin reads and pays it, but can't change its record
    for (const [method, sub, body] of [
      ["PATCH", "", { version: inv.version, note: "Discounted" }],
      ["POST", "/void", { version: inv.version, reason: "We changed our minds" }],
      ["POST", "/payments", { amountCents: 100, method: "check", receivedAt: new Date().toISOString().slice(0, 10) }],
    ] as const) {
      const r = await call(s.raj.email, method, `${path}/invoices/${inv.id}${sub}`, body);
      expect([sub, r.status, r.json.error]).toEqual([sub, 403, "neon1_only"]);
    }
    // Ridgeview's admin can't reach it through Harborline's address, or through Ridgeview's own
    expect((await call(RIDGE, "POST", `${path}/invoices/${inv.id}/pay`)).status).toBe(404);
    expect((await call(RIDGE, "POST", `/t/${s.harbor.id}/projects/${p.id}/invoices/${inv.id}/pay`)).status).toBe(404);
    expect(payments.sessions).toHaveLength(0);
    // Nothing changed, and Harborline's admin still opens Checkout for the amount due
    const after = (await repo.listItems(p.tenantId, p.id)).find((i) => i.id === inv.id)!;
    expect([after.status, after.version]).toEqual(["issued", inv.version]);
    expect((await repo.listItems(p.tenantId, p.id)).filter((i) => i.kind === "payment")).toHaveLength(0);
    expect((await call(s.raj.email, "POST", `${path}/invoices/${inv.id}/pay`)).status).toBe(200);
    expect(payments.sessions).toHaveLength(1);
    expect(payments.sessions[0]!.metadata).toMatchObject({ tenantId: s.acme.id, invoiceId: inv.id });
  });
});


describe("a calendar event", () => {
  const event = { title: "Server cutover", kind: "meeting", date: "2027-01-12", notes: "Ridgeview only" };

  it("can't be changed or removed through another organization's calendar", async () => {
    const made = await call(RIDGE, "POST", `/t/${s.harbor.id}/events`, event);
    expect(made.status).toBe(201);
    const eid = made.json.id as string;
    // Harborline's admin addresses Ridgeview's event under Harborline's own organization
    expect((await call(s.raj.email, "PATCH", `/t/${s.acme.id}/events/${eid}`, { version: 1, title: "Moved by someone else" })).status).toBe(404);
    expect((await call(s.raj.email, "DELETE", `/t/${s.acme.id}/events/${eid}?version=1`)).status).toBe(404);
    // and under Ridgeview's, where Harborline's people aren't members
    expect((await call(s.raj.email, "PATCH", `/t/${s.harbor.id}/events/${eid}`, { version: 1, title: "Moved by someone else" })).status).toBe(404);
    expect((await call(s.raj.email, "DELETE", `/t/${s.harbor.id}/events/${eid}?version=1`)).status).toBe(404);
    const kept = await repo.getCalEvent(s.harbor.id, eid);
    expect([kept?.title, kept?.version]).toEqual(["Server cutover", 1]);
  });

  // Known bug: adding an event checks that its project is the organization's own (calendar.ts, POST /events), but
  // changing one doesn't, so an event can be linked to another organization's project. Fails until the PATCH checks it
  it.fails("can't be linked to another organization's project when it is changed", async () => {
    const theirs = (await repo.listProjects(s.harbor.id))[0]!;
    expect((await call(s.raj.email, "POST", `/t/${s.acme.id}/events`, { ...event, projectId: theirs.id })).status).toBe(400);
    const made = await call(s.raj.email, "POST", `/t/${s.acme.id}/events`, event);
    const r = await call(s.raj.email, "PATCH", `/t/${s.acme.id}/events/${made.json.id}`, { version: 1, projectId: theirs.id });
    expect(r.status).toBe(400);
  });
});


describe("saved views", () => {
  it("are neon1's: a client can't make, change, or remove one, and an id from another organization isn't found", async () => {
    const { p } = await project("FLOW-1");
    const view = await call(OP, "POST", `/t/${s.acme.id}/views`, { name: "Late work", projectId: p.id, visibility: "shared" });
    expect(view.status).toBe(201);
    const vid = view.json.id as string;
    expect((await call(s.raj.email, "POST", `/t/${s.acme.id}/views`, { name: "Mine" })).json.error).toBe("neon1_only");
    expect((await call(s.raj.email, "PATCH", `/t/${s.acme.id}/views/${vid}`, { version: 1, name: "Renamed" })).status).toBe(403);
    expect((await call(s.raj.email, "DELETE", `/t/${s.acme.id}/views/${vid}?version=1`)).status).toBe(403);
    // The same view's id, asked for under Ridgeview, is not there
    expect((await call(OP, "PATCH", `/t/${s.harbor.id}/views/${vid}`, { version: 1, name: "Renamed" })).status).toBe(404);
    expect((await call(OP, "DELETE", `/t/${s.harbor.id}/views/${vid}?version=1`)).status).toBe(404);
    expect((await repo.listAllViews(s.acme.id)).find((v) => v.id === vid)).toMatchObject({ name: "Late work", version: 1 });
  });
});


describe("the archive", () => {
  it("is neon1's to restore from, and restores only what is archived", async () => {
    const { p, path } = await project("FLOW-1");
    const added = await call(OP, "POST", `${path}/items`, { kind: "task", title: "Count the back room", status: "done" });
    expect(added.status).toBe(201);
    let item = added.json;
    if (item.status !== "done") item = (await call(OP, "PATCH", `${path}/items/${item.id}`, { version: item.version, status: "done" })).json;
    const archived = await call(OP, "POST", `${path}/items/${item.id}/archive`, { version: item.version });
    expect(archived.status).toBe(200);
    for (const who of [s.raj.email, "tomas@harborlineoutfitters.example"]) {
      const r = await call(who, "POST", `${path}/items/${item.id}/unarchive`, { version: archived.json.version });
      expect([who, r.status, r.json.error]).toEqual([who, 403, "neon1_only"]);
    }
    expect((await repo.getItem(p.tenantId, p.id, item.id))?.archivedAt).toBeTruthy();
    const restored = await call(OP, "POST", `${path}/items/${item.id}/unarchive`, { version: archived.json.version });
    expect([restored.status, restored.json.archivedAt]).toEqual([200, undefined]);
    expect((await call(OP, "POST", `${path}/items/${item.id}/unarchive`, { version: restored.json.version })).status).toBe(409);
  });
});


describe("what someone else wrote", () => {
  it("stays unless its author or an admin takes it back: comments on an item and messages to the project", async () => {
    const { p, path } = await project("FLOW-1");
    const item = (await repo.listItems(p.tenantId, p.id)).find((i) => i.kind !== "invoice")!;
    const editor = "tomas@harborlineoutfitters.example";
    const comment = (await call(s.raj.email, "POST", `${path}/items/${item.id}/comments`, { body: "Priya's note" })).json;
    const message = (await call(s.raj.email, "POST", `${path}/stream`, { body: "Priya's message" })).json;
    // An editor can't remove an admin's words; Ridgeview's admin can't reach them at all
    expect((await call(editor, "DELETE", `${path}/items/${item.id}/comments/${comment.id}`)).status).toBe(403);
    expect((await call(editor, "DELETE", `${path}/stream/${message.id}`)).status).toBe(403);
    expect((await call(RIDGE, "DELETE", `${path}/items/${item.id}/comments/${comment.id}`)).status).toBe(404);
    expect((await call(RIDGE, "DELETE", `${path}/stream/${message.id}`)).status).toBe(404);
    expect((await repo.listComments(p.tenantId, p.id, item.id)).map((c) => c.id)).toContain(comment.id);
    // The editor takes back their own; the author takes back theirs
    const own = (await call(editor, "POST", `${path}/items/${item.id}/comments`, { body: "Tomas's note" })).json;
    expect((await call(editor, "DELETE", `${path}/items/${item.id}/comments/${own.id}`)).status).toBe(200);
    expect((await call(s.raj.email, "DELETE", `${path}/stream/${message.id}`)).status).toBe(200);
  });

  it("on an unissued invoice stays with neon1: a client can't find its comments to remove them", async () => {
    const { p, path } = await project("FLOW-1");
    const b = (await repo.listItems(p.tenantId, p.id)).find((i) => i.kind === "option" && i.title.startsWith("B."))!;
    await call(s.raj.email, "POST", `${path}/items/${b.id}/approve`, { version: b.version, signature: SIGN });
    const draft = (await repo.listItems(p.tenantId, p.id)).find((i) => i.kind === "invoice" && i.status === "draft")!;
    const note = (await call(OP, "POST", `${path}/items/${draft.id}/comments`, { body: "Margin check first" })).json;
    expect((await call(s.raj.email, "GET", `${path}/items/${draft.id}/comments`)).status).toBe(404);
    expect((await call(s.raj.email, "DELETE", `${path}/items/${draft.id}/comments/${note.id}`)).status).toBe(404);
    expect((await repo.listComments(p.tenantId, p.id, draft.id)).map((c) => c.id)).toEqual([note.id]);
  });
});


describe("chat moderation", () => {
  it("is neon1's: a client admin can't pause or unpause anyone, and neon1 pauses only this organization's people", async () => {
    const editor = (await repo.listMembers(s.acme.id)).find((m) => m.email === "tomas@harborlineoutfitters.example")!;
    const sam = (await repo.listMembers(s.harbor.id)).find((m) => m.email === RIDGE)!;
    expect((await call(s.raj.email, "POST", `/t/${s.acme.id}/chat/block/${editor.userId}`, { state: "banned" })).status).toBe(404);
    expect((await call(s.raj.email, "DELETE", `/t/${s.acme.id}/chat/block/${editor.userId}`)).status).toBe(404);
    // Ridgeview's admin is no one to pause inside Harborline
    expect((await call(OP, "POST", `/t/${s.acme.id}/chat/block/${sam.userId}`, { state: "muted", hours: 2 })).status).toBe(404);
    expect(await repo.listChatBlocks(s.acme.id)).toEqual([]);
    const paused = await call(OP, "POST", `/t/${s.acme.id}/chat/block/${editor.userId}`, { state: "muted", hours: 2 });
    expect(paused.status).toBe(201);
    // The paused editor reads but can't write; a client admin still can't lift it
    expect((await call(editor.email, "POST", `/t/${s.acme.id}/chat`, { text: "Can someone look at the counts?" })).status).toBeGreaterThanOrEqual(400);
    expect((await call(s.raj.email, "DELETE", `/t/${s.acme.id}/chat/block/${editor.userId}`)).status).toBe(404);
    expect((await call(OP, "DELETE", `/t/${s.acme.id}/chat/block/${editor.userId}`)).status).toBe(200);
  });
});
