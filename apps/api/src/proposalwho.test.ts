// apps/api/src/proposalwho.test.ts - What a proposal says about people and dates: whoever asked is the one it's prepared for,
// a vendor is never access to give, and neon1 sets how long its prices hold. And who may reopen a closed project.
// Memory store, synthetic data, dev identities.


import { plusDays, revisions, todayIn } from "@1neon/domain";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const OP = "pradeep@neon1.tech";
let repo: Repo;
let app: ReturnType<typeof createApp>;
let s: Awaited<ReturnType<typeof seed>>;

beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  app = createApp({ cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage() });
});
async function call(as: string, method: string, path: string, body?: unknown) {
  const r = await app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  return { status: r.status, json: text ? JSON.parse(text) : undefined };
}
/** A fresh project of Acme's with one shared option, and its path */
async function project() {
  const made = await call(s.raj.email, "POST", `/t/${s.acme.id}/projects`, { name: "New counters", people: [{ userId: s.raj.id, role: "decision_maker" }] });
  expect(made.status).toBe(201);
  const path = `/t/${s.acme.id}/projects/${made.json.id}`;
  expect((await call(OP, "POST", `${path}/items`, { kind: "option", status: "proposed", title: "A. One way", fields: { cost: "$900 fixed" } })).status).toBe(201);
  return { id: made.json.id as string, path };
}
const issue = async (path: string, body: Record<string, unknown> = {}) => call(OP, "POST", `${path}/proposals`, body);
const latest = async (id: string) => revisions(await repo.listItems(s.acme.id, id)).at(-1)!.p;


describe("who a proposal is prepared for", () => {
  it("is whoever asked first, not the approver or the first admin", async () => {
    const { id, path } = await project();
    await issue(path);
    expect((await latest(id)).snapshot.preparedFor?.name).toBe((await repo.getUser(s.raj.id))!.name);
    const ask = await call(s.dana.email, "POST", `${path}/items`, { kind: "request", title: "The counters freeze at noon", requestedBy: s.raj.id });
    expect(ask.json.requestedBy).toBe(s.dana.id);
    await issue(path);
    const { snapshot } = await latest(id);
    expect(snapshot.preparedFor?.name).toBe((await repo.getUser(s.dana.id))!.name);
    expect(snapshot.deciders).toEqual([(await repo.getUser(s.raj.id))!.name]);
  });
  it("is the person neon1 names on a request it writes down, who is never neon1", async () => {
    const { id, path } = await project();
    const ask = await call(OP, "POST", `${path}/items`, { kind: "request", title: "Called in: the counters freeze" });
    expect(ask.json.requestedBy).toBeUndefined();
    const name = (as: string, requestedBy: string | null, version: number) => call(as, "PATCH", `${path}/items/${ask.json.id}`, { version, requestedBy });
    expect((await name(OP, s.pradeep.id, 1)).status).toBe(400);
    expect((await name(s.raj.email, s.dana.id, 1)).status).toBe(403);
    expect((await name(OP, s.dana.id, 1)).status).toBe(200);
    await issue(path);
    expect((await latest(id)).snapshot.preparedFor?.email).toBe(s.dana.email);
    // neon1 can correct the name it gave, but never who wrote a request themselves
    expect((await name(OP, s.raj.id, 2)).status).toBe(200);
    const own = await call(s.dana.email, "POST", `${path}/items`, { kind: "request", title: "The counters freeze" });
    expect((await call(OP, "PATCH", `${path}/items/${own.json.id}`, { version: own.json.version, requestedBy: s.raj.id })).json.error).toBe("their_request");
    // Nor on one stored before 1NEON kept who asked
    const { requestedBy: _asked, ...old } = own.json;
    await repo.table.write([repo.itemOp({ ...old, version: 2 }, { version: 1 })]);
    expect((await call(OP, "PATCH", `${path}/items/${own.json.id}`, { version: 2, requestedBy: s.raj.id })).json.error).toBe("their_request");
  });
});

it("leaves a vendor off the access the client gives", async () => {
  const { id, path } = await project();
  for (const x of [{ title: "The till software" }, { title: "Harbor Tills, who sold it", fields: { vendor: true } }]) expect((await call(OP, "POST", `${path}/items`, { kind: "asset", ...x })).status).toBe(201);
  await issue(path);
  expect((await latest(id)).snapshot.assets).toEqual(["The till software"]);
});

it("holds the prices until the day neon1 sets, a month without one, and refuses a day gone by or years off", async () => {
  const { id, path } = await project();
  const today = todayIn(s.acme.timeZone);
  await issue(path);
  expect((await latest(id)).checkBy).toBe(plusDays(today, 30));
  expect((await issue(path, { goodUntil: plusDays(today, 75) })).status).toBe(201);
  expect((await latest(id)).checkBy).toBe(plusDays(today, 75));
  for (const goodUntil of [plusDays(today, -1), plusDays(today, 400)]) expect((await issue(path, { goodUntil })).status).toBe(400);
});

it("only neon1 reopens a closed project; the client reports a problem on it", async () => {
  const { id, path } = await project();
  const move = async (as: string, stageId: string) => call(as, "POST", `${path}/move`, { version: (await repo.getProject(s.acme.id, id))!.version, stageId, reason: "Finished" });
  expect((await move(OP, "closed")).status).toBe(200);
  expect((await move(s.raj.email, "care")).status).toBe(403);
  expect((await call(s.dana.email, "POST", `${path}/items`, { kind: "incident", title: "A counter froze again" })).status).toBe(201);
  expect((await move(OP, "care")).status).toBe(200);
});
