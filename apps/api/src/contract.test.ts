// apps/api/src/contract.test.ts - The service agreement's contract states kept apart: handover starts
// the review and the defect period without accepting anything; silence never accepts; invoices issue
// whatever the review says; disputes leave the undisputed amount due; delays and overdue amounts allow
// a pause only when the agreement does; one overdue reminder per invoice; new options state 30%.


import { contractStates, invoiceState, payableOn, plusDays, todayIn, type Item } from "@1neon/domain";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { MemoryPayments, MemoryRecords } from "./payments.ts";
import { sweepOverdueInvoices } from "./routes/reminders.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";
import type { WriteOp } from "./store/types.ts";


const SIGN = { typedName: "Priya Raman", consent: true };
const OP = "pradeep@neon1.tech";
let repo: Repo;
let app: ReturnType<typeof createApp>;
let payments: MemoryPayments;
let s: Awaited<ReturnType<typeof seed>>;

beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  payments = new MemoryPayments();
  app = createApp({ cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), texter: new MemoryTexter(), storage: new MemoryStorage(), payments, records: new MemoryRecords() });
});

async function call(as: string, method: string, path: string, body?: unknown) {
  const r = await app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  return { status: r.status, json: text ? JSON.parse(text) : undefined };
}

async function flow() {
  const p = (await repo.listProjects(s.acme.id)).find((x) => x.key === "FLOW-1")!;
  const items = await repo.listItems(p.tenantId, p.id);
  return { p, items, path: `/t/${p.tenantId}/projects/${p.id}`, opt: (l: string) => items.find((i) => i.kind === "option" && i.title.startsWith(`${l}.`))! };
}

/** Approve option B and issue its deposit */
async function approvedWithDeposit() {
  const { opt, path } = await flow();
  const b = opt("B");
  expect((await call(s.raj.email, "POST", `${path}/items/${b.id}/approve`, { version: b.version, signature: SIGN })).status).toBe(201);
  const draft = (await flow()).items.find((i) => i.kind === "invoice")!;
  const issued = await call(OP, "POST", `${path}/invoices/${draft.id}/issue`, { version: draft.version });
  expect(issued.status).toBe(200);
  return { path, deposit: issued.json as Item };
}

/** Move a project's recorded event back in time, as if it happened `days` ago */
async function age(field: "waiting" | "handover" | "endNotice" | "payNotice", days: number) {
  const { p } = await flow();
  const ev = p[field]!;
  const at = new Date(Date.parse(ev.at) - days * 864e5).toISOString();
  await repo.table.write([repo.projectOp({ ...p, [field]: { ...ev, at }, version: p.version + 1 }, { version: p.version })]);
}


describe("handover, review, and acceptance", () => {
  it("records a handover that asks for review and starts the defect period, accepting nothing", async () => {
    const { path } = await approvedWithDeposit();
    const p0 = (await flow()).p;
    expect((await call(s.raj.email, "POST", `${path}/handover`, { version: p0.version, note: "The portal, its runbook, and admin access" })).status).toBe(403);
    const r = await call(OP, "POST", `${path}/handover`, { version: p0.version, note: "The portal, its runbook, and admin access" });
    expect(r.status).toBe(200);
    const { items, p } = await flow();
    // The final invoice is drafted at handover, and no handover step is accepted by it
    expect(items.filter((i) => i.kind === "invoice" && i.fields.type === "final")).toHaveLength(1);
    expect(items.filter((i) => i.kind === "handoff").every((i) => !i.fields.accepted)).toBe(true);
    const st = (await call(s.raj.email, "GET", `${path}/contract`)).json;
    expect(st).toMatchObject({ acceptance: "pending", reviewLate: false });
    expect(st.reviewDue > todayIn()).toBe(true);
    const audit = (await repo.listAudit(s.acme.id)).find((e) => e.action === "project.handed_over")!;
    expect(audit.summary).toMatch(/\. Review it by/);
    // Weeks of silence later, it still isn't accepted, and the review is only late
    expect(contractStates(p, items, "2099-01-01")).toMatchObject({ acceptance: "pending", reviewLate: true });
  });

  it("keeps a longer free-fix period given at handover, and refuses a shorter one", async () => {
    const { path } = await approvedWithDeposit();
    const hand = async (fixesThrough?: string) => call(OP, "POST", `${path}/handover`, { version: (await flow()).p.version, note: "Delivered with docs and access", ...(fixesThrough ? { fixesThrough } : {}) });
    const least = plusDays(todayIn(), 30), longer = plusDays(todayIn(), 60);
    const early = await hand(plusDays(least, -1));
    expect(early.status).toBe(400);
    expect(early.json.message).toMatch(/^Free fixes run at least 30 days from handover/);
    expect((await flow()).p.handover).toBeUndefined();
    const until = async () => (await call(s.raj.email, "GET", `${path}/contract`)).json.defectsUntil;
    expect((await hand(longer)).status).toBe(200);
    expect(await until()).toBe(longer);
    // Recording the handover again with no date keeps the one given
    expect((await hand()).status).toBe(200);
    expect(await until()).toBe(longer);
    // Nor can handing over again cut it short, though the date is past the 30 days
    const shorter = await hand(plusDays(todayIn(), 45));
    expect(shorter.status).toBe(400);
    expect(shorter.json.message).toMatch(/^Free fixes are already given through/);
    expect(await until()).toBe(longer);
    expect((await hand(plusDays(longer, 5))).status).toBe(200);
    expect(await until()).toBe(plusDays(longer, 5));
  });

  it("asks the client on Home to review a handover that has no steps to sign for", async () => {
    const { path } = await approvedWithDeposit();
    const asks = async (as: string) => ((await call(as, "GET", `/t/${s.acme.id}/workspace`)).json.waiting as { action: string; title: string; dueDate?: string }[]).filter((w) => w.action === "review");
    expect(await asks(s.raj.email)).toHaveLength(0);
    // No steps: nothing to accept, so the review is the only thing the handover asks for
    const { items, p } = await flow();
    for (const i of items.filter((x) => x.kind === "handoff")) await repo.table.write([repo.itemOp({ ...i, status: "cancelled", version: i.version + 1 }, { version: i.version })]);
    await call(OP, "POST", `${path}/handover`, { version: p.version, note: "The portal, its runbook, and admin access" });
    const due = (await call(s.raj.email, "GET", `${path}/contract`)).json.reviewDue;
    expect(await asks(s.raj.email)).toEqual([expect.objectContaining({ title: "Review the handed-over work", dueDate: due })]);
    expect(await asks(OP)).toHaveLength(0);
  });

  it("issues the final invoice while the review is still open", async () => {
    const { path } = await approvedWithDeposit();
    await call(OP, "POST", `${path}/handover`, { version: (await flow()).p.version, note: "Delivered with docs and access" });
    const final = (await flow()).items.find((i) => i.kind === "invoice" && i.fields.type === "final")!;
    expect((await call(OP, "POST", `${path}/invoices/${final.id}/issue`, { version: final.version })).status).toBe(200);
  });
});


describe("waiting on the client, pausing, and ending", () => {
  it("allows a pause only 10 business days after a delay notice, and an ending only after 30 days", async () => {
    const { path } = await flow();
    const v = async () => (await flow()).p.version;
    expect((await call(OP, "POST", `${path}/pause`, { version: await v(), reason: "waiting" })).json.error).toBe("not_allowed");
    expect((await call(OP, "POST", `${path}/waiting`, { version: await v(), need: "Admin access to the POS account" })).status).toBe(200);
    expect((await call(OP, "POST", `${path}/pause`, { version: await v(), reason: "waiting" })).json.error).toBe("not_allowed");
    expect((await call(OP, "POST", `${path}/pause`, { version: await v(), reason: "overdue" })).json.error).toBe("not_allowed");
    // Three weeks always holds 10 business days, holidays included
    await age("waiting", 21);
    expect((await call(OP, "POST", `${path}/pause`, { version: await v(), reason: "waiting" })).status).toBe(200);
    expect((await call(OP, "POST", `${path}/end`, { version: await v(), reason: "waiting", note: "No access after notice" })).json.error).toBe("not_allowed");
    await age("waiting", 20);
    // 35 days on, but no notice of the ending yet
    expect((await call(OP, "POST", `${path}/end`, { version: await v(), reason: "waiting", note: "No access after notice" })).json.error).toBe("not_allowed");
    expect((await call(OP, "POST", `${path}/end-notice`, { version: await v() })).status).toBe(200);
    expect((await call(OP, "POST", `${path}/end`, { version: await v(), reason: "waiting", note: "No access after notice" })).json.error).toBe("not_allowed");
    await age("endNotice", 14);
    expect((await call(OP, "POST", `${path}/end`, { version: await v(), reason: "waiting", note: "No access after notice" })).status).toBe(200);
    const actions = (await repo.listAudit(s.acme.id)).map((e) => e.action);
    expect(actions).toEqual(expect.arrayContaining(["project.waiting", "project.paused", "project.ended"]));
    expect((await call(s.raj.email, "POST", `${path}/waiting`, { version: await v(), need: "anything" })).status).toBe(403);
  });
});


describe("pausing over an unpaid invoice", () => {
  it("needs an undisputed amount over 7 days overdue and 2 business days' notice to pay, and a deposit is due on issue", async () => {
    const { path, deposit } = await approvedWithDeposit();
    expect(deposit.fields.termsDays).toBe(0);
    const v = async () => (await flow()).p.version;
    const pause = async () => (await call(OP, "POST", `${path}/pause`, { version: await v(), reason: "overdue" })).json.error;
    expect((await call(OP, "POST", `${path}/pay-notice`, { version: await v() })).json.error).toBe("not_allowed");
    const inv = (await flow()).items.find((i) => i.id === deposit.id)!;
    await repo.table.write([repo.itemOp({ ...inv, fields: { ...inv.fields, dueDate: "2026-01-05" }, version: inv.version + 1 }, { version: inv.version })]);
    expect(await pause()).toBe("not_allowed");
    expect((await call(OP, "POST", `${path}/pay-notice`, { version: await v() })).status).toBe(200);
    expect(await pause()).toBe("not_allowed");
    await age("payNotice", 5);
    expect(await pause()).toBeUndefined();
    expect((await repo.listAudit(s.acme.id)).map((e) => e.action)).toEqual(expect.arrayContaining(["project.pay_notice", "project.paused"]));
  });
});


describe("invoice disputes", () => {
  it("lets the decision maker dispute part of an invoice, keeps the rest due, and lets neon1 answer", async () => {
    const { path, deposit } = await approvedWithDeposit();
    const url = `${path}/invoices/${deposit.id}/dispute`;
    // An editor of the client may hold an invoice too: the permission passes, so only the amount is refused
    expect((await call(s.dana.email, "POST", url, { version: deposit.version, cents: 99_999_999, reason: "Not ours" })).json.error).toBe("too_much");
    expect((await call(s.raj.email, "POST", url, { version: deposit.version, cents: 99_999_999, reason: "Too much" })).json.error).toBe("too_much");
    const r = await call(s.raj.email, "POST", url, { version: deposit.version, cents: 50_000, reason: "The second line wasn't agreed" });
    expect(r.status).toBe(200);
    expect((await call(s.raj.email, "POST", url, { version: r.json.version, cents: 100, reason: "Again" })).json.error).toBe("already_disputed");
    // neon1's Home asks for the answer; the client's doesn't
    const answers = async (as: string) => ((await call(as, "GET", `/t/${s.acme.id}/workspace`)).json.waiting as { action: string; title: string }[]).filter((w) => w.action === "answer");
    expect((await answers(OP)).map((w) => w.title)).toEqual([expect.stringContaining("Answer the dispute on")]);
    expect(await answers(s.raj.email)).toEqual([]);
    // Past due, the undisputed part is overdue; a dispute over everything owed isn't
    const items = (await flow()).items;
    const inv = items.find((i) => i.id === deposit.id)!;
    expect(invoiceState(inv, items, "2099-01-01")).toBe("overdue");
    const whole = { ...inv, fields: { ...inv.fields, dispute: { ...(inv.fields.dispute as object), cents: 225_000 } } };
    expect(invoiceState(whole, items, "2099-01-01")).toBe("open");
    // Pay and Home ask only for the part that isn't in dispute
    const asks = async () => ((await call(s.raj.email, "GET", `/t/${s.acme.id}/workspace`)).json.waiting as { action: string; itemId: string; title: string }[]).find((w) => w.action === "pay" && w.itemId === deposit.id)?.title;
    expect(await asks()).toContain("$1,750");
    // Files gives the same three figures: total, the part held, and the balance due outside it
    const listed = async () => ((await call(s.raj.email, "GET", `/t/${s.acme.id}/docs`)).json.invoices as { id: string; cents: number; held: number; balance: number }[]).find((x) => x.id === deposit.id);
    expect(await listed()).toMatchObject({ cents: 225_000, held: 50_000, balance: 175_000 });
    expect((await call(s.raj.email, "POST", `${path}/invoices/${deposit.id}/pay`)).status).toBe(200);
    expect(payments.sessions.at(-1)?.amountCents).toBe(175_000);
    // With all that's left in dispute, there's nothing to pay until neon1 answers
    await repo.table.write([repo.itemOp(whole, { version: inv.version })]);
    expect(await asks()).toBeUndefined();
    expect(await listed()).toMatchObject({ cents: 225_000, held: 225_000, balance: 0 });
    expect((await call(s.raj.email, "POST", `${path}/invoices/${deposit.id}/pay`)).json.error).toBe("disputed");
    await repo.table.write([repo.itemOp(inv, { version: inv.version })]);
    const answered = await call(OP, "POST", `${url}/resolve`, { version: inv.version, note: "Credited the second line" });
    expect(answered.json.fields.dispute.resolved).toMatchObject({ note: "Credited the second line" });
  });
});


describe("an agreed dispute", () => {
  it("credits the invoice in the answer, so only the rest is left to pay", async () => {
    const { path, deposit } = await approvedWithDeposit();
    const url = `${path}/invoices/${deposit.id}/dispute`;
    const owedBefore = payableOn((await flow()).items.find((i) => i.id === deposit.id)!, (await flow()).items);
    const d = await call(s.raj.email, "POST", url, { version: deposit.version, cents: 50_000, reason: "The second line wasn't agreed" });
    // Never more than was disputed
    expect((await call(OP, "POST", `${url}/resolve`, { version: d.json.version, note: "Agreed", creditCents: 50_001 })).json.error).toBe("too_much");
    const r = await call(OP, "POST", `${url}/resolve`, { version: d.json.version, note: "Agreed, that line comes off.", creditCents: 50_000 });
    expect(r.status).toBe(200);
    expect(r.json.fields.dispute.resolved).toMatchObject({ creditCents: 50_000, credit: expect.stringMatching(/^INV-/) });
    const items = (await flow()).items;
    const credit = items.find((i) => i.kind === "invoice" && i.fields.type === "credit" && i.fields.appliesTo === deposit.id)!;
    expect(credit.status).toBe("issued");
    expect(payableOn(items.find((i) => i.id === deposit.id)!, items)).toBe(owedBefore - 50_000);
    // The client is told what came off and what is left
    const told = (await repo.listAudit(s.acme.id)).find((e) => e.action === "invoice.dispute_resolved" && e.target === deposit.id)!;
    expect(told.summary).toContain("$500.00 is credited");
    expect(told.summary).not.toContain("..");
    // A credit is not a payment or a bill: the invoice stays open, and the credit's notice names what it takes off
    expect(invoiceState(items.find((i) => i.id === deposit.id)!, items, "2020-01-01")).toBe("open");
    const note = (await repo.listAudit(s.acme.id)).find((e) => e.action === "invoice.issued" && e.target === credit.id)!;
    expect(note.summary).toMatch(/issued credit INV-\S+ for \$500\.00 against INV-/);
    expect(note.summary).not.toContain("due");
  });

  /** Makes every write that matches fail once, as a throttle or a dropped connection would */
  const failOnce = (matches: (ops: WriteOp[]) => boolean) => {
    const write = repo.table.write.bind(repo.table);
    let failed = 0;
    repo.table.write = async (ops) => { if (!failed && matches(ops)) { failed++; throw new Error("the write was lost"); } return write(ops); };
    return () => failed;
  };
  const rows = (ops: WriteOp[]) => ops.flatMap((op) => ("put" in op ? [op.put] : []));
  const credits = async (id: string) => (await flow()).items.filter((i) => i.kind === "invoice" && i.fields.type === "credit" && i.fields.appliesTo === id);
  const answers = async (id: string) => (await repo.listAudit(s.acme.id)).filter((e) => e.action === "invoice.dispute_resolved" && e.target === id);

  it("saves the credit and the answer together, so a save that fails and is tried again credits once", async () => {
    const { path, deposit } = await approvedWithDeposit();
    const url = `${path}/invoices/${deposit.id}/dispute`;
    const owed = payableOn((await flow()).items.find((i) => i.id === deposit.id)!, (await flow()).items);
    const d = await call(s.raj.email, "POST", url, { version: deposit.version, cents: 50_000, reason: "The second line wasn't agreed" });
    const answer = { version: d.json.version, note: "Half of it comes off", creditCents: 20_000 };
    // The write that holds the answer is lost, whatever else was to be written before or with it
    const failed = failOnce((ops) => rows(ops).some((r) => r.id === deposit.id));
    expect((await call(OP, "POST", `${url}/resolve`, answer)).status).toBeGreaterThanOrEqual(500);
    expect(failed()).toBe(1);
    expect(await credits(deposit.id)).toEqual([]);
    expect(await answers(deposit.id)).toEqual([]);
    expect((await flow()).items.find((i) => i.id === deposit.id)!.fields.dispute).not.toHaveProperty("resolved");
    // The same request again
    expect((await call(OP, "POST", `${url}/resolve`, answer)).status).toBe(200);
    // And again, as when the first answer was saved and only its response was lost
    expect((await call(OP, "POST", `${url}/resolve`, answer)).status).toBe(409);
    expect((await credits(deposit.id)).map((i) => i.status)).toEqual(["issued"]);
    expect(await answers(deposit.id)).toHaveLength(1);
    const items = (await flow()).items;
    expect(payableOn(items.find((i) => i.id === deposit.id)!, items)).toBe(owed - 20_000);
  });

  it("credits once when it's answered twice at the same moment", async () => {
    const { path, deposit } = await approvedWithDeposit();
    const url = `${path}/invoices/${deposit.id}/dispute`;
    const d = await call(s.raj.email, "POST", url, { version: deposit.version, cents: 50_000, reason: "Not agreed" });
    const answer = { version: d.json.version, note: "Agreed", creditCents: 20_000 };
    const both = await Promise.all([call(OP, "POST", `${url}/resolve`, answer), call(OP, "POST", `${url}/resolve`, answer)]);
    expect(both.map((r) => r.status).sort()).toEqual([200, 409]);
    expect(await credits(deposit.id)).toHaveLength(1);
  });

  it("settles the invoice in the same save when the credit takes all of it", async () => {
    const { path, deposit } = await approvedWithDeposit();
    const url = `${path}/invoices/${deposit.id}/dispute`;
    const owed = payableOn((await flow()).items.find((i) => i.id === deposit.id)!, (await flow()).items);
    const d = await call(s.raj.email, "POST", url, { version: deposit.version, cents: owed, reason: "None of it was agreed" });
    const r = await call(OP, "POST", `${url}/resolve`, { version: d.json.version, note: "All of it comes off", creditCents: owed });
    expect(r.status).toBe(200);
    expect(r.json).toMatchObject({ status: "paid", version: d.json.version + 1 });
    expect(r.json.fields.dispute.resolved).toMatchObject({ creditCents: owed });
    expect((await answers(deposit.id))[0]!.summary).toContain("nothing is left to pay");
  });
});


describe("the overdue reminder", () => {
  it("is sent once per invoice, the business day after it's due", async () => {
    const { deposit } = await approvedWithDeposit();
    const { p } = await flow();
    const inv = (await repo.getItem(p.tenantId, p.id, deposit.id))!;
    await repo.table.write([repo.itemOp({ ...inv, fields: { ...inv.fields, dueDate: "2027-03-01" }, version: inv.version + 1 }, { version: inv.version })]);
    // Tuesday March 2, 2027, 10am Eastern
    expect((await sweepOverdueInvoices({ repo }, new Date("2027-03-02T15:00:00Z"))).sent).toBeGreaterThanOrEqual(1);
    expect((await repo.listAudit(s.acme.id)).filter((e) => e.action === "invoice.reminded" && e.target === deposit.id)).toHaveLength(1);
    expect((await sweepOverdueInvoices({ repo }, new Date("2027-03-02T16:00:00Z"))).sent).toBe(0);
  });

  it("waits while the saved method's charge is still to come", async () => {
    const { deposit } = await approvedWithDeposit();
    const { p } = await flow();
    const inv = (await repo.getItem(p.tenantId, p.id, deposit.id))!;
    const autopay = { method: "Visa •••• 4242", on: "2027-03-01", pm: "pm_x", status: "scheduled", tries: 0 };
    await repo.table.write([repo.itemOp({ ...inv, fields: { ...inv.fields, dueDate: "2027-03-01", autopay }, version: inv.version + 1 }, { version: inv.version })]);
    await sweepOverdueInvoices({ repo }, new Date("2027-03-02T15:00:00Z"));
    expect((await repo.listAudit(s.acme.id)).filter((e) => e.action === "invoice.reminded" && e.target === deposit.id)).toHaveLength(0);
    // Once the charge has failed for good, the reminder goes
    await repo.table.write([repo.itemOp({ ...inv, fields: { ...inv.fields, dueDate: "2027-03-01", autopay: { ...autopay, status: "failed" } }, version: inv.version + 2 }, { version: inv.version + 1 })]);
    await sweepOverdueInvoices({ repo }, new Date("2027-03-03T15:00:00Z"));
    expect((await repo.listAudit(s.acme.id)).filter((e) => e.action === "invoice.reminded" && e.target === deposit.id)).toHaveLength(1);
  });
});


describe("deposits", () => {
  it("states 30% on a new option unless another share is agreed", async () => {
    const { path } = await flow();
    const r = await call(OP, "POST", `${path}/items`, { kind: "option", title: "D. Smaller portal", status: "draft", fields: { pricing: "fixed", cost: "$2,000 fixed" } });
    expect(r.json.fields.depositPercent).toBe(30);
    const other = await call(OP, "POST", `${path}/items`, { kind: "option", title: "E. Riskier portal", status: "draft", fields: { pricing: "fixed", cost: "$2,000 fixed", depositPercent: 50 } });
    expect(other.json.fields.depositPercent).toBe(50);
  });
});
