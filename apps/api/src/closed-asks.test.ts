// apps/api/src/closed-asks.test.ts - A closed project asks nothing of anyone on Home or the calendar; reopening asks again.


import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const OP = "pradeep@neon1.tech";
const EDITOR = "tomas@harborlineoutfitters.example";
let repo: Repo;
let s: Awaited<ReturnType<typeof seed>>;
let app: ReturnType<typeof createApp>;
let base: string;


beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  app = createApp({ cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), texter: new MemoryTexter(), storage: new MemoryStorage() });
  const pid = (await repo.listProjects(s.acme.id)).find((p) => p.key === "FLOW-1")!.id;
  base = `/t/${s.acme.id}/projects/${pid}/items`;
});


/** Call the API as a member of the seeded organization */
async function call(who: string, method: string, path: string, body?: unknown) {
  const r = await app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": who }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  return { status: r.status, json: text ? JSON.parse(text) : undefined };
}


describe("closed projects on Home", () => {
  it("stop listing their open work in Needs you and on the calendar, and list it again once reopened", async () => {
    const list = await call(OP, "GET", `/t/${s.acme.id}/projects`);
    const p = list.json.find((x: { key: string }) => x.key === "SEC-1");
    const items = `/t/${s.acme.id}/projects/${p.id}/items`;
    const due = new Date(Date.now() + 3 * 864e5).toISOString().slice(0, 10);
    const task = await call(OP, "POST", items, { kind: "task", title: "Check the battery light", assigneeId: (await repo.listMembers(s.acme.id)).find((m) => m.email === s.raj.email)?.userId, dueDate: due });
    expect(task.status).toBe(201);
    const home = async () => (await call(s.raj.email, "GET", `/t/${s.acme.id}/workspace?waiting=all`)).json.waiting as { itemId: string }[];
    expect((await home()).some((w) => w.itemId === task.json.id)).toBe(true);
    const closed = await call(OP, "POST", `/t/${s.acme.id}/projects/${p.id}/move`, { version: p.version, stageId: "closed" });
    expect(closed.json.stageId).toBe("closed");
    expect((await home()).some((w) => w.itemId === task.json.id)).toBe(false);
    // Nor is it late anywhere: the calendar, Coming up, or Home's counts
    const late = await call(OP, "PATCH", `${items}/${task.json.id}`, { version: task.json.version, dueDate: "2026-01-05" });
    expect(late.status).toBe(200);
    const cal = (await call(s.raj.email, "GET", `/t/${s.acme.id}/calendar`)).json;
    expect([...cal.overdue, ...cal.entries].some((e: { itemId?: string }) => e.itemId === task.json.id)).toBe(false);
    const up = (await call(s.raj.email, "GET", `/t/${s.acme.id}/upcoming`)).json;
    expect(JSON.stringify(up)).not.toContain(task.json.id);
    const glance = (await call(s.raj.email, "GET", `/t/${s.acme.id}/workspace`)).json.glance.find((g: { key: string }) => g.key === "SEC-1");
    expect(glance.overdue).toBe(0);
    const back = await call(OP, "POST", `/t/${s.acme.id}/projects/${p.id}/move`, { version: closed.json.version, stageId: "care" });
    expect(back.status).toBe(200);
    expect((await home()).some((w) => w.itemId === task.json.id)).toBe(true);
  });
});


describe("closing a project", () => {
  it("cancels the template's untouched starters as not needed, keeps the used ones, and reopening puts them back", async () => {
    const made = await call(OP, "POST", `/t/${s.acme.id}/projects`, { name: "Cloud move", template: "cloud_migration" });
    expect(made.status).toBe(201);
    const path = `/t/${s.acme.id}/projects/${made.json.id}`;
    const list = async () => (await repo.listItems(s.acme.id, made.json.id));
    const starters = (await list()).filter((i) => i.status === "open" && !["metric", "option", "purchase"].includes(i.kind));
    expect(starters.length).toBeGreaterThan(1);
    // One the team used: it stays open through the close
    const used = starters[0]!;
    expect((await call(OP, "PATCH", `${path}/items/${used.id}`, { version: used.version, title: `${used.title} (checked)` })).status).toBe(200);
    const closed = await call(OP, "POST", `${path}/move`, { version: made.json.version, stageId: "closed", reason: "Done another way" });
    expect(closed.status).toBe(200);
    const after = await list();
    expect(after.find((i) => i.id === used.id)!.status).toBe("open");
    const setAside = after.filter((i) => i.fields.notNeededFrom);
    expect(setAside.length).toBe(starters.length - 1);
    expect(setAside.every((i) => i.status === "cancelled")).toBe(true);
    const back = await call(OP, "POST", `${path}/move`, { version: closed.json.version, stageId: "care" });
    expect(back.status).toBe(200);
    const again = await list();
    for (const i of starters.slice(1)) {
      const now = again.find((x) => x.id === i.id)!;
      expect([now.status, now.fields.notNeededFrom]).toEqual(["open", undefined]);
    }
  });
});
