// apps/api/src/app.test.ts - API behavior that matters most: identity, tenant isolation, access
// levels, and conflict handling.


import { eventLinks, linkUrl } from "./lib/links.ts";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { CustomMessageTriggerEvent } from "aws-lambda";
import { createApp } from "./app.ts";
import { message } from "./handlers/auth-triggers.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";
import { caller } from "./test/api.ts";


// A signed approval or acceptance: the typed name and the consent box
const SIGN = { typedName: "Priya Raman", consent: true };


// Each test gets a fresh in-memory store with the demo data, and calls the app as a given person
const OP = "pradeep@neon1.tech";
let app: ReturnType<typeof createApp>;
let repo: Repo;
let mailer: MemoryMailer;
let s: Awaited<ReturnType<typeof seed>>;


// Fresh store, seed, and app for every test; dev auth stands in for Cognito
beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  mailer = new MemoryMailer();
  s = await seed(repo, OP);
  app = createApp({
    cfg: { env: "local", publicUrl: "https://neon1.tech", operatorEmails: [OP], devAuth: true },
    repo,
    directory: new MemoryDirectory(),
    mailer,
    storage: new MemoryStorage(),
  });
});


/** Call the API as `as` (an email, or undefined for anonymous) and parse the JSON reply */
const call = caller(() => app);


// A private organization neon1 starts for itself: no members, no email, and open to its operator
describe("operator-started organization", () => {
  it("is made with a name only, has no members, sends nothing, and the operator can use and invite into it", async () => {
    const before = mailer.sent.length;
    const made = await call(OP, "POST", "/orgs", { name: "Clinic Vet" });
    expect(made.status).toBe(201);
    const tid = made.json.id as string;
    expect((await call(OP, "GET", `/t/${tid}/members`)).json.members ?? []).toHaveLength(0);
    expect(mailer.sent.length).toBe(before);
    expect((await call("tomas@harborlineoutfitters.example", "GET", `/t/${tid}/members`)).status).toBe(404);
    const project = await call(OP, "POST", `/t/${tid}/projects`, { idempotencyKey: "a".repeat(16), name: "Front desk intake", template: "blank", workflow: "neon" });
    expect(project.status).toBe(201);
  });
});


// Who may call at all, and what the first visit records
describe("identity", () => {
  it("refuses anonymous callers", async () => {
    expect((await call(undefined, "GET", "/me")).status).toBe(401);
  });

  it("refuses writes without the CSRF header", async () => {
    const r = await app.request("/1NEON/api/me", { method: "PATCH", headers: { "x-dev-user": "tomas@harborlineoutfitters.example" }, body: "{}" });
    expect(r.status).toBe(403);
  });

  it("lists only my organizations, and the operator sees all", async () => {
    const dana = await call("tomas@harborlineoutfitters.example", "GET", "/me");
    expect(dana.json.orgs.map((o: { name: string }) => o.name)).toEqual(["Harborline Outfitters"]);
    const op = await call(OP, "GET", "/me");
    expect(op.json.operator).toBe(true);
    expect(op.json.orgs).toHaveLength(4);
  });

  it("joins nobody on a first visit, and lists the invitation", async () => {
    const lee = "lee@ridgeviewauto.example";
    const me = await call(lee, "GET", "/me");
    expect(me.json.orgs).toEqual([]);
    expect(me.json.invitations).toEqual([{ tenantId: s.harbor.id, slug: s.harbor.slug, name: s.harbor.name, inviter: "neon1", invitedAt: expect.any(String) }]);
    expect((await repo.getMember(s.harbor.id, s.lee.id))!).toMatchObject({ status: "invited", version: 1 });
    // An inviter nobody knows any more is neon1
    const m = (await repo.getMember(s.harbor.id, s.lee.id))!;
    await repo.saveMember({ ...m, invitedBy: "u_gone", version: m.version + 1 }, { version: m.version });
    expect((await call(lee, "GET", "/me")).json.invitations[0].inviter).toBe("neon1");
    // Only an active organization's invitation is shown
    const t = (await repo.getTenant(s.harbor.id))!;
    await repo.saveTenant({ ...t, status: "archived", version: t.version + 1 }, t.version);
    expect((await call(lee, "GET", "/me")).json).not.toHaveProperty("invitations");
    expect((await call(lee, "POST", `/me/invitations/${s.harbor.id}/accept`)).status).toBe(404);
  });

  it("opens an organization only once its invitation is accepted", async () => {
    const lee = "lee@ridgeviewauto.example", at = `/t/${s.harbor.id}`;
    for (const [method, path] of [["GET", at], ["GET", `${at}/projects`], ["GET", `${at}/members`], ["POST", `${at}/projects`]] as const) {
      const r = await call(lee, method, path, method === "POST" ? { name: "Too soon" } : undefined);
      expect([r.status, r.json.error], `${method} ${path}`).toEqual([403, "invitation_waiting"]);
    }
    expect((await call(lee, "POST", `/me/invitations/${s.harbor.id}/accept`)).status).toBe(200);
    expect((await call(lee, "GET", at)).status).toBe(200);
    expect((await call(lee, "POST", `${at}/projects`, { name: "In now" })).status).toBe(201);
    const me = await call(lee, "GET", "/me");
    expect(me.json.orgs.map((o: { id: string }) => o.id)).toEqual([s.harbor.id]);
    expect(me.json).not.toHaveProperty("invitations");
  });

  it("lets only the person invited accept, and answers everyone else as an outsider", async () => {
    const tomas = "tomas@harborlineoutfitters.example", accept = (as: string, tid: string) => call(as, "POST", `/me/invitations/${tid}/accept`);
    const outsider = await call(tomas, "GET", `/t/${s.harbor.id}`);
    expect(await accept(tomas, s.harbor.id)).toEqual(outsider);
    expect(await accept(tomas, "t_nowhere")).toEqual(outsider);
    expect((await repo.getMember(s.harbor.id, s.lee.id))!.status).toBe("invited");
    const m = (await repo.getMember(s.harbor.id, s.lee.id))!;
    await repo.saveMember({ ...m, status: "deactivated", version: m.version + 1 }, { version: m.version });
    expect(await accept("lee@ridgeviewauto.example", s.harbor.id)).toEqual(outsider);
    expect((await repo.getMember(s.harbor.id, s.lee.id))!.status).toBe("deactivated");
  });

  it("keeps a suspension and an off mark through accepting", async () => {
    const m = (await repo.getMember(s.harbor.id, s.lee.id))!, at = new Date().toISOString();
    await repo.saveMember({ ...m, suspended: { at, why: "super" }, off: { at, by: s.pradeep.id }, version: m.version + 1 } as typeof m, { version: m.version });
    expect((await call("lee@ridgeviewauto.example", "POST", `/me/invitations/${s.harbor.id}/accept`)).status).toBe(200);
    expect(await repo.getMember(s.harbor.id, s.lee.id)).toMatchObject({ status: "joined", suspended: { at }, off: { at } });
    expect((await call("lee@ridgeviewauto.example", "GET", `/t/${s.harbor.id}`)).json.error).toBe("off");
  });

  it("still joins neon1's own operator by itself, and asks someone an admin once marked as joined", async () => {
    const op = (await repo.getMember(s.harbor.id, s.pradeep.id))!;
    await repo.saveMember({ ...op, status: "invited", joinedAt: undefined, version: op.version + 1 }, { version: op.version });
    const me = await call(OP, "GET", "/me");
    expect(me.json).not.toHaveProperty("invitations");
    expect(await repo.getMember(s.harbor.id, s.pradeep.id)).toMatchObject({ status: "joined", joinedAt: expect.any(String) });
    expect((await repo.listAudit(s.harbor.id, 50)).filter((e) => e.action === "member.joined" && e.actorId === s.pradeep.id)).toHaveLength(1);
    const lee = (await repo.getMember(s.harbor.id, s.lee.id))!;
    await repo.saveMember({ ...lee, status: "joined", version: lee.version + 1 }, { version: lee.version });
    expect((await call("lee@ridgeviewauto.example", "GET", "/me")).json).toMatchObject({ orgs: [], invitations: [{ tenantId: s.harbor.id }] });
    expect((await call("lee@ridgeviewauto.example", "GET", `/t/${s.harbor.id}`)).json.error).toBe("invitation_waiting");
    // People shows them as invited, they don't count as the admin an organization keeps, and the invitation can go again
    const listed = (await call(OP, "GET", `/t/${s.harbor.id}/members`)).json.find((m: { userId: string }) => m.userId === s.lee.id);
    expect(listed.status).toBe("invited");
    const own = (await repo.getMember(s.harbor.id, s.pradeep.id))!;
    expect((await call(OP, "PATCH", `/t/${s.harbor.id}/members/${s.pradeep.id}`, { version: own.version, access: "viewer" })).json.error).toBe("last_admin");
    expect((await call(OP, "POST", `/t/${s.harbor.id}/members/${s.lee.id}/resend`)).status).toBe(200);
    expect((await repo.getMember(s.harbor.id, s.lee.id))!.status).toBe("invited");
    expect((await call("lee@ridgeviewauto.example", "POST", `/me/invitations/${s.harbor.id}/accept`)).status).toBe(200);
    expect(await repo.getMember(s.harbor.id, s.lee.id)).toMatchObject({ joinedAt: expect.any(String), lastSeenAt: expect.any(String) });
    expect((await repo.listAudit(s.harbor.id, 50)).filter((e) => e.action === "member.joined" && e.actorId === s.lee.id)).toHaveLength(1);
  });
});


// What clients see beside neon1's work
describe("neon1's own name", () => {
  it("reaches every organization that had the old one, and leaves a client's person alone", async () => {
    const uid = (await repo.userIdForEmail(OP))!;
    const before = await repo.membershipsOf(uid);
    expect(before.length).toBeGreaterThan(0);
    const me = await call(OP, "GET", "/me");
    const saved = await call(OP, "PATCH", "/me", { version: me.json.user.version, name: "neon1" });
    expect(saved.status).toBe(200);
    expect((await repo.membershipsOf(uid)).map((m) => m.name)).toEqual(before.map((m) => (m.name === me.json.user.name ? "neon1" : m.name)));
    expect((await repo.membershipsOf(uid)).some((m) => m.name === "neon1")).toBe(true);
    const tomas = await call("tomas@harborlineoutfitters.example", "GET", "/me");
    expect(tomas.json.user.name).not.toBe("neon1");
  });
});


// A sample person has the default look until they choose another
describe("theme", () => {
  it("reads a stored legacy \"system\" theme as awake", async () => {
    const uid = (await repo.userIdForEmail("tomas@harborlineoutfitters.example"))!;
    const stored = (await repo.getUser(uid))!;
    await repo.saveUser({ ...stored, theme: "system" as never, version: stored.version + 1 }, stored.version);
    expect((await call("tomas@harborlineoutfitters.example", "GET", "/me")).json.user.theme).toBe("awake");
  });

  it("keeps device matching once chosen, and refuses the old value", async () => {
    const me = await call("tomas@harborlineoutfitters.example", "GET", "/me");
    expect(me.json.user.theme).toBe("providence");
    const saved = await call("tomas@harborlineoutfitters.example", "PATCH", "/me", { version: me.json.user.version, theme: "device" });
    expect(saved.json.theme).toBe("device");
    expect((await call("tomas@harborlineoutfitters.example", "GET", "/me")).json.user.theme).toBe("device");
    const old = await call("tomas@harborlineoutfitters.example", "PATCH", "/me", { version: saved.json.version, theme: "system" });
    expect(old.status).toBe(400);
  });

  it("keeps a person's time zone, refusing a name the engine doesn't know", async () => {
    const me = await call("tomas@harborlineoutfitters.example", "GET", "/me");
    expect(me.json.user.timeZone).toBeUndefined();
    const bad = await call("tomas@harborlineoutfitters.example", "PATCH", "/me", { version: me.json.user.version, timeZone: "Mars/Olympus" });
    expect(bad.status).toBe(400);
    const saved = await call("tomas@harborlineoutfitters.example", "PATCH", "/me", { version: me.json.user.version, timeZone: "America/Denver" });
    expect(saved.json.timeZone).toBe("America/Denver");
    expect((await call("tomas@harborlineoutfitters.example", "GET", "/me")).json.user.timeZone).toBe("America/Denver");
  });
});


// Branded email: the mark once, subtle links, a copyable code, and a sign-off Gmail won't collapse
describe("email", () => {
  it("sends the invite with the mark and the portal link", async () => {
    await call("priya@harborlineoutfitters.example", "POST", `/t/${s.acme.id}/members/invite`, { people: [{ email: "x@y.example" }] });
    const mail = mailer.sent.at(-1)!;
    expect(mail.html.match(/neon1-mark-v6-mid\.png/g)).toHaveLength(1);
    expect(mail.html).toContain(" · invitation</span>");
    expect(mail.html).toContain('<html lang="en">');
    expect(mail.subject).toBe("Invitation: Harborline Outfitters, from Priya Raman");
    expect(mail.as).toBe("portal");
    expect(mail.replyTo).toBe("hello@neon1.tech");
    // The mail app shows when it came, so the mail carries no time row
    expect(mail.html).not.toMatch(/>Sent<\/td>/);
    expect(mail.text).toContain("Your projects, decisions, files, and invoices with neon1 are all there.");
    expect(mail.text).toContain("Not expecting this? Ignore it.");
  });

  it("puts the sign-in code in one selectable piece with the send time in the subject", () => {
    const event = { triggerSource: "CustomMessage_Authentication", request: { codeParameter: "{####}", userAttributes: {} }, response: {} } as unknown as CustomMessageTriggerEvent;
    const out = message(event, new Date("2026-11-06T20:22:00Z"));
    expect(out.response.emailSubject).toBe("Your 1NEON sign-in code, sent 3:22 PM EST");
    expect(out.response.emailMessage).toMatch(/user-select:all">\{####\}<\/span>/);
    expect(out.response.emailMessage).toContain("Your 1NEON sign-in code is {####}. Works for a few minutes.");
    expect(out.response.emailMessage).toContain(" · sign-in code</span>");
    // The link finishes sign-in with the code in the fragment, never in a server-visible query
    expect(out.response.emailMessage).toContain('href="https://neon1.tech/1NEON/#code={####}"');
  });

  it("links a code the dev gate asked for back to the gate, and every other client's to 1NEON", () => {
    process.env.GATE_CLIENT_ID = "gate-client";
    const ask = (clientId: string) => message({ triggerSource: "CustomMessage_Authentication", callerContext: { clientId }, request: { codeParameter: "{####}", userAttributes: {} }, response: {} } as unknown as CustomMessageTriggerEvent, new Date("2026-11-06T20:22:00Z")).response;
    const gate = ask("gate-client");
    expect(gate.emailSubject).toBe("Your neon1 dev sign-in code, sent 3:22 PM EST");
    expect(gate.emailMessage).toContain('href="https://neon1.tech/__auth#code={####}"');
    expect(ask("portal-client").emailMessage).toContain('href="https://neon1.tech/1NEON/#code={####}"');
    delete process.env.GATE_CLIENT_ID;
  });

  it("names bright and links to its sign-in page when bright's client asked for the code", () => {
    const ask = (clientId: string) => message({ triggerSource: "CustomMessage_Authentication", callerContext: { clientId }, request: { codeParameter: "{####}", userAttributes: {} }, response: {} } as unknown as CustomMessageTriggerEvent, new Date("2026-11-06T20:22:00Z")).response;
    process.env.BRIGHT_CLIENT_ID = "bright-client";
    const out = ask("bright-client");
    // Two while bright moves from one client to another, and nobody else
    process.env.BRIGHT_CLIENT_ID = "bright-client, bright-second";
    expect(["bright-client", "bright-second", "portal-client", ""].map((id) => String(ask(id).emailSubject).includes("bright"))).toEqual([true, true, false, false]);
    expect(out.emailSubject).toBe("Your bright sign-in code, sent 3:22 PM EST");
    expect(out.emailMessage).toContain('href="https://neon1.tech/bright/signin/#code={####}"');
    delete process.env.BRIGHT_CLIENT_ID;
  });

  it("words the sign-in code's subject time in the person's own zone when 1NEON has one", () => {
    const event = { triggerSource: "CustomMessage_Authentication", request: { codeParameter: "{####}", userAttributes: {} }, response: {} } as unknown as CustomMessageTriggerEvent;
    const out = message(event, new Date("2026-11-06T20:22:00Z"), "Europe/Berlin");
    expect(out.response.emailSubject).toBe("Your 1NEON sign-in code, sent 9:22 PM GMT+1");
  });

  it("leaves messages it doesn't brand to Cognito", () => {
    const event = { triggerSource: "CustomMessage_AdminCreateUser", request: { codeParameter: "{####}", userAttributes: {} }, response: {} } as unknown as CustomMessageTriggerEvent;
    expect(message(event).response.emailMessage).toBeUndefined();
  });
});


// Nothing crosses from one organization into another
describe("tenant isolation", () => {
  it("hides other organizations entirely", async () => {
    for (const path of [`/t/${s.harbor.id}`, `/t/${s.harbor.id}/projects`, `/t/${s.harbor.id}/members`, `/t/${s.harbor.id}/workspace`]) {
      expect((await call("tomas@harborlineoutfitters.example", "GET", path)).status).toBe(404);
    }
    expect((await call("tomas@harborlineoutfitters.example", "POST", `/t/${s.harbor.id}/projects`, { name: "x" })).status).toBe(404);
  });

  it("can't reach another org's project through my own org's URL", async () => {
    const harborProjects = await call(OP, "GET", `/t/${s.harbor.id}/projects`);
    const pid = harborProjects.json[0].id;
    expect((await call("tomas@harborlineoutfitters.example", "GET", `/t/${s.acme.id}/projects/${pid}`)).status).toBe(404);
  });
});


// The operator's cross-client view stays read only
describe("All clients view", () => {
  it("is operator only and read only", async () => {
    expect((await call("priya@harborlineoutfitters.example", "GET", "/all/projects")).status).toBe(403);
    const all = await call(OP, "GET", "/all/projects");
    expect(all.status).toBe(200);
    expect(new Set(all.json.projects.map((p: { tenantId: string }) => p.tenantId)).size).toBe(3) // clients only; prospects have their own page;
    const write = await call(OP, "POST", "/all/projects", { name: "nope" });
    expect(write.status).toBe(403);
    expect(write.json.error).toBe("read_only");
  });
});


// Viewer, editor, and admin limits, and the last-admin rule
describe("access levels", () => {
  it("lets viewers read and submit requests but not edit", async () => {
    await call(OP, "POST", `/t/${s.acme.id}/members/invite`, { people: [{ email: "viewer@harborlineoutfitters.example", access: "viewer" }] });
    expect((await call("viewer@harborlineoutfitters.example", "POST", `/me/invitations/${s.acme.id}/accept`)).status).toBe(200);
    const projects = await call("viewer@harborlineoutfitters.example", "GET", `/t/${s.acme.id}/projects`);
    const pid = projects.json[0].id;
    expect((await call("viewer@harborlineoutfitters.example", "POST", `/t/${s.acme.id}/projects/${pid}/items`, { kind: "request", title: "Can we add text reminders?" })).status).toBe(201);
    expect((await call("viewer@harborlineoutfitters.example", "POST", `/t/${s.acme.id}/projects/${pid}/items`, { kind: "task", title: "x" })).status).toBe(403);
    // A viewer can report a problem, and only report it: planning fields are left out
    const report = await call("viewer@harborlineoutfitters.example", "POST", `/t/${s.acme.id}/projects/${pid}/items`, { kind: "incident", title: "Accents print as boxes", priority: "urgent", dueDate: "2027-01-01", status: "done" });
    expect(report.status).toBe(201);
    expect(report.json).toMatchObject({ priority: "urgent", status: "open" });
    expect(report.json.dueDate).toBeUndefined();
    expect((await call("viewer@harborlineoutfitters.example", "PATCH", `/t/${s.acme.id}/projects/${pid}/items/${report.json.id}`, { version: 1, title: "Changed" })).status).toBe(403);
    expect((await call("viewer@harborlineoutfitters.example", "POST", `/t/${s.acme.id}/projects`, { name: "x" })).status).toBe(403);
    // Invited again with more access, they get it; invited again with less, nothing changes
    const up = await call(OP, "POST", `/t/${s.acme.id}/members/invite`, { people: [{ email: "viewer@harborlineoutfitters.example", access: "admin" }] });
    expect(up.json[0].access).toBe("admin");
    const down = await call(OP, "POST", `/t/${s.acme.id}/members/invite`, { people: [{ email: "viewer@harborlineoutfitters.example", access: "viewer" }] });
    expect(down.json[0].access).toBe("admin");
  });

  it("requires strong sign-in for people management", async () => {
    // Priya has strong auth; Tomas is an editor
    expect((await call("tomas@harborlineoutfitters.example", "POST", `/t/${s.acme.id}/members/invite`, { people: [{ email: "x@y.example" }] })).status).toBe(403);
    expect((await call("priya@harborlineoutfitters.example", "POST", `/t/${s.acme.id}/members/invite`, { people: [{ email: "x@y.example" }] })).status).toBe(201);
    expect(mailer.sent.at(-1)?.subject).toBe("Invitation: Harborline Outfitters, from Priya Raman");
  });

  it("keeps at least one admin", async () => {
    const members = (await call(OP, "GET", `/t/${s.neon1.id}/members`)).json;
    const me = members[0];
    const r = await call(OP, "PATCH", `/t/${s.neon1.id}/members/${me.userId}`, { version: me.version, access: "viewer" });
    expect(r.json.error).toBe("last_admin");
  });
});


// Project lifecycle, version conflicts, stage gates, decisions, and edit markers
describe("projects and concurrency", () => {
  it("creates a project from a template in the first stage", async () => {
    const r = await call("tomas@harborlineoutfitters.example", "POST", `/t/${s.acme.id}/projects`, {
      name: "Move files to the cloud",
      template: "cloud_migration",
      example: "Files live on the front desk PC.",
      metrics: [{ title: "Time to find a file", unit: "min", baseline: 6, target: 1 }],
    });
    expect(r.status).toBe(201);
    expect(r.json.key).toBe("MIG-1");
    expect(r.json.stageId).toBe("intake");
    const full = await call("tomas@harborlineoutfitters.example", "GET", `/t/${s.acme.id}/projects/${r.json.id}`);
    const kinds = full.json.items.map((i: { kind: string }) => i.kind);
    expect(kinds).toContain("metric");
    expect(kinds).toContain("handoff");
  });

  it("refuses a stale save with 409 and the current record", async () => {
    const list = await call("tomas@harborlineoutfitters.example", "GET", `/t/${s.acme.id}/projects`);
    const p = list.json[0];
    const first = await call("tomas@harborlineoutfitters.example", "PATCH", `/t/${s.acme.id}/projects/${p.id}`, { version: p.version, name: "Renamed by Tomas" });
    expect(first.status).toBe(200);
    const stale = await call("priya@harborlineoutfitters.example", "PATCH", `/t/${s.acme.id}/projects/${p.id}`, { version: p.version, name: "Renamed by Priya" });
    expect(stale.status).toBe(409);
    expect(stale.json.current.name).toBe("Renamed by Tomas");
  });

  it("asks for a reason before moving past Decide without a decision", async () => {
    const list = await call(OP, "GET", `/t/${s.acme.id}/projects`);
    const p = list.json.find((x: { key: string }) => x.key === "FLOW-1");
    const blocked = await call(OP, "POST", `/t/${s.acme.id}/projects/${p.id}/move`, { version: p.version, stageId: "build" });
    expect(blocked.status).toBe(428);
    const ok = await call(OP, "POST", `/t/${s.acme.id}/projects/${p.id}/move`, { version: p.version, stageId: "build", reason: "Client approved by phone" });
    expect(ok.json.stageId).toBe("build");
  });

  it("keeps health not assessed when a project moves on or its work begins, until someone assesses it", async () => {
    const net = (await call(OP, "GET", `/t/${s.harbor.id}/projects`)).json.find((x: { key: string }) => x.key === "NET-1");
    expect(net.health).toBe("not_started");
    const moved = await call(OP, "POST", `/t/${s.harbor.id}/projects/${net.id}/move`, { version: net.version, stageId: "listen" });
    expect(moved.json.health).toBe("not_started");
    expect(moved.json.assessedAt).toBeUndefined();
    // An overdue project whose work starts is not shown as healthy
    const ai = (await call(OP, "GET", `/t/${s.acme.id}/projects`)).json.find((x: { key: string }) => x.key === "AI-1");
    const dated = await call(OP, "PATCH", `/t/${s.acme.id}/projects/${ai.id}`, { version: ai.version, targetDate: "2026-01-01" });
    const item = (await call(OP, "POST", `/t/${s.acme.id}/projects/${ai.id}/items`, { kind: "task", title: "First task" })).json;
    await call(OP, "PATCH", `/t/${s.acme.id}/projects/${ai.id}/items/${item.id}`, { version: item.version, status: "doing" });
    const after = (await call(OP, "GET", `/t/${s.acme.id}/projects`)).json.find((x: { key: string }) => x.key === "AI-1");
    expect(after.health).toBe("not_started");
    expect(after.version).toBe(dated.json.version);
    // Setting health by hand records who and when
    const set = await call(OP, "PATCH", `/t/${s.acme.id}/projects/${ai.id}`, { version: after.version, health: "at_risk" });
    expect(set.json).toMatchObject({ health: "at_risk", assessedBy: s.pradeep.id });
    expect(set.json.assessedAt).toBeTruthy();
    // So does a status update, by whoever posts it, even when the health stays the same
    const raj = (await repo.userIdForEmail("priya@harborlineoutfitters.example"))!;
    expect((await call("priya@harborlineoutfitters.example", "POST", `/t/${s.acme.id}/projects/${ai.id}/items`, { kind: "update", title: "Still waiting on access", fields: { health: "at_risk" } })).status).toBe(201);
    const later = (await call(OP, "GET", `/t/${s.acme.id}/projects`)).json.find((x: { key: string }) => x.key === "AI-1");
    expect(later).toMatchObject({ health: "at_risk", assessedBy: raj });
    // Other edits leave the assessment alone; an existing on_track project keeps its value
    const renamed = await call(OP, "PATCH", `/t/${s.acme.id}/projects/${ai.id}`, { version: later.version, name: "Answers from our policies" });
    expect(renamed.json.assessedAt).toBe(later.assessedAt);
    const flow = (await call(OP, "GET", `/t/${s.acme.id}/projects`)).json.find((x: { key: string }) => x.key === "FLOW-1");
    expect(flow.health).toBe("on_track");
  });

  it("lets a project already past Decide move back from Closed without a reason", async () => {
    const list = await call(OP, "GET", `/t/${s.acme.id}/projects`);
    const p = list.json.find((x: { key: string }) => x.key === "SEC-1");
    const closed = await call(OP, "POST", `/t/${s.acme.id}/projects/${p.id}/move`, { version: p.version, stageId: "closed" });
    expect(closed.json.stageId).toBe("closed");
    const back = await call(OP, "POST", `/t/${s.acme.id}/projects/${p.id}/move`, { version: closed.json.version, stageId: "care" });
    expect(back.json.stageId).toBe("care");
  });

  it("records an immutable decision when an option is approved", async () => {
    const list = await call("priya@harborlineoutfitters.example", "GET", `/t/${s.acme.id}/projects`);
    const p = list.json.find((x: { key: string }) => x.key === "FLOW-1");
    const full = await call("priya@harborlineoutfitters.example", "GET", `/t/${s.acme.id}/projects/${p.id}`);
    const option = full.json.items.find((i: { kind: string; fields: { recommended?: boolean } }) => i.kind === "option" && i.fields.recommended);
    const r = await call("priya@harborlineoutfitters.example", "POST", `/t/${s.acme.id}/projects/${p.id}/items/${option.id}/approve`, { version: option.version, signature: SIGN });
    expect(r.status).toBe(201);
    expect(r.json.decision.fields.optionVersion).toBe(option.version);
    const edit = await call(OP, "PATCH", `/t/${s.acme.id}/projects/${p.id}/items/${r.json.decision.id}`, { version: 1, title: "changed" });
    expect(edit.json.error).toBe("immutable");
  });

  it("shows who is editing and lets others know", async () => {
    const p = (await call("tomas@harborlineoutfitters.example", "GET", `/t/${s.acme.id}/projects`)).json[0];
    expect((await call("tomas@harborlineoutfitters.example", "POST", `/t/${s.acme.id}/projects/${p.id}/edits`, { recordId: p.id })).json.ok).toBe(true);
    const raj = await call("priya@harborlineoutfitters.example", "POST", `/t/${s.acme.id}/projects/${p.id}/edits`, { recordId: p.id });
    expect(raj.json.ok).toBe(false);
    expect(raj.json.holder.name).toBe("Tomas Greer");
  });
});


// Uploads: the record first, then the bytes, then "done", which also checks off a "file needed" item
describe("documents", () => {
  it("files an upload under its project and layer, and answers the file it was asked for", async () => {
    const dana = "tomas@harborlineoutfitters.example";
    const p = (await call(dana, "GET", `/t/${s.acme.id}/projects`)).json[0];
    const ask = await call(OP, "POST", `/t/${s.acme.id}/projects/${p.id}/items`, { kind: "file_request", title: "Last 3 months of invoices" });
    const start = await call(dana, "POST", `/t/${s.acme.id}/docs`, { name: "invoices.pdf", contentType: "application/pdf", size: 4, layer: "needs", projectId: p.id, itemId: ask.json.id });
    expect(start.status).toBe(201);
    // Not listed until the bytes arrive
    expect((await call(dana, "GET", `/t/${s.acme.id}/docs`)).json.docs).toHaveLength(0);
    const put = await app.request(start.json.upload, { method: "PUT", headers: { "content-type": "application/pdf" }, body: "%PDF" });
    expect(put.status).toBe(200);
    await call(dana, "POST", `/t/${s.acme.id}/docs/${start.json.doc.id}/done?p=${p.id}`);
    const list = await call(dana, "GET", `/t/${s.acme.id}/docs`);
    expect(list.json.docs.map((x: { name: string }) => x.name)).toEqual(["invoices.pdf"]);
    const item = (await call(dana, "GET", `/t/${s.acme.id}/projects/${p.id}`)).json.items.find((i: { id: string }) => i.id === ask.json.id);
    expect(item.status).toBe("done");
    expect((await call(dana, "GET", `/t/${s.acme.id}/docs/${start.json.doc.id}/download?p=${p.id}`)).json.url).toContain("/dev-files/");
  });

  it("refuses an answer to an item that isn't a file request", async () => {
    const p = (await call(OP, "GET", `/t/${s.acme.id}/projects`)).json[0];
    const task = await call(OP, "POST", `/t/${s.acme.id}/projects/${p.id}/items`, { kind: "task", title: "Not a file" });
    const r = await call(OP, "POST", `/t/${s.acme.id}/docs`, { name: "x.txt", size: 1, layer: "needs", projectId: p.id, itemId: task.json.id });
    expect(r.status).toBe(400);
  });
});


// The decision flow: who approves, what can be approved, and statuses only the approve route grants
describe("approvals", () => {
  const raj = "priya@harborlineoutfitters.example";
  const dana = "tomas@harborlineoutfitters.example";

  // FLOW-1 names Priya as its decision maker and has three proposed options
  async function flow1() {
    const p = (await call(OP, "GET", `/t/${s.acme.id}/projects`)).json.find((x: { key: string }) => x.key === "FLOW-1");
    const full = await call(OP, "GET", `/t/${s.acme.id}/projects/${p.id}`);
    const options = full.json.items.filter((i: { kind: string }) => i.kind === "option");
    return { p, options, path: `/t/${s.acme.id}/projects/${p.id}` };
  }

  it("takes one total as a fixed price, and leaves an option saved before the rule readable and editable", async () => {
    const { options, path } = await flow1();
    const two = { pricing: "fixed", cost: "$240 set-up, then $85 a month" };
    const made = await call(OP, "POST", `${path}/items`, { kind: "option", title: "D. Two prices", fields: two });
    expect([made.status, made.json.error]).toEqual([400, "one_price"]);
    const ok = await call(OP, "POST", `${path}/items`, { kind: "option", title: "D. One price", fields: { pricing: "fixed", cost: "$240 fixed + $85/month" } });
    expect(ok.status).toBe(201);
    expect((await call(OP, "PATCH", `${path}/items/${ok.json.id}`, { version: 1, fields: two })).status).toBe(400);
    // Saved before the rule: another field changes, the price can't stay wrong in a new way
    const o = (await repo.getItem(options[0].tenantId, options[0].projectId, options[0].id))!;
    await repo.table.write([repo.itemOp({ ...o, fields: { ...o.fields, ...two }, version: o.version + 1 }, { version: o.version })]);
    const edited = await call(OP, "PATCH", `${path}/items/${o.id}`, { version: o.version + 1, fields: { timeline: "Two weeks" } });
    expect([edited.status, edited.json.fields?.cost]).toEqual([200, two.cost]);
    expect((await call(OP, "PATCH", `${path}/items/${o.id}`, { version: o.version + 2, fields: { cost: "$300 set-up, then $85 a month" } })).status).toBe(400);
  });

  it("lets only the named decision maker approve", async () => {
    const { options, path } = await flow1();
    const o = options[0];
    expect((await call(dana, "POST", `${path}/items/${o.id}/approve`, { version: o.version, signature: SIGN })).json.error).toBe("not_decider");
    expect((await call(OP, "POST", `${path}/items/${o.id}/approve`, { version: o.version, signature: SIGN })).json.error).toBe("not_decider");
    expect((await call(raj, "POST", `${path}/items/${o.id}/approve`, { version: o.version, signature: SIGN })).status).toBe(201);
  });

  it("approves a proposed option once, and never a draft", async () => {
    const { options, path } = await flow1();
    const o = options[0];
    await call(raj, "POST", `${path}/items/${o.id}/approve`, { version: o.version, signature: SIGN });
    expect((await call(raj, "POST", `${path}/items/${o.id}/approve`, { version: o.version + 1, signature: SIGN })).json.error).toBe("not_proposed");
    const draft = await call(OP, "POST", `${path}/items`, { kind: "option", title: "D. Something new" });
    expect((await call(raj, "POST", `${path}/items/${draft.json.id}/approve`, { version: 1, signature: SIGN })).json.error).toBe("not_proposed");
  });

  it("lets a client admin approve when nobody is named, but not neon1", async () => {
    const p = (await call(OP, "POST", `/t/${s.acme.id}/projects`, { name: "No decider" })).json;
    const path = `/t/${s.acme.id}/projects/${p.id}`;
    const o = await call(OP, "POST", `${path}/items`, { kind: "option", title: "Only option", status: "proposed" });
    expect((await call(OP, "POST", `${path}/proposals`, {})).status).toBe(201);
    expect((await call(OP, "POST", `${path}/items/${o.json.id}/approve`, { version: 1, signature: SIGN })).json.error).toBe("not_decider");
    expect((await call(dana, "POST", `${path}/items/${o.json.id}/approve`, { version: 1, signature: SIGN })).json.error).toBe("not_decider");
    expect((await call(raj, "POST", `${path}/items/${o.json.id}/approve`, { version: 1, signature: SIGN })).status).toBe(201);
  });

  it("refuses statuses outside each kind's list, including a hand-set approval", async () => {
    const { path } = await flow1();
    const o = await call(OP, "POST", `${path}/items`, { kind: "option", title: "E" });
    expect((await call(OP, "PATCH", `${path}/items/${o.json.id}`, { version: 1, status: "approved" })).json.error).toBe("invalid_status");
    expect((await call(OP, "PATCH", `${path}/items/${o.json.id}`, { version: 1, status: "banana" })).json.error).toBe("invalid_status");
    expect((await call(OP, "POST", `${path}/items`, { kind: "task", title: "t", status: "approved" })).json.error).toBe("invalid_status");
    expect((await call(OP, "PATCH", `${path}/items/${o.json.id}`, { version: 1, status: "proposed" })).status).toBe(200);
  });

  it("keeps an approved option approved", async () => {
    const { options, path } = await flow1();
    const o = options[0];
    const r = await call(raj, "POST", `${path}/items/${o.id}/approve`, { version: o.version, signature: SIGN });
    const back = await call(OP, "PATCH", `${path}/items/${o.id}`, { version: r.json.option.version, status: "draft" });
    expect(back.json.error).toBe("immutable");
  });
});


// Writes that must name real members, finished uploads, and live projects
describe("write guards", () => {
  it("refuses assignees and project people outside the organization", async () => {
    const p = (await call(OP, "GET", `/t/${s.acme.id}/projects`)).json[0];
    const lee = (await call("lee@ridgeviewauto.example", "GET", "/me")).json.user.id;
    expect((await call(OP, "POST", `/t/${s.acme.id}/projects/${p.id}/items`, { kind: "task", title: "x", assigneeId: lee })).json.error).toBe("not_member");
    expect((await call(OP, "POST", `/t/${s.acme.id}/projects`, { name: "x", people: [{ userId: lee, role: "decision_maker" }] })).json.error).toBe("not_member");
  });

  it("won't mark an upload done before its bytes arrive", async () => {
    const p = (await call(OP, "GET", `/t/${s.acme.id}/projects`)).json[0];
    const start = await call(OP, "POST", `/t/${s.acme.id}/docs`, { name: "a.pdf", size: 4, layer: "needs", projectId: p.id });
    const done = await call(OP, "POST", `/t/${s.acme.id}/docs/${start.json.doc.id}/done?p=${p.id}`);
    expect(done.json.state).toBe("receiving");
    expect(done.json.uploaded).toBe(false);
  });

  it("leaves archiving to neon1 once work is under way, and asks neon1 for an update after a quiet fortnight", async () => {
    const p = (await call(OP, "GET", `/t/${s.acme.id}/projects`)).json[0];
    const path = `/t/${s.acme.id}/projects/${p.id}`;
    const built = await call(OP, "POST", `${path}/move`, { version: p.version, stageId: "build", reason: "Client approved by phone" });
    expect(built.status).toBe(200);
    expect((await call(s.raj.email, "PATCH", path, { version: built.json.version, archived: true })).json.error).toBe("not_allowed");
    // Just started: nothing to post yet. Fifteen days on with no update, neon1's Home asks for one, and only neon1's
    const quiet = async (who: string) => (await call(who, "GET", `/t/${s.acme.id}/workspace`)).json.waiting.filter((w: { itemId: string }) => w.itemId === `quiet-${p.id}`);
    expect(await quiet(OP)).toHaveLength(0);
    vi.useFakeTimers({ toFake: ["Date"], now: Date.now() + 15 * 86_400_000 });
    try {
      expect((await quiet(OP))[0].title).toMatch(/^Post an update: 1[45] days/);
      expect(await quiet(s.raj.email)).toHaveLength(0);
    } finally { vi.useRealTimers(); }
    expect((await call(OP, "PATCH", path, { version: built.json.version, archived: true })).status).toBe(200);
  });

  it("freezes an archived project until it's unarchived", async () => {
    const p = (await call(OP, "GET", `/t/${s.acme.id}/projects`)).json[0];
    const path = `/t/${s.acme.id}/projects/${p.id}`;
    const archived = await call(OP, "PATCH", path, { version: p.version, archived: true });
    expect((await call(OP, "POST", `${path}/items`, { kind: "task", title: "late" })).json.error).toBe("archived");
    expect((await call(OP, "PATCH", path, { version: archived.json.version, name: "renamed" })).json.error).toBe("archived");
    expect((await call(OP, "PATCH", path, { version: archived.json.version, archived: false })).status).toBe(200);
  });

  it("needs a version to delete an item, and keeps phone numbers off the members list", async () => {
    const p = (await call(OP, "GET", `/t/${s.acme.id}/projects`)).json[0];
    const t = await call(OP, "POST", `/t/${s.acme.id}/projects/${p.id}/items`, { kind: "task", title: "x" });
    expect((await call(OP, "DELETE", `/t/${s.acme.id}/projects/${p.id}/items/${t.json.id}`)).status).toBe(400);
    const members = (await call(OP, "GET", `/t/${s.acme.id}/members`)).json;
    expect(members.every((m: object) => !("phone" in m))).toBe(true);
  });

  it("answers a malformed sign-in step with 400, not 500", async () => {
    const r = await app.request("/1NEON/api/auth/step", { method: "POST", headers: { "x-1neon": "1", "content-type": "application/json" }, body: "{}" });
    expect(r.status).not.toBe(500);
  });
});


// Authenticator app: setup with a QR code, the first code finishes it, then codes confirm it's you
describe("authenticator app", () => {
  const dana = "tomas@harborlineoutfitters.example";
  // The code an app would show now for a base32 secret
  const codeFor = async (secret: string, at = Date.now()) => {
    const { TOTP, Secret } = await import("otpauth");
    return new TOTP({ secret: Secret.fromBase32(secret), digits: 6, period: 30 }).generate({ timestamp: at });
  };

  it("sets up with the first code, then confirms once per code", async () => {
    const start = await call(dana, "POST", "/me/totp/start", {});
    expect(start.json.qr).toMatch(/^data:image\/svg\+xml/);
    expect((await call(dana, "POST", "/me/totp/confirm", { code: "000000" })).json.error).toBe("wrong_code");
    expect((await call(dana, "POST", "/me/totp/confirm", { code: await codeFor(start.json.secret) })).status).toBe(200);
    const me = await call(dana, "GET", "/me");
    expect(me.json.factors.totp).toBe(true);
    expect(JSON.stringify(me.json)).not.toContain(start.json.secret);
    // A fresh code from the next time step confirms; the same code twice doesn't
    const next = await codeFor(start.json.secret, Date.now() + 30_000);
    expect((await call(dana, "POST", "/me/confirm", { code: next })).status).toBe(200);
    expect((await call(dana, "POST", "/me/confirm", { code: next })).json.error).toBe("wrong_code");
  });

  it("locks after five wrong codes", async () => {
    const start = await call(dana, "POST", "/me/totp/start", {});
    await call(dana, "POST", "/me/totp/confirm", { code: await codeFor(start.json.secret) });
    for (let i = 0; i < 5; i++) await call(dana, "POST", "/me/confirm", { code: "000000" });
    expect((await call(dana, "POST", "/me/confirm", { code: await codeFor(start.json.secret, Date.now() + 30_000) })).json.error).toBe("locked");
  });
});


// Comments on items: anyone who can comment adds them; only the author or an admin removes one
describe("comments", () => {
  it("adds, lists with history, and guards removal", async () => {
    const p = (await call(OP, "GET", `/t/${s.acme.id}/projects`)).json.find((x: { key: string }) => x.key === "FLOW-1");
    const path = `/t/${s.acme.id}/projects/${p.id}`;
    const item = (await call(OP, "GET", path)).json.items[0];
    const added = await call("tomas@harborlineoutfitters.example", "POST", `${path}/items/${item.id}/comments`, { body: "Can we start Monday?" });
    expect(added.status).toBe(201);
    const list = await call("priya@harborlineoutfitters.example", "GET", `${path}/items/${item.id}/comments`);
    expect(list.json.comments.map((x: { body: string }) => x.body)).toEqual(["Can we start Monday?"]);
    expect(list.json.history.some((e: { action: string }) => e.action === "comment.created")).toBe(true);
    expect((await call("lee@ridgeviewauto.example", "GET", `${path}/items/${item.id}/comments`)).status).toBe(404);
    expect((await call("tomas@harborlineoutfitters.example", "DELETE", `${path}/items/${item.id}/comments/${added.json.id}`)).status).toBe(200);
  });
});


// A written status update sets the project's health and shows on Home
describe("project updates", () => {
  it("sets health and lists the latest update", async () => {
    const p = (await call(OP, "GET", `/t/${s.acme.id}/projects`)).json.find((x: { key: string }) => x.key === "FLOW-1");
    await call(OP, "POST", `/t/${s.acme.id}/projects/${p.id}/items`, { kind: "update", title: "Vendor slipped a week", fields: { health: "at_risk" } });
    expect((await call(OP, "GET", `/t/${s.acme.id}/projects/${p.id}`)).json.project.health).toBe("at_risk");
    const ws = await call(OP, "GET", `/t/${s.acme.id}/workspace`);
    expect(ws.json.updates[0].title).toBe("Vendor slipped a week");
  });
});


// Coming up and Insights: dated work in order, and charts from the organization's own data
describe("upcoming and insights", () => {
  it("lists overdue and upcoming work, and summarizes the organization", async () => {
    const p = (await call(OP, "GET", `/t/${s.acme.id}/projects`)).json.find((x: { key: string }) => x.key === "FLOW-1");
    const day = (n: number) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
    await call(OP, "POST", `/t/${s.acme.id}/projects/${p.id}/items`, { kind: "task", title: "Late one", dueDate: day(-40) });
    await call(OP, "POST", `/t/${s.acme.id}/projects/${p.id}/items`, { kind: "milestone", title: "Go live", dueDate: day(10) });
    const up = await call("priya@harborlineoutfitters.example", "GET", `/t/${s.acme.id}/upcoming`);
    const titles = up.json.events.map((e: { title: string }) => e.title);
    expect(titles).toContain("Late one");
    expect(titles).toContain("Go live");
    expect(up.json.events.find((e: { title: string }) => e.title === "Late one").overdue).toBe(true);
    const ins = await call("priya@harborlineoutfitters.example", "GET", `/t/${s.acme.id}/insights`);
    expect(ins.json.weeks).toHaveLength(8);
    expect(ins.json.work.overdue).toBeGreaterThan(0);
    expect(Object.values(ins.json.byLayer).reduce((a: number, b) => a + (b as number), 0)).toBe(ins.json.projects);
  });
});


// Session assurance (SEC-R01): bound to one session, one person, and a limited time
describe("session step-up", () => {
  // The operator's own user record
  const operator = async () => (await repo.getUser((await repo.userIdForEmail(OP))!))!;

  it("counts a passkey or authenticator check only for this session, this person, and a while", async () => {
    const me = await operator();
    // A code-only sign-in is not strong
    await repo.saveSession("code-session", me.id, false);
    expect(await repo.sessionStrong("code-session", me.id)).toBe(false);
    // A step-up marks only its own session
    await repo.saveSession("strong-session", me.id, true);
    expect(await repo.sessionStrong("strong-session", me.id)).toBe(true);
    expect(await repo.sessionStrong("code-session", me.id)).toBe(false);
    // Someone else can't borrow it, and no session ID never counts
    expect(await repo.sessionStrong("strong-session", "someone-else")).toBe(false);
    expect(await repo.sessionStrong(undefined, me.id)).toBe(false);
  });

  it("expires the step-up and treats rows without an expiry as not strong", async () => {
    const me = await operator();
    // A row written before the time limit existed
    await repo.table.write([{ put: { PK: "SESSION#old", SK: "META", userId: me.id, strong: true }, guard: { always: true } }]);
    expect(await repo.sessionStrong("old", me.id)).toBe(false);
    // A step-up whose window has passed
    await repo.table.write([{ put: { PK: "SESSION#stale", SK: "META", userId: me.id, strong: true, strongUntil: new Date(Date.now() - 1000).toISOString() }, guard: { always: true } }]);
    expect(await repo.sessionStrong("stale", me.id)).toBe(false);
  });

  it("forgets assurance on sign-out", async () => {
    const me = await operator();
    await repo.saveSession("s1", me.id, true);
    await repo.endSession("s1");
    expect(await repo.sessionStrong("s1", me.id)).toBe("ended");
  });
});


// Notifications: others' changes count as new until opened, and important ones email by default
describe("notifications", () => {
  it("counts others' changes, reads one at a time or all at once, and emails a project move", async () => {
    const tomas = "tomas@harborlineoutfitters.example";
    const bell = async () => (await call(tomas, "GET", `/t/${s.acme.id}/notifications`)).json as { unread: number; events: { id: string; at: string; group: string; unread: boolean }[] };
    const list = await call("priya@harborlineoutfitters.example", "GET", `/t/${s.acme.id}/projects`);
    const p = list.json.find((x: { key: string }) => x.key === "FLOW-1");
    await call(tomas, "POST", `/t/${s.acme.id}/notifications/read-all`);
    await new Promise((r) => setTimeout(r, 5));
    await call("priya@harborlineoutfitters.example", "POST", `/t/${s.acme.id}/projects/${p.id}/items`, { kind: "request", title: "Text reminders" });
    await call("priya@harborlineoutfitters.example", "POST", `/t/${s.acme.id}/projects/${p.id}/move`, { version: p.version, stageId: "build", reason: "Starting early" });
    const n = await bell();
    expect(n.unread).toBe(2);
    // Both land in the same instant on a fast machine, so check the set, not the order
    expect(n.events.map((e) => e.group)).toEqual(expect.arrayContaining(["workflow", "updates"]));
    // Moves are critical, so Tomas gets an email; the new request isn't, so she doesn't
    expect(mailer.sent.filter((m) => m.to === tomas).length).toBe(1);
    // Reading one leaves the other unread, and a second tap changes nothing
    const first = n.events.find((e) => e.unread)!;
    for (let i = 0; i < 2; i++) expect((await call(tomas, "POST", `/t/${s.acme.id}/notifications/${first.id}/read`)).status).toBe(204);
    const one = await bell();
    expect(one.unread).toBe(1);
    expect(one.events.find((e) => e.id === first.id)!.unread).toBe(false);
    // Mark all read reads up to what was on screen
    await call(tomas, "POST", `/t/${s.acme.id}/notifications/read-all?upTo=${encodeURIComponent(n.events[0]!.at)}`);
    expect((await bell()).unread).toBe(0);
  });

  it("names the newest change to a project, so an open board knows to read again, the caller's own included", async () => {
    const tomas = "tomas@harborlineoutfitters.example", priya = "priya@harborlineoutfitters.example";
    const board = async (as: string) => (await call(as, "GET", `/t/${s.acme.id}/notifications`)).json.board as string | undefined;
    const p = (await call(priya, "GET", `/t/${s.acme.id}/projects`)).json.find((x: { key: string }) => x.key === "FLOW-1");
    const was = await board(tomas);
    // Work inside a project doesn't move its card
    await call(priya, "POST", `/t/${s.acme.id}/projects/${p.id}/items`, { kind: "request", title: "Text reminders" });
    expect(await board(tomas)).toBe(was);
    await call(priya, "POST", `/t/${s.acme.id}/projects/${p.id}/move`, { version: p.version, stageId: "build", reason: "Starting early" });
    const moved = await board(tomas);
    expect(moved).toBeTruthy();
    expect(moved).not.toBe(was);
    expect(await board(priya)).toBe(moved);
    expect(await board(tomas)).toBe(moved);
  });

  it("starts someone who just joined with nothing unread from before they came", async () => {
    const priya = "priya@harborlineoutfitters.example", raj = "tomas@harborlineoutfitters.example";
    const p = (await call(priya, "GET", `/t/${s.acme.id}/projects`)).json.find((x: { key: string }) => x.key === "FLOW-1");
    await call(priya, "POST", `/t/${s.acme.id}/projects/${p.id}/items`, { kind: "request", title: "Before Raj came" });
    await new Promise((r) => setTimeout(r, 5));
    const m = (await repo.getMember(s.acme.id, s.dana.id))!;
    await repo.table.write([repo.memberOp({ ...m, joinedAt: new Date().toISOString(), seenAt: undefined, version: m.version + 1 }, { version: m.version })]);
    await new Promise((r) => setTimeout(r, 5));
    await call(priya, "POST", `/t/${s.acme.id}/projects/${p.id}/items`, { kind: "request", title: "After Raj came" });
    const n = (await call(raj, "GET", `/t/${s.acme.id}/notifications`)).json as { unread: number; events: { summary: string; unread: boolean }[] };
    expect(n.events.filter((e) => e.unread).map((e) => e.summary)).toEqual([expect.stringContaining("After Raj came")]);
    expect(n.events.some((e) => e.summary.includes("Before Raj came") && !e.unread)).toBe(true);
  });

  it("tells only the person work is assigned to, and not when they assign it to themselves", async () => {
    const tomas = "tomas@harborlineoutfitters.example", priya = "priya@harborlineoutfitters.example";
    const p = (await call(priya, "GET", `/t/${s.acme.id}/projects`)).json.find((x: { key: string }) => x.key === "FLOW-1");
    const tomasId = (await repo.userIdForEmail(tomas))!, priyaId = (await repo.userIdForEmail(priya))!;
    const before = mailer.sent.filter((m) => m.to === tomas).length;
    await call(priya, "POST", `/t/${s.acme.id}/projects/${p.id}/items`, { kind: "task", title: "Print the forms", assigneeId: tomasId });
    const mine = await call(priya, "POST", `/t/${s.acme.id}/projects/${p.id}/items`, { kind: "task", title: "Call the printer", assigneeId: priyaId });
    await call(priya, "PATCH", `/t/${s.acme.id}/projects/${p.id}/items/${mine.json.id}`, { version: mine.json.version, assigneeId: tomasId });
    const groups = async (who: string) => ((await call(who, "GET", `/t/${s.acme.id}/notifications`)).json.events as { group: string; summary: string }[]).filter((e) => e.group === "assigned").map((e) => e.summary);
    expect(await groups(tomas)).toEqual(expect.arrayContaining(['FLOW-1: assigned you "Print the forms"', 'FLOW-1: assigned you "Call the printer"']));
    expect(await groups(priya)).toEqual([]);
    expect(await groups(OP)).toEqual([]);
    // Assigned is on by email by default, and only Tomas hears of it
    expect(mailer.sent.filter((m) => m.to === tomas).length - before).toBe(2);
    // The project's activity keeps the edits, not the notices
    expect(((await call(priya, "GET", `/t/${s.acme.id}/activity`)).json as { action: string }[]).some((a) => a.action.endsWith(".assigned"))).toBe(false);
  });

  it("says where each notification leads: the item on its layer, the project, or the page", async () => {
    const list = await call("priya@harborlineoutfitters.example", "GET", `/t/${s.acme.id}/projects`);
    const p = list.json.find((x: { key: string }) => x.key === "FLOW-1");
    const item = (await call("priya@harborlineoutfitters.example", "POST", `/t/${s.acme.id}/projects/${p.id}/items`, { kind: "task", title: "Set up the form" })).json;
    await call("priya@harborlineoutfitters.example", "POST", `/t/${s.acme.id}/projects/${p.id}/items/${item.id}/comments`, { body: "Starting Monday" });
    await call("priya@harborlineoutfitters.example", "POST", `/t/${s.acme.id}/projects/${p.id}/move`, { version: p.version, stageId: "build", reason: "Ready" });
    const events = (await call("tomas@harborlineoutfitters.example", "GET", `/t/${s.acme.id}/notifications`)).json.events as { action: string; link?: object }[];
    const of = (a: string) => events.find((e) => e.action === a)?.link;
    expect(of("task.created")).toEqual({ project: "FLOW-1", layer: "execution", item: item.id });
    expect(of("comment.created")).toEqual({ project: "FLOW-1", layer: "execution", item: item.id });
    expect(of("project.moved")).toEqual({ project: "FLOW-1" });
  });

  it("opens a free account's events on the Clients page at its row, for neon1 only", async () => {
    const repoStub = { listProjects: async () => [], getItem: async () => undefined, getCalEvent: async () => undefined } as never;
    const ev = { action: "prospect.signedup", summary: "signed up", target: "t9" } as never;
    const [op] = await eventLinks(repoStub, "t", [ev], true);
    expect(op).toEqual({ page: "prospects", anchor: "org-t9" });
    expect(linkUrl("https://x/1NEON/o/kim", op)).toBe("https://x/1NEON/all/clients?kind=free#org-t9");
    expect(await eventLinks(repoStub, "t", [ev], false)).toEqual([{ page: "workspace" }]);
  });

  it("opens an issued proposal at its revision, and a deleted item at its tab", async () => {
    const repoStub = { listProjects: async () => [{ id: "p", key: "FLOW-1" }], getItem: async () => undefined, getCalEvent: async () => undefined } as never;
    const ev = (action: string, summary: string) => ({ action, summary, target: "i1" }) as never;
    expect(await eventLinks(repoStub, "t", [ev("proposal.issued", "FLOW-1: issued Proposal 0041-r2"), ev("task.deleted", "FLOW-1: removed a task")])).toEqual([{ project: "FLOW-1", proposal: 2 }, { project: "FLOW-1", layer: "execution" }]);
  });

  it("names neon1's own person even when added without a name", async () => {
    const tomas = "tomas@harborlineoutfitters.example";
    await call("priya@harborlineoutfitters.example", "POST", `/t/${s.acme.id}/members/invite`, { people: [{ email: "pradeep@neon1.tech", access: "viewer" }] });
    const rows = (await call(tomas, "GET", `/t/${s.acme.id}/members`)).json as { email: string; name: string }[];
    expect(rows.filter((m) => m.email === "pradeep@neon1.tech").every((m) => m.name !== "")).toBe(true);
  });
});


// Texts: only with consent, only for the kinds chosen, and only to a number that reads as real
describe("texts", () => {
  const dana = "tomas@harborlineoutfitters.example";
  /** Move FLOW-1 one stage as Priya, which Tomas chose to hear about by text */
  const move = async (stageId: string) => {
    const p = (await call("priya@harborlineoutfitters.example", "GET", `/t/${s.acme.id}/projects`)).json.find((x: { key: string }) => x.key === "FLOW-1");
    const r = await call("priya@harborlineoutfitters.example", "POST", `/t/${s.acme.id}/projects/${p.id}/move`, { version: p.version, stageId, reason: "Testing" });
    expect(r.status, JSON.stringify(r.json)).toBeLessThan(300);
  };
  /** Save a new number, then agree to texts in a separate save: consent never rides along with a new number */
  const optIn = async (who: string, phone: string, extra: Record<string, unknown> = {}) => {
    const cur = (await call(who, "GET", "/me")).json.user;
    const numbered = await call(who, "PATCH", "/me", { version: cur.version, phone, ...extra });
    return call(who, "PATCH", "/me", { version: numbered.json.version, smsConsent: true });
  };
  /** Clear one number's per-destination counters, to test a limit that sits behind the destination's three an hour */
  const freshDestination = async (to: string) => {
    const day = new Date().toISOString().slice(0, 10);
    for (const sk of [`HOUR#${Math.floor(Date.now() / 3_600_000)}`, `DAY#${day}`]) {
      const n = await repo.table.increment(`SMSPHONE#${to}`, sk, 0);
      await repo.table.increment(`SMSPHONE#${to}`, sk, -n);
    }
  };
  /** The six-digit code in the latest verification text */
  const lastCode = (texter: MemoryTexter) => /code: (\d{6})/.exec(texter.sent.at(-1)!.body)![1]!;

  it("texts only a verified number the person still has, saying what happened with a short link", async () => {
    const texter = new MemoryTexter();
    app = createApp({ cfg: { env: "local", publicUrl: "https://neon1.tech", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer, storage: new MemoryStorage(), texter });
    const me = await call(dana, "GET", "/me");
    // Without consent nothing goes out, even with texts chosen
    const u1 = await call(dana, "PATCH", "/me", { version: me.json.user.version, phone: "(555) 010-2030", notify: { workflow: { email: false, sms: true } } });
    await move("build");
    expect(texter.sent).toHaveLength(0);
    // Consent alone isn't proof of the number: still nothing
    const u2 = await call(dana, "PATCH", "/me", { version: u1.json.version, smsConsent: true });
    expect(u2.json.smsConsentAt).toBeTruthy();
    expect((await call(dana, "GET", "/me")).json.sms.state).toBe("unverified");
    await move("verify");
    expect(texter.sent).toHaveLength(0);
    // A code proves it; a wrong code doesn't
    expect((await call(dana, "POST", "/me/phone/verify", {})).status).toBe(200);
    expect(texter.sent[0]!.to).toBe("+15550102030");
    expect((await call(dana, "POST", "/me/phone/confirm", { code: lastCode(texter) === "000000" ? "111111" : "000000" })).status).toBe(400);
    expect((await call(dana, "POST", "/me/phone/confirm", { code: lastCode(texter) })).status).toBe(200);
    // Their mailbox hears of it, in case the number isn't theirs
    expect(mailer.sent.at(-1)).toMatchObject({ to: dana, subject: expect.stringContaining("ending in 2030 was added"), text: expect.stringContaining("/1NEON/not-me#") });
    expect((await call(dana, "GET", "/me")).json.sms.state).toBe("ready");
    await move("build");
    expect(texter.sent).toHaveLength(2);
    expect(texter.sent[1]!.to).toBe("+15550102030");
    expect(texter.sent[1]!.body).toMatch(/Reply STOP/);
    // It names the organization and project, and its link opens the item
    expect(texter.sent[1]!.body).toMatch(/^1NEON, Harborline[^:]*: .*FLOW-1.*neon1\.tech\/1NEON\/t\/[\w-]{8} Reply STOP to opt out\.$/);
    const code = /\/t\/([\w-]{8})/.exec(texter.sent[1]!.body)![1]!;
    expect((await call("", "GET", `/go/${code}`)).json.path).toMatch(/^\/o\/[^/]+\/projects\/FLOW-1/);
    expect((await call("", "GET", "/go/nope1234")).status).toBe(404);
    // A new number clears consent and verification: zero texts until proven and agreed again
    const cur = (await call(dana, "GET", "/me")).json.user;
    const changed = await call(dana, "PATCH", "/me", { version: cur.version, phone: "(555) 010-9999" });
    expect(changed.json.smsConsentAt).toBeUndefined();
    expect(changed.json.smsVerifiedAt).toBeUndefined();
    await move("verify");
    expect(texter.sent).toHaveLength(2);
  });

  it("limits code requests and wrong guesses, and says when texts aren't available", async () => {
    // No sending number: the profile says so and codes are refused
    const none = await call(dana, "GET", "/me");
    expect(none.json.sms.state).toBe("unavailable");
    expect((await call(dana, "POST", "/me/phone/verify", {})).status).toBe(503);
    const texter = new MemoryTexter();
    app = createApp({ cfg: { env: "local", publicUrl: "https://neon1.tech", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer, storage: new MemoryStorage(), texter });
    await optIn(dana, "5550102030");
    for (let i = 0; i < 3; i++) expect((await call(dana, "POST", "/me/phone/verify", {})).status).toBe(200);
    expect((await call(dana, "POST", "/me/phone/verify", {})).status).toBe(429);
    const wrong = lastCode(texter) === "000000" ? "111111" : "000000";
    const tries = await Promise.all(Array.from({ length: 8 }, () => call(dana, "POST", "/me/phone/confirm", { code: wrong })));
    expect(tries.every((r) => r.status !== 200)).toBe(true);
    // Five counted tries lock the code, even for the right answer
    expect((await call(dana, "POST", "/me/phone/confirm", { code: lastCode(texter) })).status).toBe(429);
  });

  it("stops texting a number that replied STOP, and records it", async () => {
    const texter = new MemoryTexter();
    app = createApp({ cfg: { env: "local", publicUrl: "https://neon1.tech", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer, storage: new MemoryStorage(), texter });
    await call(dana, "GET", "/me");
    await optIn(dana, "5550102030", { notify: { workflow: { email: false, sms: true } } });
    await call(dana, "POST", "/me/phone/verify", {});
    await call(dana, "POST", "/me/phone/confirm", { code: lastCode(texter) });
    // The carrier now refuses: the number opted out
    texter.send = async () => { throw Object.assign(new Error("opted out"), { name: "ConflictException", Reason: "DESTINATION_PHONE_NUMBER_OPTED_OUT" }); };
    await move("build");
    const after = (await call(dana, "GET", "/me")).json;
    expect(after.user.smsOptedOutAt).toBeTruthy();
    expect(after.sms.state).toBe("opted_out");
    // Agreeing again needs a new code, and a number the carrier still blocks gets a plain answer
    const again = await call(dana, "PATCH", "/me", { version: after.user.version, smsConsent: true });
    expect(again.json.smsVerifiedAt).toBeUndefined();
    expect((await call(dana, "GET", "/me")).json.sms.state).toBe("unverified");
    const blocked = await call(dana, "POST", "/me/phone/verify", {});
    expect(blocked.status).toBe(409);
    expect(blocked.json.error).toBe("carrier_opted_out");
    // After START the code goes through and notices resume
    await freshDestination("+15550102030");
    const ok = new MemoryTexter();
    texter.send = ok.send.bind(ok);
    expect((await call(dana, "POST", "/me/phone/verify", {})).status).toBe(200);
    expect((await call(dana, "POST", "/me/phone/confirm", { code: lastCode(ok) })).status).toBe(200);
    expect((await call(dana, "GET", "/me")).json.sms.state).toBe("ready");
  });

  it("stops at a declined consent or a removed number, and keeps to the daily budget", async () => {
    const texter = new MemoryTexter();
    app = createApp({ cfg: { env: "local", publicUrl: "https://neon1.tech", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer, storage: new MemoryStorage(), texter });
    await call(dana, "GET", "/me");
    await optIn(dana, "5550102030", { notify: { workflow: { email: false, sms: true } } });
    await call(dana, "POST", "/me/phone/verify", {});
    await call(dana, "POST", "/me/phone/confirm", { code: lastCode(texter) });
    const codes = texter.sent.length;
    // Turning texts off: not agreed, nothing sent
    let u = (await call(dana, "GET", "/me")).json.user;
    await call(dana, "PATCH", "/me", { version: u.version, smsConsent: false });
    expect((await call(dana, "GET", "/me")).json.sms.state).toBe("not_agreed");
    await move("build");
    expect(texter.sent).toHaveLength(codes);
    // Removing the number: no number, nothing sent
    u = (await call(dana, "GET", "/me")).json.user;
    await call(dana, "PATCH", "/me", { version: u.version, phone: "", smsConsent: true });
    expect((await call(dana, "GET", "/me")).json.sms.state).toBe("no_number");
    await move("verify");
    expect(texter.sent).toHaveLength(codes);
    // Back on and verified: at most ten notices a day, however much happens
    u = (await call(dana, "GET", "/me")).json.user;
    await optIn(dana, "5550102030");
    await call(dana, "POST", "/me/phone/verify", {});
    await call(dana, "POST", "/me/phone/confirm", { code: lastCode(texter) });
    const before = texter.sent.length;
    // Codes and setup texts count against the same daily ten, so notices get what's left
    const day = new Date().toISOString().slice(0, 10);
    const left = 10 - (await repo.table.increment(`USER#${u.id}`, `SMSCOUNT#${day}`, 0));
    for (let i = 0; i < 12; i++) { await freshDestination("+15550102030"); await move(i % 2 ? "verify" : "build"); }
    expect(texter.sent.length - before).toBe(left);
    expect(texter.sent.slice(before).every((t) => t.body.length <= 160)).toBe(true);
  });
});


// Owner policy (2026-11-09): only a confirmed client admin names or changes who decides
describe("naming the decision maker", () => {
  const raj = "priya@harborlineoutfitters.example";
  const dana = "tomas@harborlineoutfitters.example";
  const ids = async () => ({
    raj: (await call(raj, "GET", "/me")).json.user.id as string,
    dana: (await call(dana, "GET", "/me")).json.user.id as string,
    op: (await call(OP, "GET", "/me")).json.user.id as string,
  });
  const flow1 = async () => {
    const p = (await call(OP, "GET", `/t/${s.acme.id}/projects`)).json.find((x: { key: string }) => x.key === "FLOW-1");
    return { p, path: `/t/${s.acme.id}/projects/${p.id}` };
  };

  it("won't let an editor appoint themselves, then approve", async () => {
    const u = await ids();
    const { p, path } = await flow1();
    const r = await call(dana, "PATCH", path, { version: p.version, people: [{ userId: u.dana, role: "decision_maker" }] });
    expect(r.status).toBe(403);
    expect(r.json.error).toBe("decider_admin_only");
    // Nor remove the client's approver
    const gone = await call(dana, "PATCH", path, { version: p.version, people: [] });
    expect(gone.json.error).toBe("decider_admin_only");
    const o = (await call(dana, "GET", path)).json.items.find((i: { kind: string }) => i.kind === "option");
    expect((await call(dana, "POST", `${path}/items/${o.id}/approve`, { version: o.version, signature: SIGN })).json.error).toBe("not_decider");
  });

  it("hands approvals to the admins when the decision maker is deactivated", async () => {
    const u = await ids();
    const { p, path } = await flow1();
    expect((await call(raj, "PATCH", path, { version: p.version, people: [{ userId: u.dana, role: "decision_maker" }] })).status).toBe(200);
    const m = (await call(raj, "GET", `/t/${s.acme.id}/members`)).json.find((x: { userId: string }) => x.userId === u.dana);
    expect((await call(raj, "PATCH", `/t/${s.acme.id}/members/${u.dana}`, { version: m.version, status: "deactivated" })).status).toBe(200);
    const after = (await call(raj, "GET", path)).json.project;
    expect(after.people.some((x: { role: string }) => x.role === "decision_maker")).toBe(false);
    const activity = (await call(raj, "GET", `/t/${s.acme.id}/activity`)).json as { summary: string }[];
    expect(activity.some((a) => a.summary.endsWith("the organization's admins decide until a new decision maker is named"))).toBe(true);
  });

  it("lets an editor change other roles while the decision maker stays", async () => {
    const u = await ids();
    const { p, path } = await flow1();
    const people = [...p.people.filter((x: { userId: string }) => x.userId !== u.dana), { userId: u.dana, role: "stakeholder" }];
    expect((await call(dana, "PATCH", path, { version: p.version, people })).status).toBe(200);
  });

  it("won't let the operator name the decision maker, or be named", async () => {
    const u = await ids();
    const { p, path } = await flow1();
    expect((await call(OP, "PATCH", path, { version: p.version, people: [{ userId: u.dana, role: "decision_maker" }] })).json.error).toBe("decider_admin_only");
    expect((await call(raj, "PATCH", path, { version: p.version, people: [{ userId: u.op, role: "decision_maker" }] })).json.error).toBe("operator_decider");
  });

  it("lets the operator name the decision maker in neon1's own organization, itself included", async () => {
    const u = await ids();
    const r = await call(OP, "POST", `/t/${s.neon1.id}/projects`, { name: "Own work", people: [{ userId: u.op, role: "decision_maker" }] });
    expect(r.status).toBe(201);
  });

  it("lets a confirmed client admin change it, and records old and new", async () => {
    const u = await ids();
    const { p, path } = await flow1();
    const r = await call(raj, "PATCH", path, { version: p.version, people: [{ userId: u.dana, role: "decision_maker" }] });
    expect(r.status).toBe(200);
    const audit = await repo.listAudit(s.acme.id);
    const row = audit.find((e) => e.action === "project.decider_changed");
    expect(row?.summary).toBe("FLOW-1 decision maker: Priya Raman → Tomas Greer");
    expect(row?.actorId).toBe(u.raj);
  });

  it("applies the same rule when a project is created", async () => {
    const u = await ids();
    expect((await call(dana, "POST", `/t/${s.acme.id}/projects`, { name: "x", people: [{ userId: u.dana, role: "decision_maker" }] })).json.error).toBe("decider_admin_only");
    expect((await call(dana, "POST", `/t/${s.acme.id}/projects`, { name: "y", people: [{ userId: u.dana, role: "tech_contact" }] })).status).toBe(201);
    expect((await call(raj, "POST", `/t/${s.acme.id}/projects`, { name: "z", people: [{ userId: u.raj, role: "decision_maker" }] })).status).toBe(201);
  });
});


// A person's profile is for the organizations they joined
describe("whose profile an organization sees", () => {
  const TOMAS = "tomas@harborlineoutfitters.example";
  const PRIYA = "priya@harborlineoutfitters.example";
  const LEE = "lee@ridgeviewauto.example";
  const LINKS = { linkedin: "https://www.linkedin.com/in/tomas-greer", businessLinkedin: "https://www.linkedin.com/company/greer-supply", website: "https://tomasgreer.com/" };
  /** Tomas saves his own profile, as he would for the organization he works in */
  const profile = async (fields: object) => {
    const { version } = (await repo.getUser(s.dana.id))!;
    expect((await call(TOMAS, "PATCH", "/me", { version, ...fields })).status).toBe(200);
  };
  const row = async (as: string, tid: string) => (await call(as, "GET", `/t/${tid}/members`)).json.find((m: { userId: string }) => m.userId === s.dana.id);
  /** Ridgeview, whose admin is Lee, invites Tomas under a name it typed */
  const invite = async () => {
    await profile({ name: "Tomas Greer", title: "Inventory lead", ...LINKS });
    expect((await call(LEE, "POST", `/me/invitations/${s.harbor.id}/accept`)).status).toBe(200);
    expect((await call(OP, "POST", `/t/${s.harbor.id}/members/invite`, { people: [{ email: TOMAS, name: "Tom G", title: "Guest", access: "viewer" }] })).status).toBe(201);
  };
  const expectOwnCopy = (m: object, copy: { name: string; title: string }) => {
    expect(m).toMatchObject(copy);
    for (const key of Object.keys(LINKS)) expect(m).not.toHaveProperty(key);
  };

  it("shows someone invited as the organization typed them, until they join", async () => {
    await invite();
    expectOwnCopy(await row(LEE, s.harbor.id), { name: "Tom G", title: "Guest" });
    // The organization he's in still sees his profile
    expect(await row(PRIYA, s.acme.id)).toMatchObject({ name: "Tomas Greer", title: "Inventory lead", ...LINKS });
    await call(TOMAS, "GET", "/me");
    expectOwnCopy(await row(LEE, s.harbor.id), { name: "Tom G", title: "Guest" });
    expect((await call(TOMAS, "POST", `/me/invitations/${s.harbor.id}/accept`)).status).toBe(200);
    expect(await row(LEE, s.harbor.id)).toMatchObject({ status: "joined", name: "Tomas Greer", title: "Inventory lead", ...LINKS });
  });

  it("keeps someone invited until they accept, whatever an admin saves", async () => {
    await invite();
    const m = await row(OP, s.harbor.id);
    expect((await call(OP, "PATCH", `/t/${s.harbor.id}/members/${s.dana.id}`, { version: m.version, status: "joined" })).status).toBe(200);
    expect(await row(LEE, s.harbor.id)).toMatchObject({ status: "invited" });
    expectOwnCopy(await row(LEE, s.harbor.id), { name: "Tom G", title: "Guest" });
    // Taken off and brought back before ever accepting, the choice is still theirs
    for (const status of ["deactivated", "joined"]) {
      const { version } = await row(OP, s.harbor.id);
      expect((await call(OP, "PATCH", `/t/${s.harbor.id}/members/${s.dana.id}`, { version, status })).status).toBe(200);
    }
    expect(await row(OP, s.harbor.id)).toMatchObject({ status: "invited" });
    expect((await call(TOMAS, "GET", `/t/${s.harbor.id}`)).status).toBe(403);
    expect((await call(TOMAS, "POST", `/me/invitations/${s.harbor.id}/accept`)).status).toBe(200);
    // Someone who had joined comes straight back
    for (const status of ["deactivated", "joined"]) {
      const { version } = await row(OP, s.harbor.id);
      expect((await call(OP, "PATCH", `/t/${s.harbor.id}/members/${s.dana.id}`, { version, status })).status).toBe(200);
    }
    expect(await row(OP, s.harbor.id)).toMatchObject({ status: "joined" });
  });

  it("shows someone removed as the organization had them, not what they changed since", async () => {
    const was = (await repo.getMember(s.acme.id, s.dana.id))!;
    expect((await call(PRIYA, "PATCH", `/t/${s.acme.id}/members/${s.dana.id}`, { version: was.version, status: "deactivated" })).status).toBe(200);
    await profile({ name: "Tomas Moved", title: "Elsewhere", ...LINKS });
    expectOwnCopy(await row(PRIYA, s.acme.id), { name: was.name, title: was.title });
  });

  it("names someone invited as typed in a project's activity", async () => {
    await invite();
    const made = await call(OP, "POST", `/t/${s.harbor.id}/projects`, { name: "Service desk" });
    const path = `/t/${s.harbor.id}/projects/${made.json.id}`;
    await repo.saveUser({ ...(await repo.getUser(s.lee.id))!, strongAuth: true, version: s.lee.version + 1 }, s.lee.version);
    const limited = await call(LEE, "PATCH", path, { version: made.json.version, people: [{ userId: s.dana.id, role: "stakeholder", approveUpTo: 500 }] });
    expect(limited.status).toBe(200);
    expect((await call(LEE, "PATCH", path, { version: limited.json.version, people: [{ userId: s.dana.id, role: "decision_maker" }] })).status).toBe(200);
    const said = JSON.stringify((await call(LEE, "GET", `/t/${s.harbor.id}/activity`)).json);
    expect(said).toContain("let Tom G approve up to");
    expect(said).toContain("→ Tom G");
    expect(said).not.toContain("Tomas Greer");
  });
});


// One name rule on every path that sets a person's name (packages/domain/src/forms.ts)
describe("people's names", () => {
  const TOMAS = "tomas@harborlineoutfitters.example";
  const me = async (as: string) => (await call(as, "GET", "/me")).json.user;

  it("refuses a bad new name on the profile and stores a good one clean", async () => {
    for (const name of ["[TEST] Tomas", "Tom‮as", "Admin", "Pradeep", ""]) {
      const r = await call(TOMAS, "PATCH", "/me", { version: (await me(TOMAS)).version, name });
      expect(r.status, name).toBe(400);
      expect(r.json.current.fields.name, name).toBeTruthy();
    }
    const r = await call(TOMAS, "PATCH", "/me", { version: (await me(TOMAS)).version, name: "  Ｔｏｍａｓ   Greer " });
    expect(r.json.name).toBe("Tomas Greer");
  });

  it("lets a name saved before the rule stay while other fields change", async () => {
    const u = (await repo.getUser((await me(TOMAS)).id))!;
    await repo.saveUser({ ...u, name: "[TEST] Tomas", version: u.version + 1 }, u.version);
    const r = await call(TOMAS, "PATCH", "/me", { version: u.version + 1, name: "[TEST] Tomas", title: "Owner" });
    expect(r.status).toBe(200);
    expect(r.json).toMatchObject({ name: "[TEST] Tomas", title: "Owner" });
  });

  it("keeps neon1's names for neon1", async () => {
    expect((await call(OP, "PATCH", "/me", { version: (await me(OP)).version, name: "neon1 Support" })).status).toBe(200);
  });

  it("holds invited names to the same rule", async () => {
    const invite = (as: string, name: string) => call(as, "POST", `/t/${s.acme.id}/members/invite`, { people: [{ email: "new@harborlineoutfitters.example", name, access: "viewer" }] });
    // A client admin, so neon1's exemption doesn't apply
    const admin = "priya@harborlineoutfitters.example";
    expect((await invite(admin, "neon1 Support")).status).toBe(400);
    expect((await invite(admin, "Sam [Lee]")).status).toBe(400);
    const ok = await invite(admin, " Sam  Lee ");
    expect(ok.status).toBe(201);
    expect(ok.json[0].name).toBe("Sam Lee");
  });
});


describe("invited back", () => {
  it("keeps the name and title they had here", async () => {
    const m = (await repo.getMember(s.harbor.id, s.lee.id))!;
    await repo.saveMember({ ...m, title: "Owner", status: "deactivated", version: m.version + 1 }, { version: m.version });
    expect((await call(OP, "POST", `/t/${s.harbor.id}/members/invite`, { people: [{ email: m.email, access: "viewer" }] })).status).toBe(201);
    expect(await repo.getMember(s.harbor.id, s.lee.id)).toMatchObject({ name: m.name, title: "Owner", status: "invited" });
  });
});
