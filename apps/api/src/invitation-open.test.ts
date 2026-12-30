// invitation-open.test.ts - When an invitation and a person's own sign-up are not on offer
import { beforeEach, describe, expect, it } from "vitest";
import type { User } from "@1neon/domain";
import { createApp } from "./app.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { forgetPause } from "./lib/pause.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";
import type { Config } from "./config.ts";

const OP = "pradeep@neon1.tech";
const HERE = "203.0.113.7";
const DANA = "dana@example.com";
let app: ReturnType<typeof createApp>;
let repo: Repo;

beforeEach(async () => {
  forgetPause();
  repo = new Repo(new MemoryTable());
  const cfg: Config = { env: "local", publicUrl: "https://neon1.tech", operatorEmails: [OP], devAuth: true, signup: true };
  app = createApp({ cfg, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage() });
  const ts = new Date().toISOString();
  const op: User = { id: "u_op", email: OP, name: "Pradeep", title: "", phone: "", operator: false, strongAuth: true, theme: "awake", menu: "default", version: 1, createdAt: ts, updatedAt: ts, updatedBy: "u_op" };
  await repo.createUser(op);
});

// What CloudFront sends: the visitor's address in its own header
const seen = (ip: string) => ({ "cloudfront-viewer-address": `${ip}:443` });
const form = { email: DANA, name: "Dana Kim", kind: "small", org: "Kim Dental", link: "kimdental.com", terms: true, elapsed: 8000 };
const signup = (b: unknown = form, headers: Record<string, string> = seen(HERE)) =>
  app.request("/1NEON/api/auth/signup", { method: "POST", headers: { "content-type": "application/json", "x-1neon": "1", ...headers }, body: JSON.stringify(b) });
const as = (email: string, path: string, method = "GET", b?: unknown, headers: Record<string, string> = seen(HERE)) =>
  app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": email, ...headers }, body: b === undefined ? undefined : JSON.stringify(b) });
type MeOut = { invitations?: { tenantId: string }[]; signup?: { name: string } };
const me = async (headers?: Record<string, string>) => (await as(DANA, "/me", "GET", undefined, headers)).json() as Promise<MeOut>;
const setUp = (headers?: Record<string, string>) => as(DANA, "/me/signup", "POST", {}, headers);

async function invited() {
  const org = await (await as(OP, "/orgs", "POST", { name: "Harbor Dental", slug: "harbor-dental" })).json() as { id: string };
  expect((await as(OP, `/t/${org.id}/members/invite`, "POST", { people: [{ email: DANA, name: "D. Kim", access: "editor" }] })).status).toBe(201);
  const uid = await repo.userIdForEmail(DANA);
  if (!uid) throw new Error("no user for the invited address");
  return { tid: org.id, uid };
}
async function member(tid: string, uid: string) {
  const m = await repo.getMember(tid, uid);
  if (!m) throw new Error("no membership");
  return m;
}


describe("an invitation to an organization that is turned off", () => {
  it("is neither listed nor accepted, and comes back when the organization is on again", async () => {
    const { tid, uid } = await invited();
    expect((await as(OP, `/orgs/${tid}/off`, "POST", { note: "unpaid" })).status).toBeLessThan(300);
    expect((await me()).invitations ?? []).toEqual([]);
    expect((await as(DANA, `/me/invitations/${tid}/accept`, "POST", {})).status).toBe(404);
    expect((await member(tid, uid)).status).toBe("invited");
    expect((await repo.listAudit(tid, 100)).filter((e) => e.action === "member.joined")).toHaveLength(0);

    expect((await as(OP, `/orgs/${tid}/on`, "POST", {})).status).toBeLessThan(300);
    expect((await me()).invitations?.map((i) => i.tenantId)).toEqual([tid]);
    expect((await as(DANA, `/me/invitations/${tid}/accept`, "POST", {})).status).toBe(200);
  });
});


describe("an invited person's own sign-up", () => {
  it("is offered and carried out only on the network CloudFront reports", async () => {
    await invited();
    // Sent from elsewhere, naming this network as its first hop
    await signup({ ...form, org: "Elsewhere Co" }, { "x-forwarded-for": `${HERE}, 198.51.100.9` });
    expect((await me({ "x-forwarded-for": HERE })).signup).toBeUndefined();
    expect((await me()).signup).toBeUndefined();
    expect((await setUp({ "x-forwarded-for": HERE })).status).toBe(404);
    expect((await setUp()).status).toBe(404);
    // With no address reported on either side, nothing matches
    await signup({ ...form, org: "Nowhere Co" }, {});
    expect((await me({})).signup).toBeUndefined();
    expect((await setUp({})).status).toBe(404);

    await signup();
    expect((await me()).signup).toEqual({ name: "Kim Dental" });
    expect((await setUp()).status).toBe(201);
  });

  it("makes nothing while sign-up is closed, and works again once it opens", async () => {
    await invited();
    expect((await signup()).status).toBe(200);
    expect((await as(OP, "/signup", "PUT", { paused: true })).status).toBe(200);
    expect((await me()).signup).toBeUndefined();
    expect((await setUp()).status).toBe(404);
    expect((await as(OP, "/signup", "PUT", { paused: false })).status).toBe(200);
    expect((await setUp()).status).toBe(201);
  });

  it("makes nothing for an account that is turned off or suspended where it's invited", async () => {
    const { tid, uid } = await invited();
    const m = await member(tid, uid);
    await repo.saveMember({ ...m, suspended: { at: new Date().toISOString(), by: "u_op", why: "abuse" } as never, version: m.version + 1 }, { version: m.version });
    await signup();
    expect((await me()).signup).toBeUndefined();
    expect((await setUp()).status).toBe(404);
  });

  it("makes nothing when an admin brings the person back at the same moment", async () => {
    const { tid, uid } = await invited();
    expect((await as(DANA, `/me/invitations/${tid}/accept`, "POST", {})).status).toBe(200);
    const m = await member(tid, uid);
    await repo.saveMember({ ...m, status: "deactivated", version: m.version + 1 }, { version: m.version });
    await signup();
    const write = repo.table.write.bind(repo.table);
    let raced = false;
    repo.table.write = async (ops) => {
      if (!raced && ops.some((o) => "put" in o && o.put.type === "tenant")) {
        raced = true;
        const d = await member(tid, uid);
        expect((await as(OP, `/t/${tid}/members/${uid}`, "PATCH", { version: d.version, status: "joined" })).status).toBe(200);
      }
      return write(ops);
    };
    const r = await setUp();
    expect(raced).toBe(true);
    expect(r.status).toBe(404);
    expect((await repo.listTenants()).map((t) => t.name)).toEqual(["Harbor Dental"]);
  });
});
