// apps/api/src/inspect.test.ts - The read-only page check: how it opens and ends, and, over every registered route,
// that it changes nothing, reads neon1's own and test organizations, and never shows a client's or a secret.


import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "./app.ts";
import { INSPECT_COOKIE, closeInspection, openInspection, readOnly, withInspector } from "./inspect.ts";
import type { Deps } from "./lib/kit.ts";
import { MemoryPayments } from "./payments.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { InspectTable } from "./store/inspect.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const OP = "pradeep@neon1.tech";
const SECRET = "do-not-show-this";
let table: MemoryTable, repo: Repo, deps: Deps, app: ReturnType<typeof createApp>, site: ReturnType<typeof withInspector>;
let s: Awaited<ReturnType<typeof seed>>;
let token: string;
let logs: string[];

// Harborline becomes a test organization; Ridgeview (invited client) and Calder (free account) stay clients
beforeEach(async () => {
  logs = [];
  vi.spyOn(console, "log").mockImplementation((x) => { logs.push(String(x)); });
  vi.spyOn(process.stdout, "write").mockImplementation((x) => { logs.push(String(x)); return true; });
  table = new MemoryTable();
  repo = new Repo(table);
  s = await seed(repo, OP);
  const t = (await repo.getTenant(s.acme.id))!;
  await repo.saveTenant({ ...t, test: true, version: t.version + 1 }, t.version);
  const always = { always: true } as const;
  await table.write([
    { put: { PK: "SESSION#jti", SK: "META", userId: s.pradeep.id, note: SECRET }, guard: always },
    { put: { PK: `EMAIL#${SECRET}`, SK: "USER", userId: s.pradeep.id }, guard: always },
    { put: { PK: "SIGNUP", SK: `${SECRET}@example.com`, name: SECRET }, guard: always },
    { put: { PK: `DEVMAIL#${SECRET}`, SK: "1", text: SECRET }, guard: always },
    { put: { PK: `USER#${s.pradeep.id}`, SK: "TOTP", secret: SECRET, confirmed: true }, guard: always },
    { put: { PK: `T#${s.acme.id}`, SK: `REPLY#${SECRET}` }, guard: always },
    { put: { PK: "RECOMMISSION", SK: `${s.harbor.id}#r1`, id: "r1", tenantId: s.harbor.id, orgName: s.harbor.name, scope: "org", by: s.lee.id, byName: s.lee.name, reason: "Open again", at: "2026-12-01T00:00:00.000Z", state: "open" }, guard: always },
  ]);
  deps = {
    cfg: { env: "prod", publicUrl: "https://neon1.tech", operatorEmails: [OP], devAuth: false },
    repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage(), texter: new MemoryTexter(), payments: new MemoryPayments(),
  };
  // A finished file and a page in the test organization, made the ordinary way
  const made = createApp({ ...deps, mailer: new MemoryMailer(), cfg: { ...deps.cfg, env: "local", devAuth: true }, payments: undefined });
  const post = async (path: string, b: object) => {
    const res = await made.request(`/1NEON/api/t/${s.acme.id}${path}`, { method: "POST", headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": OP }, body: JSON.stringify(b) });
    expect(res.status, path).toBeLessThan(300);
    return await res.json() as { doc: { id: string; key: string } };
  };
  for (const projectId of [undefined, (await repo.listProjects(s.acme.id))[0]!.id]) {
    const { doc } = await post("/docs", { name: "plan.pdf", contentType: "application/pdf", size: 3, ...(projectId ? { projectId } : {}) });
    await (deps.storage as MemoryStorage).put(doc.key, new Uint8Array(3), "application/pdf");
    await post(`/docs/${doc.id}/done${projectId ? `?p=${projectId}` : ""}`, {});
    await post(projectId ? `/projects/${projectId}/pages` : "/pages", { title: "Notes" });
  }
  app = createApp(deps);
  site = withInspector(app, deps);
  token = (await openInspection(repo.table, "prod")).token;
});
afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); });

const call = (path: string, method = "GET", cookie = `${INSPECT_COOKIE}=${token}`, body: object = {}) =>
  site.fetch(new Request(`https://neon1.tech/1NEON/api${path}`, { method, headers: { cookie, "content-type": "application/json", "x-1neon": "1" }, ...(["GET", "HEAD"].includes(method) ? {} : { body: JSON.stringify(body) }) }));

const routes = () => [...new Set(app.routes.filter((r) => r.method !== "ALL").map((r) => `${r.method} ${r.path.replace(/^\/1NEON\/api/, "")}`))].sort();

/** What would give away a client: its organizations and people */
const clientWords = () => [s.harbor, s.calder].flatMap((t) => [t.id, t.name, t.slug]).concat([s.lee, s.noor].flatMap((u) => [u.id, u.email, u.name]));

/** Real ids from one organization in a route's path, one path for each of its projects */
async function paths(route: string, tid: string) {
  const projects = await repo.listProjects(tid);
  const fill = async (pid: string | undefined) => {
    const items = pid ? await repo.listItems(tid, pid) : [];
    const docs = await repo.listDocs(tid, undefined);
    const pages = await repo.listPages(tid, route.includes(":pid") ? pid : undefined);
    const ids: Record<string, string | undefined> = { tid, pid, iid: items[0]?.id, did: docs[0]?.id, pgid: pages[0]?.id, uid: s.pradeep.id };
    return route.split(" ")[1]!.replace(/:(\w+)/g, (_, k: string) => ids[k] ?? "guess");
  };
  return [...new Set(await Promise.all((projects.length ? projects.map((p) => p.id) : [undefined]).map(fill)))];
}


describe("opening and ending a page check", () => {
  it("lets nobody in without the one open session", async () => {
    expect((await call("/me")).status).toBe(200);
    expect((await call("/me", "GET", `${INSPECT_COOKIE}=${"x".repeat(43)}`)).status).toBe(401);
    expect((await call("/me", "GET", `${INSPECT_COOKIE}=`)).status).toBe(401);
    expect((await call("/me", "GET", "")).status).toBe(401);
    await closeInspection(repo.table);
    expect((await call("/me")).status).toBe(401);
  });

  it("ends by itself, and at once when another opens", async () => {
    const first = token;
    token = (await openInspection(repo.table, "prod", 5)).token;
    expect((await call("/me", "GET", `${INSPECT_COOKIE}=${first}`)).status).toBe(401);
    expect((await call("/me")).status).toBe(200);
    vi.useFakeTimers({ now: Date.now() + 5 * 60_000 + 1 });
    expect((await call("/me")).status).toBe(401);
  });

  it("is never open longer than an hour, and keeps only the token's hash", async () => {
    await expect(openInspection(repo.table, "prod", 61)).rejects.toThrow();
    await expect(openInspection(repo.table, "prod", 0)).rejects.toThrow();
    await expect(openInspection(repo.table, "prod", Number.NaN)).rejects.toThrow();
    expect(JSON.stringify(table.snapshot())).not.toContain(token);
    expect(logs.join()).not.toContain(token);
  });

  it("logs every request without its query, and starts no session", async () => {
    logs = [];
    const res = await call("/clients/search?q=private-words&test=1");
    expect(res.headers.get("set-cookie")).toBeNull();
    expect(res.headers.get("cache-control")).toBe("no-store");
    expect(JSON.parse(logs.at(-1)!)).toMatchObject({ message: "inspection", method: "GET", path: "/1NEON/api/clients/search", status: 200 });
    expect(logs.join()).not.toContain("private-words");
  });

  it("counts each opening for the alarm", async () => {
    logs = [];
    const opened = await openInspection(repo.table, "prod");
    const line = JSON.parse(logs[0]!);
    expect(line).toMatchObject({ Env: "prod", InspectionOpened: 1, _aws: { CloudWatchMetrics: [{ Namespace: "1NEON", Dimensions: [["Env"]], Metrics: [{ Name: "InspectionOpened" }] }] } });
    expect(logs.join()).not.toContain(opened.token);
  });

  it("says little about a cookie that opens nothing", async () => {
    logs = [];
    await call("/t/private-words", "GET", `${INSPECT_COOKIE}=guess`);
    expect(logs.map((x) => JSON.parse(x))).toEqual([{ level: "warn", message: "inspection refused", status: 401 }]);
  });

  it("says it's busy when the table can't be read, and doesn't let the request through", async () => {
    vi.spyOn(repo.table, "get").mockRejectedValue(new Error("no table"));
    logs = [];
    const res = await call("/t/private-words");
    expect([res.status, (await res.json() as { error: string }).error]).toEqual([503, "busy"]);
    expect(logs.join()).not.toContain("private-words");
  });

  it("reads nothing for a request that skipped CloudFront", async () => {
    const locked = { ...deps, cfg: { ...deps.cfg, originLock: true, originSecret: "edge" } };
    site = withInspector(createApp(locked), locked);
    const read = vi.spyOn(repo.table, "get");
    expect((await call("/me")).status).toBe(403);
    expect(read).not.toHaveBeenCalled();
  });

  it("leaves everyone else's requests as they were", async () => {
    expect(await (await call("/health", "GET", "")).json()).toEqual(await (await app.request("/1NEON/api/health")).json());
    expect((await call("/me", "GET", "__Secure-1neon_at=x")).status).toBe(401);
  });
});


describe("what a page check may do, over every route", () => {
  it("refuses every change, and saves nothing", async () => {
    const before = table.snapshot();
    const writes = routes().filter((r) => !r.startsWith("GET "));
    expect(writes.length).toBeGreaterThan(80);
    const readsByPost = writes.filter((r) => r.endsWith("/pages/:pgid/sync"));
    expect(readsByPost).toEqual(["POST /t/:tid/pages/:pgid/sync", "POST /t/:tid/projects/:pid/pages/:pgid/sync"]);
    for (const r of writes) for (const p of await paths(r, s.acme.id)) {
      const res = await call(p, r.split(" ")[0], undefined, readsByPost.includes(r) ? { update: "AAA=" } : {});
      expect([r, res.status, (await res.json() as { error: string }).error]).toEqual([r, 403, "read_only"]);
    }
    expect(table.snapshot()).toEqual(before);
  });

  it("reads a written page, the one read asked for by POST, and saves nothing", async () => {
    const before = table.snapshot();
    const [org] = await repo.listPages(s.acme.id, undefined);
    const project = (await repo.listProjects(s.acme.id))[0]!.id;
    for (const p of [`/t/${s.acme.id}/pages/${org!.id}/sync`, `/t/${s.acme.id}/projects/${project}/pages/main/sync`]) {
      const res = await call(p, "POST");
      expect([p, res.status]).toEqual([p, 200]);
      expect(await res.json()).toHaveProperty("update");
      for (const update of ["AAA=", "", null]) expect([update, (await call(p, "POST", undefined, { update })).status]).toEqual([update, 403]);
    }
    expect((await call(`/t/${s.harbor.id}/pages/main/sync`, "POST")).status).toBe(404);
    // An unreadable place in the page is the caller's mistake, not a server error that sets off an alarm
    for (const vector of ["A", "/w=="]) expect([vector, (await call(`/t/${s.acme.id}/pages/${org!.id}/sync`, "POST", undefined, { vector })).status]).toEqual([vector, 400]);
    // The same ending on anything else, or another method, is still refused
    expect((await call(`/t/${s.acme.id}/pages/${org!.id}/sync`, "PUT")).status).toBe(403);
    expect((await call(`/t/${s.acme.id}/pages/${org!.id}/sync/x`, "POST")).status).toBe(403);
    expect(table.snapshot()).toEqual(before);
  });

  it("opens every page of a test organization and neon1's own, and opening one saves and sends nothing", async () => {
    const before = table.snapshot();
    const reads = routes().filter((r) => r.startsWith("GET "));
    const seen: Record<string, number[]> = {};
    for (const r of reads) for (const tid of [s.acme.id, s.neon1.id]) for (const p of await paths(r, tid)) {
      const res = await call(p);
      const text = await res.text();
      expect(res.status, r).toBeLessThan(500);
      expect(text, r).not.toContain(SECRET);
      for (const w of clientWords()) expect(text, `${r} shows ${w}`).not.toContain(w);
      (seen[r] ??= []).push(res.status);
    }
    expect(table.snapshot()).toEqual(before);
    expect((deps.mailer as MemoryMailer).sent).toEqual([]);
    expect(Object.entries(seen).filter(([, v]) => !v.some((x) => x < 400)).map(([r, v]) => `${r} ${[...new Set(v)]}`)).toEqual([
      // Switched off here (the forms' checks, AI credit), or asked for with a code nobody has
      "GET /check/challenge/:action 404", "GET /form-gate/:form 404", "GET /go/:code 404",
      "GET /me/ai-credit 404", "GET /me/credits 404", "GET /me/credits/quote 404",
      // No job was ever started here
      "GET /orgs/:tid/jobs/:id 404",
      // Files are listed, but a link to one would outlive the check (neon1 has none here, so 404)
      "GET /t/:tid/docs/:did/download 403,404",
      // Nothing is in Trash here; the same refusal covers it
      "GET /t/:tid/export/trash/:pid/docs/:did/download 404",
    ]);
  }, 60_000);

  it("never opens a client's organization, or shows one anywhere", async () => {
    const words = clientWords();
    for (const r of routes().filter((x) => x.startsWith("GET "))) for (const tid of [s.harbor.id, s.calder.id]) for (const p of await paths(r, tid)) {
      for (const path of [p, `${p}?test=1`, `${p}?q=ridgeview&test=1`]) {
        const res = await call(path);
        const text = await res.text();
        if (r.includes(":tid")) {
          expect([r, res.status]).toEqual([r, 404]);
          // The same answer as for an organization that doesn't exist, so asking can't tell whether one does
          expect(text, r).toBe(await (await call(path.replace(tid, "t_nobody"))).text());
        }
        for (const w of words) expect(text, `${r} shows ${w}`).not.toContain(w);
      }
    }
  }, 60_000);

  it("shows a test organization and neon1's own in the lists", async () => {
    const me = await (await call("/me")).json() as { orgs: { id: string }[] };
    expect(me.orgs.map((o) => o.id).sort()).toEqual([s.acme.id, s.neon1.id].sort());
    expect(JSON.stringify(await (await call("/clients?test=1")).json())).toContain("Harborline");
  });

  it("stops the moment an organization is no longer a test", async () => {
    expect((await call(`/t/${s.acme.id}`)).status).toBe(200);
    const t = (await repo.getTenant(s.acme.id))!;
    await repo.saveTenant({ ...t, test: undefined, version: t.version + 1 }, t.version);
    expect((await call(`/t/${s.acme.id}`)).status).toBe(404);
  });

  it("keeps a client's organization shut when it's marked as a test by mistake", async () => {
    const t = (await repo.getTenant(s.harbor.id))!;
    await repo.saveTenant({ ...t, test: true, version: t.version + 1 }, t.version);
    const members = await repo.listMembers(s.harbor.id);
    await table.write([{ put: { ...(await table.get(`T#${s.harbor.id}`, `MEMBER#${members[0]!.userId}`))!, email: "someone@a-real-client.com" }, guard: { always: true } }]);
    expect((await call(`/t/${s.harbor.id}`)).status).toBe(404);
    // Nor before the client is invited, when only neon1 is in it
    const row = (await table.get(`T#${s.harbor.id}`, `MEMBER#${members[0]!.userId}`))!;
    await table.write([...members.slice(1).map((m) => ({ delete: { PK: `T#${s.harbor.id}`, SK: `MEMBER#${m.userId}` } })), { put: { ...row, email: OP }, guard: { always: true } }]);
    expect((await call(`/t/${s.harbor.id}`)).status).toBe(404);
  });
});


// The two layers under the routes, asked directly: a route added later leans on them alone
describe("the narrowed table", () => {
  const put = (PK: string, SK: string, more: object = {}) => table.write([{ put: { PK, SK, note: SECRET, ...more }, guard: { always: true } }]);
  const narrowed = () => new InspectTable(repo.table, [OP]);
  /** Every way to read one row */
  const readings = async (PK: string, SK: string) => {
    const t = narrowed();
    return [await t.get(PK, SK), ...(await t.query(PK)), ...(await t.queryPage(PK, "", { limit: 10 })).rows].filter((r) => r?.SK === SK);
  };

  it("never gives a row that signs someone in, or belongs to nobody it may see", async () => {
    const rows: [string, string][] = [
      ["INSPECT", "SESSION"], ["SESSION#jti", "META"], [`EMAIL#${SECRET}`, "USER"], ["SIGNUP", `${SECRET}@example.com`], [`DEVMAIL#${SECRET}`, "1"],
      [`USER#${s.pradeep.id}`, "TOTP"], ["CONFIG", "OTHER"], ["COUNTER", "CLIENTID"], ["OUTBOX", "1"], ["A-KIND-ADDED-LATER", "1"],
    ];
    for (const [pk, sk] of rows) if (!(await repo.table.get(pk, sk))) await put(pk, sk);
    for (const [pk, sk] of rows) expect([pk, sk, await readings(pk, sk)]).toEqual([pk, sk, []]);
    // Inside an organization that opens, the rows that act still don't
    for (const sk of [`REPLY#${SECRET}`, "IDEM#1"]) {
      await put(`T#${s.acme.id}`, sk);
      expect(await narrowed().get(`T#${s.acme.id}`, sk)).toBeUndefined();
      expect(await narrowed().query(`T#${s.acme.id}`, sk)).toEqual([]);
    }
  });

  it("gives rows kept outside organizations only for those it may see", async () => {
    const kept = (tid: string): [string, string, object][] => [
      [`SLUG#${tid}`, "META", { tenantId: tid }], ["RECOMMISSION", `${tid}#r2`, { tenantId: tid }], ["ARCHIVE", `${tid}#1`, { tenantId: tid }], ["REQUEST#PENDING", tid, {}], [`T#${tid}`, "SOMETHING", {}], [`CHAT#${tid}`, "SOMETHING", {}],
    ];
    for (const [tid, shown] of [[s.acme.id, true], [s.neon1.id, true], [s.harbor.id, false], [s.calder.id, false]] as const) {
      for (const [pk, sk, more] of kept(tid)) {
        await put(pk, sk, more);
        expect([pk, Boolean(await narrowed().get(pk, sk))]).toEqual([pk, shown]);
        expect([pk, (await narrowed().query(pk)).some((r) => r.SK === sk)]).toEqual([pk, shown]);
      }
    }
    expect(await narrowed().get(`USER#${s.lee.id}`, "PROFILE")).toBeUndefined();
    expect(await narrowed().get(`USER#${s.pradeep.id}`, "PROFILE")).toBeDefined();
  });

  it("gives away nothing in a page's size or cursor", async () => {
    for (let i = 0; i < 5; i++) await put(`T#${s.harbor.id}#AUDIT`, `row${i}`);
    for (let i = 0; i < 5; i++) await put(`T#${s.acme.id}#AUDIT`, `row${i}`);
    for (const pk of [`T#${s.harbor.id}#AUDIT`, "T#nobody#AUDIT", "OUTBOX", "RECOMMISSION"]) expect(await narrowed().queryPage(pk, "", { limit: 2 })).toEqual({ rows: [], evaluated: 0 });
    expect(await narrowed().queryPage(`T#${s.acme.id}#AUDIT`, "row", { limit: 2 })).toMatchObject({ evaluated: 2, next: "row1" });
  });

  it("drops every write", async () => {
    const before = table.snapshot();
    const t = narrowed();
    await t.write([{ put: { PK: `T#${s.acme.id}`, SK: "NEW" }, guard: { always: true } }]);
    await t.increment("COUNTER", "X");
    expect([t.dropped, table.snapshot()]).toEqual([2, before]);
  });

  it("comes with services that refuse every call", async () => {
    const d = readOnly({ ...deps, trin: { model: {} as never, modelId: "m", monthlyUsd: 1 } }, narrowed());
    for (const service of [d.mailer, d.texter, d.payments, d.directory, d.storage, d.trin!.model]) {
      await expect((service as unknown as Record<string, () => Promise<void>>).anything!()).rejects.toMatchObject({ status: 403 });
    }
    // Whatever else the app is given stays behind, so a service added later is off here until someone adds it
    expect(Object.keys(d).sort()).toEqual(["cfg", "directory", "inspector", "mailer", "outbox", "payments", "repo", "storage", "texter", "trin"]);
  });
});
