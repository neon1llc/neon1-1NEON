// apps/api/src/jobs.test.ts - Reset and its undo handed to the worker: starting, asking how it went, failing, one at a
// time, a worker that died, and the inline way when there is no worker. The worker here is a stand-in that notes what it
// was asked; runArchiveJob is what the real one runs.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "./app.ts";
import { runArchiveJob } from "./routes/archive.ts";
import { seed } from "./seed.ts";
import { LambdaWorker, MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const OP = "pradeep@neon1.tech";
const ADMIN = "priya@harborlineoutfitters.example";
let table: MemoryTable;
let repo: Repo;
let s: Awaited<ReturnType<typeof seed>>;
let asked: string[];
let worker: { start(id: string): Promise<void> } | undefined;

beforeEach(async () => {
  table = new MemoryTable();
  repo = new Repo(table);
  s = await seed(repo, OP);
  asked = [];
  worker = { start: async (id) => { asked.push(id); } };
});
afterEach(() => { vi.useRealTimers(); });

const deps = () => ({ cfg: { env: "local" as const, publicUrl: "https://neon1.tech", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage(), records: { put: async () => undefined }, worker });
const kit = () => ({ repo, d: deps(), cfg: deps().cfg }) as never;
const call = async (as: string, path: string, body?: unknown) => {
  const r = await createApp(deps()).request(`/1NEON/api${path}`, { method: body === undefined ? "GET" : "POST", headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  return { status: r.status, json: (await r.json().catch(() => ({}))) as Record<string, any> };
};
const asTest = async () => {
  const t = (await repo.getTenant(s.acme.id))!;
  await repo.saveTenant({ ...t, test: true, version: t.version + 1 }, t.version);
  return t;
};
const reset = (tid: string, name: string, query = "?job=1") => call(OP, `/orgs/${tid}/reset${query}`, { confirm: name, days: 7 });
const state = async (tid: string, id: string) => (await call(OP, `/orgs/${tid}/jobs/${id}`)).json;
const later = (minutes: number) => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(Date.now() + minutes * 60_000); };


describe("a reset and its undo through the worker", () => {
  it("answers at once with a job, and tells how it went with what the request would have said", async () => {
    const t = await asTest();
    const projects = (await repo.listProjectsWithTrash(t.id)).length;
    const r = await reset(t.id, t.name);
    expect([r.status, r.json]).toEqual([202, { job: asked[0] }]);
    // Nothing is done yet, and the job row holds nothing of the organization's
    expect((await repo.listProjectsWithTrash(t.id)).length).toBe(projects);
    expect(JSON.stringify(await table.query("JOB"))).not.toContain(t.name);
    expect(await state(t.id, asked[0]!)).toMatchObject({ state: "running" });
    expect(await runArchiveJob(kit(), asked[0]!)).toEqual({ ran: true });
    const done = await state(t.id, asked[0]!);
    expect(done).toMatchObject({ state: "done", result: { kind: "reset", tenantId: t.id, name: t.name } });
    expect(await repo.listProjectsWithTrash(t.id)).toEqual([]);
    // Delivered again, it isn't done again
    expect(await runArchiveJob(kit(), asked[0]!)).toEqual({ ran: false });

    const undo = await call(OP, `/archives/${t.id}/${done.result.stamp}/restore?job=1`, {});
    expect(undo.status).toBe(202);
    await runArchiveJob(kit(), asked[1]!);
    expect(await state(t.id, asked[1]!)).toMatchObject({ state: "done", result: { skipped: 0 } });
    expect((await repo.listProjectsWithTrash(t.id)).length).toBe(projects);
    expect((await table.query("JOB")).every((x) => !x.SK.startsWith("ORG#") && x.input === undefined)).toBe(true);
  });

  it("refuses at once what it can, and a second job while one runs, an older page's included", async () => {
    const t = await asTest();
    expect((await reset(t.id, "wrong name")).json.error).toBe("confirm");
    expect((await call(OP, `/archives/${t.id}/nothing/restore?job=1`, {})).status).toBe(404);
    expect(asked).toEqual([]);
    expect((await reset(t.id, t.name)).status).toBe(202);
    for (const query of ["?job=1", ""]) expect((await reset(t.id, t.name, query)).json.error).toBe("running");
    expect(asked).toHaveLength(1);
  });

  it("tells a failure in the refusal's own words, or the plain apology", async () => {
    const t = await asTest();
    await reset(t.id, t.name);
    const held = (await repo.getTenant(t.id))!;
    await repo.saveTenant({ ...held, hold: { at: new Date().toISOString(), by: "u", note: "Dispute" }, version: held.version + 1 }, held.version);
    await runArchiveJob(kit(), asked[0]!);
    expect(await state(t.id, asked[0]!)).toEqual({ state: "failed", error: "held", message: `${t.name} is on legal hold. Lift the hold first.` });
    const back = (await repo.getTenant(t.id))!;
    await repo.saveTenant({ ...back, hold: undefined, version: back.version + 1 }, back.version);
    await reset(t.id, t.name);
    const list = repo.listProjectsWithTrash.bind(repo);
    repo.listProjectsWithTrash = async () => { throw new TypeError("boom"); };
    await runArchiveJob(kit(), asked[1]!);
    repo.listProjectsWithTrash = list;
    expect(await state(t.id, asked[1]!)).toEqual({ state: "failed", error: "server_error", message: "Something went wrong on our side. Try again." });
  });

  it("counts a job whose worker died as stopped after 16 minutes, and lets the reset be finished", async () => {
    const t = await asTest();
    await reset(t.id, t.name);
    // Dies part way: the job stays taken and the organization half cleared
    const write = table.write.bind(table);
    let died = false;
    table.write = async (ops) => {
      if (died || ops.some((o) => "delete" in o && o.delete.PK.startsWith(`T#${t.id}#P#`))) {
        died = true;
        throw new Error("gone");
      }
      return write(ops);
    };
    await runArchiveJob(kit(), asked[0]!).catch(() => undefined);
    table.write = write;
    later(15);
    expect(await state(t.id, asked[0]!)).toMatchObject({ state: "running" });
    expect((await reset(t.id, t.name)).json.error).toBe("running");
    later(2);
    expect(await state(t.id, asked[0]!)).toMatchObject({ state: "failed" });
    expect((await reset(t.id, t.name)).status).toBe(202);
    await runArchiveJob(kit(), asked[1]!);
    expect(await state(t.id, asked[1]!)).toMatchObject({ state: "done" });
    expect((await repo.getTenant(t.id))!.resetting).toBeUndefined();
    expect(await repo.listProjectsWithTrash(t.id)).toEqual([]);
  });

  it("doesn't wait long for a job the worker never took", async () => {
    const t = await asTest();
    await reset(t.id, t.name);
    later(3);
    expect(await state(t.id, asked[0]!)).toMatchObject({ state: "failed" });
    // A very late delivery does nothing
    expect(await runArchiveJob(kit(), asked[0]!)).toEqual({ ran: false });
  });

  it("shows a job only to those who could start it, and only in its own organization", async () => {
    const t = await asTest();
    await reset(t.id, t.name);
    expect((await call(ADMIN, `/orgs/${t.id}/jobs/${asked[0]}`)).status).toBe(403);
    expect((await call(OP, `/orgs/${s.harbor.id}/jobs/${asked[0]}`)).status).toBe(404);
    expect((await call(OP, `/orgs/${t.id}/jobs/j_other`)).status).toBe(404);
  });
});


describe("without a worker to hand it to", () => {
  it("does the work in the request, as before", async () => {
    const t = await asTest();
    for (const [w, query] of [[undefined, "?job=1"], [{ start: async () => { throw new Error("unused"); } }, ""]] as const) {
      worker = w;
      const r = await reset(t.id, t.name, query);
      expect([r.status, r.json.kind]).toEqual([201, "reset"]);
      expect((await call(OP, `/archives/${t.id}/${r.json.stamp}/restore${query}`, {})).status).toBe(200);
    }
  });

  it("drops the job and does the work when the worker can't be asked", async () => {
    const t = await asTest();
    worker = { start: async () => { throw new Error("AccessDenied"); } };
    const r = await reset(t.id, t.name);
    expect([r.status, r.json.kind]).toEqual([201, "reset"]);
    expect(await table.query("JOB")).toEqual([]);
  });
});


describe("asking the worker", () => {
  it("invokes it without waiting, with the job's id alone", async () => {
    const w = new LambdaWorker("1neon-test-worker");
    const send = vi.fn().mockResolvedValueOnce({ StatusCode: 202 }).mockResolvedValueOnce({ StatusCode: 500 });
    Object.assign(w, { client: { send } });
    await w.start("j_1");
    const { FunctionName, InvocationType, Payload } = send.mock.calls[0]![0].input;
    expect([FunctionName, InvocationType, JSON.parse(new TextDecoder().decode(Payload))]).toEqual(["1neon-test-worker", "Event", { source: "1neon-job", id: "j_1" }]);
    await expect(w.start("j_2")).rejects.toThrow();
  });
});
