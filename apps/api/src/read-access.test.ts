// apps/api/src/read-access.test.ts - Authorized reads stay in their tenant and retention tier.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { sha256Hex } from "@1neon/domain";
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
let pid: string;
let iid: string;


beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  app = createApp({ cfg, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage(), outbox: "worker" });
  const p = (await repo.listProjects(s.acme.id))[0]!;
  await repo.saveProject({ ...p, flags: [] }, { version: p.version });
  pid = p.id;
  iid = (await repo.listItems(s.acme.id, pid))[0]!.id;
});


afterEach(() => vi.useRealTimers());


function request(email: string | undefined, path: string, method = "GET", confirmed = true) {
  return app.request(`/1NEON/api/t/${path}`, {
    method, headers: { "x-1neon": "1", ...(email ? { "x-dev-user": email } : {}), ...(!confirmed ? { "x-dev-session": "unconfirmed" } : {}) },
  });
}


const path = () => `${s.acme.id}/projects/${pid}`;
const comments = (id = iid) => `${path()}/items/${id}/comments`;


describe("participant read access", () => {
  it("stores separate project and item reads without changing activity or inactivity", async () => {
    const before = await lastActive({ repo, cfg }, s.acme);
    expect((await request(s.dana.email, path())).status).toBe(200);
    expect((await request(s.dana.email, comments())).status).toBe(200);
    const rows = await repo.listAllAccess(s.acme.id);
    expect(rows).toEqual(expect.arrayContaining([
      expect.objectContaining({ action: "project.viewed", tier: "access", actorId: s.dana.id, target: pid, tenantId: s.acme.id }),
      expect.objectContaining({ action: "item.viewed", tier: "access", actorId: s.dana.id, target: iid, tenantId: s.acme.id }),
    ]));
    expect(rows).toHaveLength(2);
    expect(await repo.listAllAccess(s.harbor.id)).toHaveLength(0);
    expect(await lastActive({ repo, cfg }, s.acme)).toBe(before);
    for (const suffix of ["activity", "workspace", "notifications"]) {
      const r = await request(s.raj.email, `${s.acme.id}/${suffix}`);
      expect(r.status).toBe(200);
      expect(JSON.stringify(await r.json())).not.toContain("item.viewed");
    }
  });

  it("suppresses repeats for five minutes per person and target", async () => {
    vi.useFakeTimers();
    const start = Date.now();
    const responses = await Promise.all(Array.from({ length: 5 }, () => request(s.dana.email, path())));
    expect(responses.every((r) => r.status === 200)).toBe(true);
    expect((await request(s.raj.email, path())).status).toBe(200);
    vi.setSystemTime(start + 301_000);
    expect((await request(s.dana.email, path())).status).toBe(200);
    expect(await repo.listAllAccess(s.acme.id)).toHaveLength(3);
  });

  it("expires access after 90 days and permits a fresh read after expiry", async () => {
    vi.useFakeTimers();
    const start = Date.now();
    expect((await request(s.dana.email, path())).status).toBe(200);
    const [row] = await repo.table.query(`T#${s.acme.id}#ACCESS`);
    expect(row).toMatchObject({ type: "access", ttl: Math.floor(start / 1000) + 90 * 86400 });
    vi.setSystemTime(start + 91 * 86400_000);
    expect(await repo.listAllAccess(s.acme.id)).toEqual([]);
    expect((await request(s.dana.email, path())).status).toBe(200);
    expect(await repo.listAllAccess(s.acme.id)).toHaveLength(1);
  });

  it("limits access history to confirmed admins and combines tiers for a person", async () => {
    const response = await app.request(`/1NEON/api/t/${path()}`, {
      headers: { "x-1neon": "1", "x-dev-user": s.dana.email, "x-dev-session": "session-example" },
    });
    expect(response.status).toBe(200);
    expect(await repo.listAllAccess(s.acme.id)).toEqual([expect.objectContaining({
      session: (await sha256Hex("session-example")).slice(0, 16),
    })]);
    expect((await request(OP, path())).status).toBe(200);
    const activity = `${s.acme.id}/activity`;
    expect((await request(s.dana.email, `${activity}?tier=access`)).status).toBe(403);
    expect((await request(s.raj.email, `${activity}?tier=access`, "GET", false)).status).toBe(403);
    const access = await request(s.raj.email, `${activity}?tier=access`);
    expect(access.status).toBe(200);
    expect(await access.json()).toEqual([expect.objectContaining({ action: "project.viewed", tier: "access" })]);
    const person = await request(s.raj.email, `${activity}?user=${s.pradeep.id}`);
    expect(await person.json()).toEqual(expect.arrayContaining([expect.objectContaining({ action: "project.viewed", tier: "audit" })]));
    const participant = await request(s.raj.email, `${activity}?user=${s.dana.id}`);
    expect(await participant.json()).toEqual([expect.objectContaining({ action: "project.viewed", tier: "access" })]);
    const exported = await request(s.raj.email, `${s.acme.id}/export/history`);
    expect((await exported.json() as { access: unknown[] }).access).toHaveLength(1);
  });

  it("keeps operator item reads and invoice discussions in audit without notifying", async () => {
    expect((await request(OP, comments())).status).toBe(200);
    expect(await repo.listAllAudit(s.acme.id)).toEqual(expect.arrayContaining([
      expect.objectContaining({ action: "item.viewed", tier: "audit", target: iid }),
    ]));
    expect(await repo.listAllAccess(s.acme.id)).toEqual([]);
    const item = (await repo.getItem(s.acme.id, pid, iid))!;
    await repo.table.write([repo.itemOp({ ...item, kind: "invoice", status: "draft" }, { version: item.version })]);
    expect((await request(s.dana.email, comments())).status).toBe(404);
    const post = await app.request(`/1NEON/api/t/${comments()}`, {
      method: "POST", headers: { "x-1neon": "1", "x-dev-user": s.dana.email, "content-type": "application/json" },
      body: JSON.stringify({ body: "Hidden draft" }),
    });
    expect(post.status).toBe(404);
    expect((await request(OP, comments(), "HEAD")).status).toBe(200);
    const draft = (await repo.getItem(s.acme.id, pid, iid))!;
    await repo.table.write([repo.itemOp({ ...draft, status: "issued" }, { version: draft.version })]);
    expect((await request(s.dana.email, comments())).status).toBe(200);
    expect(await repo.listAllAudit(s.acme.id)).toEqual(expect.arrayContaining([
      expect.objectContaining({ action: "invoice.opened", tier: "audit", target: iid, actorId: s.dana.id }),
    ]));
    expect(await repo.listAllAccess(s.acme.id)).toEqual([]);
    const bell = await request(s.raj.email, `${s.acme.id}/notifications`);
    expect(JSON.stringify(await bell.json())).not.toMatch(/item\.viewed|invoice\.opened/);
    const queued = await repo.table.query("OUTBOX");
    expect(queued.filter((r) => {
      const payload = r.payload as { event?: { action?: string } } | undefined;
      return ["item.viewed", "invoice.opened"].includes(payload?.event?.action ?? "");
    })).toEqual([]);
  });

  it("rejects missing, cross-tenant and hidden items, and never logs HEAD", async () => {
    for (const route of [path(), comments()]) expect((await request(s.dana.email, route, "HEAD")).status).toBe(200);
    expect((await request(undefined, path())).status).toBe(401);
    expect((await request(s.lee.email, comments())).status).toBe(404);
    expect((await request(s.dana.email, comments("i_missing"))).status).toBe(404);
    expect((await request(s.dana.email, `${s.harbor.id}/projects/${pid}/items/${iid}/comments`)).status).toBe(404);
    expect(await repo.listAllAccess(s.acme.id)).toHaveLength(0);
    expect(await repo.listAllAccess(s.harbor.id)).toHaveLength(0);
  });

  it("keeps flagged project reads in audit and out of access", async () => {
    const p = (await repo.getProject(s.acme.id, pid))!;
    await repo.saveProject({ ...p, flags: ["phi"], version: p.version + 1 }, { version: p.version });
    expect((await request(s.dana.email, path())).status).toBe(200);
    expect(await repo.listAllAccess(s.acme.id)).toEqual([]);
    expect(await repo.listAllAudit(s.acme.id)).toEqual(expect.arrayContaining([
      expect.objectContaining({ action: "project.opened_sensitive", tier: "audit", target: pid }),
    ]));
  });
});
