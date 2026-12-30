// apps/api/src/permission-checks.test.ts - Who is turned away where a route asks for more than its line in
// lib/allowed.ts, and on moving and duplicating items. Each refusal here is one no other test makes.

import { Member, User, newId } from "@1neon/domain";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "./app.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { ADMIN, EDITOR, OP, VIEWER, at, call, from, itemsOf, make, repo, s, tid, to, twoProjects } from "./test/two-projects.ts";


beforeEach(twoProjects);

const STAFF = "second@neon1.tech";

/** The seeded project that has a page */
const seeded = async () => (await repo.listProjects(tid)).find((p) => p.key === "FLOW-1")!.id;

/** The same data behind another configuration, called as someone */
function other(as: string, env: "local" | "dev", operatorEmails: string[]) {
  const two = createApp({ cfg: { env, publicUrl: "https://neon1.tech", operatorEmails, devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage() });
  return (path: string, body?: unknown) => two.request(`/1NEON/api${path}`, { method: body ? "POST" : "GET", headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, body: body ? JSON.stringify(body) : undefined });
}

/** Someone new: in the organization at this access, or in none. Nobody here has a passkey or authenticator app */
async function person(email: string, name: string, access?: Member["access"]) {
  const ts = new Date().toISOString();
  const u = User.parse({ id: newId("u"), email, name, version: 1, createdAt: ts, updatedAt: ts, updatedBy: s.pradeep.id });
  await repo.createUser(u);
  if (access) await repo.saveMember(Member.parse({ tenantId: tid, userId: u.id, email, name, access, status: "joined", invitedBy: s.pradeep.id, invitedAt: ts, joinedAt: ts, version: 1, createdAt: ts, updatedAt: ts, updatedBy: s.pradeep.id }), { create: true });
  return u;
}

describe("moving and duplicating items", () => {
  it("refuses a viewer, and changes nothing", async () => {
    const item = await make({ title: "Stays put" });
    for (const [verb, target] of [["move", to], ["duplicate", to], ["duplicate", from]] as const) {
      const r = await call(VIEWER, "POST", `${at(from)}/items/${item.id}/${verb}`, { projectId: target });
      expect(r.status, `${verb} ${JSON.stringify(r.json)}`).toBe(403);
    }
    expect((await call(VIEWER, "POST", `${at(from)}/move`, { tenantId: tid })).status).toBe(403);
    expect((await itemsOf(from)).map((i) => i.title)).toEqual(["Stays put"]);
    expect(await itemsOf(to)).toEqual([]);
  });
});

describe("routes that ask for more than their line", () => {
  it("doesn't take a viewer's page changes on sync", async () => {
    const page = `/t/${tid}/projects/${await seeded()}/pages/main/sync`;
    expect((await call(VIEWER, "POST", page, {})).status).toBe(200);
    expect((await call(VIEWER, "POST", page, { update: "AAA=" })).status).toBe(403);
  });

  it("doesn't let a viewer replace a page's file", async () => {
    const file = { name: "page.md", contentType: "text/markdown", size: 12, projectId: await seeded(), pageId: "main" };
    expect((await call(VIEWER, "POST", `/t/${tid}/docs`, file)).status).toBe(403);
    expect(await repo.listDocs(tid, file.projectId)).toEqual([]);
  });

  it("asks an admin for a confirmed sign-in before managing people", async () => {
    const weak = "wren@harborlineoutfitters.example";
    await person(weak, "Wren Lowe", "admin");
    const invite = { email: "new@harborlineoutfitters.example", name: "New Person", access: "viewer" };
    const r = await call(weak, "POST", `/t/${tid}/members/invite`, invite);
    expect(r.status, JSON.stringify(r.json)).toBe(403);
    expect(r.json.error).toBe("strong_auth_required");
  });

  it("keeps the full and per-person activity views to a confirmed admin", async () => {
    const weak = "wren@harborlineoutfitters.example";
    await person(weak, "Wren Lowe", "admin");
    for (const query of ["tier=audit", "tier=access", `user=${s.raj.id}`]) {
      for (const as of [VIEWER, EDITOR, weak]) expect((await call(as, "GET", `/t/${tid}/activity?${query}`)).status, `${as} ${query}`).toBe(403);
      expect((await call(ADMIN, "GET", `/t/${tid}/activity?${query}`)).status, query).toBe(200);
    }
  });

  it("keeps the organization's profile to its admins", async () => {
    const before = (await repo.getTenant(tid))!;
    const r = await call(EDITOR, "PUT", `/t/${tid}/profile`, { place: "Albany, NY", link: "" });
    expect(r.status, JSON.stringify(r.json)).toBe(403);
    expect(await repo.getTenant(tid)).toEqual(before);
  });

  it("takes a recommission request only from the organization's own people", async () => {
    // neon1 staff who aren't listed in the organization can open it, but can't ask on its behalf
    await person(STAFF, "Second Staff");
    const r = await other(STAFF, "local", [OP, STAFF])(`/t/${tid}/recommission`, { scope: "org", reason: "Please" });
    expect(r.status).toBe(403);
    expect(await r.text()).toContain("own people");
  });

  it("can't be used to report a private message that isn't yours to see", async () => {
    const sent = await call(EDITOR, "POST", `/t/${tid}/chat`, { text: "Could we talk about the invoice?", private: true });
    expect(sent.status, JSON.stringify(sent.json)).toBe(201);
    const report = `/t/${tid}/chat/${sent.json.message.id}/report`;
    expect((await call(VIEWER, "POST", report)).status).toBe(404);
    expect((await call(ADMIN, "POST", report)).status).toBe(404);
  });

  it("keeps a test identity's mail to itself and neon1", async () => {
    vi.stubEnv("MACHINE_SIGNIN", "1");
    const one = "neon1llc.test+one@gmail.com", two = "neon1llc.test+two@gmail.com";
    await person(one, "Test One");
    await person(two, "Test Two");
    const read = (as: string) => other(as, "dev", [OP])(`/dev/mail?to=${encodeURIComponent(one)}`);
    expect((await read(two)).status).toBe(403);
    expect((await read(one)).status).toBe(200);
    expect((await read(OP)).status).toBe(200);
    vi.unstubAllEnvs();
  });
});
