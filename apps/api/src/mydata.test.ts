// apps/api/src/mydata.test.ts - A person's copy of their own data holds theirs and nobody else's, and asking for
// deletion tells neon1 once and deletes nothing.


import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { fitted } from "./routes/mydata.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { seed } from "./seed.ts";
import { MemoryTable } from "./store/memory.ts";
import { keys, Repo } from "./store/repo.ts";


const OP = "pradeep@neon1.tech";
let repo: Repo;
let mailer: MemoryMailer;
let app: ReturnType<typeof createApp>;
let s: Awaited<ReturnType<typeof seed>>;

async function call(as: string, method: string, path: string, body?: unknown) {
  const r = await app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  return { status: r.status, json: (await r.json()) as any };
}

beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  mailer = new MemoryMailer();
  app = createApp({ cfg: { env: "local", publicUrl: "http://t", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer, storage: new MemoryStorage() });
});


describe("a copy of your data", () => {
  it("holds what the person wrote and did, and no one else's words", async () => {
    const p = (await repo.listProjects(s.acme.id))[0]!;
    const item = (await repo.listItems(s.acme.id, p.id)).find((i) => i.kind === "requirement")!;
    const base = { tenantId: s.acme.id, projectId: p.id, itemId: item.id, authorName: "x", at: new Date().toISOString() };
    await repo.table.write([repo.commentOp({ ...base, id: "c_mine", authorId: s.raj.id, body: "my own words" } as never), repo.commentOp({ ...base, id: "c_theirs", authorId: "u_other", body: "somebody else's words" } as never)]);
    const { status, json } = await call(s.raj.email, "GET", "/me/export");
    expect(status).toBe(200);
    expect(json.profile.email).toBe(s.raj.email);
    const all = JSON.stringify(json);
    expect(all).toContain("my own words");
    expect(all).not.toContain("somebody else's words");
    const memberships = (await repo.membershipsOf(s.raj.id)).map((m) => m.tenantId).sort();
    expect(json.organizations.map((o: { id: string }) => o.id).sort()).toEqual(memberships);
    // Downloading is on the account's own record
    expect((await repo.listSecurityEvents(s.raj.id)).at(-1)?.action).toBe("data.copied");
  });

  it("leaves out sign-in secrets", async () => {
    await repo.savePendingTotp(s.raj.id, { secret: "JBSWY3DPEHPK3PXP", jti: "j", expiresAt: new Date(Date.now() + 60_000).toISOString(), attempts: 0, version: 1 }, { create: true });
    expect(JSON.stringify((await call(s.raj.email, "GET", "/me/export")).json)).not.toMatch(/JBSWY3DPEHPK3PXP|refresh|"secret"/);
  });

  it("only names an organization the person can no longer open", async () => {
    const m = (await repo.getMember(s.acme.id, s.raj.id))!;
    await repo.saveMember({ ...m, status: "deactivated", version: m.version + 1 }, { version: m.version });
    const org = (await call(s.raj.email, "GET", "/me/export")).json.organizations.find((o: { id: string }) => o.id === s.acme.id);
    expect(org).toMatchObject({ name: s.acme.name, closed: true });
    expect(org.activity).toBeUndefined();
  });

  it("does the same for one that is being deleted", async () => {
    const t = (await repo.getTenant(s.acme.id))!;
    await repo.table.write([{ put: { ...keys.tenant(t.id), type: "tenant", ...t, deletingAt: new Date().toISOString() }, guard: { always: true } }]);
    const org = (await call(s.raj.email, "GET", "/me/export")).json.organizations.find((o: { id: string }) => o.id === t.id);
    expect(org.closed).toBe(true);
    expect(org.comments).toBeUndefined();
  });

  it("leaves out the oldest entries past its size, and says so", () => {
    const activity = Array.from({ length: 1000 }, (_, i) => ({ n: i, words: "x".repeat(100) }));
    const small = { organizations: [{ activity: activity.slice(0, 5) }] };
    expect(fitted(small, 50_000)).toBe(small);
    const copy = fitted({ organizations: [{ activity: [...activity] }, { activity: activity.slice(0, 5) }] }, 50_000);
    expect(JSON.stringify(copy).length).toBeLessThan(50_200);
    expect(copy.shortened).toBeTruthy();
    expect(copy.organizations[0]!.activity.at(-1)!.n).toBe(999);
    expect(copy.organizations[1]!.activity).toHaveLength(5);
  });

  it("stops after ten in a day", async () => {
    for (let i = 0; i < 10; i++) expect((await call(s.raj.email, "GET", "/me/export")).status).toBe(200);
    expect((await call(s.raj.email, "GET", "/me/export")).status).toBe(429);
  });
});


describe("asking neon1 to delete an account", () => {
  it("tells neon1 and the person once, and deletes nothing", async () => {
    const before = await repo.getUser(s.raj.id);
    expect((await call(s.raj.email, "POST", "/me/deletion-request", { note: "Leaving the company." })).status).toBe(201);
    const to = mailer.sent.map((x) => x.to);
    expect(to).toHaveLength(2);
    expect(to).toContain(s.raj.email);
    const ours = mailer.sent.find((x) => x.to !== s.raj.email)!;
    expect(ours.text).toContain("Leaving the company.");
    expect(ours.text).toContain(s.acme.name);
    expect(await repo.getUser(s.raj.id)).toEqual(before);
    expect((await repo.getMember(s.acme.id, s.raj.id))?.status).not.toBe("deactivated");
    expect((await call(s.raj.email, "GET", "/me/security")).json.deletionAsked).toBeTruthy();
    expect((await call(s.raj.email, "POST", "/me/deletion-request", {})).status).toBe(409);
    expect(mailer.sent).toHaveLength(2);
  });
});
