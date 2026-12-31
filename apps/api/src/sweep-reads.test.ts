// apps/api/src/sweep-reads.test.ts - What the timed passes read. They run for every organization, so a read added to
// each pass is paid for by every client, every hour.


import { Item, type Tenant } from "@1neon/domain";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { sweepAutopay } from "./charges.ts";
import type { Kit } from "./lib/kit.ts";
import { forgetPause } from "./lib/pause.ts";
import { MemoryPayments } from "./payments.ts";
import { liftDue } from "./routes/clients.ts";
import { sweepDecisionReminders, sweepOverdueInvoices } from "./routes/reminders.ts";
import { sweepWorkDue } from "./routes/workdue.ts";
import { seed } from "./seed.ts";
import { MemoryMailer } from "./services.ts";
import { sweepMissedPayments } from "./settle.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";
import { touched } from "./store/rev.ts";


const operator = "operator@example.invalid";
const PROJECTS = 6;
// Five passes read the organization, and four of them its mark. One reads its members, and one its reminders row
const QUIET_HOUR = 5 + 4 + 1 + 1;

beforeEach(() => {
  forgetPause();
  vi.useFakeTimers({ toFake: ["Date"] });
  // A Tuesday, in sending hours
  vi.setSystemTime(new Date("2027-01-12T16:00:00Z"));
});
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });


const common = { body: "", rank: "z", version: 1, createdAt: "2027-01-02T15:00:00.000Z", updatedAt: "2027-01-02T15:00:00.000Z", updatedBy: "x" };

/** `n` clients, each with a few projects holding open work and nothing that is due */
async function clients(n: number) {
  const table = new MemoryTable(), repo = new Repo(table);
  const { acme } = await seed(repo, operator);
  const project = (await repo.listProjects(acme.id))[0]!;
  table.restore(table.snapshot().filter((r) => r.PK === "none"));
  const orgs: Tenant[] = [];
  for (let c = 0; c < n; c++) {
    const t: Tenant = { ...acme, id: `t${c}`, slug: `client-${c}`, clientId: `N1-${c}` };
    await repo.createTenant(t);
    orgs.push(t);
    for (let p = 0; p < PROJECTS; p++) {
      await repo.saveProject({ ...project, tenantId: t.id, id: `p${p}`, key: `WORK-${p}` }, { create: true });
      await repo.saveItem(Item.parse({ ...common, tenantId: t.id, projectId: `p${p}`, id: `i${p}`, kind: "task", title: "Open work", status: "open", fields: {} }), { create: true });
    }
  }
  const cfg = { env: "local" as const, publicUrl: "https://example.invalid", operatorEmails: [operator], devAuth: true };
  const payments = new MemoryPayments();
  vi.spyOn(payments, "recent").mockResolvedValue([]);
  const k = { repo, cfg, d: { cfg, repo, mailer: new MemoryMailer(), payments } } as unknown as Kit;
  const spies = (["get", "query", "queryPage", "queryIndex", "rev"] as const).map((name) => vi.spyOn(table, name));
  const writes = vi.spyOn(table, "write");
  /** Every pass there is each hour, and the reads they made */
  async function hour() {
    for (const spy of [...spies, writes]) spy.mockClear();
    const at = new Date();
    await liftDue(k, at);
    await sweepMissedPayments(k, at);
    await sweepAutopay(k, at);
    await sweepOverdueInvoices(k, at);
    await sweepDecisionReminders(k, at);
    await sweepWorkDue(k, at);
    return spies.reduce((sum, spy) => sum + spy.mock.calls.length, 0);
  }
  return { table, repo, k, orgs, hour, writes };
}

const later = (minutes: number) => vi.setSystemTime(Date.now() + minutes * 60_000);

/** Reads for one more client, whatever the passes read once */
async function perClient(hours: number) {
  const cost = async (n: number) => {
    const { hour } = await clients(n);
    let reads = 0;
    for (let i = 0; i < hours; i++, later(60)) reads = await hour();
    vi.setSystemTime(new Date("2027-01-12T16:00:00Z"));
    return reads;
  };
  return (await cost(5) - await cost(2)) / 3;
}


it("reads a client's projects and items once an hour, however many passes ask", async () => {
  expect(await perClient(1)).toBeLessThanOrEqual(QUIET_HOUR + 1 + PROJECTS);
});


it("reads no projects or items the next hour when nothing was saved", async () => {
  expect(await perClient(2)).toBeLessThanOrEqual(QUIET_HOUR);
});


it("asks next to nothing, and writes nothing, once the hour's passes are done", async () => {
  const few = await clients(2), many = await clients(5);
  for (const { hour } of [few, many]) await hour();
  later(1);
  const [a, b] = [await few.hour(), await many.hour()];
  expect(b).toBe(a);
  expect(a).toBeLessThanOrEqual(6);
  expect(many.writes).not.toHaveBeenCalled();
});


// An invoice whose day passed yesterday
const overdue = (tid: string, status = "issued") => Item.parse({
  ...common, tenantId: tid, projectId: "p0", id: "iBill", kind: "invoice", title: "Invoice", status,
  fields: { type: "final", number: "INV-1", issuedAt: "2027-01-02T15:00:00.000Z", dueDate: "2027-01-11", lines: [{ text: "Work", unitCents: 20_000 }] },
});

it("sees what was saved since the copy was kept", async () => {
  const { repo, k, orgs, hour } = await clients(1);
  await hour();
  later(60);
  await repo.saveItem(overdue(orgs[0]!.id), { create: true });
  expect(await sweepOverdueInvoices(k)).toEqual({ sent: 1 });
  later(60);
  expect(await sweepOverdueInvoices(k)).toEqual({ sent: 0 });
});


it("reminds nobody from an old copy, even when a save's mark was lost", async () => {
  const { table, repo, k, orgs } = await clients(1);
  const tid = orgs[0]!.id;
  await repo.saveItem(overdue(tid), { create: true });
  vi.spyOn(table, "rev").mockResolvedValue("same");
  // The charges pass keeps a copy with the invoice still owed, and then it's voided
  await sweepAutopay(k);
  await repo.saveItem({ ...overdue(tid, "void"), version: 2 }, { version: 1 });
  later(60);
  expect(await sweepOverdueInvoices(k)).toEqual({ sent: 0 });
});


it("marks an organization for its records, and not for bookkeeping", () => {
  const put = (PK: string, SK: string) => ({ put: { PK, SK }, guard: { always: true } as const });
  expect(touched([put("T#a", "META"), put("T#a#P#p", "ITEM#1"), put("T#b#AUDIT", "x"), { delete: { PK: "T#c", SK: "CAL#1" } }])).toEqual(["a", "b", "c"]);
  expect(touched([put("T#a", "ACTIVE"), put("T#a", "REMIND#inv#1"), put("T#a#P#p", "EDIT#1"), put("T#a#ACCESS", "x"), put("USER#u", "PROFILE"),
    { check: { PK: "T#a", SK: "META" }, version: 1 }])).toEqual([]);
});
