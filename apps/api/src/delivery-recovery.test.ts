// apps/api/src/delivery-recovery.test.ts - Email, texts, and requests when something fails part-way: one bad record
// never holds up the others, what failed is tried again, what went is not sent twice, and STOP always counts.

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createApp } from "./app.ts";
import { drainOutbox, outboxOp } from "./outbox.ts";
import { sweepBugs } from "./routes/bug.ts";
import { sweepOutlineNudges } from "./routes/nudges.ts";
import { sweepRequests } from "./routes/requests.ts";
import { sweepWorkDue } from "./routes/workdue.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { handleInboundSms } from "./sms-inbound.ts";
import { MemoryTable } from "./store/memory.ts";
import { keys, Repo } from "./store/repo.ts";
import { ConflictError, type WriteOp } from "./store/types.ts";
import type { Config } from "./config.ts";


const OP = "pradeep@neon1.tech";
const MIN = 60_000, DAY = 86_400_000;
const cfg: Config = { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true };
let table: MemoryTable;
let repo: Repo;
let mailer: MemoryMailer;
let app: ReturnType<typeof createApp>;
let s: Awaited<ReturnType<typeof seed>>;

beforeEach(async () => {
  table = new MemoryTable();
  repo = new Repo(table);
  mailer = new MemoryMailer();
  s = await seed(repo, OP);
  app = createApp({ cfg, repo, directory: new MemoryDirectory(), mailer, texter: new MemoryTexter(), storage: new MemoryStorage(), outbox: "worker" });
});
afterEach(() => vi.useRealTimers());

/** Call the API as a seeded person */
async function call(as: string, method: string, path: string, body?: unknown) {
  const r = await app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  return { status: r.status, json: text ? JSON.parse(text) : undefined };
}

const puts = (ops: WriteOp[], sk: string) => ops.some((o) => "put" in o && o.put.SK.startsWith(sk));

/** Fail (or answer) the writes `when` picks, the first `times` of them */
function failWrites(when: (ops: WriteOp[]) => boolean, times = 1, error: () => Error = () => new Error("table busy")) {
  const write = table.write.bind(table);
  let left = times;
  table.write = async (ops) => { if (left > 0 && when(ops)) { left--; throw error(); } return write(ops); };
}


describe("the outbox", () => {
  const event = (id: string, summary: string) => ({ id, tenantId: s.acme.id, at: new Date().toISOString(), actorId: s.raj.id, action: "payment.failed", target: "x", summary });
  const pass = () => drainOutbox({ repo, mailer, cfg, sendTimeoutMs: 1_000 });

  beforeEach(async () => { for (const r of await table.query("OUTBOX")) await table.write([{ delete: { PK: r.PK, SK: r.SK } }]); });

  it("counts an attempt for a row whose recipients can't be worked out, and still sends the others", async () => {
    await table.write([outboxOp("E#a", { kind: "chat-owner", tenantId: "t_bad", at: "" }), outboxOp("E#b", { kind: "event", event: event("b", "FLOW-1: changed") as never })]);
    const chat = repo.getChat.bind(repo);
    repo.getChat = async (tid: string) => { if (tid === "t_bad") throw new Error("unreadable"); return chat(tid); };
    const out = await pass();
    expect(out).toMatchObject({ processed: 2, retrying: 1 });
    expect(mailer.sent.length).toBeGreaterThan(0);
    const left = await table.query("OUTBOX");
    expect(left.map((r) => [r.SK, r.attempts, r.leaseUntil])).toEqual([["E#a", 1, undefined]]);
  });

  it("reaches messages behind a page of given-up ones, one page a pass", async () => {
    for (let n = 0; n < 600; n++) {
      const op = outboxOp(`A#${String(n).padStart(4, "0")}`, { kind: "chat-owner", tenantId: "t0", at: "" }) as { put: Record<string, unknown> };
      op.put.state = "failed";
      await table.write([op as never]);
    }
    await table.write([outboxOp("E#z", { kind: "event", event: event("z", "FLOW-1: changed") as never })]);
    await pass();
    await pass();
    expect(mailer.sent.length).toBeGreaterThan(0);
    // Back at the start, so a row written since at the front goes next
    mailer.sent.length = 0;
    await table.write([outboxOp("A#", { kind: "event", event: event("y", "FLOW-1: changed again") as never })]);
    await pass();
    expect(mailer.sent.length).toBeGreaterThan(0);
  });
});


describe("the payables copy", () => {
  it("goes to an address whose account here gets no email", async () => {
    const m = (await repo.listMembers(s.acme.id)).find((x) => x.userId === s.dana.id)!;
    await repo.saveMember({ ...m, email: "neon1dev+ap@gmail.com", status: "deactivated", version: m.version + 1 }, { version: m.version });
    await call(s.raj.email, "PUT", `/t/${s.acme.id}/billing/details`, { poNumber: "", payablesEmail: "neon1dev+ap@gmail.com", taxId: "" });
    const p = (await repo.listProjects(s.acme.id)).find((x) => x.key === "FLOW-1")!;
    const path = `/t/${p.tenantId}/projects/${p.id}`;
    const b = (await repo.listItems(p.tenantId, p.id)).find((i) => i.kind === "option" && i.title.startsWith("B."))!;
    await call(s.raj.email, "POST", `${path}/items/${b.id}/approve`, { version: b.version, signature: { typedName: "Priya Raman", consent: true } });
    const draft = (await repo.listItems(p.tenantId, p.id)).find((i) => i.kind === "invoice")!;
    expect((await call(OP, "POST", `${path}/invoices/${draft.id}/issue`, { version: draft.version })).status).toBe(200);
    await drainOutbox({ repo, mailer, cfg: { ...cfg, env: "prod" }, sendTimeoutMs: 1_000 });
    expect(mailer.sent.filter((x) => x.to === "neon1dev+ap@gmail.com")).toHaveLength(1);
  });
});


describe("an assessment request", () => {
  const sweep = (ms: number) => sweepRequests({ repo, d: { mailer } as never, cfg }, { at: new Date(Date.now() + ms) });
  const row = () => table.get(`T#${s.acme.id}`, "REQUEST#assessment");
  const mails = () => mailer.sent.filter((m) => m.to === "hello@neon1.tech");

  beforeEach(async () => {
    const t = (await repo.getTenant(s.acme.id))!;
    const p = await call(s.raj.email, "POST", `/t/${t.id}/projects`, { name: "Intake forms" });
    expect((await call(s.raj.email, "PUT", `/t/${t.id}/requests/assessment`, { note: "The intake form matters most; we are on QuickBooks.", projects: [p.json.key] })).status).toBe(200);
  });

  it("is recorded on the next pass, not sent again, when saving that it went fails", async () => {
    failWrites((ops) => puts(ops, "REQUEST#assessment"));
    await sweep(31 * MIN);
    expect(mails()).toHaveLength(1);
    expect(await sweep(32 * MIN)).toMatchObject({ sent: 1 });
    expect(mails()).toHaveLength(1);
    expect(await row()).toMatchObject({ state: "sent", sentAt: expect.any(String) });
    expect(await table.query("REQUEST#PENDING")).toEqual([]);
  });

  it("is sent by a later pass when the one that claimed it was cut off", async () => {
    const r = (await row())!;
    await table.write([{ put: { PK: `T#${s.acme.id}`, SK: `REQSEND#${r.version}#${r.editedAt}`, at: new Date(Date.now() + 31 * MIN).toISOString(), version: 1 }, guard: { create: true } }]);
    // Still under way a minute later, given up on after ten
    expect(await sweep(32 * MIN)).toMatchObject({ sent: 0 });
    expect(await sweep(45 * MIN)).toMatchObject({ sent: 1 });
    expect(mails()).toHaveLength(1);
  });

  it("shows as sent when it was withdrawn while the email went", async () => {
    const send = mailer.send.bind(mailer);
    mailer.send = async (...a: Parameters<typeof send>) => { mailer.send = send; expect((await call(s.raj.email, "DELETE", `/t/${s.acme.id}/requests/assessment`)).status).toBe(200); return send(...a); };
    expect(await sweep(31 * MIN)).toMatchObject({ sent: 1 });
    expect((await call(s.raj.email, "GET", `/t/${s.acme.id}/requests`)).json.assessment).toMatchObject({ state: "sent", sentAt: expect.any(String) });
  });
});


describe("a call request", () => {
  const ask = (key?: string) => call(s.raj.email, "POST", `/t/${s.acme.id}/requests`, { kind: "call", ...(key ? { key } : {}) });

  it("isn't called asked while its email is still going", async () => {
    const send = mailer.send.bind(mailer);
    let again: { status: number; json: { error?: string } } | undefined;
    mailer.send = async () => { mailer.send = send; again = await ask("same-key-1"); throw new Error("mail down"); };
    expect((await ask("same-key-1")).status).toBeGreaterThanOrEqual(500);
    expect(again).toMatchObject({ status: 409, json: { error: "still_sending" } });
    expect((await ask("same-key-1")).status).toBe(200);
    expect((await ask("same-key-1")).json).toMatchObject({ repeated: true });
  });

  it("can be asked again when the first was cut off before its email", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const at = new Date().toISOString(), again = new Date(Date.now() + 7 * DAY).toISOString();
    const claim = { at, again, pending: true, version: 1, ttl: Math.floor(Date.now() / 1000) + DAY };
    await table.write([{ put: { PK: `T#${s.acme.id}`, SK: "REQLOCK#call", ...claim }, guard: { create: true } }, { put: { PK: `T#${s.acme.id}`, SK: "REQKEY#same-key-2", ...claim }, guard: { create: true } }]);
    expect((await ask("same-key-2")).status).toBe(409);
    vi.setSystemTime(Date.now() + 2 * MIN);
    expect((await ask("same-key-2")).status).toBe(200);
    expect((await ask()).json).toMatchObject({ error: "already_asked" });
  });
});


describe("a text saying STOP", () => {
  const sms: Config = { ...cfg, smsNumber: "+12125550199" } as Config;
  const PHONE = "+12125550123";
  const stop = (id: string) => handleInboundSms(repo, sms, { originationNumber: PHONE, destinationNumber: "+12125550199", messageBody: "STOP", inboundMessageId: id });

  beforeEach(async () => {
    const u = (await repo.getUser(s.raj.id))!, at = new Date().toISOString();
    await table.write([repo.userOp({ ...u, smsConsentAt: at, smsPhone: PHONE, smsVerifiedAt: at, version: u.version + 1 }, u.version), { put: { ...keys.smsOwner(PHONE), type: "sms-owner", userId: u.id, version: 1 }, guard: { create: true } }]);
  });

  it("ends consent even when the profile is saved at the same moment", async () => {
    const write = table.write.bind(table);
    table.write = async (ops) => {
      if (!puts(ops, "sms-1")) return write(ops);
      table.write = write;
      const u = (await repo.getUser(s.raj.id))!;
      await repo.saveUser({ ...u, title: "Owner", version: u.version + 1 }, u.version);
      return write(ops);
    };
    await stop("sms-1");
    const u = (await repo.getUser(s.raj.id))!;
    expect(u.smsConsentAt).toBeUndefined();
    expect(u.smsOptedOutAt).toBeTruthy();
    expect(u.title).toBe("Owner");
  });

  it("fails, so it is delivered again, rather than being dropped when every try collides", async () => {
    failWrites((ops) => puts(ops, "sms-2"), 99, () => new ConflictError(undefined));
    await expect(stop("sms-2")).rejects.toThrow();
  });
});


describe("one bad record", () => {
  it("never holds up the other bug reports", async () => {
    const at = new Date(Date.now() - DAY).toISOString();
    const report = (ref: string) => ({ ref, at, where: "neo", what: "It stays open.", page: "", email: "" });
    const storage = new MemoryStorage();
    for (const ref of ["AAAAAA", "BBBBBB"]) await table.write([
      { put: { PK: "BUGPENDING", SK: ref, report: report(ref), expect: 1 }, guard: { create: true } },
      { put: { PK: `BUGSHOT#${ref}`, SK: "01", key: `t/_bugs/${ref}/1.png`, type: "image/png", size: 1 }, guard: { create: true } },
    ]);
    storage.scan = async (key: string) => { if (key.includes("AAAAAA")) throw new Error("scan down"); return "infected"; };
    expect(await sweepBugs({ repo, storage, mailer, cfg })).toEqual({ held: 2, sent: 1 });
  });

  it("never holds up the other organizations' outline tips", async () => {
    const list = repo.listProjects.bind(repo);
    const reached: string[] = [];
    const first = (await repo.listTenants()).filter((t) => !t.test && !t.archive)[0]!.id;
    repo.listProjects = async (tid: string) => { reached.push(tid); if (tid === first) throw new Error("unreadable"); return list(tid); };
    await expect(sweepOutlineNudges({ repo, d: { mailer } as never, cfg })).resolves.toMatchObject({ sent: expect.any(Number) });
    expect(new Set(reached).size).toBeGreaterThan(1);
  });
});


describe("someone turned off", () => {
  // Tuesday, March 2, 2027, in New York's morning
  const when = new Date(Date.UTC(2027, 2, 2, 15));
  const due = async () => {
    const p = (await repo.listProjects(s.acme.id)).find((x) => x.key === "FLOW-1")!;
    const base = (await repo.listItems(p.tenantId, p.id))[0]!;
    await table.write([repo.itemOp({ ...base, id: "i_due", kind: "task", title: "Call the printer", status: "open", assigneeId: s.dana.id, dueDate: "2027-03-02", fields: {}, version: 1, parentId: undefined } as never, { create: true })]);
    await sweepWorkDue({ repo, d: { mailer } as never, cfg }, when);
    return mailer.sent.filter((m) => m.to === s.dana.email && m.subject.startsWith("Work due"));
  };

  it("gets no work titles by email", async () => {
    const m = (await repo.getMember(s.acme.id, s.dana.id))!;
    await repo.saveMember({ ...m, off: { at: when.toISOString(), by: s.raj.id }, version: m.version + 1 } as typeof m, { version: m.version });
    expect(await due()).toEqual([]);
  });

  it("nor when the whole organization is off", async () => {
    const t = (await repo.getTenant(s.acme.id))!;
    await repo.saveTenant({ ...t, off: { at: when.toISOString(), by: s.raj.id }, version: t.version + 1 } as typeof t, t.version);
    expect(await due()).toEqual([]);
  });

  it("while everyone else does", async () => { expect(await due()).toHaveLength(1); });

  const offMember = async (userId: string, until?: string) => {
    const m = (await repo.getMember(s.acme.id, userId))!;
    await repo.saveMember({ ...m, off: { at: when.toISOString(), by: s.raj.id, ...(until ? { until } : {}) }, version: m.version + 1 } as typeof m, { version: m.version });
  };
  const offOrg = async () => {
    const t = (await repo.getTenant(s.acme.id))!;
    await repo.saveTenant({ ...t, off: { at: when.toISOString(), by: s.raj.id }, version: t.version + 1 } as typeof t, t.version);
  };
  /** Who one event by neon1's system reaches by email */
  const reached = async (action: string, target = "x") => {
    for (const r of await table.query("OUTBOX")) await table.write([{ delete: { PK: r.PK, SK: r.SK } }]);
    mailer.sent.length = 0;
    await table.write([outboxOp(`E#${action}`, { kind: "event", event: { id: action, tenantId: s.acme.id, at: new Date().toISOString(), actorId: "system", action, target, summary: "FLOW-1: changed" } as never })]);
    await drainOutbox({ repo, mailer, cfg, sendTimeoutMs: 1_000 });
    return mailer.sent.map((m) => m.to);
  };
  const activity = ["doc.uploaded", "project.moved", "proposal.issued", "member.joined", "decision.approved"];

  it("gets no activity email, while the others and neon1 still do", async () => {
    await offMember(s.dana.id);
    for (const a of activity) {
      const to = await reached(a);
      expect(to, a).not.toContain(s.dana.email);
      expect(to, a).toEqual(expect.arrayContaining([s.raj.email, OP]));
    }
  });

  it("hears of activity from neon1 only when the organization is off", async () => {
    await offOrg();
    for (const a of activity) expect(await reached(a), a).toEqual([OP]);
  });

  it("still gets invoice, contract, and their own account notices", async () => {
    await offMember(s.dana.id);
    await offOrg();
    for (const a of ["invoice.issued", "invoice.reminded", "payment.failed", "agreement.signed", "project.end_notice", "access.off"]) expect(await reached(a), a).toEqual(expect.arrayContaining([s.dana.email, s.raj.email]));
    expect(await reached("account.off", s.dana.id)).toContain(s.dana.email);
  });

  it("isn't told about someone else's account", async () => {
    await offMember(s.raj.id);
    expect(await reached("account.off", s.dana.id)).not.toContain(s.raj.email);
    expect(await reached("account.off", s.raj.id)).toContain(s.raj.email);
  });

  it("hears again once the end set for it has passed", async () => {
    await offMember(s.dana.id, new Date(Date.now() - MIN).toISOString());
    expect(await reached("doc.uploaded")).toContain(s.dana.email);
  });

  it("gets no email of neon1's chat reply, and does after being turned back on", async () => {
    const reply = async (text: string) => {
      mailer.sent.length = 0;
      expect((await call(OP, "POST", `/t/${s.acme.id}/chat`, { text })).status).toBeLessThan(300);
      await drainOutbox({ repo, mailer, cfg, sendTimeoutMs: 1_000 });
      return mailer.sent.map((m) => m.to);
    };
    await offMember(s.dana.id);
    const first = await reply("The draft is ready.");
    expect(first).toContain(s.raj.email);
    expect(first).not.toContain(s.dana.email);
    const m = (await repo.getMember(s.acme.id, s.dana.id))!;
    await repo.saveMember({ ...m, off: undefined, version: m.version + 1 }, { version: m.version });
    expect(await reply("And the second one.")).toContain(s.dana.email);
  });

  it("gets no outline tips", async () => {
    const on = async () => {
      for (const u of [s.dana, s.raj]) { const x = (await repo.getUser(u.id))!; await repo.saveUser({ ...x, notify: { outline: { email: true, sms: false } }, version: x.version + 1 }, x.version); }
      await call(s.raj.email, "POST", `/t/${s.acme.id}/projects`, { name: "Intake forms" });
    };
    await on();
    await offMember(s.dana.id);
    await sweepOutlineNudges({ repo, d: { mailer } as never, cfg }, new Date(Date.now() + 4 * DAY));
    const tips = mailer.sent.filter((m) => m.subject.startsWith("Outline tips")).map((m) => m.to);
    expect(tips).toContain(s.raj.email);
    expect(tips).not.toContain(s.dana.email);
  });
});
