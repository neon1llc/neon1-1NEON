// apps/api/src/inspect.test.ts - The read-only page check: how it opens and ends, and, over every registered route,
// that it changes nothing, reads neon1's own and test organizations, and never shows a client's or a secret.


import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "./app.ts";
import { INSPECT_COOKIE, closeInspection, openInspection, withInspector } from "./inspect.ts";
import type { Deps } from "./lib/kit.ts";
import { MemoryPayments } from "./payments.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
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
    { put: { PK: "RECOMMISSION", SK: `${s.harbor.id}#r1`, id: "r1", tenantId: s.harbor.id, name: "Ridgeview" }, guard: always },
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
  token = (await openInspection(repo.table)).token;
});
afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); });

const call = (path: string, method = "GET", cookie = `${INSPECT_COOKIE}=${token}`) =>
  site.fetch(new Request(`https://neon1.tech/1NEON/api${path}`, { method, headers: { cookie, "content-type": "application/json", "x-1neon": "1" }, ...(["GET", "HEAD"].includes(method) ? {} : { body: "{}" }) }));

const routes = () => [...new Set(app.routes.filter((r) => r.method !== "ALL").map((r) => `${r.method} ${r.path.replace(/^\/1NEON\/api/, "")}`))].sort();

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
    token = (await openInspection(repo.table, 5)).token;
    expect((await call("/me", "GET", `${INSPECT_COOKIE}=${first}`)).status).toBe(401);
    expect((await call("/me")).status).toBe(200);
    vi.useFakeTimers({ now: Date.now() + 5 * 60_000 + 1 });
    expect((await call("/me")).status).toBe(401);
  });

  it("is never open longer than an hour, and keeps only the token's hash", async () => {
    await expect(openInspection(repo.table, 61)).rejects.toThrow();
    await expect(openInspection(repo.table, 0)).rejects.toThrow();
    await expect(openInspection(repo.table, Number.NaN)).rejects.toThrow();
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
    for (const r of writes) for (const p of await paths(r, s.acme.id)) {
      const res = await call(p, r.split(" ")[0]);
      expect([r, res.status, (await res.json() as { error: string }).error]).toEqual([r, 403, "read_only"]);
    }
    expect(table.snapshot()).toEqual(before);
  });

  it("opens every page of a test organization and neon1's own, and opening one saves and sends nothing", async () => {
    const before = table.snapshot();
    const reads = routes().filter((r) => r.startsWith("GET "));
    const seen: Record<string, number[]> = {};
    for (const r of reads) for (const tid of [s.acme.id, s.neon1.id]) for (const p of await paths(r, tid)) {
      const res = await call(p);
      const text = await res.text();
      expect(text, r).not.toContain(SECRET);
      (seen[r] ??= []).push(res.status);
    }
    expect(table.snapshot()).toEqual(before);
    expect((deps.mailer as MemoryMailer).sent).toEqual([]);
    expect(Object.entries(seen).filter(([, v]) => !v.some((x) => x < 400)).map(([r, v]) => `${r} ${[...new Set(v)]}`)).toEqual([
      // Switched off here (the forms' checks, AI credit), or asked for with a code nobody has
      "GET /check/challenge/:action 404", "GET /form-gate/:form 404", "GET /go/:code 404",
      "GET /me/ai-credit 404", "GET /me/credits 404", "GET /me/credits/quote 404",
      // Files are listed, but a link to one would outlive the check (neon1 has none here, so 404)
      "GET /t/:tid/docs/:did/download 403,404",
      // Nothing is in Trash here; the same refusal covers it
      "GET /t/:tid/export/trash/:pid/docs/:did/download 404",
    ]);
  }, 60_000);

  it("never opens a client's organization, or shows one anywhere", async () => {
    const people = [s.lee, s.noor];
    const words = [s.harbor, s.calder].flatMap((t) => [t.id, t.name, t.slug]).concat(people.flatMap((u) => [u.id, u.email, u.name]));
    for (const r of routes().filter((x) => x.startsWith("GET "))) for (const tid of [s.harbor.id, s.calder.id]) for (const p of await paths(r, tid)) {
      for (const path of [p, `${p}?test=1`, `${p}?q=ridgeview&test=1`]) {
        const res = await call(path);
        if (r.includes(":tid")) expect([r, res.status]).toEqual([r, 404]);
        const text = await res.text();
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
});
