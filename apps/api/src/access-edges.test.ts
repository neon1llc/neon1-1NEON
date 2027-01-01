// apps/api/src/access-edges.test.ts - Access at its edges: the last admin who can act, a reply by email while the
// organization is being reset, who reads requests to recommission a colleague, and files in an archived project.
// Memory store, synthetic data.


import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { WRITE_LIMITS } from "./lib/guards.ts";
import { tokenFor } from "./lib/reply.ts";
import { chatReplyByEmail } from "./routes/chat.ts";
import { projectReplyByEmail } from "./routes/stream.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";
import { caller } from "./test/api.ts";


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

const call = caller(() => app);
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


describe("a free account's reply by email", () => {
  it("counts against the same allowance as a message on the page", async () => {
    const p = (await repo.listProjects(s.acme.id))[0]!;
    await call(PRIYA, "POST", `${T()}/projects/${p.id}/stream`, { body: "Question for Tomas" });
    const token = await tokenFor(replies.secret, s.acme.id, p.id, s.dana.id);
    const t = (await repo.getTenant(s.acme.id))!;
    await repo.saveTenant({ ...t, prospect: { since: new Date().toISOString(), terms: "1.0" }, version: t.version + 1 }, t.version);
    const hour = new Date().toISOString().slice(0, 13);
    await repo.table.increment("COUNTER", `WRITES#PROSPECT#${s.dana.id}#${hour}`, WRITE_LIMITS.prospect.hourly, Math.floor(Date.now() / 1000) + 3600);
    expect(await projectReplyByEmail({ repo }, token, "By email", TOMAS)).toEqual({ posted: false, reason: "limit" });
  });
});


describe("what neon1 sees after its access is removed", () => {
  it("leaves the organization's chat out of the inbox, and its people out of Clients' suspensions", async () => {
    expect((await call(PRIYA, "POST", `${T()}/chat`, { text: "Private after this" })).status).toBe(201);
    const dana = await member(s.dana.id);
    await repo.saveMember({ ...dana, suspended: { at: new Date().toISOString(), why: "abuse" }, version: dana.version + 1 } as typeof dana, { version: dana.version });
    const seen = async () => [(await call(OP, "GET", "/chat/inbox")).json.threads.some((x: { tenantId: string }) => x.tenantId === s.acme.id), (await call(OP, "GET", "/suspensions")).json.accounts.some((x: { tenantId: string }) => x.tenantId === s.acme.id)];
    expect(await seen()).toEqual([true, true]);
    const t = (await repo.getTenant(s.acme.id))!;
    await repo.saveTenant({ ...t, neon1Out: { at: new Date().toISOString(), by: s.raj.id, name: "Priya Raman" }, version: t.version + 1 }, t.version);
    expect(await seen()).toEqual([false, false]);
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


describe("where a signature was made", () => {
  // The network address and browser kept with each signature, wherever an answer carries one
  const found = (x: unknown): string[] => !x || typeof x !== "object" ? [] : Object.entries(x).flatMap(([k, v]) => [...("typedName" in x && ["ip", "ua"].includes(k) ? [k] : []), ...found(v)]);

  it("is for the organization's admins and neon1, and everyone else sees who signed and when", async () => {
    const t = (await repo.getTenant(s.acme.id))!;
    const from = { ip: "203.0.113.9", ua: "Example browser" };
    await repo.saveTenant({ ...t, agreements: t.agreements!.map((a) => ({ ...a, ...from })), version: t.version + 1 }, t.version);
    const p = (await repo.listProjects(t.id)).find((x) => x.key === "FLOW-1")!;
    const b = (await repo.listItems(t.id, p.id)).find((i) => i.kind === "option" && i.title.startsWith("B."))!;
    expect((await app.request(`/1NEON/api${T()}/projects/${p.id}/items/${b.id}/approve`, { method: "POST", headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": PRIYA, "user-agent": from.ua }, body: JSON.stringify({ version: b.version, signature: { typedName: "Priya Raman", consent: true } }) })).status).toBe(201);
    const tomas = await member(s.dana.id);
    const pages = [`${T()}/agreement`, `${T()}/projects/${p.id}`, `${T()}/workspace`];
    for (const access of ["viewer", "editor"] as const) {
      const m = await member(tomas.userId);
      await repo.saveMember({ ...m, access, version: m.version + 1 }, { version: m.version });
      for (const page of pages) expect([page, found((await call(TOMAS, "GET", page)).json)]).toEqual([page, []]);
    }
    const seen = (await call(TOMAS, "GET", pages[0]!)).json;
    expect(seen.history.at(-1)).toMatchObject({ typedName: "Priya Raman" });
    for (const who of [PRIYA, OP]) expect(found((await call(who, "GET", pages[0]!)).json)).toContain("ip");
    expect(found((await call(PRIYA, "GET", pages[1]!)).json)).toContain("ua");
  });

  it("is left out of a refusal too, which carries the record as it now stands", async () => {
    const from = { ip: "203.0.113.9", ua: "Example browser" };
    const p = (await repo.listProjects(s.acme.id)).find((x) => x.key === "FLOW-1")!;
    const step = (await repo.listItems(s.acme.id, p.id)).find((i) => i.kind === "handoff")!;
    // Priya accepted this step, and Tomas, who may approve here as an editor, still has the page from before
    const accepted = { by: s.raj.id, at: step.updatedAt, typedName: "Priya Raman", consent: true, hash: "x", ...from };
    await repo.table.write([repo.itemOp({ ...step, fields: { ...step.fields, accepted }, version: step.version + 1 }, { version: step.version })]);
    await repo.table.write([repo.projectOp({ ...p, people: [{ userId: s.dana.id, role: "decision_maker" }], version: p.version + 1 }, { version: p.version })]);
    const tomas = (await repo.getUser(s.dana.id))!;
    await repo.saveUser({ ...tomas, strongAuth: true, version: tomas.version + 1 }, tomas.version);
    const r = await call(TOMAS, "POST", `${T()}/projects/${p.id}/items/${step.id}/accept`, { version: step.version, signature: { typedName: "Tomas Reyes", consent: true } });
    expect([r.status, r.json.error]).toEqual([409, "conflict"]);
    expect(r.json.current.fields.accepted.typedName).toBe("Priya Raman");
    expect(found(r.json)).toEqual([]);
  });
});
