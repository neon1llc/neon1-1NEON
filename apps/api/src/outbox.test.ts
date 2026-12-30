// apps/api/src/outbox.test.ts - Durable delivery: a failed provider leaves a retryable record, a resend
// is a second attempt rather than a second membership, a replay of an accepted delivery doesn't send
// again, a provider that hangs can't hold a request, a pass keeps to its deadline and resumes where it
// stopped, and a message that keeps failing ends visibly. Delivery is at least once: the duplicate
// cases are documented here as tests. Memory table, fake mail.


import { REVIEW_URL } from "./lib/closingmail.ts";
import { isClosed, stagesFor, type Member } from "@1neon/domain";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "./app.ts";
import type { Config } from "./config.ts";
import { drainOutbox, outboxOp } from "./outbox.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";
import type { Row, WriteOp } from "./store/types.ts";


const OP = "pradeep@neon1.tech";
const cfg: Config = { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true };
const NEW = "newcomer@example.invalid";


/** A mailer whose next sends to the newcomer fail (or hang) on demand, recording only what went out */
class FlakyMailer extends MemoryMailer {
  failing = 0;
  hang = false;
  attempts = 0;
  override async send(to: string, subject: string, text: string, html: string) {
    if (to !== NEW) return super.send(to, subject, text, html);
    this.attempts++;
    if (this.hang) return new Promise<void>(() => undefined);
    if (this.failing > 0) {
      this.failing--;
      throw Object.assign(new Error("provider down"), { name: "MessageRejected" });
    }
    return super.send(to, subject, text, html);
  }
}


let repo: Repo;
let mailer: FlakyMailer;
let s: Awaited<ReturnType<typeof seed>>;


// Fresh store per test; the clock is real unless a test moves it
beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  mailer = new FlakyMailer();
});
afterEach(() => vi.useRealTimers());


/** An app on the shared store, sending inline (as locally) or leaving it to the worker (as in production) */
function appWith(outbox: "inline" | "worker") {
  return createApp({ cfg, repo, directory: new MemoryDirectory(), mailer, texter: new MemoryTexter(), storage: new MemoryStorage(), outbox });
}

/** Call the API as a seeded person */
async function call(app: ReturnType<typeof createApp>, method: string, path: string, body?: unknown, as = s.raj.email) {
  const r = await app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  return { status: r.status, json: text ? JSON.parse(text) : undefined };
}

/** Invite the newcomer to Harborline as Priya (an Harborline admin) */
function invite(app: ReturnType<typeof createApp>) {
  return call(app, "POST", `/t/${s.acme.id}/members/invite`, { people: [{ email: NEW, access: "viewer" }] });
}

/** The outbox rows waiting for invitations */
async function inviteRows() {
  return (await repo.table.query("OUTBOX")).filter((r) => String(r.SK).startsWith("I#"));
}

/** Run one worker pass with the shared mailer */
function pass() {
  return drainOutbox({ repo, mailer, cfg, sendTimeoutMs: 50 });
}

/** Move the clock forward past the next retry */
function later(ms: number) {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(Date.now() + ms);
}

/** What actually reached the newcomer */
function toNew() {
  return mailer.sent.filter((m) => m.to === NEW);
}

/** The newcomer's membership */
async function newcomer() {
  return (await repo.listMembers(s.acme.id)).filter((m) => m.email === NEW);
}


/** The membership an invitation made by hand is for */
const invited = async (r: Repo, op: WriteOp) => {
  const at = String((op as { put: Row }).put.createdAt), it = { tenantId: "synthetic", userId: "synthetic", email: "nobody@example.invalid", name: "", access: "viewer" as const, status: "invited" as const, invitedAt: at, invite: { state: "queued" as const, queuedAt: at }, version: 1, createdAt: at, updatedAt: at, updatedBy: "synthetic" };
  await r.saveMember(it as Member, { create: true });
};


describe("invitation delivery", () => {
  it("links to the organization that invited them, so someone already in another is asked too", async () => {
    const app = appWith("inline");
    await invite(app);
    const { slug } = (await repo.getTenant(s.acme.id))!;
    expect(toNew()[0]!.text).toContain(`/1NEON/o/${slug}/workspace?email=${encodeURIComponent(NEW)}`);
  });

  it("keeps a failed email as a retryable record, then sends it on the next pass", async () => {
    mailer.failing = 1;
    const r = await invite(appWith("inline"));
    expect(r.status).toBe(201);
    expect(toNew()).toHaveLength(0);
    const [row] = await inviteRows();
    expect(row).toMatchObject({ state: "pending", attempts: 1 });
    expect(Date.parse(String(row!.nextAt))).toBeGreaterThan(Date.now());
    expect((await newcomer())[0]!.invite?.state).toBe("queued");
    later(2 * 60_000);
    const result = await pass();
    expect(result.sent).toBe(1);
    expect(toNew()).toHaveLength(1);
    expect(await inviteRows()).toHaveLength(0);
    expect((await newcomer())[0]!.invite?.state).toBe("sent");
  });

  it("marks an email that keeps failing as failed, and a resend is a second attempt with one membership", async () => {
    const app = appWith("inline");
    mailer.failing = 100;
    await invite(app);
    for (let i = 0; i < 6; i++) {
      later(4 * 60 * 60_000);
      await pass();
    }
    const [row] = await inviteRows();
    expect(row).toMatchObject({ state: "failed", attempts: 6 });
    expect(row!.ttl).toBeTypeOf("number");
    expect((await newcomer())[0]!.invite?.state).toBe("failed");
    // A failed invitation can be sent again at once; it goes out, and nobody is added twice
    mailer.failing = 0;
    const again = await call(app, "POST", `/t/${s.acme.id}/members/${(await newcomer())[0]!.userId}/resend`);
    expect(again.status).toBe(200);
    expect(again.json.invite.state).toBe("sent");
    expect(toNew()).toHaveLength(1);
    expect(await newcomer()).toHaveLength(1);
    // Resending a delivered invitation right away is limited
    expect((await call(app, "POST", `/t/${s.acme.id}/members/${(await newcomer())[0]!.userId}/resend`)).status).toBe(429);
  });

  it("isn't sent once the invitation is withdrawn, or in place of a newer one", async () => {
    const app = appWith("worker");
    expect((await invite(app)).status).toBe(201);
    const [m] = await newcomer();
    // Sent again since: only the newest goes out
    await repo.saveMember({ ...m!, invite: { state: "queued", queuedAt: new Date(Date.now() + 1000).toISOString() }, version: m!.version + 1 }, { version: m!.version });
    await pass();
    expect(toNew()).toHaveLength(0);
    // Withdrawn before the worker got to it
    await repo.saveMember({ ...m!, invite: { state: "failed", queuedAt: m!.invitedAt! }, version: m!.version + 2 }, { version: m!.version + 1 });
    expect((await call(app, "POST", `/t/${s.acme.id}/members/${m!.userId}/resend`)).status).toBe(200);
    const again = (await newcomer())[0]!;
    await repo.saveMember({ ...again, status: "deactivated", version: again.version + 1 }, { version: again.version });
    await pass();
    expect(toNew()).toHaveLength(0);
    expect(await inviteRows()).toHaveLength(0);
  });

  it("answers the invite at once when the worker sends, and a hanging provider only fails that attempt", async () => {
    mailer.hang = true;
    const r = await invite(appWith("worker"));
    expect(r.status).toBe(201);
    expect(mailer.attempts).toBe(0);
    expect(r.json[0].invite.state).toBe("queued");
    const result = await pass();
    // The member.invited notice to the other admins goes out; only the hanging invitation waits
    expect(result).toMatchObject({ processed: 2, retrying: 1 });
    expect((await inviteRows())[0]).toMatchObject({ state: "pending", attempts: 1 });
  });
});


describe("event notices", () => {
  it("doesn't tell someone who joined quickly that they were invited", async () => {
    await invite(appWith("worker"));
    const m = (await newcomer())[0]!;
    await repo.table.write([repo.memberOp({ ...m, status: "joined", version: m.version + 1 }, { version: m.version })]);
    await pass();
    expect(toNew().map((x) => x.subject)).toEqual([expect.stringContaining("Invitation")]);
    // The others still hear of it
    expect(mailer.sent.some((x) => x.to !== NEW && x.subject.includes("Person invited"))).toBe(true);
  });

  it("tells an organization's people when it's deleted, with the day it goes, and when it's restored", async () => {
    const app = appWith("worker");
    const t = (await repo.getTenant(s.acme.id))!;
    const made = await call(app, "POST", `/orgs/${t.id}/archive`, { confirm: t.name, request: "Asked by email", days: 14 }, OP);
    expect(made.status).toBe(201);
    await pass();
    const told = mailer.sent.filter((m) => m.to === s.raj.email);
    expect(told).toHaveLength(1);
    expect(told[0]!.subject).toContain("Organization deleted");
    expect(told[0]!.text).toMatch(/was deleted from 1NEON[\s\S]*[A-Z][a-z]+ \d+, \d{4}[\s\S]*Reply to this email/);
    // It has no page to open any more, so the mail doesn't send them to one
    expect(told[0]!.text).not.toContain(`/o/${s.acme.slug}`);
    expect((await call(app, "POST", `/archives/${t.id}/${made.json.stamp}/restore`, {}, OP)).status).toBe(200);
    await pass();
    expect(mailer.sent.filter((m) => m.to === s.raj.email).at(-1)!.text).toMatch(/is back on 1NEON[\s\S]*\/o\//);
    const reset = await call(app, "POST", `/orgs/${t.id}/reset`, { confirm: t.name, request: "Asked by email", days: 14, keep: { people: true, settings: true, files: true } }, OP);
    expect(reset.status).toBe(201);
    await pass();
    const cleared = mailer.sent.filter((m) => m.to === s.raj.email).at(-1)!;
    expect(cleared.text).toMatch(/was reset on 1NEON[\s\S]*[A-Z][a-z]+ \d+, \d{4}/);
    expect(cleared.text).not.toMatch(/kept people|records back|archive/);
  });

  it("tells people a reset shut out, and a turned-off organization's people", async () => {
    const app = appWith("worker");
    const t = (await repo.getTenant(s.acme.id))!;
    await repo.saveTenant({ ...t, off: { at: new Date().toISOString(), by: s.pradeep.id }, version: t.version + 1 } as typeof t, t.version);
    const keep = { people: false, settings: false, files: false };
    expect((await call(app, "POST", `/orgs/${t.id}/reset`, { confirm: t.name, request: "Asked by email", days: 14, keep }, OP)).status).toBe(201);
    expect((await repo.listMembers(t.id)).some((m) => m.userId === s.raj.id)).toBe(false);
    await pass();
    const told = mailer.sent.filter((m) => m.to === s.raj.email);
    expect(told).toHaveLength(1);
    expect(told[0]!.text).toMatch(/was reset on 1NEON[\s\S]*your access[\s\S]*You were a member/);
    expect(told[0]!.text).toContain("https://example.invalid/#contact");
  });

  it("sends a turned-off organization's people to neon1, not to a page that refuses them, when it's restored", async () => {
    const app = appWith("worker");
    const t = (await repo.getTenant(s.acme.id))!;
    const made = await call(app, "POST", `/orgs/${t.id}/archive`, { confirm: t.name, request: "Asked by email", days: 14 }, OP);
    await pass();
    const gone = (await repo.getTenant(t.id))!;
    await repo.saveTenant({ ...gone, off: { at: new Date().toISOString(), by: s.pradeep.id }, version: gone.version + 1 }, gone.version);
    expect((await call(app, "POST", `/archives/${t.id}/${made.json.stamp}/restore`, {}, OP)).status).toBe(200);
    await pass();
    const last = mailer.sent.filter((m) => m.to === s.raj.email).at(-1)!.text;
    expect(last).toMatch(/is back on 1NEON[\s\S]*access is turned off/);
    expect(last).not.toContain("You can open it again");
    expect(last).toContain("https://example.invalid/#contact");
  });

  it("says a restored organization is still suspended, and whose suspension it is", async () => {
    const app = appWith("worker");
    const t = (await repo.getTenant(s.acme.id))!;
    const back = async () => {
      const made = await call(app, "POST", `/orgs/${t.id}/archive`, { confirm: t.name, request: "Asked by email", days: 14 }, OP);
      expect((await call(app, "POST", `/archives/${t.id}/${made.json.stamp}/restore`, {}, OP)).status).toBe(200);
      await pass();
      return mailer.sent.filter((m) => m.to === s.raj.email).at(-1)!.text;
    };
    const now = new Date().toISOString();
    await repo.saveTenant({ ...t, suspended: { at: now, why: "super" }, version: t.version + 1 } as typeof t, t.version);
    const org = await back();
    expect(org).toMatch(/It's still suspended, so you can look around but not make changes/);
    expect(org).toContain("/o/");
    const held = (await repo.getTenant(t.id))!;
    await repo.saveTenant({ ...held, suspended: undefined, version: held.version + 1 }, held.version);
    expect(await back()).not.toContain("suspended");
  });

  it("says nothing of a deletion already undone when the email is late", async () => {
    const app = appWith("worker");
    const t = (await repo.getTenant(s.acme.id))!;
    const made = await call(app, "POST", `/orgs/${t.id}/archive`, { confirm: t.name, request: "Asked by email", days: 14 }, OP);
    expect((await call(app, "POST", `/archives/${t.id}/${made.json.stamp}/restore`, {}, OP)).status).toBe(200);
    await pass();
    const told = mailer.sent.filter((m) => m.to === s.raj.email);
    expect(told).toHaveLength(1);
    expect(told[0]!.text).toContain("is back on 1NEON");
  });

  it("doesn't send one person an accepted notice again when a row is replayed", async () => {
    const app = appWith("worker");
    const { p } = await flow();
    const before = mailer.sent.length;
    const r = await call(app, "POST", `/t/${p.tenantId}/projects/${p.id}/proposals`, {}, OP);
    expect(r.status).toBe(201);
    const rows = (await repo.table.query("OUTBOX")).filter((x) => String(x.SK).startsWith("E#"));
    expect(rows).toHaveLength(1);
    const copy = { ...rows[0]! };
    await pass();
    const sent = mailer.sent.length - before;
    expect(sent).toBeGreaterThan(0);
    // The same row comes back (a crash after sending, or a replayed event): nothing goes out again
    await repo.table.write([{ put: copy, guard: { always: true } }]);
    await pass();
    expect(mailer.sent.length - before).toBe(sent);
    expect(new Set(mailer.sent.slice(before).map((m) => m.to)).size).toBe(sent);
  });

  it("opens the invoice itself from a billing notice, and the item itself from any other", async () => {
    const app = appWith("worker");
    const { p } = await flow();
    const made = await call(app, "POST", `/t/${p.tenantId}/projects/${p.id}/invoices`, { type: "progress", lines: [{ text: "Week one", unitCents: 50_000 }] }, OP);
    await call(app, "POST", `/t/${p.tenantId}/projects/${p.id}/invoices/${made.json.id}/issue`, { version: made.json.version }, OP);
    const task = await call(app, "POST", `/t/${p.tenantId}/projects/${p.id}/items`, { kind: "task", title: "Something else" }, OP);
    const before = mailer.sent.length;
    await pass();
    const texts = mailer.sent.slice(before).filter((m) => m.to === s.raj.email).map((m) => m.text);
    const home = `https://example.invalid/1NEON/o/${s.acme.slug}`;
    const billing = texts.find((t) => t.includes("Invoice INV-"))!;
    expect(billing).toContain(`See the invoice: ${home}/projects/FLOW-1/invoices/${made.json.id}`);
    // A task is on the Execute tab; the email lands on it, not on Home
    for (const t of texts.filter((x) => x !== billing)) expect(t).toContain(`Open in 1NEON: ${home}/projects/FLOW-1/execute#item-${task.json.id}`);
  });

  it("opens a comment on its item's layer, a project change on the project, and a calendar change on Home", async () => {
    const { p } = await flow();
    // Comments, updates, and calendar changes email only by choice
    const raj = (await repo.getUser(s.raj.id))!;
    await repo.saveUser({ ...raj, notify: { comments: { email: true, sms: false }, updates: { email: true, sms: false } }, version: raj.version + 1 }, raj.version);
    const item = (await repo.listItems(p.tenantId, p.id)).find((i) => i.kind === "discovery")!;
    const at = new Date().toISOString();
    const event = (id: string, action: string, target: string, summary: string) => ({ tenantId: s.acme.id, id, at, actorId: s.pradeep.id, action, target, summary });
    await repo.table.write([
      outboxOp("E#cm1", { kind: "event", event: event("cm1", "comment.created", item.id, "FLOW-1: commented on a question") }),
      outboxOp("E#pr1", { kind: "event", event: event("pr1", "project.updated", p.id, "FLOW-1: updated the summary") }),
      outboxOp("E#ca1", { kind: "event", event: event("ca1", "calendar.created", "ev1", "Added an event: Office closed") }),
    ]);
    const before = mailer.sent.length;
    await pass();
    const toRaj = mailer.sent.slice(before).filter((m) => m.to === s.raj.email).map((m) => m.text);
    const home = `https://example.invalid/1NEON/o/${s.acme.slug}`;
    expect(toRaj.some((t) => t.includes(`Reply in 1NEON: ${home}/projects/FLOW-1/needs#item-${item.id}`))).toBe(true);
    expect(toRaj.some((t) => /Open in 1NEON: \S+\/projects\/FLOW-1$/m.test(t))).toBe(true);
    expect(toRaj.some((t) => t.includes(`Open in 1NEON: ${home}/workspace`))).toBe(true);
  });

  it("sends the signer a copy of what they signed, but no notice of their other actions", async () => {
    const event = (action: string, id: string) => ({ tenantId: s.acme.id, id, at: new Date().toISOString(), actorId: s.raj.id, action, target: "x", summary: `FLOW-1: ${action}` });
    await repo.table.write([outboxOp("E#sign1", { kind: "event", event: event("decision.approved", "sign1") }), outboxOp("E#iss1", { kind: "event", event: event("proposal.issued", "iss1") })]);
    const before = mailer.sent.length;
    await pass();
    const toRaj = mailer.sent.slice(before).filter((m) => m.to === s.raj.email);
    expect(toRaj.map((m) => m.subject)).toEqual([expect.stringMatching(/^Decision approved: FLOW-1 · /)]);
    // A signature is a record, so its mail keeps the time
    expect(toRaj[0]!.text).toMatch(/^When\s/m);
  });
});


/** FLOW-1, as seeded */
async function flow() {
  const p = (await repo.listProjects(s.acme.id)).find((x) => x.key === "FLOW-1")!;
  return { p };
}


// --- Deadline and resume (from the outbox failure review) -------------------------------------------

describe("one deadline per pass", () => {
  /** A synthetic event row whose fan-out reaches `n` joined people, with every lookup answered locally */
  async function bigEvent(n: number, opts: { slowLookups?: number } = {}) {
    const table = new MemoryTable();
    const r = new Repo(table);
    const pause = () => new Promise((ok) => setTimeout(ok, opts.slowLookups ?? 0));
    r.listMembers = async () => Array.from({ length: n }, (_, i) => ({ userId: `u${i}`, status: "joined" })) as never;
    r.getUser = async (id: string) => {
      if (opts.slowLookups) await pause();
      return { id, email: `${id}@example.invalid`, name: id } as never;
    };
    r.getTenant = async () => ({ slug: "synthetic", name: "Synthetic" }) as never;
    await table.write([outboxOp("E#big", { kind: "event", event: { id: "big", tenantId: "t", actorId: "actor", action: "option.approved", summary: "Synthetic event" } as never })]);
    return { table, repo: r };
  }

  /** A mailer that takes `ms` per message and records who got one, and how many attempts began */
  function slowMailer(ms: number) {
    const m = { attempts: 0, accepted: [] as string[], aborted: 0, async send(to: string, _s: string, _t: string, _h: string, _r?: string, signal?: AbortSignal) {
      m.attempts++;
      await new Promise<void>((ok, fail) => {
        const t = setTimeout(ok, ms);
        signal?.addEventListener("abort", () => {
          clearTimeout(t);
          m.aborted++;
          fail(Object.assign(new Error("aborted"), { name: "AbortError" }));
        });
      });
      m.accepted.push(to);
    } };
    return m;
  }

  it("stops starting recipients at its deadline, then resumes without resending", async () => {
    const { table, repo: r } = await bigEvent(30);
    const mail = slowMailer(20);
    const started = Date.now();
    const first = await drainOutbox({ repo: r, mailer: mail, cfg, sendTimeoutMs: 1_000 }, { budgetMs: 150, reserveMs: 40 });
    // Within the deadline plus a small bookkeeping allowance, with only some recipients done
    expect(Date.now() - started).toBeLessThan(150 + 100);
    expect(mail.accepted.length).toBeGreaterThan(0);
    expect(mail.accepted.length).toBeLessThan(30);
    expect(first).toMatchObject({ deferred: 1, retrying: 0, failed: 0 });
    // Not counted as a failed attempt, and due again at once
    const [row] = await table.query("OUTBOX");
    expect(row).toMatchObject({ state: "pending", attempts: 0 });
    expect(row!.leaseUntil).toBeUndefined();
    // Later passes finish the rest; every recipient gets exactly one message here
    for (let i = 0; i < 20 && (await table.query("OUTBOX")).length; i++) await drainOutbox({ repo: r, mailer: mail, cfg, sendTimeoutMs: 1_000 }, { budgetMs: 150, reserveMs: 40 });
    expect(await table.query("OUTBOX")).toHaveLength(0);
    expect(mail.accepted).toHaveLength(30);
    expect(new Set(mail.accepted).size).toBe(30);
  });

  it("cuts a provider call short at the deadline and aborts it", async () => {
    const { table, repo: r } = await bigEvent(10);
    const mail = slowMailer(10_000);
    const started = Date.now();
    const out = await drainOutbox({ repo: r, mailer: mail, cfg, sendTimeoutMs: 5_000 }, { budgetMs: 100, reserveMs: 20 });
    expect(Date.now() - started).toBeLessThan(100 + 100);
    expect(mail.attempts).toBe(1);
    expect(mail.aborted).toBe(1);
    expect(out.deferred).toBe(1);
    expect((await table.query("OUTBOX"))[0]).toMatchObject({ state: "pending", attempts: 0 });
  });

  it("stays within its deadline when storage lookups hang", async () => {
    const { repo: r } = await bigEvent(5);
    r.getUser = () => new Promise(() => undefined);
    const started = Date.now();
    const out = await drainOutbox({ repo: r, mailer: slowMailer(1), cfg }, { budgetMs: 80, reserveMs: 20 });
    expect(Date.now() - started).toBeLessThan(80 + 100);
    expect(out.processed).toBe(1);
  });

  it("stays within its deadline when receipt writes hang", async () => {
    const { table, repo: r } = await bigEvent(5);
    const write = table.write.bind(table);
    table.write = async (ops) => (ops.some((o) => "put" in o && o.put.PK === "OUTBOX#DELIVERY") ? new Promise(() => undefined) : write(ops));
    const started = Date.now();
    await drainOutbox({ repo: r, mailer: slowMailer(1), cfg }, { budgetMs: 80, reserveMs: 20 });
    expect(Date.now() - started).toBeLessThan(80 + 100);
  });

  it("documents a possible duplicate when the provider accepted but the receipt write failed", async () => {
    const table = new MemoryTable();
    const r = new Repo(table);
    const sent = new MemoryMailer();
    const queued = outboxOp("I#synthetic", { kind: "invite", tenantId: "synthetic", userId: "synthetic", email: "nobody@example.invalid", orgName: "Synthetic", inviter: "Synthetic", url: "https://example.invalid" });
    await table.write([queued]);
    await invited(r, queued);
    const write = table.write.bind(table);
    let failAccepted = true;
    table.write = async (ops) => {
      if (failAccepted && ops.some((o) => "put" in o && o.put.PK === "OUTBOX#DELIVERY" && o.put.state === "accepted")) {
        failAccepted = false;
        throw Object.assign(new Error("synthetic receipt write failure"), { name: "SyntheticStoreFailure" });
      }
      await write(ops);
    };
    const first = await drainOutbox({ repo: r, mailer: sent, cfg });
    // The failure stays visible as a retry, and the receipt shows the send was started
    expect(first).toMatchObject({ sent: 0, retrying: 1 });
    expect((await table.query("OUTBOX#DELIVERY"))[0]).toMatchObject({ state: "submitting" });
    const [row] = await table.query("OUTBOX");
    await table.write([{ put: { ...row!, nextAt: new Date(0).toISOString() }, guard: { always: true } }]);
    const second = await drainOutbox({ repo: r, mailer: sent, cfg });
    // At least once: the retry sends again and says it may be a duplicate
    expect(second).toMatchObject({ sent: 1, possibleDuplicates: 1 });
    expect(sent.sent).toHaveLength(2);
    expect((await table.query("OUTBOX#DELIVERY"))[0]).toMatchObject({ state: "accepted" });
  });

  it("still honors receipts written before the accepted state existed", async () => {
    const table = new MemoryTable();
    const r = new Repo(table);
    const sent = new MemoryMailer();
    const queued = outboxOp("I#legacy", { kind: "invite", tenantId: "synthetic", userId: "synthetic", email: "nobody@example.invalid", orgName: "Synthetic", inviter: "Synthetic", url: "https://example.invalid" });
    await table.write([queued]);
    await invited(r, queued);
    await table.write([{ put: { PK: "OUTBOX#DELIVERY", SK: "I#legacy#nobody@example.invalid#email", state: "sent" }, guard: { always: true } }]);
    await drainOutbox({ repo: r, mailer: sent, cfg });
    expect(sent.sent).toHaveLength(0);
    expect(await table.query("OUTBOX")).toHaveLength(0);
  });
});


describe("read budget", () => {
  it("never reads the whole outbox: a write drains its own rows by key, and a worker pass reads one bounded page", async () => {
    const table = new MemoryTable();
    const repo = new Repo(table);
    // A backlog of rows that are not due for a day
    const later = new Date(Date.now() + 86_400_000).toISOString();
    for (let n = 0; n < 2_000; n++) {
      const op = outboxOp(`b${String(n).padStart(5, "0")}`, { kind: "chat-owner", tenantId: "t0", at: later });
      if ("put" in op) op.put.nextAt = later;
      await table.write([op]);
    }
    const read = { rows: 0 };
    const query = table.query.bind(table);
    table.query = async (...a: Parameters<typeof query>) => { const r = await query(...a); read.rows += r.length; return r; };
    const deps = { repo, mailer: new MemoryMailer(), texter: new MemoryTexter(), cfg } as unknown as Parameters<typeof drainOutbox>[0];
    // Inline: nothing queued, or a few rows by id, reads no partition
    await drainOutbox(deps, { ids: [] });
    await drainOutbox(deps, { ids: ["b00001"] });
    expect(read.rows).toBe(0);
    // Worker: one page, not 2,000 rows, however long the backlog
    await drainOutbox(deps, {});
    expect(read.rows).toBeLessThanOrEqual(500);
  });
});


describe("throughput", () => {
  it("clears more than 25 due rows in one pass", async () => {
    const table = new MemoryTable();
    const repo = new Repo(table);
    for (let n = 0; n < 120; n++) await table.write([outboxOp(`d${String(n).padStart(4, "0")}`, { kind: "chat-owner", tenantId: "t0", at: new Date().toISOString() })]);
    const deps = { repo, mailer: new MemoryMailer(), texter: new MemoryTexter(), cfg } as unknown as Parameters<typeof drainOutbox>[0];
    const out = await drainOutbox(deps, {});
    expect(out.processed).toBe(120);
    expect((await table.query("OUTBOX")).length).toBe(0);
  });
});


describe("a run of lane moves", () => {
  it("waits out its hold, then sends only the latest move", async () => {
    appWith("worker");
    const p = (await repo.listProjects(s.acme.id))[0]!;
    const moved = (to: string) => repo.table.write([repo.auditOp({ tenantId: s.acme.id, actorId: s.pradeep.id, action: "project.moved", target: p.id, summary: `Moved ${p.key} to ${to}` })]);
    await moved("Propose");
    await new Promise((r) => setTimeout(r, 5));
    await moved("Build");
    const rows = async () => (await repo.table.query("OUTBOX")).filter((r) => String(r.SK).startsWith("E#"));
    // Both are held: nothing is due yet
    expect((await rows()).every((r) => Date.parse(String(r.nextAt)) > Date.now() + 60_000)).toBe(true);
    expect(await drainOutbox({ repo, mailer, cfg })).toMatchObject({ processed: 0, pending: 2 });
    // The hold is over: the earlier move has been overtaken, and the later one is the news
    for (const r of await rows()) await repo.table.write([{ put: { ...r, nextAt: new Date(0).toISOString() }, guard: { always: true } }]);
    expect(await drainOutbox({ repo, mailer, cfg })).toMatchObject({ processed: 2, failed: 0 });
    const said = mailer.sent.map((m) => m.text).join("\n");
    expect(said).toContain(`moved ${p.key} to Build`);
    expect(said).not.toContain("to Propose");
    expect(await rows()).toHaveLength(0);
  });
});


describe("closing a delivered project", () => {
  it("thanks the client's people with what was delivered and the review link, and tells neon1 as usual", async () => {
    appWith("worker");
    const p = (await repo.listProjects(s.acme.id))[0]!;
    const lanes = stagesFor(s.acme, p);
    const closed = lanes.find((l) => isClosed(lanes, l.id))!;
    const option = (await repo.listItems(s.acme.id, p.id)).find((i) => i.kind === "option")!;
    await repo.table.write([
      repo.itemOp({ ...option, status: "approved", version: option.version + 1 }, { version: option.version }),
      repo.projectOp({ ...p, stageId: closed.id, handover: { at: new Date().toISOString(), by: s.pradeep.id, name: "Pradeep", note: "The portal and its runbook" }, version: p.version + 1 }, { version: p.version }),
      repo.auditOp({ tenantId: s.acme.id, actorId: s.pradeep.id, action: "project.moved", target: p.id, summary: `Moved ${p.key} to ${closed.name}` }),
    ]);
    for (const r of (await repo.table.query("OUTBOX")).filter((x) => String(x.SK).startsWith("E#"))) await repo.table.write([{ put: { ...r, nextAt: new Date(0).toISOString() }, guard: { always: true } }]);
    await drainOutbox({ repo, mailer, cfg });
    const toClient = mailer.sent.filter((m) => m.to === s.dana.email);
    expect(toClient).toHaveLength(1);
    expect(toClient[0]!.subject).toMatch(/^Finished: /);
    expect(toClient[0]!.text).toContain(option.title);
    expect(toClient[0]!.text).toContain("The portal and its runbook");
    expect(toClient[0]!.text).toContain(REVIEW_URL);
    expect(toClient[0]!.text).not.toContain("moved");
    // Reopened and closed again: the same move says so plainly, without a second thank-you
    await repo.table.write([repo.auditOp({ tenantId: s.acme.id, actorId: s.pradeep.id, action: "project.moved", target: p.id, summary: `Moved ${p.key} to ${closed.name}` })]);
    for (const r of (await repo.table.query("OUTBOX")).filter((x) => String(x.SK).startsWith("E#"))) await repo.table.write([{ put: { ...r, nextAt: new Date(0).toISOString() }, guard: { always: true } }]);
    await drainOutbox({ repo, mailer, cfg });
    expect(mailer.sent.filter((m) => m.to === s.dana.email).map((m) => m.subject.split(":")[0])).toEqual(["Finished", "Project moved"]);
    expect(mailer.sent.some((m) => m.text.includes(REVIEW_URL) && m.to !== s.dana.email && cfg.operatorEmails.includes(m.to))).toBe(false);
  });
});
