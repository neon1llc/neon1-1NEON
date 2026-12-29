// apps/api/src/risk.test.ts - Risks follow the change item's write permissions and stay within their tenant.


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
let pid: string;


beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  app = createApp({ cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), texter: new MemoryTexter(), storage: new MemoryStorage() });
  pid = (await repo.listProjects(s.acme.id)).find((p) => p.key === "FLOW-1")!.id;
});


/** Call the API as a member of the seeded organization */
async function call(who: string, method: string, path: string, body?: unknown) {
  const r = await app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": who }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  return { status: r.status, json: text ? JSON.parse(text) : undefined };
}


async function addViewer() {
  const user = { ...s.dana, id: "u_risk_viewer", email: "risk-viewer@example.com", version: 1, updatedAt: new Date().toISOString() };
  await repo.createUser(user);
  const member = (await repo.getMember(s.acme.id, s.dana.id))!;
  await repo.saveMember({ ...member, userId: user.id, email: user.email, access: "viewer", version: 1 }, { create: true });
  return user.email;
}


describe("risk items", () => {
  it("lets an editor create, update, close, and delete a risk like a change", async () => {
    const base = `/t/${s.acme.id}/projects/${pid}/items`;
    const made = await call(EDITOR, "POST", base, { kind: "risk", title: "Provider may reject a token", fields: { likelihood: "high", impact: "high", mitigation: "Keep the current path available." } });
    expect(made.status).toBe(201);
    expect(made.json).toMatchObject({ kind: "risk", status: "open", fields: { likelihood: "high", impact: "high" } });
    const patched = await call(EDITOR, "PATCH", `${base}/${made.json.id}`, { version: 1, status: "doing", fields: { mitigation: "Keep the current path available and test before rollout." } });
    expect(patched.status).toBe(200);
    expect(patched.json.status).toBe("doing");
    const closed = await call(EDITOR, "PATCH", `${base}/${made.json.id}`, { version: 2, status: "done" });
    expect(closed.status).toBe(200);
    expect(closed.json.status).toBe("done");
    expect((await call(EDITOR, "DELETE", `${base}/${made.json.id}?version=3`)).status).toBe(200);
  });

  it("counts open risks as work on Home and puts the next review on the calendar", async () => {
    const review = new Date(Date.now() + 5 * 86_400_000).toISOString().slice(0, 10);
    const path = `/t/${s.acme.id}/projects/${pid}/items`;
    const before = await call(EDITOR, "GET", `/t/${s.acme.id}/workspace`);
    const made = await call(EDITOR, "POST", path, { kind: "risk", title: "Provider review is late", dueDate: review, fields: { likelihood: "medium", impact: "high", mitigation: "Confirm the test window with the provider." } });
    expect(made.status).toBe(201);
    const after = await call(EDITOR, "GET", `/t/${s.acme.id}/workspace`);
    const previous = before.json.glance.find((x: { key: string }) => x.key === "FLOW-1");
    const current = after.json.glance.find((x: { key: string }) => x.key === "FLOW-1");
    expect(current.total).toBe(previous.total + 1);
    const calendar = await call(EDITOR, "GET", `/t/${s.acme.id}/calendar?month=${review.slice(0, 7)}`);
    expect(calendar.json.entries).toEqual(expect.arrayContaining([expect.objectContaining({ kind: "risk", date: review, itemId: made.json.id })]));
  });

  it("leaves a risk out of its owner's Needs you until its review is near", async () => {
    const path = `/t/${s.acme.id}/projects/${pid}/items`;
    const owner = (await repo.listMembers(s.acme.id)).find((m) => m.email === EDITOR)!.userId;
    const fields = { likelihood: "low", impact: "medium", mitigation: "Confirm the date before booking." };
    const day = (n: number) => new Date(Date.now() + n * 86_400_000).toISOString().slice(0, 10);
    const add = async (title: string, dueDate?: string) => (await call(EDITOR, "POST", path, { kind: "risk", title, assigneeId: owner, dueDate, fields })).json.id as string;
    const [watched, later, soon] = [await add("No review date"), await add("Reviewed next month", day(30)), await add("Reviewed this week", day(2))];
    const asked = ((await call(EDITOR, "GET", `/t/${s.acme.id}/workspace?waiting=all`)).json.waiting as { itemId: string }[]).map((w) => w.itemId);
    expect(asked).toContain(soon);
    expect(asked).not.toContain(watched);
    expect(asked).not.toContain(later);
  });

  it("lets an admin and the operator create, update, close, and delete risks", async () => {
    const base = `/t/${s.acme.id}/projects/${pid}/items`;
    for (const who of ["priya@harborlineoutfitters.example", OP]) {
      const made = await call(who, "POST", base, { kind: "risk", title: "A vendor may miss the window", fields: { likelihood: "low", impact: "medium", mitigation: "Confirm the date before booking." } });
      expect(made.status).toBe(201);
      expect((await call(who, "PATCH", `${base}/${made.json.id}`, { version: 1, status: "doing" })).status).toBe(200);
      expect((await call(who, "PATCH", `${base}/${made.json.id}`, { version: 2, status: "done" })).status).toBe(200);
      expect((await call(who, "DELETE", `${base}/${made.json.id}?version=3`)).status).toBe(200);
    }
  });

  it("viewer_cannot_create_or_close_a_risk", async () => {
    const viewer = await addViewer();
    const base = `/t/${s.acme.id}/projects/${pid}/items`;
    const made = await call(EDITOR, "POST", base, { kind: "risk", title: "A possible outage", fields: { likelihood: "medium", impact: "high", mitigation: "Keep a rollback ready." } });
    expect(made.status).toBe(201);
    expect((await call(viewer, "POST", base, { kind: "risk", title: "Another risk", fields: { likelihood: "low", impact: "low", mitigation: "Monitor it." } })).status).toBe(403);
    expect((await call(viewer, "PATCH", `${base}/${made.json.id}`, { version: 1, status: "done" })).status).toBe(403);
    expect((await call(viewer, "DELETE", `${base}/${made.json.id}?version=1`)).status).toBe(403);
  });

  it("another tenant cannot read a risk", async () => {
    const other = (await repo.getMember(s.harbor.id, s.lee.id))!;
    await repo.saveMember({ ...other, status: "joined", joinedAt: new Date().toISOString(), version: other.version + 1 }, { version: other.version });
    const base = `/t/${s.acme.id}/projects/${pid}/items`;
    const made = await call(EDITOR, "POST", base, { kind: "risk", title: "Private risk", fields: { likelihood: "medium", impact: "high", mitigation: "Keep it inside this project." } });
    expect(made.status).toBe(201);
    expect((await call("lee@ridgeviewauto.example", "GET", `/t/${s.acme.id}/projects/${pid}`)).status).toBe(404);
    const isolated = await call("lee@ridgeviewauto.example", "GET", `/t/${s.harbor.id}/projects/${pid}`);
    expect(isolated.status).toBe(404);
    expect(JSON.stringify(isolated.json)).not.toContain("Private risk");
  });
});
