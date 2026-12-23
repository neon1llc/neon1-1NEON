// apps/api/src/calendar-project.test.ts - A calendar event links only to its own organization's projects, when made and when edited.


import { beforeEach, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const OP = "pradeep@neon1.tech";
let app: ReturnType<typeof createApp>;
let repo: Repo;
let s: Awaited<ReturnType<typeof seed>>;

beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  app = createApp({
    cfg: { env: "local", publicUrl: "https://neon1.tech", operatorEmails: [OP], devAuth: true },
    repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage(),
  });
});

/** Call the API as Harborline's admin and parse the JSON reply */
async function call(method: string, path: string, body: unknown) {
  const r = await app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": s.raj.email }, body: JSON.stringify(body) });
  return { status: r.status, json: (await r.json()) as { id: string; error?: string; projectId?: string } };
}


it("refuses another organization's project on create and on edit, and keeps its own", async () => {
  const own = (await repo.listProjects(s.acme.id))[0]!;
  const theirs = (await repo.listProjects(s.harbor.id))[0]!;
  const events = `/t/${s.acme.id}/events`;
  const event = { title: "Cutover", kind: "meeting", date: "2027-01-12" };
  expect((await call("POST", events, { ...event, projectId: theirs.id })).status).toBe(400);

  const made = await call("POST", events, event);
  expect(made.status).toBe(201);
  const one = `${events}/${made.json.id}`;
  const refused = await call("PATCH", one, { version: 1, projectId: theirs.id });
  expect([refused.status, refused.json.error]).toEqual([400, "invalid"]);
  const kept = await repo.getCalEvent(s.acme.id, made.json.id);
  expect([kept?.projectId, kept?.version]).toEqual([undefined, 1]);

  // Its own project links, stays through an unrelated edit, and comes off again
  expect((await call("PATCH", one, { version: 1, projectId: own.id })).json.projectId).toBe(own.id);
  expect((await call("PATCH", one, { version: 2, title: "Cutover, moved" })).json.projectId).toBe(own.id);
  expect((await call("PATCH", one, { version: 3, projectId: null })).json.projectId).toBeUndefined();
});
