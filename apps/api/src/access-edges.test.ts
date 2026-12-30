// apps/api/src/access-edges.test.ts - Access at its edges: the last admin who can act, a reply by email while the
// organization is being reset, who reads requests to recommission a colleague, and files in an archived project.
// Memory store, synthetic data.


import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { tokenFor } from "./lib/reply.ts";
import { chatReplyByEmail } from "./routes/chat.ts";
import { projectReplyByEmail } from "./routes/stream.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const OP = "pradeep@neon1.tech";
const PRIYA = "priya@harborlineoutfitters.example";
const TOMAS = "tomas@harborlineoutfitters.example";
const replies = { domain: "reply.neon1.test", secret: "test-secret" };
let repo: Repo, storage: MemoryStorage, app: ReturnType<typeof createApp>, s: Awaited<ReturnType<typeof seed>>;

beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  storage = new MemoryStorage();
  s = await seed(repo, OP);
  app = createApp({ cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage, replies });
});

async function call(as: string, method: string, path: string, body?: unknown) {
  const r = await app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  return { status: r.status, json: text ? JSON.parse(text) : undefined };
}
const T = () => `/t/${s.acme.id}`;
const member = async (uid: string) => (await repo.getMember(s.acme.id, uid))!;


describe("the last admin", () => {
  it("is the last one who has joined: an invitation not yet taken up doesn't count", async () => {
    // Harborline's admins are Priya, neon1, and someone invited who never joined
    const dana = await member(s.dana.id);
    await repo.saveMember({ ...dana, access: "admin", status: "invited", joinedAt: undefined, version: dana.version + 1 }, { version: dana.version });
    const neon1 = await member(s.pradeep.id);
    await repo.saveMember({ ...neon1, status: "deactivated", version: neon1.version + 1 }, { version: neon1.version });
    const priya = await member(s.raj.id);
    expect((await call(PRIYA, "PATCH", `${T()}/members/${priya.userId}`, { version: priya.version, access: "viewer" })).json.error).toBe("last_admin");
  });
});


describe("a reply by email", () => {
  it("is refused while the organization is being reset, as a message on the page is", async () => {
    const p = (await repo.listProjects(s.acme.id))[0]!;
    // A message mails Tomas an address of his own to reply to
    expect((await call(PRIYA, "POST", `${T()}/projects/${p.id}/stream`, { body: "Question for Tomas" })).status).toBe(201);
    const token = await tokenFor(replies.secret, s.acme.id, p.id, s.dana.id);
    const t = (await repo.getTenant(s.acme.id))!;
    await repo.saveTenant({ ...t, resetting: "20261230T000000Z", version: t.version + 1 } as typeof t, t.version);
    expect((await call(TOMAS, "POST", `${T()}/projects/${p.id}/stream`, { body: "On the page" })).json.error).toBe("resetting");
    expect(await projectReplyByEmail({ repo }, token, "By email", TOMAS)).toEqual({ posted: false, reason: "resetting" });
  });
});


describe("neon1's reply by email into a chat", () => {
  it("is refused once the organization has removed neon1's access", async () => {
    const k = { repo, d: {}, cfg: { operatorEmails: [OP] }, drainNow: async () => undefined } as unknown as Parameters<typeof chatReplyByEmail>[0];
    const t = (await repo.getTenant(s.acme.id))!;
    await repo.saveTenant({ ...t, neon1Out: { at: new Date().toISOString(), by: s.raj.id, name: "Priya Raman" }, version: t.version + 1 }, t.version);
    expect(await chatReplyByEmail(k, s.acme.id, "Following up", OP)).toEqual({ posted: false, reason: "neon1_out" });
  });
});


describe("a request to recommission a colleague", () => {
  it("is read by that person, the admins, and neon1, not by every colleague", async () => {
    const at = new Date().toISOString();
    const viewer = await member(s.dana.id);
    // A third person, suspended, whom the admin asks for
    const lee = { ...viewer, userId: s.lee.id, email: s.lee.email, name: s.lee.name, access: "viewer" as const, suspended: { at, why: "abuse" as const }, version: 1 };
    await repo.saveMember(lee as typeof viewer, { create: true });
    expect((await call(PRIYA, "POST", `${T()}/recommission`, { scope: "account", userId: s.lee.id, reason: "Back from leave." })).status).toBe(201);
    const seenBy = async (who: string) => ((await call(who, "GET", `${T()}/recommission`)).json.requests as { userId?: string }[]).map((r) => r.userId);
    expect(await seenBy(PRIYA)).toEqual([s.lee.id]);
    expect(await seenBy(OP)).toEqual([s.lee.id]);
    expect(await seenBy(s.lee.email)).toEqual([s.lee.id]);
    expect(await seenBy(TOMAS)).toEqual([]);
  });
});


describe("a file in an archived project", () => {
  it("stays where it is until the project is unarchived", async () => {
    const p = (await repo.listProjects(s.acme.id)).find((x) => x.key === "FLOW-1")!;
    const r = await call(OP, "POST", `${T()}/docs`, { name: "note.txt", contentType: "text/plain", size: 4, projectId: p.id });
    expect(r.status).toBe(201);
    storage.files.set(r.json.doc.key, { type: "text/plain", bytes: new Uint8Array(4) });
    expect((await call(OP, "POST", `${T()}/docs/${r.json.doc.id}/done?p=${p.id}`)).json.state).toBe("ready");
    const now = (await repo.getProject(s.acme.id, p.id))!;
    await repo.saveProject({ ...now, archived: true, version: now.version + 1 }, { version: now.version });
    expect((await call(OP, "PATCH", `${T()}/docs/${r.json.doc.id}?p=${p.id}`, { projectId: null, layer: null })).json.error).toBe("archived");
    expect((await call(OP, "DELETE", `${T()}/docs/${r.json.doc.id}?p=${p.id}`)).json.error).toBe("archived");
    expect(await repo.getDoc(s.acme.id, p.id, r.json.doc.id)).toBeTruthy();
  });
});


describe("a project's sensitive data mark", () => {
  it("is set by anyone who edits, and cleared only by an admin or neon1, on the record", async () => {
    const p = (await repo.listProjects(s.acme.id))[0]!;
    const patch = async (as: string, flags: string[]) => call(as, "PATCH", `${T()}/projects/${p.id}`, { version: (await repo.getProject(s.acme.id, p.id))!.version, flags });
    expect((await member(s.dana.id)).access).toBe("editor");
    expect((await patch(TOMAS, ["pii"])).status).toBe(200);
    expect((await patch(TOMAS, ["pii", "phi"])).status).toBe(200);
    // Swapping one for another clears the first
    expect((await patch(TOMAS, ["phi", "payment"])).json.error).toBe("flags_admin");
    expect((await patch(TOMAS, [])).status).toBe(403);
    expect((await patch(PRIYA, ["pii"])).status).toBe(200);
    expect((await patch(OP, [])).status).toBe(200);
    const said = (await repo.listAudit(s.acme.id)).filter((e) => e.target === p.id).map((e) => JSON.stringify(e)).join("\n");
    expect(said).toMatch(/sensitive data .+ → /);
  });
});
