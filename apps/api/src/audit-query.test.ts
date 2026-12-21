// apps/api/src/audit-query.test.ts - Audit scans preserve order and visibility across pages.

import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { inChangesFeed, type Tenant } from "@1neon/domain";
import { describe, expect, it, vi } from "vitest";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { lastActive } from "./routes/suspensions.ts";
import { DynamoTable } from "./store/dynamo.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";
import type { Config } from "./config.ts";
import type { Row } from "./store/types.ts";


/** Build sortable audit rows without writing unrelated tenant data. */
function audit(tid: string, n: number, action: string, actorId = "member", ttl?: number): Row {
  const at = new Date(Date.UTC(2025, 0, 1) + n * 1000).toISOString();
  return { PK: `T#${tid}#AUDIT`, SK: `${at}#${n}`, type: "audit", id: String(n), tenantId: tid, at, action, actorId, target: tid, summary: action, ...(ttl === undefined ? {} : { ttl }) };
}


describe("audit matching", () => {
  it("finds older changes behind reads without repeatedly querying the same prefix", async () => {
    const table = new MemoryTable();
    const repo = new Repo(table);
    await table.write([
      { put: audit("a", 0, "org.profile"), guard: { always: true } },
      ...Array.from({ length: 350 }, (_, i) => ({ put: audit("a", i + 1, "agreement.opened"), guard: { always: true as const } })),
    ]);
    const query = vi.spyOn(table, "queryPage");
    const found = await repo.listAuditMatching("a", 1, (e) => inChangesFeed(e.action));
    expect(found.map((e) => e.action)).toEqual(["org.profile"]);
    expect(query.mock.calls).toHaveLength(5);
    expect(query.mock.calls.map(([, , o]) => o.after)).toEqual([undefined, ...[350, 250, 150, 50].map((n) => audit("a", n, "").SK)]);
  });
});

describe("paged audit safety", () => {
  it("returns the requested number of matches across pages in descending order", async () => {
    const table = new MemoryTable();
    const repo = new Repo(table);
    await table.write(Array.from({ length: 400 }, (_, i) => ({
      put: audit("a", i, i % 2 ? "agreement.opened" : "org.profile", "member", i === 398 ? 1 : undefined),
      guard: { always: true as const },
    })));
    const found = await repo.listAuditMatching("a", 150, (e) => inChangesFeed(e.action));
    expect(found.map((e) => Number(e.id))).toEqual(Array.from({ length: 150 }, (_, i) => 396 - i * 2));
  });

  it("bounds feeds while searching the full history for inactivity", async () => {
    const table = new MemoryTable();
    const repo = new Repo(table);
    const change = audit("a", 0, "org.profile");
    await table.write([
      { put: change, guard: { always: true } },
      ...Array.from({ length: 2100 }, (_, i) => ({ put: audit("a", i + 1, "agreement.opened"), guard: { always: true as const } })),
      { put: audit("a", 2101, "org.profile", "system"), guard: { always: true } },
      { put: audit("a", 2102, "org.profile", "stripe"), guard: { always: true } },
      { put: audit("b", 2103, "org.profile"), guard: { always: true } },
    ]);
    const query = vi.spyOn(table, "queryPage");
    expect(await repo.listAuditMatching("a", 1, (e) => e.action === "agreement.opened")).toHaveLength(1);
    expect(query).toHaveBeenCalledTimes(2);
    const tenant = { id: "a", createdAt: "2020-01-01T00:00:00.000Z" } as Tenant;
    const cfg = { operatorEmails: [] } as unknown as Config;
    query.mockClear();
    expect(await repo.listAuditMatching("a", 1, (e) => e.action === "org.profile" && e.actorId === "member")).toEqual([]);
    expect(query.mock.calls.reduce((sum, [, , o]) => sum + o.limit, 0)).toBe(2000);
    expect(await lastActive({ repo, cfg }, tenant)).toBe(change.at);
    await table.write([{ put: { PK: "T#a", SK: "ACTIVE", at: "2026-01-01T00:00:00.000Z" }, guard: { always: true } }]);
    expect(await lastActive({ repo, cfg }, tenant)).toBe("2026-01-01T00:00:00.000Z");
  });

  it("uses an exclusive cursor when a newer event arrives between pages", async () => {
    const table = new MemoryTable();
    const repo = new Repo(table);
    await table.write(Array.from({ length: 205 }, (_, i) => ({ put: audit("a", i, i % 100 === 0 ? "org.profile" : "agreement.opened"), guard: { always: true as const } })));
    const page = table.queryPage.bind(table);
    let inserted = false;
    vi.spyOn(table, "queryPage").mockImplementation(async (...args) => {
      const result = await page(...args);
      if (!inserted) {
        inserted = true;
        await table.write([{ put: audit("a", 999, "org.profile"), guard: { always: true } }]);
      }
      return result;
    });
    const found = await repo.listAuditMatching("a", 3, (e) => inChangesFeed(e.action));
    expect(found.map((e) => e.id)).toEqual(["200", "100", "0"]);
  });

  it("continues through expired pages in both sort directions", async () => {
    const table = new MemoryTable();
    await table.write([
      ...[1, 2, 3, 4, 5].map((n) => ({ put: { PK: "p", SK: `x${n}`, ...(n === 3 || n === 4 ? { ttl: 1 } : {}) }, guard: { always: true as const } })),
      { put: { PK: "p", SK: "y1" }, guard: { always: true } },
    ]);
    const first = await table.queryPage("p", "x", { limit: 2, reverse: true });
    expect(first).toEqual({ rows: [{ PK: "p", SK: "x5" }], evaluated: 2, next: "x4" });
    const second = await table.queryPage("p", "x", { limit: 2, reverse: true, after: first.next });
    expect(second).toEqual({ rows: [{ PK: "p", SK: "x2" }], evaluated: 2, next: "x2" });
    expect((await table.queryPage("p", "x", { limit: 2, reverse: true, after: second.next })).rows.map((r) => r.SK)).toEqual(["x1"]);
    expect((await table.queryPage("p", "x", { limit: 5 })).rows.map((r) => r.SK)).toEqual(["x1", "x2", "x5"]);
    await table.write([{ put: { PK: "p", SK: "x6" }, guard: { always: true } }]);
    expect((await table.queryPage("p", "x", { limit: 2, reverse: true })).rows.map((r) => r.SK)).toEqual(["x6", "x5"]);
  });

  it("passes Dynamo's evaluated key through even when all returned rows have expired", async () => {
    const client = new DynamoDBClient({ region: "us-east-1", credentials: { accessKeyId: "x", secretAccessKey: "x" } });
    const table = new DynamoTable("synthetic", client);
    const send = vi.fn()
      .mockResolvedValueOnce({ Items: [{ PK: "p", SK: "x2", ttl: 1 }], LastEvaluatedKey: { PK: "p", SK: "x2" } })
      .mockResolvedValueOnce({ Items: [{ PK: "p", SK: "x1" }] });
    Object.assign(table, { doc: { send } });
    const first = await table.queryPage("p", "x", { limit: 1, reverse: true });
    expect(first).toEqual({ rows: [], evaluated: 1, next: "x2" });
    const second = await table.queryPage("p", "x", { limit: 1, reverse: true, after: first.next });
    expect(second.rows).toEqual([{ PK: "p", SK: "x1" }]);
    expect(send.mock.calls[1]![0].input).toMatchObject({
      TableName: "synthetic", ConsistentRead: true, ScanIndexForward: false, Limit: 1,
      KeyConditionExpression: "PK = :pk AND begins_with(SK, :p)",
      ExclusiveStartKey: { PK: "p", SK: "x2" },
    });
    client.destroy();
  });
});

describe("audit visibility", () => {
  it("keeps private, operator-only and read events out of client feeds", async () => {
    const repo = new Repo(new MemoryTable());
    const op = "pradeep@neon1.tech";
    const s = await seed(repo, op);
    const cfg = { env: "local" as const, publicUrl: "https://example.invalid", operatorEmails: [op], devAuth: true };
    const app = createApp({ cfg, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage() });
    const tid = s.acme.id;
    const event = { tenantId: tid, actorId: s.dana.id, target: tid, summary: "Test change" };
    await repo.table.write([
      repo.auditOp({ ...event, action: "org.profile" }, "2090-01-01T00:00:00.000Z"),
      repo.auditOp({ ...event, action: "invoice.drafted" }, "2090-01-02T00:00:00.000Z"),
      repo.auditOp({ ...event, action: "org.stages", to: s.dana.id }, "2090-01-03T00:00:00.000Z"),
      repo.auditOp({ ...event, action: "agreement.opened" }, "2090-01-04T00:00:00.000Z"),
      repo.auditOp({ ...event, tenantId: s.harbor.id, action: "project.created", summary: "Other tenant only" }, "2090-01-05T00:00:00.000Z"),
    ]);
    const request = (email: string, path: string) => app.request(`/1NEON/api/t/${tid}${path}`, { headers: { "x-1neon": "1", "x-dev-user": email } });
    for (const path of ["/activity", "/workspace", "/notifications"]) {
      const r = await request(s.raj.email, path);
      expect(r.status).toBe(200);
      const body = JSON.stringify(await r.json());
      expect(body).toContain("org.profile");
      expect(body).not.toContain("Other tenant only");
      for (const action of ["invoice.drafted", "org.stages", "agreement.opened"]) expect(body).not.toContain(action);
    }
    expect((await request(s.dana.email, "/activity?tier=audit")).status).toBe(403);
    expect((await request(s.dana.email, `/activity?user=${s.dana.id}`)).status).toBe(403);
    const full = await request(s.raj.email, "/activity?tier=audit");
    expect(full.status).toBe(200);
    expect(JSON.stringify(await full.json())).toContain("agreement.opened");
  });
});
