// apps/api/src/archive-race.test.ts - Repeated resets and restores of one organization never queue a notice twice.


import { expect, it } from "vitest";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";

// Worker mode keeps sent notices on the table, as on dev, so a restore that re-queues them conflicts
it("resets and restores again and again with every keep, queueing no notice twice", async () => {
  const repo = new Repo(new MemoryTable());
  const s = await seed(repo, "pradeep@neon1.tech");
  const t0 = (await repo.getTenant(s.acme.id))!;
  await repo.saveTenant({ ...t0, test: true, version: t0.version + 1 }, t0.version);
  const app = createApp({ cfg: { env: "local", publicUrl: "https://neon1.tech", operatorEmails: ["pradeep@neon1.tech"], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage(), outbox: "worker" });
  const call = async (path: string, body: unknown) => { const r = await app.request(`/1NEON/api${path}`, { method: "POST", headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": "pradeep@neon1.tech" }, body: JSON.stringify(body) }); return { s: r.status, j: (await r.json()) as Record<string, unknown> }; };
  const queued = async () => (await repo.table.query("OUTBOX")).length;
  for (const keep of [{}, { people: true }, { settings: true }, { files: true }, { people: true, settings: true }, {}]) {
    const r = await call(`/orgs/${t0.id}/reset`, { confirm: t0.name, days: 1, keep: { people: false, settings: false, files: false, ...keep } });
    const before = await queued();
    const x = await call(`/archives/${t0.id}/${String(r.j.stamp)}/restore`, {});
    expect(await queued()).toBe(before + 1); // only org.restored
    expect([JSON.stringify(keep), r.s, x.s, x.j.message]).toEqual([JSON.stringify(keep), 201, 200, undefined]);
  }
});
