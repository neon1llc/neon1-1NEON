// apps/api/src/clients.test.ts - Clients and Settings in All clients (docs/clients.md): the list with its alert
// counts and dates, keyword search with snippets, tags and the test switch, turning an organization or one
// account off and on, timed ends lifted by the hourly pass, bulk actions with per-organization results, the
// 1NEON-wide pause and GET /status, and that none of it is open to anyone but super.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryPusher, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";
import { liftDue } from "./routes/clients.ts";
import { forgetPause } from "./lib/pause.ts";


const OP = "pradeep@neon1.tech";
const PRIYA = "priya@harborlineoutfitters.example";
const TOMAS = "tomas@harborlineoutfitters.example";
const HOUR = 3600 * 1000;
const cfg = { env: "local" as const, publicUrl: "https://neon1.tech", operatorEmails: [OP], devAuth: true, signup: true };
let app: ReturnType<typeof createApp>;
let repo: Repo;
let s: Awaited<ReturnType<typeof seed>>;

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["Date"] });
  forgetPause();
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  app = createApp({ cfg: cfg as never, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), pusher: new MemoryPusher(), storage: new MemoryStorage() });
});
afterEach(() => vi.useRealTimers());

const as = (email: string, path: string, method = "GET", b?: unknown) =>
  app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": email }, body: b === undefined ? undefined : JSON.stringify(b) });
const json = async <T = Record<string, unknown>>(r: Response) => (await r.json()) as T;
const later = (ms: number) => new Date(Date.now() + ms).toISOString();

interface Row { id: string; name: string; kind: string; tags: string[]; access: string; accessUntil?: string; alerts: { red: number; amber: number; neon1: number }; people: { userId: string; email: string; state: string }[]; createdAt: string; clientSince?: string }


describe("the Clients list", () => {
  it("lists every client with kind, access, people, dates, and alert counts, and only for super", async () => {
    const r = await as(OP, "/clients");
    expect(r.status).toBe(200);
    const { clients } = await json<{ clients: Row[] }>(r);
    const acme = clients.find((c) => c.id === s.acme.id)!;
    expect(acme).toMatchObject({ kind: "client", access: "open", tags: [] });
    expect(acme.people.some((p) => p.email === PRIYA)).toBe(true);
    // super is never listed among an organization's people
    expect(acme.people.some((p) => p.email === OP)).toBe(false);
    expect(acme.clientSince).toBe(acme.createdAt);
    expect(Object.keys(acme.alerts)).toEqual(["red", "amber", "neon1"]);
    // neon1's own organization isn't a client
    expect(clients.some((c) => c.name === "neon1")).toBe(false);
    expect((await as(PRIYA, "/clients")).status).toBe(403);
    expect((await as(PRIYA, "/clients/search?q=ab")).status).toBe(403);
  });

  it("counts a client's team without neon1, so a lone client is still asked to invite theirs", async () => {
    const { counts } = await json<{ counts: { people: number; team: number } }>(await as(OP, `/t/${s.acme.id}/workspace`));
    const listed = (await json<{ clients: Row[] }>(await as(OP, "/clients"))).clients.find((c) => c.id === s.acme.id)!;
    expect(counts.team).toBe(listed.people.length);
    expect(counts.people).toBeGreaterThan(counts.team);
  });

  it("hides test organizations unless asked", async () => {
    await as(OP, `/orgs/${s.acme.id}/meta`, "PATCH", { test: true });
    expect((await json<{ clients: Row[] }>(await as(OP, "/clients"))).clients.some((c) => c.id === s.acme.id)).toBe(false);
    const shown = (await json<{ clients: Row[]; tags: string[] }>(await as(OP, "/clients?test=1")));
    expect(shown.clients.find((c) => c.id === s.acme.id)).toMatchObject({ kind: "test", tags: ["test"] });
    expect(shown.tags).toContain("test");
    // All clients Projects has the same switch
    const projects = await json<{ orgs: { id: string }[] }>(await as(OP, "/all/projects?test=1"));
    expect(projects.orgs.some((o) => o.id === s.acme.id)).toBe(true);
    expect((await json<{ orgs: { id: string }[] }>(await as(OP, "/all/projects"))).orgs.some((o) => o.id === s.acme.id)).toBe(false);
  });

  it("creates test organizations without exposing them in the regular client lists", async () => {
    const input = { name: "Practice organization", test: true };
    expect((await as(PRIYA, "/orgs", "POST", input)).status).toBe(403);
    const created = await as(OP, "/orgs", "POST", input);
    expect(created.status).toBe(201);
    const { id } = await json<{ id: string }>(created);
    expect(await repo.getTenant(id)).toMatchObject({ test: true, tags: ["test"] });
    expect((await json<{ clients: Row[] }>(await as(OP, "/clients"))).clients.some((c) => c.id === id)).toBe(false);
    expect((await json<{ clients: Row[] }>(await as(OP, "/clients?test=1"))).clients.find((c) => c.id === id)).toMatchObject({ kind: "test", tags: ["test"] });
    expect((await json<{ orgs: { id: string }[] }>(await as(OP, "/all/projects"))).orgs.some((o) => o.id === id)).toBe(false);
    const normal = await as(OP, "/orgs", "POST", { name: "Regular organization" });
    expect(normal.status).toBe(201);
    const regular = await json<{ id: string; test?: boolean }>(normal);
    expect(regular.test).toBeUndefined();
    expect((await json<{ clients: Row[] }>(await as(OP, "/clients"))).clients.some((c) => c.id === regular.id)).toBe(true);
    expect((await as(OP, "/orgs", "POST", { name: "neon1", test: true })).status).toBe(409);
  });

  it("finds words inside an organization's work and answers with a snippet and where it is", async () => {
    const { clients } = await json<{ clients: Row[] }>(await as(OP, "/clients"));
    const name = clients.find((c) => c.id === s.acme.id)!.name;
    const word = name.split(/\s+/)[0]!;
    const { hits } = await json<{ hits: Record<string, { where: string; text: string }[]> }>(await as(OP, `/clients/search?q=${encodeURIComponent(word)}`));
    expect(hits[s.acme.id]?.[0]).toMatchObject({ where: "Name" });
    expect(hits[s.acme.id]![0]!.text.toLowerCase()).toContain(word.toLowerCase());
    // A person's address matches too
    const byPerson = await json<{ hits: Record<string, { where: string }[]> }>(await as(OP, "/clients/search?q=priya@"));
    expect(byPerson.hits[s.acme.id]?.some((h) => h.where === "Person")).toBe(true);
    // One letter is too few to search
    expect((await json<{ hits: object }>(await as(OP, "/clients/search?q=a"))).hits).toEqual({});
  });

  it("finds an invoice by the number on a check, each organization's under its own name", async () => {
    type Hits = { hits: Record<string, { id: string; where: string; text: string; href?: string }[]> };
    const find = async (q: string) => (await json<Hits>(await as(OP, `/clients/search?q=${encodeURIComponent(q)}`))).hits;
    // Another organization with the same invoice number, as two projects with one key would give
    const other = await json<{ id: string }>(await as(OP, "/orgs", "POST", { name: "Second shop" }));
    const [mine] = (await repo.listProjects(s.acme.id)).filter((p) => p.key === "SEC-1");
    const first = (await repo.listItems(s.acme.id, mine!.id)).find((i) => i.fields.number === "INV-SEC-1-01")!;
    const copy = { ...mine!, id: "p_copy", tenantId: other.id };
    await repo.table.write([repo.projectOp(copy, { create: true }), repo.itemOp({ ...first, tenantId: other.id, projectId: copy.id, id: "i_copy" }, { create: true })]);
    const slug = (await repo.getTenant(s.acme.id))!.slug;
    for (const q of ["INV-SEC-1-01", "inv sec 1 01", "SEC-1-01", " sec101 ", "#INV-SEC-1-01"]) {
      const hits = await find(q);
      expect(hits[s.acme.id]![0], q).toMatchObject({ id: `i:${first.id}`, where: "SEC-1 invoice", href: `/o/${slug}/projects/SEC-1/invoices/${first.id}` });
      expect(hits[s.acme.id]![0]!.text).toMatch(/^INV-SEC-1-01 · \$[\d,.]+/);
      expect(hits[s.acme.id]!.filter((h) => h.id === `i:${first.id}`)).toHaveLength(1);
      expect(hits[other.id]!.map((h) => h.id), q).toEqual(["i:i_copy"]);
      expect(Object.keys(hits).sort(), q).toEqual([s.acme.id, other.id].sort());
    }
    // A project key alone still finds the project first
    expect((await find("SEC-1"))[s.acme.id]![0]!.where).toBe("Project");
    expect((await as(PRIYA, "/clients/search?q=INV-SEC-1-01")).status).toBe(403);
  });
});


describe("tags", () => {
  it("cleans what super types, records each change in activity, and keeps the test tag with the test switch", async () => {
    const r = await as(OP, `/orgs/${s.acme.id}/meta`, "PATCH", { tags: ["Case Custom Software", "retail", "retail", "!!"] });
    expect(r.status).toBe(200);
    expect((await json(r)).tags).toEqual(["case-custom-software", "retail"]);
    const activity = await json<{ action: string; details?: string[] }[]>(await as(OP, `/t/${s.acme.id}/activity`));
    expect(activity.find((a) => a.action === "org.tagged")?.details).toEqual(["tag case-custom-software added", "tag retail added"]);
    await as(OP, `/orgs/${s.acme.id}/meta`, "PATCH", { test: true });
    expect((await repo.getTenant(s.acme.id))?.tags).toContain("test");
    await as(OP, `/orgs/${s.acme.id}/meta`, "PATCH", { test: false });
    const t = await repo.getTenant(s.acme.id);
    expect(t?.test).toBeUndefined();
    expect(t?.tags).not.toContain("test");
    expect((await as(PRIYA, `/orgs/${s.acme.id}/meta`, "PATCH", { tags: ["x"] })).status).toBe(403);
  });
});


describe("turning off", () => {
  it("shuts the organization's people out with super's note, keeps super in, and lifts on turning on", async () => {
    const tid = s.acme.id;
    expect((await as(OP, `/orgs/${tid}/off`, "POST", { note: "Paused while we sort out billing." })).status).toBe(200);
    const r = await as(PRIYA, `/t/${tid}/projects`);
    expect(r.status).toBe(403);
    expect(await json(r)).toMatchObject({ error: "off", message: "Paused while we sort out billing." });
    // It still lists for them, saying why
    const me = await json<{ orgs: { id: string; off?: string }[] }>(await as(PRIYA, "/me"));
    expect(me.orgs.find((o) => o.id === tid)?.off).toBe("Paused while we sort out billing.");
    expect((await as(OP, `/t/${tid}/projects`)).status).toBe(200);
    expect((await json<{ clients: Row[] }>(await as(OP, "/clients"))).clients.find((c) => c.id === tid)?.access).toBe("off");
    expect((await as(OP, `/orgs/${tid}/on`, "POST", {})).status).toBe(200);
    expect((await as(PRIYA, `/t/${tid}/projects`)).status).toBe(200);
  });

  it("turns one account off without touching the rest, and never super", async () => {
    const tid = s.acme.id;
    const people = (await json<{ clients: Row[] }>(await as(OP, "/clients"))).clients.find((c) => c.id === tid)!.people;
    const tomas = people.find((p) => p.email === TOMAS)!;
    expect((await as(OP, `/orgs/${tid}/members/${tomas.userId}/off`, "POST", {})).status).toBe(200);
    expect((await as(TOMAS, `/t/${tid}/projects`)).status).toBe(403);
    expect((await as(PRIYA, `/t/${tid}/projects`)).status).toBe(200);
    const own = await json<{ action: string; actorId: string }[]>(await as(OP, `/t/${tid}/activity?user=${tomas.userId}`));
    expect(own.some((a) => a.action === "account.off")).toBe(true);
    expect((await as(OP, `/orgs/${tid}/members/${tomas.userId}/on`, "POST", {})).status).toBe(200);
    expect((await as(TOMAS, `/t/${tid}/projects`)).status).toBe(200);
  });

  it("ends on its own when its time comes, as do timed suspensions", async () => {
    const tid = s.acme.id;
    await as(OP, `/orgs/${tid}/off`, "POST", { until: later(2 * HOUR) });
    expect((await as(PRIYA, `/t/${tid}/projects`)).status).toBe(403);
    expect((await as(OP, `/orgs/${tid}/off`, "POST", { until: later(-HOUR) })).status).toBe(409);
    vi.setSystemTime(Date.now() + 3 * HOUR);
    // Already open before the pass runs, then cleared by it with an activity line
    expect((await as(PRIYA, `/t/${tid}/projects`)).status).toBe(200);
    expect((await liftDue({ repo })).lifted).toBe(1);
    expect((await repo.getTenant(tid))?.off).toBeUndefined();
    await as(OP, `/orgs/${tid}/suspend`, "POST", { until: later(HOUR) });
    expect((await repo.getTenant(tid))?.suspended?.until).toBeTruthy();
    vi.setSystemTime(Date.now() + 2 * HOUR);
    await liftDue({ repo });
    expect((await repo.getTenant(tid))?.suspended).toBeUndefined();
    const activity = await json<{ action: string; summary: string }[]>(await as(OP, `/t/${tid}/activity`));
    expect(activity.filter((a) => a.summary.endsWith("as set")).map((a) => a.action)).toEqual(["access.recommissioned", "access.on"]);
  });

  it("refuses a date in the past", async () => {
    expect((await as(OP, `/orgs/${s.acme.id}/off`, "POST", { until: later(-HOUR) })).status).toBe(400);
  });
});


describe("bulk actions", () => {
  it("acts on each organization on its own and says which were skipped and why", async () => {
    const ids = (await json<{ clients: Row[] }>(await as(OP, "/clients"))).clients.map((c) => c.id);
    expect(ids.length).toBeGreaterThan(1);
    const tagged = await json<{ done: string[]; skipped: unknown[] }>(await as(OP, "/clients/bulk", "POST", { ids, action: "tag", tags: ["Q1 review"] }));
    expect(tagged.done.length).toBe(ids.length);
    const again = await json<{ done: string[]; skipped: { why: string }[] }>(await as(OP, "/clients/bulk", "POST", { ids, action: "tag", tags: ["q1-review"] }));
    expect(again.done).toEqual([]);
    expect(again.skipped.every((x) => x.why === "already has it")).toBe(true);
    const off = await json<{ done: string[] }>(await as(OP, "/clients/bulk", "POST", { ids: [s.acme.id], action: "off", note: "Back Monday.", until: later(48 * HOUR) }));
    expect(off.done).toEqual([s.acme.id]);
    expect((await as(OP, "/clients/bulk", "POST", { ids: [s.acme.id], action: "open" })).status).toBe(200);
    expect((await repo.getTenant(s.acme.id))?.off).toBeUndefined();
    expect((await as(OP, "/clients/bulk", "POST", { ids: [s.acme.id], action: "tag" })).status).toBe(400);
    expect((await as(PRIYA, "/clients/bulk", "POST", { ids, action: "off" })).status).toBe(403);
  });
});


describe("the 1NEON-wide pause", () => {
  it("makes every organization read only for everyone but neon1, closes sign-up, and says so publicly", async () => {
    expect(await json(await as(OP, "/status"))).toEqual({ pause: null, signup: "open" });
    const set = await as(OP, "/platform/pause", "PUT", { on: true, note: "Moving data. Back by noon.", until: later(2 * HOUR) });
    expect(set.status).toBe(200);
    const status = await app.request("/1NEON/api/status");
    expect(status.headers.get("cache-control")).toBe("public, max-age=30");
    expect(await json(status)).toMatchObject({ pause: { note: "Moving data. Back by noon." }, signup: "paused" });
    const r = await as(PRIYA, `/t/${s.acme.id}/projects`, "POST", { name: "New", template: "blank" });
    expect(r.status).toBe(403);
    expect(await json(r)).toMatchObject({ error: "paused", message: "Moving data. Back by noon." });
    expect((await as(PRIYA, `/t/${s.acme.id}/projects`)).status).toBe(200);
    expect((await as(OP, `/t/${s.acme.id}/projects`, "POST", { name: "New", template: "blank" })).status).toBeLessThan(400);
    expect((await as(PRIYA, "/platform/pause", "PUT", { on: false })).status).toBe(403);
    // The pause ends at its time without anyone acting
    vi.setSystemTime(Date.now() + 3 * HOUR);
    forgetPause();
    expect((await json(await as(OP, "/status"))).pause).toBeNull();
  });

  it("lists every timer with where it is stated", async () => {
    const p = await json<{ timers: { id: string; stated?: string }[]; pause: unknown }>(await as(OP, "/platform"));
    expect(p.pause).toBeNull();
    expect(p.timers.find((t) => t.id === "free-final")?.stated).toBe("Privacy policy");
    expect(p.timers.find((t) => t.id === "call-again")?.stated).toBeUndefined();
  });
});
