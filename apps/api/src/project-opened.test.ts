// apps/api/src/project-opened.test.ts - Sensitive project reads stay in the authorized audit trail.

import type { Project } from "@1neon/domain";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { lastActive } from "./routes/suspensions.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const OP = "pradeep@neon1.tech";
const cfg = { env: "local" as const, publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true };
let repo: Repo;
let app: ReturnType<typeof createApp>;
let s: Awaited<ReturnType<typeof seed>>;
let p: Project;


// Each request uses a fresh in-memory tenant and synthetic identities.
beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  app = createApp({ cfg, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage() });
  p = (await repo.listProjects(s.acme.id))[0]!;
});


// Use the same authenticated route as the portal.
function request(email: string | undefined, path: string, init: RequestInit = {}) {
  return app.request(`/1NEON/api${path}`, {
    ...init,
    headers: { "content-type": "application/json", "x-1neon": "1", ...(email ? { "x-dev-user": email } : {}), ...init.headers },
  });
}

const base = () => `/t/${s.acme.id}`;
const path = () => `${base()}/projects/${p.id}`;
const opened = async () => (await repo.listAllAudit(s.acme.id)).filter((e) => e.action === "project.opened_sensitive");


// Persist flags so the route reads the same state used by the rest of the API.
async function saveFlags(flags: Project["flags"]) {
  const next = { ...p, flags, version: p.version + 1 };
  await repo.saveProject(next, { version: p.version });
  p = next;
}


describe("sensitive project access audit", () => {
  it.each([["pii"], ["phi"], ["payment"]] as const)("records authorized member and operator reads for %s", async (flag) => {
    await saveFlags([flag]);
    const before = Date.now();
    for (const email of [s.dana.email, OP]) {
      const response = await request(email, path(), { headers: { purpose: "prefetch" } });
      expect(response.status).toBe(200);
      expect((await response.json() as { project: Project }).project).toMatchObject({ id: p.id, flags: [flag] });
    }
    const events = await opened();
    expect(events).toHaveLength(2);
    expect(events.map((e) => e.actorId).sort()).toEqual([s.dana.id, s.pradeep.id].sort());
    for (const e of events) {
      expect(e).toMatchObject({ tenantId: s.acme.id, target: p.id, tier: "audit", summary: "Opened sensitive project" });
      expect(Date.parse(e.at)).toBeGreaterThanOrEqual(before);
      expect(Date.parse(e.at)).toBeLessThanOrEqual(Date.now());
      expect(e.details).toBeUndefined();
      for (const value of [p.name, p.summary, s.dana.name, s.dana.email]) {
        expect(JSON.stringify(e)).not.toContain(value);
      }
    }
    expect((await request(s.dana.email, path())).status).toBe(200);
    expect(await opened()).toHaveLength(3);
  });

  it("does not record unflagged or historical projects without flags", async () => {
    await saveFlags([]);
    expect((await request(s.dana.email, path())).status).toBe(200);
    const { flags: _flags, ...historical } = p;
    await repo.saveProject(historical as Project, { version: p.version });
    expect((await request(OP, path())).status).toBe(200);
    expect(await opened()).toHaveLength(0);
  });

  it("does not record HEAD, missing, deleted, or unauthorized requests", async () => {
    await saveFlags(["pii"]);
    const head = await request(s.dana.email, path(), { method: "HEAD" });
    expect(head.status).toBe(200);
    expect(await head.text()).toBe("");
    expect((await request(undefined, path())).status).toBe(401);
    expect((await request(s.lee.email, path())).status).toBe(404);
    expect((await request(s.dana.email, `${base()}/projects/p_missing`)).status).toBe(404);
    expect((await request(s.dana.email, `/t/${s.harbor.id}/projects/${p.id}`)).status).toBe(404);
    await repo.saveProject({ ...p, deletedAt: new Date().toISOString(), version: p.version + 1 }, { version: p.version });
    expect((await request(s.dana.email, path())).status).toBe(404);
    expect(await opened()).toHaveLength(0);
    expect((await repo.listAllAudit(s.harbor.id)).filter((e) => e.action === "project.opened_sensitive")).toHaveLength(0);
  });

  it("keeps reads out of changes and the bell while allowing confirmed audit and export", async () => {
    await saveFlags(["pii"]);
    expect((await request(s.dana.email, path())).status).toBe(200);
    for (const suffix of ["/activity", "/workspace", "/notifications"]) {
      const response = await request(s.raj.email, base() + suffix);
      expect(response.status).toBe(200);
      expect(JSON.stringify(await response.json())).not.toContain("project.opened_sensitive");
    }
    expect((await request(s.dana.email, `${base()}/activity?tier=audit`)).status).toBe(403);
    expect((await request(s.raj.email, `${base()}/activity?tier=audit`, { headers: { "x-dev-session": "unconfirmed" } })).status).toBe(403);
    expect((await request(s.dana.email, `${base()}/export/history`)).status).toBe(403);
    for (const email of [s.raj.email, OP]) {
      const audit = await request(email, `${base()}/activity?tier=audit`);
      expect(audit.status).toBe(200);
      expect(await audit.json()).toEqual(expect.arrayContaining([expect.objectContaining({ action: "project.opened_sensitive", target: p.id })]));
      const exported = await request(email, `${base()}/export/history`);
      expect(exported.status).toBe(200);
      expect((await exported.json() as { audit: unknown[] }).audit).toEqual(expect.arrayContaining([expect.objectContaining({ action: "project.opened_sensitive" })]));
    }
  });

  it("keeps repeated operator reads from resetting the inactivity clock", async () => {
    await saveFlags(["phi"]);
    const before = await lastActive({ repo, cfg }, s.acme);
    for (let i = 0; i < 5; i++) expect((await request(OP, path())).status).toBe(200);
    expect(await opened()).toHaveLength(5);
    expect(await lastActive({ repo, cfg }, s.acme)).toBe(before);
  });
});
