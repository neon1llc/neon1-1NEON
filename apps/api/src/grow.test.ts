// apps/api/src/grow.test.ts - A quick fix that turns out bigger grows into a full project in place: same
// key, items, quote, signature, hours, and history. Only neon1 grows it, only while it's open, and the
// money changes only when the client approves a revised proposal, which replaces the quote's decision
// and keeps what was already logged and invoiced.


import { InvoiceFields, currentDecision, revisions, type Item } from "@1neon/domain";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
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
  app = createApp({ cfg: { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true }, repo, directory: new MemoryDirectory(), mailer: new MemoryMailer(), texter: new MemoryTexter(), storage: new MemoryStorage() });
});

async function call(as: string, method: string, path: string, body?: unknown) {
  const r = await app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  return { status: r.status, json: text ? JSON.parse(text) : undefined };
}

const HOURLY = { title: "Fix the front desk printer", pricing: "estimate", rateCents: 15_000, hoursLow: 2, hoursHigh: 5 };

/** A quick fix, quoted by neon1 and approved by the client, with 4 hours logged */
async function approvedFix() {
  const made = await call(OP, "POST", `/t/${s.acme.id}/projects`, { name: "Printer won't print", template: "quick_fix" });
  const path = `/t/${s.acme.id}/projects/${made.json.id}`;
  const { option } = (await call(OP, "POST", `${path}/quote`, HOURLY)).json;
  expect((await call(s.raj.email, "POST", `${path}/items/${option.id}/approve`, { version: option.version, signature: SIGN })).status).toBe(201);
  expect((await call(OP, "POST", `${path}/items`, { kind: "time", title: "Found the print server is failing", fields: { date: "2026-11-10", hours: 4 } })).status).toBe(201);
  const read = async () => (await call(OP, "GET", path)).json as { project: { version: number; key: string; template: string; stageId: string; grew?: { from: string; name: string } }; items: Item[] };
  return { path, option: option as Item, read };
}

describe("a quick fix grows into a project", () => {
  it("only by neon1, on the current version", async () => {
    const { path, read } = await approvedFix();
    const { project } = await read();
    expect((await call(s.raj.email, "POST", `${path}/grow`, { version: project.version, type: "tech_support" })).status).toBe(403);
    expect((await call(OP, "POST", `${path}/grow`, { version: project.version - 1, type: "tech_support" })).status).toBe(409);
    expect((await call(OP, "POST", `${path}/grow`, { version: project.version, type: "quick_fix" })).status).toBe(400);
  });

  it("keeps its key, quote, signature, hours, and history, and drops the quick-fix rules", async () => {
    const { path, read } = await approvedFix();
    const before = await read();
    const r = await call(OP, "POST", `${path}/grow`, { version: before.project.version, type: "network_systems", note: "The print server needs replacing" });
    expect(r.status).toBe(200);
    expect(r.json).toMatchObject({ key: before.project.key, template: "network_systems", grew: { from: "quick_fix", note: "The print server needs replacing" } });
    const after = await read();
    // Every item is still there, and the approved quote is still the decision in force
    expect(after.items.map((i) => i.id).sort()).toEqual(before.items.map((i) => i.id).sort());
    expect(currentDecision(after.items).decision?.id).toBe(currentDecision(before.items).decision?.id);
    expect(currentDecision(after.items).decision?.fields.signature).toMatchObject({ typedName: "Priya Raman" });
    // No longer a quick fix: the quote form is closed and a second grow is refused
    expect((await call(OP, "POST", `${path}/quote`, HOURLY)).json.error).toBe("not_quick_fix");
    expect((await call(OP, "POST", `${path}/grow`, { version: r.json.version, type: "tech_support" })).json.error).toBe("cannot_grow");
    const audit = await repo.listAudit(s.acme.id);
    expect(audit.find((e) => e.action === "project.grown")?.summary).toMatch(/grew from a quick fix into a Networks.* project\. The approved quote stays in force/);
  });

  it("takes a revised proposal past the old cap, approved by the client, billing the hours already logged", async () => {
    const { path, option, read } = await approvedFix();
    const { project, items } = await read();
    await call(OP, "POST", `${path}/grow`, { version: project.version, type: "tech_support" });
    // Revise terms on the approved quote: 20 to 30 hours, more than a quick fix may be quoted at
    const copy = await call(OP, "POST", `${path}/items`, { kind: "option", title: "Replace the print server (revised)", status: "proposed", fields: { pricing: "estimate", rateCents: 15_000, hoursLow: 20, hoursHigh: 30, depositPercent: 0, recommended: true, revises: option.id } });
    expect(copy.status).toBe(201);
    const issued = await call(OP, "POST", `${path}/proposals`, { note: "Grew into a project: replace the print server" });
    expect(issued.status).toBe(201);
    expect(revisions((await read()).items).map((x) => x.p.rev)).toEqual([1, 2]);
    // Until the client approves, the quote's terms stand
    const was = currentDecision(items).decision!;
    expect(currentDecision((await read()).items).decision?.id).toBe(was.id);
    const ok = await call(s.raj.email, "POST", `${path}/items/${copy.json.id}/approve`, { version: copy.json.version, reason: "The print server has to be replaced", signature: SIGN });
    expect(ok.status).toBe(201);
    expect(ok.json.decision.fields.supersedes).toEqual([was.id]);
    expect(ok.json.decision.fields.terms).toMatchObject({ hoursHigh: 30 });
    // 4 + 18 hours: past the quote's 5-hour cap, inside the new 30
    await call(OP, "POST", `${path}/items`, { kind: "time", title: "New print server installed", fields: { date: "2026-11-20", hours: 18 } });
    const step = (await read()).items.find((i) => i.kind === "handoff")!;
    const done = await call(OP, "PATCH", `${path}/items/${step.id}`, { version: step.version, status: "done" });
    expect((await call(s.raj.email, "POST", `${path}/items/${step.id}/accept`, { version: done.json.version, signature: SIGN })).status).toBe(200);
    const inv = (await read()).items.filter((i) => i.kind === "invoice");
    expect(inv.map((i) => i.fields.type)).toEqual(["final"]);
    const f = InvoiceFields.parse(inv[0]!.fields);
    expect(f.lines.reduce((n, l) => n + l.qty * l.unitCents, 0)).toBe(22 * 15_000);
  });

  it("is refused once the fix is accepted", async () => {
    const { path, read } = await approvedFix();
    const step = (await read()).items.find((i) => i.kind === "handoff")!;
    const done = await call(OP, "PATCH", `${path}/items/${step.id}`, { version: step.version, status: "done" });
    await call(s.raj.email, "POST", `${path}/items/${step.id}/accept`, { version: done.json.version, signature: SIGN });
    const { project } = await read();
    const r = await call(OP, "POST", `${path}/grow`, { version: project.version, type: "tech_support" });
    expect(r.status).toBe(409);
    expect(r.json.error).toBe("cannot_grow");
  });
});
