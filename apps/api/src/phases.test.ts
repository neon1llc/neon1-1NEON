// apps/api/src/phases.test.ts - Approving a second phase of work: it adds to the first approval, keeps both on record and in force, asks for its own
// deposit, and drafts its own final invoice at handover. Memory store, synthetic data, dev identities.


import { decisionsInForce, InvoiceFields, invoiceTotal, workPrice, type Item } from "@1neon/domain";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";


const SIGN = { typedName: "Priya Raman", consent: true };
const OP = "pradeep@neon1.tech";
let repo: Repo;
let app: ReturnType<typeof createApp>;
let s: Awaited<ReturnType<typeof seed>>;

beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  app = createApp({ cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), storage: new MemoryStorage() });
});
async function call(as: string, method: string, path: string, body?: unknown) {
  const r = await app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  return { status: r.status, json: text ? JSON.parse(text) : undefined };
}
async function flow() {
  const p = (await repo.listProjects(s.acme.id)).find((x) => x.key === "FLOW-1")!;
  const items = await repo.listItems(p.tenantId, p.id);
  return { p, items, path: `/t/${p.tenantId}/projects/${p.id}` };
}
const kind = async (k: string) => (await flow()).items.filter((i) => i.kind === k).sort((a, b) => a.createdAt.localeCompare(b.createdAt));

/** Option B ($4,500 fixed) approved and its deposit issued: the first phase */
async function firstPhase() {
  const { items, path } = await flow();
  const b = items.find((i) => i.kind === "option" && i.title.startsWith("B."))!;
  const r = await call(s.raj.email, "POST", `${path}/items/${b.id}/approve`, { version: b.version, signature: SIGN });
  expect(r.status).toBe(201);
  const draft = (await kind("invoice"))[0]!;
  expect((await call(OP, "POST", `${path}/invoices/${draft.id}/issue`, { version: draft.version })).status).toBe(200);
  return { decision: r.json.decision as Item, option: b };
}
/** Write options, share them, and issue the next revision */
async function propose(...options: { title: string; fields: Record<string, unknown> }[]) {
  const { path } = await flow();
  const ids: string[] = [];
  for (const o of options) {
    const made = await call(OP, "POST", `${path}/items`, { kind: "option", status: "proposed", ...o });
    expect(made.status).toBe(201);
    ids.push(made.json.id);
  }
  expect((await call(OP, "POST", `${path}/proposals`, { note: "Next phase" })).status).toBe(201);
  return ids;
}
const approve = async (id: string, extra: Record<string, unknown> = {}) => {
  const { p, path } = await flow();
  return call(s.raj.email, "POST", `${path}/items/${id}/approve`, { version: (await repo.getItem(p.tenantId, p.id, id))!.version, signature: SIGN, ...extra });
};


describe("a second phase", () => {
  it("adds to the first approval instead of replacing it, with its own deposit and no reason to give", async () => {
    const { decision } = await firstPhase();
    const before = structuredClone(decision);
    const [id] = await propose({ title: "Phase two: the build", fields: { cost: "$10,000 fixed", depositPercent: 30, adds: decision.id } });
    const r = await approve(id!);
    expect(r.status).toBe(201);
    expect(r.json.decision.fields).toMatchObject({ adds: decision.id });
    expect(r.json.decision.fields.supersedes).toBeUndefined();
    const { items, p } = await flow();
    expect(await repo.getItem(p.tenantId, p.id, decision.id)).toEqual(before);
    expect(decisionsInForce(items)).toHaveLength(2);
    expect(workPrice(items)?.agreed).toBe(1_450_000);
    const deposit = (await kind("invoice")).find((i) => i.status === "draft")!;
    expect(invoiceTotal(InvoiceFields.parse(deposit.fields))).toBe(300_000);
    const [said] = await repo.listAuditMatching(s.acme.id, 1, (e) => e.target === r.json.decision.id);
    expect(said).toMatchObject({ action: "decision.approved" });
    expect(said!.summary).toContain("in force");
  });

  it("lets a second choice for that phase take only its place, and terms revised for one phase leave the other", async () => {
    const { decision, option } = await firstPhase();
    const [x, y] = await propose({ title: "Build, small", fields: { cost: "$10,000 fixed", adds: decision.id } }, { title: "Build, all of it", fields: { cost: "$20,000 fixed", adds: decision.id } });
    const small = (await approve(x!)).json.decision as Item;
    // Taking the other choice replaces the small build, so it needs a reason
    await call(OP, "POST", `${(await flow()).path}/proposals`, { note: "Same options" });
    expect((await approve(y!)).json.error).toBe("reason_required");
    const all = (await approve(y!, { reason: "We want all of it" })).json.decision as Item;
    expect(all.fields).toMatchObject({ supersedes: [small.id], adds: decision.id });
    // Revised terms for the first phase replace that one alone
    const [z] = await propose({ title: `${option.title} (revised)`, fields: { ...option.fields, cost: "$5,000 fixed", revises: option.id } });
    const revised = (await approve(z!, { reason: "A little more work" })).json.decision as Item;
    expect(revised.fields.supersedes).toEqual([decision.id]);
    expect(revised.fields.adds).toBeUndefined();
    const { items } = await flow();
    expect(decisionsInForce(items).map((d) => d.id).sort()).toEqual([all.id, revised.id].sort());
    expect(workPrice(items)?.agreed).toBe(2_500_000);
    // An option marked as neither replaces everything, and says so
    const [w] = await propose({ title: "Start over", fields: { cost: "$900 fixed" } });
    const over = (await approve(w!, { reason: "A new direction" })).json.decision as Item;
    expect(decisionsInForce((await flow()).items).map((d) => d.id)).toEqual([over.id]);
  });

  it("drafts each phase's own final at handover, and refuses an invoice that bills both", async () => {
    const { decision } = await firstPhase();
    const [id] = await propose({ title: "Phase two", fields: { cost: "$10,000 fixed", depositPercent: 0, adds: decision.id } });
    const second = (await approve(id!)).json.decision as Item;
    const { p, path } = await flow();
    const both = await call(OP, "POST", `${path}/invoices`, { type: "progress", lines: [{ text: "One", qty: 1, unitCents: 100, ref: decision.id }, { text: "Two", qty: 1, unitCents: 100, ref: second.id }] });
    expect(both.json.error).toBe("one_phase");
    expect((await call(OP, "POST", `${path}/handover`, { version: p.version, note: "All done" })).status).toBe(200);
    const finals = (await kind("invoice")).filter((i) => i.fields.type === "final");
    expect(finals.map((f) => [f.fields.phase, invoiceTotal(InvoiceFields.parse(f.fields))]).sort()).toEqual([[decision.id, 225_000], [second.id, 1_000_000]].sort());
    for (const f of finals) expect((await call(OP, "POST", `${path}/invoices/${f.id}/issue`, { version: f.version })).status).toBe(200);
  });

  it("refuses to add to a decision that isn't in force, or revise and add at once", async () => {
    const { decision, option } = await firstPhase();
    const { path } = await flow();
    const make = (fields: Record<string, unknown>) => call(OP, "POST", `${path}/items`, { kind: "option", title: "X", fields: { cost: "$10 fixed", ...fields } });
    expect((await make({ adds: "nothing-here" })).status).toBe(400);
    expect((await make({ adds: decision.id, revises: option.id })).status).toBe(400);
  });
});
