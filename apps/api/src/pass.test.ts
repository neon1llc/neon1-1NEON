// apps/api/src/pass.test.ts - A timed pass that is cut short goes on from where it stopped, once, and is done only at
// its end; and a locked copy that couldn't be saved waits in the outbox until it can.
import { Tenant } from "@1neon/domain";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { keep } from "./charges.ts";
import { takePass } from "./lib/pass.ts";
import { drainOutbox } from "./outbox.ts";
import { MemoryRecords } from "./payments.ts";
import { seed } from "./seed.ts";
import { MemoryMailer } from "./services.ts";
import { MemoryTable } from "./store/memory.ts";
import { Repo } from "./store/repo.ts";

const OP = "pradeep@neon1.tech";
const NOW = Date.parse("2027-03-01T15:00:00Z");
const at = new Date(NOW);
let repo: Repo;
let ids: string[];

beforeEach(async () => {
  vi.useFakeTimers({ toFake: ["Date"], now: NOW });
  repo = new Repo(new MemoryTable());
  const { acme, raj } = await seed(repo, OP);
  for (const n of [1, 2, 3]) await repo.createTenant(Tenant.parse({ id: `t_pass${n}`, clientId: `N1-900${n}`, name: `Pass ${n}`, slug: `pass-${n}`, status: "active", stages: acme.stages, version: 1, createdAt: at.toISOString(), updatedAt: at.toISOString(), updatedBy: raj.id }));
  ids = (await repo.listTenants()).map((t) => t.id).sort();
});
afterEach(() => { vi.useRealTimers(); vi.restoreAllMocks(); });

/** Run the pass, `each` minute-long stops aside, and return the organizations it reached. `ms` is what each one takes */
async function run(ms = 0, budget = Infinity, stopAt?: string) {
  const pass = await takePass(repo, "TEST#1", at, { deadline: Date.now() + budget });
  if (!pass) return undefined;
  const seen: string[] = [];
  for await (const t of pass.each()) {
    if (t.id === stopAt) break;
    seen.push(t.id);
    vi.setSystemTime(Date.now() + ms);
  }
  return seen;
}


describe("a timed pass", () => {
  it("reaches every organization once, then is done for its hour", async () => {
    expect(await run()).toEqual(ids);
    expect(await run()).toBeUndefined();
  });

  it("goes on from where its time ran out, and misses and repeats nobody", async () => {
    const seen: string[] = [];
    for (let i = 0; i < 20; i++) {
      const part = await run(1_000, 1_500);
      if (!part) break;
      expect(part.length).toBeLessThanOrEqual(2);
      seen.push(...part);
    }
    expect(seen).toEqual(ids);
  });

  it("does the organization it stopped at again", async () => {
    expect(await run(0, Infinity, ids[2])).toEqual(ids.slice(0, 2));
    expect(await run()).toEqual(ids.slice(2));
  });

  it("is one run's at a time, and is taken over once a dead run's lease is out", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const dead = (await takePass(repo, "TEST#1", at))!.each();
    await dead.next();
    expect(await run()).toBeUndefined();
    vi.setSystemTime(NOW + 61_000);
    expect(await run()).toEqual(ids);
    expect(String(log.mock.calls[0]![0])).toContain("died and is taken over");
    // The dead run waking up can't undo the finished one
    await dead.return(undefined);
    expect(await run()).toBeUndefined();
  });

  it("that sends mail passes over the organization a dead run was on, and a run that lost its lease stops", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const mails = () => takePass(repo, "TEST#1", at, {}, { mails: true });
    const dead = (await mails())!.each();
    expect((await dead.next()).value!.id).toBe(ids[0]);
    vi.setSystemTime(NOW + 61_000);
    const rest = [];
    for await (const t of (await mails())!.each()) rest.push(t.id);
    expect(rest).toEqual(ids.slice(1));
    expect(log).toHaveBeenCalledTimes(1);
    expect((await dead.next()).done).toBe(true);
    expect(await mails()).toBeUndefined();
  });

  it("takes a row from before passes kept their place as done", async () => {
    await repo.table.write([{ put: { PK: "CONFIG", SK: "TEST#1" }, guard: { create: true } }]);
    expect(await run()).toBeUndefined();
  });
});


describe("a locked copy that can't be saved", () => {
  it("waits in the outbox and is saved on a later pass", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const records = new MemoryRecords(), put = records.put.bind(records);
    let down = true;
    records.put = async (key, record) => { if (down) throw new Error("bucket down"); await put(key, record); };
    const cfg = { env: "local" as const, publicUrl: "https://example.invalid", operatorEmails: [OP], devAuth: true };
    const drain = () => drainOutbox({ repo, mailer: new MemoryMailer(), records, cfg });
    await drain();
    await keep({ repo, d: { records } as never }, "t/a/payments/1.json", { amountCents: 5 });
    expect(await drain()).toMatchObject({ retrying: 1 });
    down = false;
    vi.setSystemTime(NOW + 2 * 60_000);
    expect(await drain()).toMatchObject({ sent: 1, pending: 0 });
    expect(records.saved.get("t/a/payments/1.json")).toEqual({ amountCents: 5 });
  });
});
