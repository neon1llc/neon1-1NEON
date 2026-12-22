// apps/api/src/agreement-opened.test.ts - Agreement reads stay in the authorized audit trail.

import { AGREEMENT_ACCEPTED, AGREEMENT_EDITION, AGREEMENT_TEXT, EARLIER_AGREEMENTS, sha256Hex } from "@1neon/domain";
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


// A fresh in-memory tenant store keeps these reads away from real accounts.
beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  app = createApp({ cfg, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage() });
});

/** Call the same tenant routes with a seeded identity. */
function request(email: string | undefined, path: string, init: RequestInit = {}) {
  return app.request(`/1NEON/api${path}`, {
    ...init,
    headers: { "content-type": "application/json", "x-1neon": "1", ...(email ? { "x-dev-user": email } : {}), ...init.headers },
  });
}

const agreement = () => `/t/${s.acme.id}/agreement`;
const opened = async () => (await repo.listAllAudit(s.acme.id)).filter((e) => e.action === "agreement.opened");


describe("agreement access audit", () => {
  it("records each authorized representation with the served edition and hash", async () => {
    const before = Date.now();
    const r = await request(s.dana.email, agreement(), { headers: { purpose: "prefetch" } });
    expect(r.status).toBe(200);
    const value = await r.json() as { edition: string; text: string; hash: string; history: unknown[]; signed: unknown };
    expect(value).toMatchObject({ edition: AGREEMENT_EDITION, text: AGREEMENT_TEXT, hash: await sha256Hex(AGREEMENT_TEXT) });
    expect(value.history.length).toBeGreaterThan(0);
    expect(value.signed).toBeTruthy();
    const events = await opened();
    expect(events).toHaveLength(1);
    const e = events[0]!;
    expect(e).toMatchObject({ tenantId: s.acme.id, actorId: s.dana.id, target: s.acme.id });
    expect(Date.parse(e.at)).toBeGreaterThanOrEqual(before);
    expect(Date.parse(e.at)).toBeLessThanOrEqual(Date.now());
    expect(e.summary).toContain(value.edition);
    expect(e.summary).toContain(value.hash);
    const recorded = JSON.stringify(e);
    expect(recorded).not.toContain(AGREEMENT_TEXT);
    expect(recorded).not.toContain("12 Harbor Road");
    expect(recorded).not.toContain(s.raj.email);
    expect(recorded).not.toContain(s.raj.name);
    expect((await request(s.dana.email, agreement())).status).toBe(200);
    expect(await opened()).toHaveLength(2);
  });

  it("preserves access for viewers and the history of older agreements", async () => {
    const member = (await repo.getMember(s.acme.id, s.dana.id))!;
    await repo.saveMember({ ...member, access: "viewer", version: member.version + 1 }, { version: member.version });
    const tenant = (await repo.getTenant(s.acme.id))!;
    const old = EARLIER_AGREEMENTS.find((a) => !AGREEMENT_ACCEPTED.includes(a.edition))!;
    const prior = tenant.agreements![0]!;
    await repo.saveTenant({ ...tenant, agreements: [{ ...prior, ref: old.edition, hash: old.hash }], version: tenant.version + 1 }, tenant.version);
    const r = await request(s.dana.email, agreement());
    expect(r.status).toBe(200);
    const value = await r.json() as { signed?: unknown; history: { ref: string; hash: string; text: string }[] };
    expect(value.signed).toBeUndefined();
    expect(value.history[0]).toMatchObject({ ref: old.edition, hash: old.hash, text: old.text });
    expect(await opened()).toEqual([expect.objectContaining({ actorId: s.dana.id, summary: expect.stringContaining(AGREEMENT_EDITION) })]);
  });

  it("does not record a HEAD request as a returned representation", async () => {
    const r = await request(s.raj.email, agreement(), { method: "HEAD" });
    expect(r.status).toBe(200);
    expect(await r.text()).toBe("");
    expect(await opened()).toHaveLength(0);
  });

  it("records nothing for unauthenticated or cross-tenant requests", async () => {
    expect((await request(undefined, agreement())).status).toBe(401);
    expect((await request(s.lee.email, agreement())).status).toBe(404);
    expect(await opened()).toHaveLength(0);
  });

  it("keeps reads out of changes and the bell, with full audit and export restricted to admins", async () => {
    expect((await request(s.dana.email, agreement())).status).toBe(200);
    const base = `/t/${s.acme.id}`;
    for (const path of [`${base}/activity`, `${base}/workspace`, `${base}/notifications`]) {
      const r = await request(s.raj.email, path);
      expect(r.status).toBe(200);
      expect(JSON.stringify(await r.json())).not.toContain("agreement.opened");
    }
    expect((await request(s.dana.email, `${base}/activity?tier=audit`)).status).toBe(403);
    expect((await request(s.dana.email, `${base}/activity?user=${s.dana.id}`)).status).toBe(403);
    expect((await request(s.dana.email, `${base}/export/history`)).status).toBe(403);
    expect((await request(s.raj.email, `${base}/activity?tier=audit`, { headers: { "x-dev-session": "unconfirmed" } })).status).toBe(403);
    for (const email of [s.raj.email, OP]) {
      const audit = await request(email, `${base}/activity?tier=audit`);
      expect(audit.status).toBe(200);
      expect(await audit.json()).toEqual(expect.arrayContaining([expect.objectContaining({ action: "agreement.opened" })]));
      const exported = await request(email, `${base}/export/history`);
      expect(exported.status).toBe(200);
      expect((await exported.json() as { audit: unknown[] }).audit).toEqual(expect.arrayContaining([expect.objectContaining({ action: "agreement.opened" })]));
    }
  });

  it("does not count repeated reads as work or hide the last change", async () => {
    const at = new Date(Date.now() - 3_600_000).toISOString();
    await repo.table.write([repo.auditOp({ tenantId: s.acme.id, actorId: s.raj.id, action: "org.profile", target: s.acme.id, summary: "Updated profile" }, at)]);
    for (let i = 0; i < 25; i++) expect((await request(OP, agreement())).status).toBe(200);
    const tenant = (await repo.getTenant(s.acme.id))!;
    expect(await lastActive({ repo, cfg }, tenant)).toBe(at);
    const workspace = await (await request(s.raj.email, `/t/${s.acme.id}/workspace`)).json() as { activity: { action: string }[] };
    expect(workspace.activity).toEqual(expect.arrayContaining([expect.objectContaining({ action: "org.profile" })]));
    expect(workspace.activity.some((e) => e.action === "agreement.opened")).toBe(false);
  });

  it("keeps signing separate and binds it to the current text", async () => {
    const tenant = (await repo.getTenant(s.acme.id))!;
    await repo.saveTenant({ ...tenant, agreements: [], version: tenant.version + 1 }, tenant.version);
    const shown = await (await request(s.raj.email, agreement())).json() as { edition: string; hash: string };
    const input = { ...shown, typedName: s.raj.name, consent: true, legalName: "Harborline Freight LLC", address: "12 Harbor Road", authority: true, choices: { caseStudies: "later", naming: "ask" } };
    const sign = (hash: string) => request(s.raj.email, `${agreement()}/sign`, { method: "POST", body: JSON.stringify({ ...input, hash }) });
    expect((await sign("0".repeat(64))).status).toBe(409);
    expect((await sign(shown.hash)).status).toBe(201);
    const events = await repo.listAllAudit(s.acme.id);
    expect(events.filter((e) => e.action === "agreement.opened")).toHaveLength(1);
    expect(events.filter((e) => e.action === "agreement.signed")).toHaveLength(1);
  });
});
