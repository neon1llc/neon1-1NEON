// apps/api/src/access-races.test.ts - Access, approvals, and records that a race, a retry, or a partial save must not
// lose: sessions, limits, neon1's own access, sign-up, workflows, join notices, and expired counters.


import { ConditionalCheckFailedException, DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { BUILT_IN_WORKFLOWS, CORE, ESTABLISHED, workflowsOf, type Project } from "@1neon/domain";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "./app.ts";
import { archiveOrg, resetOrg, restoreArchive, sweepArchives, sweepTestOrgs } from "./routes/archive.ts";
import { PURGE_DRAIN_MS, finishPurge, startPurge, sweepQuietProspects } from "./routes/prospects.ts";
import { SIGNUP_PK, claimSignup } from "./lib/claim-signup.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { DynamoTable } from "./store/dynamo.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";
import { ConflictError, type WriteOp } from "./store/types.ts";
import { caller } from "./test/api.ts";


const OP = "pradeep@neon1.tech";
const cfg = { env: "local" as const, publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true };
let repo: Repo;
let mailer: MemoryMailer;
let storage: MemoryStorage;
let s: Awaited<ReturnType<typeof seed>>;
let app: ReturnType<typeof createApp>;

beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  mailer = new MemoryMailer();
  storage = new MemoryStorage();
  app = createApp({ cfg, repo, directory: new MemoryDirectory(), mailer, texter: new MemoryTexter(), storage });
});

const call = caller(() => app);
const flow1 = async () => (await repo.listProjects(s.acme.id)).find((p) => p.key === "FLOW-1")!;

/** Let someone else save first, once, just before the first write that matches */
function before(matches: (ops: WriteOp[]) => boolean, other: () => Promise<unknown>) {
  const write = repo.table.write.bind(repo.table);
  let done = false;
  repo.table.write = async (ops) => {
    if (!done && matches(ops)) { done = true; await other(); }
    return write(ops);
  };
  return () => done;
}
const puts = (ops: WriteOp[], test: (row: Record<string, unknown>) => boolean) => ops.some((o) => "put" in o && test(o.put));


describe("a session signed out while a code is checked", () => {
  it("stays ended", async () => {
    await repo.saveSession("j1", s.raj.id, true);
    const fresh = await repo.freshOps("j1", s.raj.id);
    const strong = repo.sessionOps("j1", s.raj.id, true, { live: true });
    await repo.endSession("j1");
    await expect(repo.table.write(fresh)).rejects.toBeInstanceOf(ConflictError);
    await expect(repo.table.write(strong)).rejects.toBeInstanceOf(ConflictError);
    // Read after the sign-out, too
    await expect(repo.table.write(await repo.freshOps("j1", s.raj.id))).rejects.toBeInstanceOf(ConflictError);
    expect(await repo.sessionStrong("j1", s.raj.id)).toBe("ended");
  });
});


describe("an approval limit", () => {
  it("goes with someone taken off the project only when the decision maker or an admin does it, on record", async () => {
    const path = `/t/${s.acme.id}/projects/${(await flow1()).id}`;
    const p = await flow1();
    const people = p.people.map(({ userId, role }) => ({ userId, role }));
    const given = await call(s.raj.email, "PATCH", path, { version: p.version, people: people.map((x) => (x.userId === s.dana.id ? { ...x, approveUpTo: 5000 } : x)) });
    expect(given.status).toBe(200);
    const without = people.filter((x) => x.userId !== s.dana.id);
    expect((await call(s.dana.email, "PATCH", path, { version: given.json.version, people: without })).status).toBe(403);
    expect((await flow1()).people.some((x) => x.approveUpTo === 5000)).toBe(true);
    expect((await call(s.raj.email, "PATCH", path, { version: given.json.version, people: without })).status).toBe(200);
    expect((await repo.listAudit(s.acme.id, 20)).some((e) => e.action === "project.limit_changed" && e.summary.includes("took away Tomas Greer's approval limit"))).toBe(true);
  });
});


describe("neon1's own access", () => {
  it("isn't raised or brought back by a client inviting it again", async () => {
    const op = (await repo.listMembers(s.acme.id)).find((m) => m.email === OP)!;
    const invite = () => call(s.raj.email, "POST", `/t/${s.acme.id}/members/invite`, { people: [{ email: OP, name: "", title: "", access: "admin" }] });
    await repo.saveMember({ ...op, access: "viewer", version: op.version + 1 }, { version: op.version });
    expect((await invite()).json.error).toBe("neon1_only");
    await repo.saveMember({ ...op, access: "viewer", status: "deactivated", version: op.version + 2 }, { version: op.version + 1 });
    expect((await invite()).json.error).toBe("neon1_only");
    expect(await repo.getMember(s.acme.id, op.userId)).toMatchObject({ access: "viewer", status: "deactivated" });
  });
});


describe("a decision maker who leaves", () => {
  it("is taken off a project someone else saved at the same moment", async () => {
    const { id } = await flow1();
    // A second admin, so the first can go
    const d = (await repo.getMember(s.acme.id, s.dana.id))!;
    await repo.saveMember({ ...d, access: "admin", version: d.version + 1 }, { version: d.version });
    const raj = (await repo.getMember(s.acme.id, s.raj.id))!;
    const raced = before((ops) => puts(ops, (r) => r.id === id && r.type === "project"), async () => {
      const p = (await repo.getProject(s.acme.id, id))!;
      await repo.table.write([repo.projectOp({ ...p, summary: "Saved meanwhile", version: p.version + 1 }, { version: p.version })]);
    });
    expect((await call(OP, "PATCH", `/t/${s.acme.id}/members/${raj.userId}`, { version: raj.version, status: "deactivated" })).status).toBe(200);
    expect(raced()).toBe(true);
    const after = (await repo.getProject(s.acme.id, id))!;
    expect(after.summary).toBe("Saved meanwhile");
    expect(after.people.some((x) => x.role === "decision_maker")).toBe(false);
  });
});


describe("changing workflows", () => {
  it("moves a project someone else saved at the same moment, to the lane for where it stood", async () => {
    const own = { id: "w_shop", name: "Shop", stages: BUILT_IN_WORKFLOWS.find((w) => w.id === CORE)!.stages.map((x) => ({ ...x, id: `s_${x.id}` })) };
    const org = async () => (await repo.getTenant(s.acme.id))!;
    const save = async (workflows: unknown[]) => call(OP, "PUT", `/t/${s.acme.id}/workflows`, { version: (await org()).version, workflows, scheme: { default: ESTABLISHED, types: {} } });
    expect((await save([...workflowsOf(await org()), own])).status).toBe(200);
    const made = (await call(OP, "POST", `/t/${s.acme.id}/projects`, { name: "Lane check", template: "blank", flow: "w_shop" })).json as Project;
    const at = (await call(OP, "POST", `/t/${s.acme.id}/projects/${made.id}/move`, { version: made.version, stageId: "s_observe", reason: "test" })).json as Project;
    expect(at.stageId).toBe("s_observe");
    const raced = before((ops) => puts(ops, (r) => r.id === made.id && r.type === "project"), async () => {
      const p = (await repo.getProject(s.acme.id, made.id))!;
      await repo.table.write([repo.projectOp({ ...p, summary: "Saved meanwhile", version: p.version + 1 }, { version: p.version })]);
    });
    expect((await save(workflowsOf(await org()).filter((w) => w.id !== "w_shop"))).status).toBe(200);
    expect(raced()).toBe(true);
    expect(await repo.getProject(s.acme.id, made.id)).toMatchObject({ summary: "Saved meanwhile", stageId: "verify" });
  });
});


describe("joining", () => {
  it("is recorded once when two requests arrive together", async () => {
    const m = (await repo.getMember(s.acme.id, s.dana.id))!;
    await repo.saveMember({ ...m, status: "invited", joinedAt: undefined, version: m.version + 1 }, { version: m.version });
    const accept = () => call(s.dana.email, "POST", `/me/invitations/${s.acme.id}/accept`);
    const raced = before((ops) => puts(ops, (r) => r.userId === s.dana.id && r.status === "joined"), accept);
    expect((await accept()).status).toBe(200);
    expect(raced()).toBe(true);
    // Accepting again says yes and records nothing more
    expect((await accept()).status).toBe(200);
    expect(await repo.getMember(s.acme.id, s.dana.id)).toMatchObject({ status: "joined", joinedAt: expect.any(String), lastSeenAt: expect.any(String) });
    expect((await repo.listAudit(s.acme.id, 50)).filter((e) => e.action === "member.joined" && e.target === s.dana.id)).toHaveLength(1);
  });

  it("goes through when the invitation's own row was saved at the same moment", async () => {
    const m = (await repo.getMember(s.harbor.id, s.lee.id))!;
    const raced = before((ops) => puts(ops, (r) => r.userId === s.lee.id && r.status === "joined"), () =>
      repo.saveMember({ ...m, title: "Owner", version: m.version + 1 }, { version: m.version }));
    expect((await call(s.lee.email, "POST", `/me/invitations/${s.harbor.id}/accept`)).status).toBe(200);
    expect(raced()).toBe(true);
    expect(await repo.getMember(s.harbor.id, s.lee.id)).toMatchObject({ status: "joined", title: "Owner" });
  });
});


describe("a new free account", () => {
  const email = "sam@example.com";
  const pending = () => repo.table.write([{ put: { PK: SIGNUP_PK, SK: email, email, name: "Sam Lee", org: "Lee Dental", kind: "small", at: new Date().toISOString() }, guard: { always: true } }]);

  it("is made whole or not at all, so signing in again finishes it", async () => {
    await pending();
    const write = repo.table.write.bind(repo.table);
    // The table fails partway through
    let n = 0;
    repo.table.write = async (ops) => { if (puts(ops, (r) => r.type === "tenant") && !n++) throw new Error("down"); return write(ops); };
    await expect(claimSignup({ repo, cfg: cfg as never }, email)).rejects.toThrow("down");
    expect(await repo.userIdForEmail(email)).toBeUndefined();
    const uid = await claimSignup({ repo, cfg: cfg as never }, email);
    expect(await repo.membershipsOf(uid!)).toHaveLength(1);
  });

  it("is one account when the code is confirmed twice at once", async () => {
    await pending();
    const [a, b] = await Promise.all([claimSignup({ repo, cfg: cfg as never }, email), claimSignup({ repo, cfg: cfg as never }, email)]);
    expect(a).toBeTruthy();
    expect(b).toBe(a);
    expect(await repo.membershipsOf(a!)).toHaveLength(1);
  });

  it("gets a check-in once when its organization is saved as the email goes out", async () => {
    await pending();
    const uid = (await claimSignup({ repo, cfg: cfg as never }, email))!;
    const tid = (await repo.membershipsOf(uid))[0]!.tenantId;
    const since = Date.parse((await repo.getTenant(tid))!.prospect!.since);
    const pass = (days: number) => sweepQuietProspects({ repo, d: { mailer, storage: new MemoryStorage(), directory: new MemoryDirectory() } as never, cfg: cfg as never }, new Date(since + days * 86_400_000));
    const raced = before((ops) => puts(ops, (r) => r.id === tid && r.type === "tenant"), async () => {
      const t = (await repo.getTenant(tid))!;
      await repo.saveTenant({ ...t, name: "Lee Dental Group", version: t.version + 1 }, t.version);
    });
    await pass(7.1);
    expect(raced()).toBe(true);
    await pass(8.2);
    expect(mailer.sent.filter((m) => m.to === email)).toHaveLength(1);
    expect(await repo.getTenant(tid)).toMatchObject({ name: "Lee Dental Group", prospect: { notices: 1 } });
  });
});


describe("a restored test organization", () => {
  it("gets a new end date instead of being archived again on the next pass", async () => {
    const kit = { repo, d: { storage: new MemoryStorage(), directory: new MemoryDirectory() }, cfg } as never;
    const t = (await repo.getTenant(s.acme.id))!;
    const past = { ...t, test: true, testUntil: new Date(Date.now() - 1000).toISOString(), version: t.version + 1 };
    await repo.saveTenant(past, t.version);
    const a = await archiveOrg(kit, past, "u_op", { days: 7 });
    await restoreArchive(kit, t.id, a.stamp, "u_op");
    expect(await sweepTestOrgs(kit)).toEqual({ archived: 0 });
  });
});


describe("turning an organization or account off", () => {
  it("refuses an end date it can't read, instead of turning it off for good", async () => {
    for (const path of [`/orgs/${s.acme.id}/off`, `/orgs/${s.acme.id}/members/${s.dana.id}/off`]) {
      expect((await call(OP, "POST", path, { until: "next Friday" })).status).toBe(400);
    }
    expect((await repo.getTenant(s.acme.id))!.off).toBeUndefined();
    expect((await repo.getMember(s.acme.id, s.dana.id))!.off).toBeUndefined();
    // With nothing sent there's no note and no end date
    expect((await call(OP, "POST", `/orgs/${s.acme.id}/off`)).status).toBe(200);
  });
});


describe("a profile", () => {
  it("keeps its website when another field is saved", async () => {
    const v = async () => (await repo.getUser(s.dana.id))!.version;
    expect((await call(s.dana.email, "PATCH", "/me", { version: await v(), website: "tomasgreer.com" })).json.website).toBe("https://tomasgreer.com/");
    await call(s.dana.email, "PATCH", "/me", { version: await v(), title: "Inventory" });
    expect((await repo.getUser(s.dana.id))!.website).toBe("https://tomasgreer.com/");
    await call(s.dana.email, "PATCH", "/me", { version: await v(), website: "" });
    expect((await repo.getUser(s.dana.id))!.website || undefined).toBeUndefined();
  });
});


describe("a page someone else wrote", () => {
  it("isn't theirs to delete for having renamed it", async () => {
    // A second editor, who neither wrote the page nor may delete others' work
    const made = await call(s.raj.email, "POST", `/t/${s.acme.id}/pages`, { title: "Ideas" });
    const path = `/t/${s.acme.id}/pages/${made.json.id}`;
    expect((await call(s.dana.email, "PATCH", path, { title: "Ideas, sorted" })).status).toBe(200);
    expect((await call(s.dana.email, "DELETE", path)).status).toBe(403);
    expect((await call(s.raj.email, "DELETE", path)).status).toBe(200);
  });
});


describe("an expired counter DynamoDB hasn't deleted yet", () => {
  it("starts again from zero, with a new expiry", async () => {
    const client = new DynamoDBClient({ region: "us-east-1", credentials: { accessKeyId: "x", secretAccessKey: "x" } });
    const table = new DynamoTable("synthetic", client);
    let row: { n: number; ttl?: number } | undefined = { n: 2, ttl: 1000 };
    // Just enough of DynamoDB: the two conditions a counter uses, on one row
    const send = vi.fn(async (cmd: { input: Record<string, any> }) => {
      const { ConditionExpression: when, ExpressionAttributeValues: v, Item } = cmd.input;
      const refuse = () => { throw new ConditionalCheckFailedException({ message: "no", $metadata: {} }); };
      if (Item) {
        if (when === "#ttl < :now" && !(row?.ttl !== undefined && row.ttl < v![":now"])) refuse();
        row = { n: Item.n, ttl: Item.ttl };
        return {};
      }
      if (when && row?.ttl !== undefined && row.ttl < v![":now"]) refuse();
      row = { n: (row?.n ?? 0) + v![":one"], ttl: row?.ttl ?? v![":ttl"] };
      return { Attributes: { n: row.n } };
    });
    Object.assign(table, { doc: { send } });
    const until = Math.floor(Date.now() / 1000) + 3600;
    expect(await table.increment("COUNTER", "ABUSE#t#u", 1, until)).toBe(1);
    expect(await table.increment("COUNTER", "ABUSE#t#u", 1, until + 60)).toBe(2);
    expect(row).toEqual({ n: 2, ttl: until });
    client.destroy();
  });
});


describe("a page's file deleted while its replacement uploads", () => {
  let pageId: string;
  const docs = () => `/t/${s.acme.id}/docs`;
  const save = async (n: number) => (await call(OP, "POST", docs(), { name: "Ideas.md", contentType: "text/markdown", size: n, pageId })).json.doc as { id: string; key: string };
  const arrive = (key: string, n: number) => storage.files.set(key, { type: "text/markdown", bytes: new Uint8Array(n) });
  /** One ready copy, and a second that has arrived but isn't confirmed */
  async function replacing() {
    pageId = (await call(OP, "POST", `/t/${s.acme.id}/pages`, { title: "Ideas" })).json.id;
    const first = await save(10);
    arrive(first.key, 10);
    expect((await call(OP, "POST", `${docs()}/${first.id}/done`)).json.state).toBe("ready");
    const next = await save(20);
    arrive(next.key, 20);
    return { id: first.id, keys: [first.key, next.key] };
  }
  const left = (keys: string[]) => keys.filter((x) => storage.files.has(x));
  const kit = () => ({ repo, d: { storage, directory: new MemoryDirectory(), records: { put: async () => {} } }, cfg: { ...cfg, phoneHoldKey: "k" } }) as never;
  const asTest = async () => {
    const t = (await repo.getTenant(s.acme.id))!;
    await repo.saveTenant({ ...t, test: true, version: t.version + 1 }, t.version);
    return (await repo.getTenant(s.acme.id))!;
  };

  it("leaves neither copy in storage", async () => {
    const { id, keys } = await replacing();
    expect((await call(OP, "DELETE", `${docs()}/${id}`)).status).toBe(200);
    expect(left(keys)).toEqual([]);
  });

  it("leaves nothing when another replacement starts as it's deleted", async () => {
    const { id, keys } = await replacing();
    let third = "";
    const raced = before((ops) => ops.some((o) => "delete" in o && o.delete.SK === `DOC#${id}`), async () => { third = (await save(30)).key; arrive(third, 30); });
    expect((await call(OP, "DELETE", `${docs()}/${id}`)).status).toBe(200);
    expect(raced()).toBe(true);
    expect(left([...keys, third])).toEqual([]);
    expect(await repo.getDoc(s.acme.id, undefined, id)).toBeUndefined();
  });

  it("drops an unconfirmed copy when another save replaces it, and keeps the ready one", async () => {
    const { keys } = await replacing();
    await save(30);
    expect(left(keys)).toEqual([keys[0]]);
  });

  it("goes whole with its organization", async () => {
    const { keys } = await replacing();
    await asTest();
    const at = new Date();
    await startPurge(kit(), s.acme.id, { at, request: { note: "test organization", by: "u_op" } });
    expect((await finishPurge(kit(), s.acme.id, new Date(at.getTime() + PURGE_DRAIN_MS + 1000))).deleted).toBe(true);
    expect(left(keys)).toEqual([]);
  });

  it("goes whole when a reset's archive is purged", async () => {
    const { keys } = await replacing();
    await resetOrg(kit(), await asTest(), "u_op", { days: 1, keep: { people: false, settings: false, files: false } });
    expect(left(keys)).toEqual(keys);
    expect(await sweepArchives(kit(), { at: new Date(Date.now() + 2 * 86_400_000) })).toMatchObject({ purged: 1, failed: 0 });
    expect(left(keys)).toEqual([]);
  });
});
