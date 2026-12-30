// apps/api/src/hours-burn.test.ts - The warning as hours near an estimate's high end: logging that takes it to 80%
// or to the end says so once per line and per estimate, to the project, to neon1, and (at 80%) to the client's
// decision maker; no-charge hours and a fixed price say nothing, and a revised option starts the count again.


import { currentDecision, phases, type Item } from "@1neon/domain";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "./app.ts";
import { drainOutbox } from "./outbox.ts";
import { seed } from "./seed.ts";
import { MemoryDirectory, MemoryMailer, MemoryStorage, MemoryTexter } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";
import type { Config } from "./config.ts";


const SIGN = { typedName: "Priya Raman", consent: true };
const OP = "pradeep@neon1.tech";
const cfg: Config = { env: "local", publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true };
let repo: Repo;
let mailer: MemoryMailer;
let app: ReturnType<typeof createApp>;
let s: Awaited<ReturnType<typeof seed>>;

beforeEach(async () => {
  repo = new Repo(new MemoryTable());
  s = await seed(repo, OP);
  mailer = new MemoryMailer();
  app = createApp({ cfg, repo, directory: new MemoryDirectory(), mailer, texter: new MemoryTexter(), storage: new MemoryStorage() });
});

/** Call the API as a seeded person */
async function call(as: string, method: string, path: string, body?: unknown) {
  const r = await app.request(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", "x-dev-user": as }, body: body === undefined ? undefined : JSON.stringify(body) });
  const text = await r.text();
  return { status: r.status, json: text ? JSON.parse(text) : undefined };
}

// An hourly quote of 2 to 5 hours at $150: near from 4, at from 5
const HOURLY = { title: "Fix the front desk printer", body: "Reinstall the driver.", pricing: "estimate", rateCents: 15_000, hoursLow: 2, hoursHigh: 5, timeline: "This week" };

/** A quick fix quoted and approved by its client, with its path */
async function approved(quote: Record<string, unknown> = HOURLY) {
  const made = await call(OP, "POST", `/t/${s.acme.id}/projects`, { name: "Printer won't print", template: "quick_fix" });
  const path = `/t/${s.acme.id}/projects/${made.json.id}`;
  const { option } = (await call(OP, "POST", `${path}/quote`, quote)).json;
  expect((await call(s.raj.email, "POST", `${path}/items/${option.id}/approve`, { version: option.version, signature: SIGN })).status).toBe(201);
  return { path, option, items: async () => (await call(OP, "GET", path)).json.items as Item[] };
}

const log = (path: string, hours: number, extra: Record<string, unknown> = {}) => call(OP, "POST", `${path}/items`, { kind: "time", title: `Work, ${hours} hours`, fields: { date: "2026-11-10", hours, ...extra } });
const lines = async (...actions: string[]) => (await repo.listAudit(s.acme.id)).filter((e) => actions.includes(e.action));
const toNeon1 = () => mailer.sent.filter((m) => m.to === OP && /^Hours (near|at) the high end/.test(m.subject));


describe("hours near the high end", () => {
  it("says nothing below 80%", async () => {
    const { path } = await approved();
    expect((await log(path, 3.75)).status).toBe(201);
    expect(await lines("hours.near", "hours.at", "hours.warned")).toEqual([]);
    expect(toNeon1()).toEqual([]);
  });

  it("writes an activity line, tells neon1, and tells the decision maker once at 80%", async () => {
    const { path } = await approved();
    await log(path, 3);
    await log(path, 1);
    const near = await lines("hours.near", "hours.at", "hours.warned");
    expect(near.map((e) => e.action).sort()).toEqual(["hours.near", "hours.warned"]);
    expect(near.find((e) => e.action === "hours.near")?.summary).toMatch(/^FIX-\d+: 4 of 5 hours: 80% of the high end$/);
    // The decision maker's notice is theirs alone; the activity line is the project's
    const warned = near.find((e) => e.action === "hours.warned")!;
    expect(warned.to).toBe(s.raj.id);
    expect(near.find((e) => e.action === "hours.near")?.to).toBeUndefined();
    expect(toNeon1().map((m) => m.subject)).toEqual([expect.stringMatching(/^Hours near the high end: FIX-\d+ /)]);
    // The email to the client goes out through the notices, with the next step
    await drainOutbox({ repo, mailer, cfg, sendTimeoutMs: 1_000 });
    const mine = mailer.sent.filter((m) => m.to === s.raj.email && /high end/.test(m.subject));
    expect(mine).toHaveLength(1);
    expect(mine[0]!.text).toContain("4 of 5 hours");
    expect(mine[0]!.text).toContain("approve a revised option");
  });

  it("is quiet on every later log below the end, and says it again only at the end", async () => {
    const { path } = await approved();
    await log(path, 4);
    await log(path, 0.25);
    await log(path, 0.5);
    expect(await lines("hours.near")).toHaveLength(1);
    expect(toNeon1()).toHaveLength(1);
    await log(path, 0.25);
    // At the end: one more activity line and one more notice to neon1, none to the client
    expect((await lines("hours.at")).map((e) => e.summary)).toEqual([expect.stringMatching(/5 of 5 hours: at the high end$/)]);
    expect(await lines("hours.warned")).toHaveLength(1);
    expect(toNeon1()).toHaveLength(2);
    await log(path, 1);
    expect(await lines("hours.at")).toHaveLength(1);
    expect(toNeon1()).toHaveLength(2);
  });

  it("goes straight to the end in one log, telling the client once and neon1 once", async () => {
    const { path } = await approved();
    await log(path, 5.5);
    expect((await lines("hours.near", "hours.at", "hours.warned")).map((e) => e.action).sort()).toEqual(["hours.at", "hours.warned"]);
    expect(toNeon1()).toHaveLength(1);
    expect(toNeon1()[0]!.subject).toMatch(/^Hours at the high end/);
  });

  it("leaves no-charge hours out", async () => {
    const { path } = await approved();
    await log(path, 4.5, { noCharge: "warranty" });
    expect(await lines("hours.near", "hours.at", "hours.warned")).toEqual([]);
    await log(path, 4);
    expect((await lines("hours.near")).length).toBe(1);
  });

  it("says nothing on a fixed price", async () => {
    const { path } = await approved({ ...HOURLY, pricing: "fixed", priceCents: 45_000 });
    await log(path, 40);
    expect(await lines("hours.near", "hours.at", "hours.warned")).toEqual([]);
    expect(toNeon1()).toEqual([]);
  });

  it("starts again when a revised option raises the high end", async () => {
    const { path, option, items } = await approved();
    await log(path, 4);
    expect(await lines("hours.near")).toHaveLength(1);
    const copy = await call(OP, "POST", `${path}/items`, { kind: "option", title: "The fix (revised)", status: "proposed", fields: { pricing: "estimate", rateCents: 15_000, hoursLow: 8, hoursHigh: 10, depositPercent: 0, recommended: true, revises: option.id } });
    expect(copy.status).toBe(201);
    expect((await call(OP, "POST", `${path}/proposals`, { note: "More hours" })).status).toBe(201);
    const ok = await call(s.raj.email, "POST", `${path}/items/${copy.json.id}/approve`, { version: copy.json.version, reason: "More to do", signature: SIGN });
    expect(ok.status).toBe(201);
    expect(currentDecision(await items()).decision?.fields.terms).toMatchObject({ hoursHigh: 10 });
    // 4 of 10 is fine; 8 of 10 is near again, for the new estimate
    await log(path, 3.75);
    expect(await lines("hours.near")).toHaveLength(1);
    await log(path, 0.25);
    expect(await lines("hours.near")).toHaveLength(2);
    expect(await lines("hours.warned")).toHaveLength(2);
  });

  it("goes nowhere from a test organization, but still writes the project's line", async () => {
    await repo.table.write([repo.tenantOp({ ...(await repo.getTenant(s.acme.id))!, test: true }, { version: (await repo.getTenant(s.acme.id))!.version })]);
    const { path } = await approved();
    await log(path, 4);
    expect(await lines("hours.near")).toHaveLength(1);
    expect(toNeon1()).toEqual([]);
  });

  it("still warns when the first try to save it fails", async () => {
    const { path } = await approved();
    const write = repo.table.write.bind(repo.table);
    let failed = 0;
    repo.table.write = async (ops) => {
      if (!failed && ops.some((o) => "put" in o && String(o.put.action ?? "").startsWith("hours."))) { failed++; throw new Error("table busy"); }
      return write(ops);
    };
    await log(path, 4);
    expect(failed).toBe(1);
    expect((await lines("hours.near", "hours.warned")).map((e) => e.action).sort()).toEqual(["hours.near", "hours.warned"]);
    expect(toNeon1()).toHaveLength(1);
  });

  it("still tells neon1 when the first email fails", async () => {
    const { path } = await approved();
    const send = mailer.send.bind(mailer);
    mailer.send = async (...a: Parameters<typeof send>) => { if (a[0] === OP && /^Hours near/.test(a[1])) { mailer.send = send; throw new Error("mail down"); } return send(...a); };
    await log(path, 4);
    expect(toNeon1()).toHaveLength(1);
  });
});


describe("hours corrected after they were logged", () => {
  it("say so when the correction takes the estimate near its high end, or to it, once each", async () => {
    const { path } = await approved();
    const entry = (await log(path, 1)).json as Item;
    expect(await lines("hours.near", "hours.at")).toEqual([]);
    // 1 hour was a typo for 4.5: near the high end of 5
    const near = await call(OP, "PATCH", `${path}/items/${entry.id}`, { version: entry.version, fields: { ...entry.fields, hours: 4.5 } });
    expect(near.status).toBe(200);
    expect((await lines("hours.near")).length).toBe(1);
    expect((await lines("hours.warned")).length).toBe(1);
    // Then to 5: at the high end, and the near line isn't said again
    expect((await call(OP, "PATCH", `${path}/items/${entry.id}`, { version: near.json.version, fields: { ...entry.fields, hours: 5 } })).status).toBe(200);
    expect((await lines("hours.near")).length).toBe(1);
    expect((await lines("hours.at")).length).toBe(1);
    expect(toNeon1()).toHaveLength(2);
  });

  it("say so when they move to another phase and take that one near its high end", async () => {
    const { path, items } = await approved();
    const project = path.split("/").at(-1)!;
    const first = currentDecision(await items()).decision!;
    // A second hourly phase on top of the first, 2 to 5 hours too
    const second = { ...structuredClone(first), id: "01SECONDPHASE0000000000000", title: "Approved: Second phase", fields: { ...first.fields, optionId: "01SECONDOPTION000000000000", adds: first.id, approvedAt: new Date().toISOString() } } as Item;
    await repo.table.write([repo.itemOp(second, { create: true })]);
    expect(phases(await items())).toHaveLength(2);
    const entry = (await log(path, 4, { phase: first.id })).json as Item;
    expect(await lines("hours.near")).toHaveLength(1);
    const moved = await call(OP, "PATCH", `/t/${s.acme.id}/projects/${project}/items/${entry.id}`, { version: entry.version, fields: { ...entry.fields, phase: second.id } });
    expect(moved.status).toBe(200);
    expect(await lines("hours.near")).toHaveLength(2);
  });
});
