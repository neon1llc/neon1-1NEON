// apps/api/src/dates-held.test.ts - Which of a project's dates have moved, read back from the edits themselves, and
// who may read it. Memory store, synthetic text.


import { plusDays, todayIn } from "@1neon/domain";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const OP = "pradeep@neon1.tech";
const TOMAS = "tomas@harborlineoutfitters.example";
let app: ReturnType<typeof createApp>;
let repo: Repo;
let org: string;
let tid: string;
let proj: string;


beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  const s = await seed(repo, OP);
  app = createApp({ cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), texter: new MemoryTexter(), storage: new MemoryStorage() });
  tid = s.acme.id;
  org = `/t/${tid}`;
  proj = `${org}/projects/${(await repo.listProjects(tid)).find((x) => x.key === "SEC-1")!.id}`;
});


async function call(method: string, path: string, body?: unknown, as = OP) {
  const r = await app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  return { status: r.status, json: text ? JSON.parse(text) : undefined };
}
const day = (n: number) => plusDays(todayIn(), n);


describe("GET /t/:tid/projects/:pid/dates", () => {
  it("shows the client a moved finish and a moved deliverable, with who moved each, as neon1 sees them", async () => {
    // The seed's project has a finish; the deliverable's first date was set before today's edits
    const p = (await call("GET", proj)).json.project;
    const made = (await call("POST", `${proj}/deliverables`, { name: "Restore drill", dueDate: day(10) })).json;
    await call("PATCH", proj, { version: p.version, targetDate: day(40) });
    expect((await call("PATCH", `${proj}/deliverables/${made.id}`, { version: made.version, dueDate: day(17) })).status).toBe(200);
    const seen = await call("GET", `${proj}/dates`, undefined, TOMAS);
    expect(seen.status).toBe(200);
    expect(seen.json).toMatchObject({ approved: true, of: seen.json.dates.length });
    expect(seen.json.dates.find((d: { id: string }) => d.id === made.id)).toMatchObject({ title: "Restore drill", first: day(10), now: day(17), days: 7, moves: [{ from: day(10), to: day(17), by: expect.any(String) }] });
    expect(seen.json.dates.find((d: { id: string }) => d.id === "finish")).toMatchObject({ first: p.targetDate, now: day(40), moves: [{ from: p.targetDate, to: day(40) }] });
    expect((await call("GET", `${proj}/dates`)).json).toEqual(seen.json);
  });
  it("records what changed on a deliverable, and nothing for a save that changed nothing", async () => {
    const d = (await call("POST", `${proj}/deliverables`, { name: "Drill", dueDate: day(3) })).json;
    const edits = async () => (await repo.listAudit(tid, 200)).filter((e) => e.action === "deliverable.updated" && e.target === d.id);
    const same = (await call("PATCH", `${proj}/deliverables/${d.id}`, { version: d.version, name: "Drill" })).json;
    expect(await edits()).toEqual([]);
    await call("PATCH", `${proj}/deliverables/${d.id}`, { version: same.version, name: "Restore drill", dueDate: null });
    expect((await edits())[0]!.details).toEqual(['renamed "Drill" → "Restore drill"', expect.stringMatching(/^due date .* cleared$/)]);
  });
  it("is refused to someone outside the organization, like the project itself", async () => {
    const stranger = "nobody@elsewhere.example";
    expect((await call("GET", `${proj}/dates`, undefined, stranger)).status).toBe((await call("GET", proj, undefined, stranger)).status);
    expect((await call("GET", `${proj}/dates`, undefined, stranger)).status).toBeGreaterThanOrEqual(400);
    expect((await call("GET", `${org}/projects/pnothing/dates`)).status).toBe(404);
  });
});
