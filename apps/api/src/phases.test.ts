// apps/api/src/phases.test.ts - Approving a second phase of work: it adds to the first approval, keeps both on record and in force, asks for its own
// deposit, and drafts its own final invoice at handover. Memory store, synthetic data, dev identities.


import { currentDecision, decisionsInForce, InvoiceFields, invoiceTotal, latestPhase, phaseFor, workPrice, type Item } from "@1neon/domain";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";
import { caller } from "./test/api.ts";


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
const call = caller(() => app);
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

  it("asks which phase hours are for when two bill by the hour, and keeps a client from choosing a change's", async () => {
    const { decision } = await firstPhase();
    const hourly = { pricing: "estimate", rateCents: 10_000, hoursLow: 1, hoursHigh: 9, depositPercent: 0, adds: decision.id };
    const [a] = await propose({ title: "Build, by the hour", fields: hourly });
    const second = (await approve(a!)).json.decision as Item;
    const { path } = await flow();
    const log = (fields = {}) => call(OP, "POST", `${path}/items`, { kind: "time", title: "Work", fields: { date: "2026-12-01", hours: 2, ...fields } });
    // One hourly phase: the hours are its, though the first is fixed
    expect((await log()).json.fields.phase).toBe(second.id);
    const [b] = await propose({ title: "Care, by the hour", fields: { ...hourly, adds: second.id } });
    expect((await approve(b!)).status).toBe(201);
    expect((await log()).json.error).toBe("which_phase");
    expect((await log({ phase: second.id })).json.fields.phase).toBe(second.id);
    const third = decisionsInForce((await flow()).items).at(-1)!;
    const theirs = await call(s.raj.email, "POST", `${path}/items`, { kind: "change", title: "One more page", fields: { phase: decision.id } });
    expect(theirs.json.fields.phase).toBe(third.id);
    expect((await call(OP, "PATCH", `${path}/items/${theirs.json.id}`, { version: 1, fields: { phase: decision.id } })).json.fields.phase).toBe(decision.id);
    expect((await call(s.raj.email, "PATCH", `${path}/items/${theirs.json.id}`, { version: 2, fields: { phase: third.id } })).json.fields?.phase ?? decision.id).toBe(decision.id);
  });

  it("puts a credit in its invoice's phase, whichever decision is named", async () => {
    const { decision } = await firstPhase();
    const [id] = await propose({ title: "Phase two", fields: { cost: "$10,000 fixed", depositPercent: 30, adds: decision.id } });
    const second = (await approve(id!)).json.decision as Item;
    const { path } = await flow();
    const first = (await kind("invoice")).find((i) => i.status === "issued")!;
    const credit = await call(OP, "POST", `${path}/invoices`, { type: "credit", appliesTo: first.id, decisionId: second.id, lines: [{ text: "Goodwill", qty: 1, unitCents: 5_000 }] });
    expect(credit.status).toBe(201);
    expect(credit.json.fields.phase).toBe(decision.id);
  });

  it("holds an option whose base was revised until the next revision, and refuses to issue one whose base is gone", async () => {
    const { decision, option } = await firstPhase();
    const [x] = await propose({ title: "Phase two", fields: { cost: "$10,000 fixed", adds: decision.id } }, { title: `${option.title} (revised)`, fields: { ...option.fields, cost: "$5,000 fixed", revises: option.id } });
    const terms = (await flow()).items.find((i) => i.kind === "option" && i.fields.revises === option.id)!;
    const revised = (await approve(terms.id, { reason: "A little more work" })).json.decision as Item;
    expect((await approve(x!)).json.error).toBe("base_replaced");
    const { path } = await flow();
    expect((await call(OP, "POST", `${path}/proposals`, { note: "Follows the new terms" })).status).toBe(201);
    expect((await approve(x!)).json.decision.fields.adds).toBe(revised.id);
    // Replaced outright: neon1 says what the option is now
    const [w, y] = await propose({ title: "Start over", fields: { cost: "$900 fixed" } }, { title: "Phase three", fields: { cost: "$700 fixed", adds: revised.id } });
    expect((await approve(w!, { reason: "A new direction" })).status).toBe(201);
    expect((await call(OP, "POST", `${path}/proposals`, { note: "Again" })).json.error).toBe("base_replaced");
    expect((await approve(y!)).json.error).toBe("base_replaced");
  });

  it("adds a third phase beside the second after the first one's terms were revised, and moves no invoice", async () => {
    const { decision, option } = await firstPhase();
    const [two] = await propose({ title: "Phase two", fields: { cost: "$10,000 fixed", depositPercent: 30, adds: decision.id } });
    const second = (await approve(two!)).json.decision as Item;
    const draft = (await kind("invoice")).find((i) => i.status === "draft")!;
    expect((await call(OP, "POST", `${(await flow()).path}/invoices/${draft.id}/issue`, { version: draft.version })).status).toBe(200);
    const [r] = await propose({ title: `${option.title} (revised)`, fields: { ...option.fields, cost: "$5,000 fixed", revises: option.id } });
    const revised = (await approve(r!, { reason: "A little more work" })).json.decision as Item;
    const { items } = await flow();
    expect(currentDecision(items).decision?.id).toBe(revised.id);
    // The option form links a new phase to the newest one, not to the newest decision
    const [three] = await propose({ title: "Phase three", fields: { cost: "$700 fixed", adds: latestPhase(items)!.id } });
    const third = await approve(three!);
    expect(third.status).toBe(201);
    const after = (await flow()).items;
    expect(decisionsInForce(after).map((d) => d.id).sort()).toEqual([revised.id, second.id, third.json.decision.id].sort());
    expect(phaseFor(after.find((i) => i.id === draft.id)!, after)?.decision.id).toBe(second.id);
  });

  it("asks the client on Home to choose the second phase, until it's approved", async () => {
    const asks = async () => ((await call(s.raj.email, "GET", `/t/${s.acme.id}/workspace?waiting=all`)).json.waiting as { projectKey: string; action: string; itemId: string }[]).filter((w) => w.projectKey === "FLOW-1" && w.action === "choose").map((w) => w.itemId);
    const { decision } = await firstPhase();
    expect(await asks()).toEqual([]);
    const [id] = await propose({ title: "Phase two", fields: { cost: "$10,000 fixed", adds: decision.id } });
    expect(await asks()).toEqual([id]);
    expect((await approve(id!)).status).toBe(201);
    expect(await asks()).toEqual([]);
  });

  it("lets only one of two approvals made at the same moment through", async () => {
    const { decision } = await firstPhase();
    const ids = await propose({ title: "Small", fields: { cost: "$10,000 fixed", adds: decision.id } }, { title: "Large", fields: { cost: "$20,000 fixed", adds: decision.id } });
    const got = await Promise.all(ids.map((id) => approve(id)));
    expect(got.map((r) => r.status === 201).sort()).toEqual([false, true]);
    expect(decisionsInForce((await flow()).items)).toHaveLength(2);
  });

  it("goes back to a phase's earlier choice after the first phase's terms were revised, and not once that work was replaced", async () => {
    const { decision, option } = await firstPhase();
    const [small, large] = await propose({ title: "Small", fields: { cost: "$10,000 fixed", adds: decision.id } }, { title: "Large", fields: { cost: "$20,000 fixed", adds: decision.id } });
    await approve(small!);
    const again = async (note: string) => call(OP, "POST", `${(await flow()).path}/proposals`, { note });
    await again("Same options");
    expect((await approve(large!, { reason: "All of it" })).status).toBe(201);
    const [r] = await propose({ title: `${option.title} (revised)`, fields: { ...option.fields, cost: "$5,000 fixed", revises: option.id } });
    const revised = (await approve(r!, { reason: "A little more work" })).json.decision as Item;
    const back = await approve(small!, { reason: "Small after all" });
    expect(back.status).toBe(201);
    expect(back.json.decision.fields.adds).toBe(revised.id);
    expect(decisionsInForce((await flow()).items).map((d) => d.id).sort()).toEqual([revised.id, back.json.decision.id].sort());
    const [w] = await propose({ title: "Start over", fields: { cost: "$900 fixed" } });
    expect((await approve(w!, { reason: "A new direction" })).status).toBe(201);
    await again("After starting over");
    const gone = await approve(large!, { reason: "All of it again" });
    expect(gone.json).toMatchObject({ error: "base_replaced" });
    expect(gone.json.message).toContain("Ask neon1 for a new option");
  });

  it("keeps an approved change's approval when its own phase is named by newer terms, and ends it for another phase", async () => {
    const { decision } = await firstPhase();
    const [id] = await propose({ title: "Phase two", fields: { cost: "$10,000 fixed", adds: decision.id } });
    const second = (await approve(id!)).json.decision as Item;
    const { path } = await flow();
    const made = await call(OP, "POST", `${path}/items`, { kind: "change", title: "Extra", fields: { cost: "$400", amount: 400 } });
    const ok = await call(s.raj.email, "POST", `${path}/items/${made.json.id}/approve-change`, { version: 1, initials: "PR" });
    expect(ok.json.fields.phase).toBe(second.id);
    const [r] = await propose({ title: "Phase two (revised)", fields: { cost: "$11,000 fixed", revises: id } });
    const revised = (await approve(r!, { reason: "More work" })).json.decision as Item;
    const same = await call(OP, "PATCH", `${path}/items/${made.json.id}`, { version: ok.json.version, fields: { phase: revised.id } });
    expect(same.json.fields.agreed).toMatchObject({ initials: "PR" });
    const moved = await call(OP, "PATCH", `${path}/items/${made.json.id}`, { version: same.json.version, fields: { phase: decision.id } });
    expect(moved.json.fields.agreed).toBeUndefined();
    expect(moved.json.fields.past).toHaveLength(1);
  });
});


it("bills an approved change once, and in parts up to its amount", async () => {
  await firstPhase();
  const { path } = await flow();
  const change = async (title: string) => {
    const made = await call(OP, "POST", `${path}/items`, { kind: "change", title, fields: { cost: "$400", amount: 400 } });
    return (await call(s.raj.email, "POST", `${path}/items/${made.json.id}/approve-change`, { version: 1, initials: "PR" })).json as Item;
  };
  const bill = async (type: string, unitCents: number, ref?: string) => {
    const made = await call(OP, "POST", `${path}/invoices`, { type, lines: [{ text: `Extra ${type}`, qty: 1, unitCents, ref }] });
    return call(OP, "POST", `${path}/invoices/${made.json.id}/issue`, { version: made.json.version });
  };
  const extra = await change("Extra");
  expect((await bill("progress", 30_000, extra.id)).status).toBe(200);
  expect((await bill("progress", 10_001, extra.id)).json.error).toBe("already_billed");
  expect((await bill("progress", 10_000, extra.id)).status).toBe(200);
  expect((await bill("final", 40_000, extra.id)).json.error).toBe("already_billed");
  // Credited in full, it was never paid for, so it can be billed again
  const redo = await change("Redone");
  expect((await bill("progress", 40_000, redo.id)).status).toBe(200);
  const wrong = (await kind("invoice")).at(-1)!;
  expect((await bill("progress", 40_000, redo.id)).json.error).toBe("already_billed");
  const credit = await call(OP, "POST", `${path}/invoices`, { type: "credit", appliesTo: wrong.id, lines: [{ text: "Billed by mistake", qty: 1, unitCents: 40_000, ref: redo.id }] });
  expect((await call(OP, "POST", `${path}/invoices/${credit.json.id}/issue`, { version: credit.json.version })).status).toBe(200);
  expect((await bill("progress", 40_000, redo.id)).status).toBe(200);
  // Voiding that credit would ask for the change on both invoices, until the second one is voided
  const later = (await kind("invoice")).at(-1)!;
  const voided = async (id: string) => call(OP, "POST", `${path}/invoices/${id}/void`, { version: (await kind("invoice")).find((i) => i.id === id)!.version, reason: "Not needed" });
  const refused = await voided(credit.json.id);
  expect(refused.status).toBe(409);
  expect(refused.json.error).toBe("already_billed");
  expect((await voided(later.id)).status).toBe(200);
  expect((await voided(credit.json.id)).status).toBe(200);
  // Billed on a line typed by hand for the same amount, its numbers stay as approved too
  const typed = await change("Typed");
  expect((await bill("progress", 40_000)).status).toBe(200);
  expect((await call(OP, "PATCH", `${path}/items/${typed.id}`, { version: typed.version, fields: { cost: "$900", amount: 900 } })).json.error).toBe("billed");
});


describe("a change of the first phase", () => {
  it("isn't billed by a line on the second phase's invoice", async () => {
    const { decision } = await firstPhase(), { path } = await flow();
    const made = (await call(OP, "POST", `${path}/items`, { kind: "change", title: "Spanish form", fields: { amount: 900, cost: "$900" } })).json as Item;
    expect((await call(s.raj.email, "POST", `${path}/items/${made.id}/approve-change`, { version: made.version, initials: "PR" })).status).toBe(200);
    const [id] = await propose({ title: "Phase two: the build", fields: { cost: "$10,000 fixed", depositPercent: 0, adds: decision.id } });
    const two = (await approve(id!)).json.decision as Item;
    // One of its own for the same amount isn't taken for it
    const own = (await call(OP, "POST", `${path}/items`, { kind: "change", title: "Logo", fields: { amount: 900, cost: "$900", phase: two.id } })).json as Item;
    expect((await call(s.raj.email, "POST", `${path}/items/${own.id}/approve-change`, { version: own.version, initials: "PR" })).status).toBe(200);
    const r = await call(OP, "POST", `${path}/invoices`, { type: "final", phase: two.id, lines: [{ text: "Balance", unitCents: 1_000_000, ref: two.id }, { text: "Spanish form", unitCents: 90_000 }] });
    expect(r).toMatchObject({ status: 400, json: { error: "one_phase" } });
    expect(r.json.message).toContain("belongs to another phase");
  });
});
