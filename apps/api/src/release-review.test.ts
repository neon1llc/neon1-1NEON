// apps/api/src/release-review.test.ts - The release review's account, privacy, and rollback fixes: paid work
// outlasts the quiet clock, neon1's tags and holds stay neon1's, a private chat takes no emailed reply, and a
// downgraded account carries a date the released version's clock reads
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import { finishPurge, sweepQuietProspects } from "./routes/prospects.ts";
import { MemoryDirectory, MemoryMailer, MemoryNotifier, MemoryPusher, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const OP = "pradeep@neon1.tech";
const PRIYA = "priya@harborlineoutfitters.example";
const cfg = { env: "local" as const, publicUrl: "https://neon1.tech", operatorEmails: [OP], devAuth: true };
let repo: Repo;
let mailer: MemoryMailer;
let notifier: MemoryNotifier;
let s: Awaited<ReturnType<typeof seed>>;
let app: ReturnType<typeof createApp>;

beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  mailer = new MemoryMailer();
  notifier = new MemoryNotifier();
  s = await seed(repo, OP);
  app = createApp({ cfg, repo, directory: new MemoryDirectory(), mailer, pusher: new MemoryPusher(), notifier, storage: new MemoryStorage() });
});

const as = (email: string, path: string, method = "GET", b?: unknown) =>
  app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": email }, body: b === undefined ? undefined : JSON.stringify(b) });
const free = async (extra: object) => {
  const t = (await repo.getTenant(s.acme.id))!;
  await repo.saveTenant({ ...t, ...extra, prospect: { since: "2026-01-01T00:00:00.000Z", terms: "1" }, version: t.version + 1 }, t.version);
};
const sweep = () => sweepQuietProspects({ repo, d: { mailer, storage: new MemoryStorage(), directory: new MemoryDirectory() } as never, cfg: cfg as never }, new Date(Date.now() + 90 * 86_400_000), { only: undefined });


describe("release review", () => {
  it("leaves a free account with a signed agreement to neon1, with no closing emails", async () => {
    await free({ agreements: [{ edition: "1", at: "2026-01-02T00:00:00.000Z", userId: s.dana.id, name: "Dana", title: "Owner" }], test: undefined });
    const before = mailer.sent.length;
    await sweep();
    const t = (await repo.getTenant(s.acme.id))!;
    expect(t.prospect).toMatchObject({ since: "2026-01-01T00:00:00.000Z" });
    expect(t.prospect!.deletingAt).toBeUndefined();
    expect(t.prospect!.warnedAt).toBeUndefined();
    expect(mailer.sent.slice(before).filter((m) => m.subject.includes("Harborline"))).toEqual([]);
  });

  it("keeps tags and the reason for a hold from the organization's people", async () => {
    expect((await as(OP, `/orgs/${s.acme.id}/hold`, "POST", { on: true, note: "Expected lawsuit" })).status).toBe(200);
    expect((await as(OP, `/orgs/${s.acme.id}/meta`, "PATCH", { tags: ["slow-payer"] })).status).toBe(200);
    for (const path of [`/t/${s.acme.id}`, `/t/${s.acme.id}/activity`, "/notifications"]) {
      const said = await (await as(PRIYA, path)).text();
      expect(said).not.toMatch(/lawsuit|legal hold|slow-payer/);
    }
    expect(await (await as(OP, `/t/${s.acme.id}`)).text()).toContain("Expected lawsuit");
  });

  it("offers no emailed reply to a private message", async () => {
    await as(PRIYA, `/t/${s.acme.id}/chat`, "POST", { text: "About replacing a colleague.", private: true });
    const n = notifier.sent.at(-1)!;
    expect(n.email!.replyThread).toBeUndefined();
    expect(n.email!.text).not.toContain("Reply to this email");
  });

  it("gives a downgraded client a keep date no quiet clock reaches", async () => {
    await settleInvoices();
    expect((await as(OP, `/orgs/${s.acme.id}/downgrade`, "POST", {})).status).toBe(200);
    expect((await repo.getTenant(s.acme.id))!.prospect!.keptUntil).toMatch(/^9999-/);
  });

  it("keeps them out of a save conflict's copy of the organization", async () => {
    const stale = (await repo.getTenant(s.acme.id))!;
    expect((await as(OP, `/orgs/${s.acme.id}/hold`, "POST", { on: true, note: "Expected lawsuit" })).status).toBe(200);
    expect((await as(OP, `/orgs/${s.acme.id}/meta`, "PATCH", { tags: ["slow-payer"] })).status).toBe(200);
    const res = await as(PRIYA, `/t/${s.acme.id}/profile`, "PUT", { version: stale.version, place: "", link: "" });
    expect(res.status, await res.clone().text()).toBe(409);
    const said = await res.text();
    expect(said).toContain('"current"');
    expect(said).not.toMatch(/lawsuit|slow-payer/);
    // neon1 still gets the whole record
    expect(await (await as(OP, `/t/${s.acme.id}/profile`, "PUT", { version: stale.version, place: "", link: "" })).text()).toContain("Expected lawsuit");
  });

  it("keeps the note on someone turned off from their colleagues", async () => {
    const id = (await repo.userIdForEmail(PRIYA))!;
    const m = (await repo.getMember(s.acme.id, id))!;
    await repo.table.write([repo.memberOp({ ...m, off: { at: "2026-12-01T00:00:00.000Z", by: id, note: "Shared a password" }, version: m.version + 1 }, { version: m.version })]);
    const said = await as("tomas@harborlineoutfitters.example", `/t/${s.acme.id}/members`);
    expect(said.status).toBe(200);
    expect(await said.text()).not.toContain("Shared a password");
    expect(await (await as(OP, `/t/${s.acme.id}/members`)).text()).toContain("Shared a password");
  });
});


/** Settle what the seed left owed, which a downgrade waits for */
async function settleInvoices() {
  for (const p of await repo.listProjects(s.acme.id)) for (const i of await repo.listItems(s.acme.id, p.id))
    if (i.kind === "invoice" && i.status === "issued") await repo.saveItem({ ...i, status: "void", version: i.version + 1 }, { version: i.version });
}


describe("a free account already sent its final notice", () => {
  /** A free account with no paid work, its final notice long past */
  const warned = async () => {
    for (const p of await repo.listProjectsWithTrash(s.acme.id)) for (const i of await repo.listItems(s.acme.id, p.id)) await repo.deleteItem(s.acme.id, p.id, i.id, i.version);
    const t = (await repo.getTenant(s.acme.id))!;
    await repo.saveTenant({ ...t, agreements: undefined, test: undefined, prospect: { since: "2026-01-01T00:00:00.000Z", terms: "1", notices: 3, warnedAt: "2026-01-01T00:00:00.000Z" }, version: t.version + 1 }, t.version);
  };
  const tenant = async () => (await repo.getTenant(s.acme.id))!;

  it("is not deleted while turned off, and gets a fresh notice once back on", async () => {
    await warned();
    expect((await as(OP, `/orgs/${s.acme.id}/off`, "POST", {})).status).toBe(200);
    await sweep();
    expect((await tenant()).prospect!.deletingAt).toBeUndefined();
    expect((await as(OP, `/orgs/${s.acme.id}/on`, "POST", {})).status).toBe(200);
    await sweep();
    expect((await tenant()).prospect!.deletingAt).toBeUndefined();
  });

  it("is not deleted on the old notice after a legal hold is lifted", async () => {
    await warned();
    expect((await as(OP, `/orgs/${s.acme.id}/hold`, "POST", { on: true, note: "Expected lawsuit" })).status).toBe(200);
    expect((await as(OP, `/orgs/${s.acme.id}/hold`, "POST", { on: false })).status).toBe(200);
    await sweep();
    expect((await tenant()).prospect!.deletingAt).toBeUndefined();
  });

  it("is not deleted while its only person is turned off, and gets a fresh notice once back on", async () => {
    await warned();
    for (const m of await repo.listMembers(s.acme.id)) if (m.status === "joined" && m.email !== OP) expect((await as(OP, `/orgs/${s.acme.id}/members/${m.userId}/off`, "POST", {})).status).toBe(200);
    await sweep();
    expect((await tenant()).prospect!.deletingAt).toBeUndefined();
    expect((await tenant()).prospect!.warnedAt).toBeUndefined();
  });

  it("calls off a deletion that had begun when a hold goes on, so lifting it starts over", async () => {
    await warned();
    const t = await tenant();
    await repo.saveTenant({ ...t, prospect: { ...t.prospect!, deletingAt: "2026-02-01T00:00:00.000Z" }, version: t.version + 1 }, t.version);
    await repo.table.write([{ put: { PK: "PURGE", SK: t.id, markedAt: "2026-02-01T00:00:00.000Z", reason: "quiet", version: 1 }, guard: { create: true } }]);
    expect((await as(OP, `/orgs/${t.id}/hold`, "POST", { on: true, note: "Expected lawsuit" })).status).toBe(200);
    expect((await as(OP, `/orgs/${t.id}/hold`, "POST", { on: false })).status).toBe(200);
    expect((await tenant()).prospect!.deletingAt).toBeUndefined();
    expect(await repo.table.get("PURGE", t.id)).toBeUndefined();
  });

  it("keeps a client's own extension through a hold switched on and off", async () => {
    await warned();
    const t = await tenant();
    await repo.saveTenant({ ...t, prospect: { ...t.prospect!, keptAt: "2026-02-01T00:00:00.000Z", keptUntil: "2099-03-01" }, version: t.version + 1 }, t.version);
    expect((await as(OP, `/orgs/${t.id}/hold`, "POST", { on: true, note: "Expected lawsuit" })).status).toBe(200);
    expect(await (await as(PRIYA, `/t/${t.id}/keep`)).json()).toMatchObject({ held: true });
    expect((await as(OP, `/orgs/${t.id}/hold`, "POST", { on: false })).status).toBe(200);
    expect((await tenant()).prospect!.keptUntil).toBe("2099-03-01");
  });

  it.each(["time", "invoice"] as const)("is kept when all it has is a %s record", async (kind) => {
    await warned();
    const p = (await repo.listProjects(s.acme.id))[0]!;
    const at = "2026-01-01T00:00:00.000Z";
    await repo.table.write([repo.itemOp({ tenantId: s.acme.id, projectId: p.id, id: "i_only", kind, title: "Only record", body: "", status: kind === "time" ? "done" : "draft", rank: "a", fields: {}, version: 1, createdAt: at, updatedAt: at, updatedBy: s.raj.id } as never, { create: true })]);
    await sweep();
    expect((await tenant()).prospect!.deletingAt).toBeUndefined();
  });
});


describe("what keeps a free account", () => {
  const free = async (more: object = {}) => {
    for (const p of await repo.listProjectsWithTrash(s.acme.id)) for (const i of await repo.listItems(s.acme.id, p.id)) await repo.deleteItem(s.acme.id, p.id, i.id, i.version);
    const t = (await repo.getTenant(s.acme.id))!;
    await repo.saveTenant({ ...t, agreements: undefined, test: undefined, prospect: { since: "2026-01-01T00:00:00.000Z", terms: "1", ...more }, version: t.version + 1 }, t.version);
  };
  const listed = async () => ((await (await as(OP, "/prospects")).json()) as { prospects: { id: string; deleteOn?: string }[] }).prospects.find((p) => p.id === s.acme.id)!;

  it("shows no closing date, and offers no extension, while it's kept", async () => {
    await free();
    expect((await listed()).deleteOn).toBeTruthy();
    expect(await (await as(PRIYA, `/t/${s.acme.id}/keep`)).json()).toMatchObject({ held: false, canKeep: true });
    // Hours logged: paid work may be under way
    const p = (await repo.listProjects(s.acme.id))[0]!, at = "2026-01-01T00:00:00.000Z";
    await repo.table.write([repo.itemOp({ tenantId: s.acme.id, projectId: p.id, id: "i_time", kind: "time", title: "Hours", body: "", status: "done", rank: "a", fields: {}, version: 1, createdAt: at, updatedAt: at, updatedBy: s.raj.id } as never, { create: true })]);
    expect((await listed()).deleteOn).toBeUndefined();
    const keep = (await (await as(PRIYA, `/t/${s.acme.id}/keep`)).json()) as Record<string, unknown>;
    expect(keep).toMatchObject({ held: true, canKeep: false });
    expect(keep.deleteOn).toBeUndefined();
    const extend = await as(PRIYA, `/t/${s.acme.id}/keep`, "POST", {});
    expect(extend.status).toBe(409);
    expect((await repo.getTenant(s.acme.id))!.prospect!.keptAt).toBeUndefined();
  });

  it("is kept by neon1's Keep even once the clock has begun, and not once anything was counted out", async () => {
    await free({ deletingAt: "2026-02-01T00:00:00.000Z" });
    const row = { PK: "PURGE", SK: s.acme.id, markedAt: "2026-02-01T00:00:00.000Z", reason: "quiet", version: 1 };
    await repo.table.write([{ put: { ...row, inventory: { at: "x" } }, guard: { always: true } }]);
    expect((await as(OP, `/prospects/${s.acme.id}/hold`, "POST", {})).status).toBe(409);
    await repo.table.write([{ put: row, guard: { always: true } }]);
    expect((await as(OP, `/prospects/${s.acme.id}/hold`, "POST", {})).status).toBe(200);
    expect((await repo.getTenant(s.acme.id))!.prospect).toMatchObject({ heldAt: expect.any(String) });
    expect((await repo.getTenant(s.acme.id))!.prospect!.deletingAt).toBeUndefined();
    expect(await repo.table.get("PURGE", s.acme.id)).toBeUndefined();
  });

  it("stops the clock's own deletion at the last step when a hold went on since", async () => {
    await free({ deletingAt: "2026-02-01T00:00:00.000Z", heldAt: "2026-02-01T01:00:00.000Z" });
    await repo.table.write([{ put: { PK: "PURGE", SK: s.acme.id, markedAt: "2026-02-01T00:00:00.000Z", reason: "quiet", quietSince: "2099-01-01T00:00:00.000Z", version: 1 }, guard: { always: true } }]);
    const kit = { repo, d: { storage: new MemoryStorage(), directory: new MemoryDirectory(), records: { put: async () => {} } }, cfg: { env: "local", operatorEmails: [OP], phoneHoldKey: "k" } } as never;
    expect(await finishPurge(kit, s.acme.id)).toMatchObject({ deleted: false, cancelled: true });
    expect(await repo.getTenant(s.acme.id)).toBeTruthy();
  });
});
