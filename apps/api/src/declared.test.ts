// apps/api/src/declared.test.ts - No route is open by default (lib/allowed.ts, lib/declared.ts).


import { Hono } from "hono";
import { describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { ROUTES, allowedOn } from "./lib/allowed.ts";
import { declared } from "./lib/declared.ts";
import type { Env } from "./lib/http.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


describe("a route nobody declared", () => {
  it("stops the API from starting", () => {
    const app = declared(new Hono<Env>());
    expect(() => app.get("/t/:tid/new-thing", (c) => c.text("open"))).toThrow(/GET \/t\/:tid\/new-thing doesn't say who may use it/);
    expect(() => app.on(["POST"], "/new-thing", (c) => c.text("open"))).toThrow(/POST \/new-thing/);
    expect(() => app.all("/health", (c) => c.text("open"))).toThrow(/one method at a time/);
    expect(() => app.route("/", new Hono<Env>())).toThrow(/one method at a time/);
    // A name every object carries isn't a declaration
    expect(allowedOn("constructor")).toBeUndefined();
  });
});


describe("a route that forgot its own check", () => {
  // The declared floor alone, with handlers that check nothing
  const app = () => {
    const a = new Hono<Env>();
    a.use("*", async (c, next) => {
      const [access, operator, strong] = (c.req.header("as") ?? "").split(",");
      if (access !== undefined && access !== "") c.set("who", { user: { id: "u" } as never, actor: { userId: "u", operator: operator === "op", strongSession: strong === "strong" } });
      if (access === "admin" || access === "editor" || access === "viewer") c.set("access", access);
      await next();
    });
    const d = declared(a);
    d.put("/t/:tid/profile", (c) => c.text("in"));
    d.put("/t/:tid/stages", (c) => c.text("in"));
    d.post("/t/:tid/members/invite", (c) => c.text("in"));
    d.post("/t/:tid/agreement/sign", (c) => c.text("in"));
    d.post("/t/:tid/views", (c) => c.text("in"));
    d.get("/chat/inbox", (c) => c.text("in"));
    d.get("/me", (c) => c.text("in"));
    d.onError((e, c) => ("getResponse" in e ? (e as { getResponse(): Response }).getResponse() : c.text("no caller", 500)));
    return a;
  };
  it.each([
    ["PUT", "/t/x/profile", { viewer: 403, editor: 200, admin: 200, "none,op": 200, "": 500 }],
    ["PUT", "/t/x/stages", { editor: 403, admin: 403, "admin,,strong": 200, "none,op": 403, "none,op,strong": 200 }],
    ["POST", "/t/x/members/invite", { viewer: 403, editor: 403, admin: 200, "none,op": 200 }],
    ["POST", "/t/x/agreement/sign", { editor: 403, admin: 200, "admin,op": 403 }],
    ["POST", "/t/x/views", { admin: 403, "none,op": 200 }],
    ["GET", "/chat/inbox", { admin: 404, "none,op": 200, "": 500 }],
    // Registered ahead of sign-in by mistake: shut, not open
    ["GET", "/me", { viewer: 200, "": 500 }],
  ])("%s %s still turns away whoever its line doesn't name", async (method, path, expected) => {
    for (const [as, status] of Object.entries(expected)) expect([as, (await app().request(path, { method, headers: { as } })).status]).toEqual([as, status]);
  });
});


describe("the table", () => {
  const changes = Object.entries(ROUTES).filter(([route]) => !route.startsWith("GET "));

  it("has no line for a route that is gone", () => {
    // A local run: the only kind with the in-memory file store's routes
    const app = createApp({ cfg: { env: "local", publicUrl: "http://t", operatorEmails: [], devAuth: true }, repo: new Repo(new MemoryTable()), directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage() });
    const live = new Set(app.routes.map((r) => `${r.method} ${r.path.replace("/1NEON/api", "")}`));
    expect(Object.keys(ROUTES).filter((r) => !live.has(r))).toEqual([]);
  });

  it("gives a reason for every change that needs less than comment", () => {
    expect(changes.filter(([, line]) => (line === "anyone" || line === "read")).map(([route]) => route)).toEqual([]);
    expect(changes.filter(([route, line]) => line === "self" && !route.includes(" /me")).map(([route]) => route)).toEqual([]);
  });

  it("lets nobody but neon1 change anything outside one organization or their own account", () => {
    const outside = changes.filter(([route]) => !/ \/(t\/:tid|me)(\/|$)/.test(route) && allowedOn(route) !== "anyone");
    expect(outside.filter(([route]) => !["neon1", "manage_orgs"].includes(allowedOn(route)!)).map(([route]) => route)).toEqual([]);
  });
});
