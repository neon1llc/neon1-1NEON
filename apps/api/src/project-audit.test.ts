// apps/api/src/project-audit.test.ts - Project reads follow the tenant's audit contract.

import { inChangesFeed, type Project } from "@1neon/domain";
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
let project: Project;


beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  app = createApp({ cfg, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage() });
  project = { ...(await repo.listProjects(s.acme.id))[0]!, flags: [] };
  await repo.saveProject(project, { version: project.version });
});


function request(email: string | undefined, tid: string, pid = project.id, method = "GET") {
  return app.request(`/1NEON/api/t/${tid}/projects/${pid}`, {
    method, headers: { "x-1neon": "1", ...(email ? { "x-dev-user": email } : {}) },
  });
}


async function reads(tid: string) {
  return (await repo.listAllAudit(tid)).filter((e) => e.action === "project.viewed" || e.action === "project.opened_sensitive");
}


describe("project read audit", () => {
  it("records only the operator's unflagged client reads in the audit tier", async () => {
    const before = await lastActive({ repo, cfg }, s.acme);
    for (const email of [s.dana.email, s.raj.email, OP, OP]) {
      expect((await request(email, s.acme.id)).status).toBe(200);
    }
    const events = await reads(s.acme.id);
    expect(events).toHaveLength(2);
    for (const event of events) {
      expect(event).toMatchObject({ action: "project.viewed", tier: "audit", tenantId: s.acme.id, actorId: s.pradeep.id, target: project.id, summary: "Viewed project" });
      expect(event.at).toBeTruthy();
      expect(event.details).toBeUndefined();
      expect(inChangesFeed(event.action)).toBe(false);
      expect(JSON.stringify(event)).not.toContain(project.name);
    }
    expect(await lastActive({ repo, cfg }, s.acme)).toBe(before);
    for (const suffix of ["/activity", "/workspace", "/notifications"]) {
      const response = await app.request(`/1NEON/api/t/${s.acme.id}${suffix}`, {
        headers: { "x-1neon": "1", "x-dev-user": s.raj.email },
      });
      expect(response.status).toBe(200);
      expect(JSON.stringify(await response.json())).not.toContain("project.viewed");
    }
    expect((await app.request(`/1NEON/api/t/${s.acme.id}/activity?tier=audit`, {
      headers: { "x-1neon": "1", "x-dev-user": s.dana.email },
    })).status).toBe(403);
    const audit = await app.request(`/1NEON/api/t/${s.acme.id}/activity?tier=audit`, {
      headers: { "x-1neon": "1", "x-dev-user": s.raj.email },
    });
    expect(audit.status).toBe(200);
    expect(await audit.json()).toEqual(expect.arrayContaining([expect.objectContaining({ action: "project.viewed", tier: "audit" })]));
  });

  it.each(["pii", "phi", "payment"] as const)("records one sensitive event for %s for either role", async (flag) => {
    await repo.saveProject({ ...project, flags: [flag], version: project.version + 1 }, { version: project.version });
    for (const email of [s.dana.email, OP]) expect((await request(email, s.acme.id)).status).toBe(200);
    const events = await reads(s.acme.id);
    expect(events).toHaveLength(2);
    for (const event of events) expect(event).toMatchObject({ action: "project.opened_sensitive", tier: "audit", target: project.id });
  });

  it("excludes unflagged free and own organizations, including an operator membership", async () => {
    for (const tenant of [s.calder, s.neon1]) {
      const p = { ...project, tenantId: tenant.id };
      await repo.table.write([repo.projectOp(p, { create: true })]);
      expect((await request(OP, tenant.id)).status).toBe(200);
      expect(await reads(tenant.id)).toHaveLength(0);
      await repo.saveProject({ ...p, flags: ["pii"], version: p.version + 1 }, { version: p.version });
      expect((await request(OP, tenant.id)).status).toBe(200);
      expect(await reads(tenant.id)).toEqual([expect.objectContaining({ action: "project.opened_sensitive" })]);
    }
  });

  it("allows free members to read without an operator audit and records sensitive reads", async () => {
    const freeProject = (await repo.listProjects(s.calder.id))[0]!;
    for (const email of [s.noor.email, OP]) {
      expect((await request(email, s.calder.id, freeProject.id)).status).toBe(200);
    }
    expect(await reads(s.calder.id)).toHaveLength(0);
    await repo.saveProject({ ...freeProject, flags: ["payment"], version: freeProject.version + 1 }, { version: freeProject.version });
    expect((await request(s.noor.email, s.calder.id, freeProject.id)).status).toBe(200);
    expect(await reads(s.calder.id)).toEqual([expect.objectContaining({
      action: "project.opened_sensitive", tier: "audit", actorId: s.noor.id, target: freeProject.id,
    })]);
  });

  it("records nothing for HEAD, denied, missing, or deleted projects", async () => {
    for (const email of [OP, s.dana.email]) expect((await request(email, s.acme.id, project.id, "HEAD")).status).toBe(200);
    expect((await request(undefined, s.acme.id)).status).toBe(401);
    expect((await request(s.lee.email, s.acme.id)).status).toBe(404);
    expect((await request(OP, s.acme.id, "p_missing")).status).toBe(404);
    await repo.saveProject({ ...project, deletedAt: new Date().toISOString(), version: project.version + 1 }, { version: project.version });
    expect((await request(OP, s.acme.id)).status).toBe(404);
    expect(await reads(s.acme.id)).toHaveLength(0);
  });
});


describe("moving a project on the board", () => {
  it("records a change of lane, and nothing for a new place in the same one", async () => {
    const moves = async () => (await repo.listAllAudit(s.acme.id)).filter((e) => e.action === "project.moved" && e.target === project.id).length;
    const move = async (stageId: string) => {
      const p = (await repo.getProject(s.acme.id, project.id))!;
      return app.request(`/1NEON/api/t/${s.acme.id}/projects/${p.id}/move`, { method: "POST", headers: { "x-1neon": "1", "content-type": "application/json", "x-dev-user": OP }, body: JSON.stringify({ version: p.version, stageId, reason: "Agreed on the call" }) });
    };
    const before = await moves(), here = (await repo.getProject(s.acme.id, project.id))!.stageId;
    expect((await move(here)).status).toBe(200);
    expect(await moves()).toBe(before);
    const other = (await repo.getTenant(s.acme.id))!.stages.find((x) => x.id !== here)!;
    expect((await move(other.id)).status).toBe(200);
    expect(await moves()).toBe(before + 1);
  });
});
