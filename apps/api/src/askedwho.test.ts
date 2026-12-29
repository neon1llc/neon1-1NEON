// apps/api/src/askedwho.test.ts - Who is asked: one person to pay an invoice, and everyone named to approve. Naming an
// approver never takes the right from another without a word. Memory store, synthetic data, dev identities.


import { askedToPay, InvoiceFields, keepApprovers, type Item, type Project } from "@1neon/domain";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const OP = "pradeep@neon1.tech";
const SIGN = { typedName: "Priya Raman", consent: true };
let repo: Repo;
let app: ReturnType<typeof createApp>;
let s: Awaited<ReturnType<typeof seed>>;
let mailer: MemoryMailer;

beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  app = createApp({ cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: (mailer = new MemoryMailer()), storage: new MemoryStorage() });
});
async function call(as: string, method: string, path: string, body?: unknown) {
  const r = await app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  return { status: r.status, json: text ? JSON.parse(text) : undefined };
}
const flow = async () => (await repo.listProjects(s.acme.id)).find((x) => x.key === "FLOW-1")!;
const path = (p: Project) => `/t/${p.tenantId}/projects/${p.id}`;
/** A member's access here, set straight in the store */
async function access(userId: string, level: "admin" | "editor" | "viewer") {
  const m = (await repo.getMember(s.acme.id, userId))!;
  await repo.table.write([repo.memberOp({ ...m, status: "joined", access: level, version: m.version + 1 }, { version: m.version })]);
}
const people = async (as: string, list: Record<string, unknown>[]) => { const p = await flow(); return call(as, "PATCH", path(p), { version: p.version, people: list }); };
/** An invoice for $1,000, issued on FLOW-1 */
async function issued() {
  const p = await flow();
  const made = await call(OP, "POST", `${path(p)}/invoices`, { type: "progress", lines: [{ text: "Work so far", unitCents: 100_000 }] });
  expect(made.status).toBe(201);
  const draft = (await repo.listItems(p.tenantId, p.id)).find((i) => i.kind === "invoice" && i.status === "draft")!;
  const r = await call(OP, "POST", `${path(p)}/invoices/${draft.id}/issue`, { version: draft.version });
  expect(r.status).toBe(200);
  return (await repo.getItem(p.tenantId, p.id, draft.id))! as Item;
}
const pays = async (as: string) => ((await call(as, "GET", `/t/${s.acme.id}/workspace?waiting=all`)).json.waiting as { action: string; projectKey: string }[]).filter((w) => w.action === "pay" && w.projectKey === "FLOW-1").length;
const coming = async (as: string) => ((await call(as, "GET", `/t/${s.acme.id}/upcoming`)).json.events as { kind: string; title: string; projectKey: string }[]).filter((e) => e.kind === "invoice" && e.projectKey === "FLOW-1");


describe("who is asked to pay", () => {
  it("asks the decision maker alone, addresses the invoice to them, and shows everyone else that it's due", async () => {
    const inv = await issued();
    expect(InvoiceFields.parse(inv.fields).billTo?.email).toBe(s.raj.email);
    expect([await pays(s.raj.email), await pays(s.dana.email)]).toEqual([1, 0]);
    expect((await coming(s.dana.email))[0]!.title).toMatch(/^INV-.*: \$1,000, asked of /);
    expect(await coming(s.raj.email)).toEqual([]);
    expect((await call(s.dana.email, "GET", path(await flow()))).json.payer).toBe(s.raj.id);
  });
  it("asks one person by email too: the others hear who has it", async () => {
    await issued();
    const to = (email: string) => mailer.sent.filter((m) => m.to === email && /INV-/.test(m.text)).map((m) => m.text).join(" ");
    const payer = (await repo.getUser(s.raj.id))!;
    expect(to(s.raj.email)).not.toContain("is asked to pay it");
    expect(to(s.dana.email)).toContain(`${payer.name} is asked to pay it.`);
  });
  it("asks the billing contact once an admin names one, and the next invoice is addressed to them", async () => {
    await issued();
    const url = `/t/${s.acme.id}/billing/details`;
    const saved = await call(s.raj.email, "PUT", url, { poNumber: "PO-1", contactId: s.dana.id });
    expect([saved.status, saved.json.contactId]).toEqual([200, s.dana.id]);
    expect([await pays(s.raj.email), await pays(s.dana.email)]).toEqual([0, 1]);
    expect(InvoiceFields.parse((await issued()).fields).billTo?.email).toBe(s.dana.email);
    // A page opened before the contact existed sends none, and it stays
    expect((await call(s.raj.email, "PUT", url, { poNumber: "PO-2" })).json).toMatchObject({ poNumber: "PO-2", contactId: s.dana.id });
  });
  it("refuses a billing contact who isn't in the organization, and neon1", async () => {
    const op = s.pradeep;
    for (const contactId of ["u_nobody", op.id]) expect((await call(s.raj.email, "PUT", `/t/${s.acme.id}/billing/details`, { contactId })).status).toBe(400);
  });
  it("passes over a contact who left, then an address that is no member's, and settles on the first admin to join", () => {
    const m = (userId: string, at: string, more = {}) => ({ userId, email: `${userId}@x.test`, status: "joined", access: "admin", joinedAt: at, invitedAt: at, ...more });
    const all = [m("late", "2026-03-01"), m("first", "2026-01-01"), m("left", "2025-01-01", { status: "deactivated" }), m("ed", "2025-06-01", { access: "editor" })];
    expect(askedToPay(all, [], { contactId: "left", payablesEmail: "ap@x.test" })?.userId).toBe("first");
    expect(askedToPay(all, [], { payablesEmail: "ED@x.test" })?.userId).toBe("ed");
    expect(askedToPay(all, [{ userId: "ed", role: "stakeholder", approves: true }], {})?.userId).toBe("ed");
    expect(askedToPay([], [], {})).toBeUndefined();
  });
});


describe("more than one approver", () => {
  it("lets a sponsor marked to approve decide beside the decision maker, and records who may", async () => {
    const r = await people(s.raj.email, [{ userId: s.raj.id, role: "decision_maker" }, { userId: s.dana.id, role: "sponsor", approves: true }]);
    expect(r.status).toBe(200);
    expect(r.json.people).toEqual([{ userId: s.raj.id, role: "decision_maker" }, { userId: s.dana.id, role: "sponsor", approves: true }]);
    const log = (await repo.listAudit(s.acme.id, 20)).find((e) => e.action === "project.decider_changed")!;
    expect(log.summary).toContain("FLOW-1 may be approved by: ");
    const p = await flow();
    const b = (await repo.listItems(p.tenantId, p.id)).find((i) => i.kind === "option" && i.title.startsWith("B."))!;
    // Confirmed, as a passkey or an emailed code would
    const was = (await repo.getUser(s.dana.id))!;
    const dana = { ...was, strongAuth: true, version: was.version + 1 };
    await repo.table.write([repo.userOp(dana, was.version)]);
    expect((await call(s.dana.email, "POST", `${path(p)}/items/${b.id}/approve`, { version: b.version, signature: { ...SIGN, typedName: dana.name } })).status).toBe(201);
  });
  it("keeps the mark when a save says nothing about it, and drops it with the role", async () => {
    await people(s.raj.email, [{ userId: s.raj.id, role: "decision_maker" }, { userId: s.dana.id, role: "sponsor", approves: true }]);
    expect((await people(s.raj.email, [{ userId: s.raj.id, role: "decision_maker" }, { userId: s.dana.id, role: "sponsor" }])).json.people[1].approves).toBe(true);
    expect((await people(s.raj.email, [{ userId: s.raj.id, role: "decision_maker" }, { userId: s.dana.id, role: "observer" }])).json.people[1]).toEqual({ userId: s.dana.id, role: "observer" });
  });
  it("is a client admin's to give: not neon1's, not an editor's, and never to neon1 or an observer", async () => {
    await access(s.dana.id, "editor");
    const marked = [{ userId: s.raj.id, role: "decision_maker" }, { userId: s.dana.id, role: "sponsor", approves: true }];
    for (const as of [OP, s.dana.email]) expect((await people(as, marked)).status, as).toBe(403);
    const op = s.pradeep;
    expect((await people(s.raj.email, [{ userId: s.raj.id, role: "decision_maker" }, { userId: op.id, role: "stakeholder", approves: true }])).status).toBe(400);
    expect((await people(s.raj.email, [{ userId: s.raj.id, role: "decision_maker" }, { userId: s.dana.id, role: "observer", approves: true }])).status).toBe(400);
  });
  it("naming the first approver leaves the right with a sponsor who had it as an admin, unless the save says not", async () => {
    await access(s.dana.id, "admin");
    const p = await flow();
    await repo.table.write([repo.projectOp({ ...p, people: [{ userId: s.dana.id, role: "sponsor" }], version: p.version + 1 }, { version: p.version })]);
    const both = await people(s.raj.email, [{ userId: s.dana.id, role: "sponsor" }, { userId: s.raj.id, role: "decision_maker" }]);
    expect(both.json.people[0]).toEqual({ userId: s.dana.id, role: "sponsor", approves: true });
    const only = [{ userId: "a", role: "sponsor", approves: false }, { userId: "b", role: "decision_maker" }];
    expect(keepApprovers([{ userId: "a", role: "sponsor" }], only, new Set(["a"]))).toEqual(only);
    // A tech contact, or the sponsor's own second role, is left as it is
    const two = [{ userId: "a", role: "sponsor" }, { userId: "a", role: "decision_maker" }, { userId: "t", role: "tech_contact" }];
    expect(keepApprovers([], two, new Set(["a", "t"]))).toEqual(two);
    // An editor never had it, so naming someone gives them nothing
    expect(keepApprovers([], [{ userId: "c", role: "sponsor" }, { userId: "b", role: "decision_maker" }], new Set(["a"]))[0]).toEqual({ userId: "c", role: "sponsor" });
  });
  it("someone who leaves stops approving and keeps their role on record, while the others still can", async () => {
    await people(s.raj.email, [{ userId: s.raj.id, role: "decision_maker" }, { userId: s.dana.id, role: "sponsor", approves: true }]);
    const m = (await repo.getMember(s.acme.id, s.dana.id))!;
    expect((await call(s.raj.email, "PATCH", `/t/${s.acme.id}/members/${s.dana.id}`, { version: m.version, status: "deactivated" })).status).toBe(200);
    expect((await flow()).people).toEqual([{ userId: s.raj.id, role: "decision_maker" }, { userId: s.dana.id, role: "sponsor" }]);
    expect((await repo.listAudit(s.acme.id, 20)).some((e) => e.summary.includes("The others named to approve still can"))).toBe(true);
  });
});
