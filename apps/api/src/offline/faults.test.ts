// apps/api/src/offline/faults.test.ts - The faults the stand-ins can be told to have: the same seed gives the same ones,
// and 1NEON answers each without saying a save worked when it didn't.
import { afterEach, describe, expect, it } from "vitest";
import { resetClock } from "./clock.ts";
import { loadData } from "./data.ts";
import { sendAtOnce } from "./concurrency.ts";
import { offlineSite, type Site } from "./site.ts";
import { CALM, readPlan, SERVICES, FaultInjection, type Plan } from "./faults.ts";


const NORA = "nora.whitlock@copperkettle.example";
afterEach(resetClock);

async function start(plan: string) {
  const site = await offlineSite(loadData("several-members"));
  const cookie = await site.signIn(NORA);
  const org = (await site.repo.listTenants())[0]!;
  const call = (path: string, body?: object, method = body ? "POST" : "GET") => site.fetch(`/1NEON/api/t/${org.id}${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", cookie }, ...(body ? { body: JSON.stringify(body) } : {}) });
  site.faults.set(readPlan(plan));
  return { site, org, call, named: async (name: string) => (await site.repo.listProjects(org.id)).filter((p) => p.name === name).length };
}
/** A dozen steps, and what each was answered */
async function steps({ call }: Awaited<ReturnType<typeof start>>) {
  const said: number[] = [];
  for (let i = 0; i < 4; i++) for (const r of [await call("/projects", { name: `Menu ${"abcd"[i]}` }), await call("/workspace"), await call("/members")]) said.push(r.status);
  return said;
}


describe("a plan", () => {
  it("reads from one line, and says what it can't read", () => {
    expect(readPlan("seed=7, slow=0.2,only=table+mail,hangMs=50")).toEqual({ ...CALM, seed: 7, rates: { slow: 0.2 }, only: ["table", "mail"], hangMs: 50 } satisfies Plan);
    expect(readPlan("")).toEqual(CALM);
    for (const bad of ["fail=2", "fail", "slow=-1", "fial=0.1", "only=tabel"]) expect(() => readPlan(bad), bad).toThrow();
  });

  it("does nothing until it is set", async () => {
    const s = await start("");
    expect(new Set(await steps(s))).toEqual(new Set([200, 201]));
    expect(s.site.faults.injected).toEqual([]);
  });

  it("gives the same faults for the same seed, and others for another", async () => {
    const runs: { said: number[]; faults: string[] }[] = [];
    for (const seed of [3, 3, 4]) {
      const s = await start(`seed=${seed},fail=0.04,refuse=0.1`);
      const said = await steps(s);
      runs.push({ said, faults: s.site.faults.injected.map((f) => `${f.kind} ${f.call}`) });
    }
    expect(runs[0]!.faults.length).toBeGreaterThan(0);
    expect(runs[1]).toEqual(runs[0]);
    expect(runs[2]!.faults).not.toEqual(runs[0]!.faults);
  });
});


describe("what 1NEON does about it", () => {
  it("says it's busy when a save is refused, and keeps nothing", async () => {
    const s = await start("refuse=1,only=table");
    const r = await s.call("/projects", { name: "Summer menu" });
    expect(r.status).toBe(503);
    s.site.faults.set(CALM);
    expect(await s.named("Summer menu")).toBe(0);
  });

  it("holds mail that couldn't be sent, and sends it when it can", async () => {
    const s = await start("fail=1,only=mail");
    const to = () => s.site.data.mail.filter((m) => m.to === "wren.abbott@copperkettle.example").length;
    expect((await s.call("/members/invite", { people: [{ email: "wren.abbott@copperkettle.example", name: "Wren Abbott", access: "viewer" }] })).status).toBe(201);
    await s.site.advance("1m");
    expect(to()).toBe(0);
    s.site.faults.set(CALM);
    await s.site.advance("3h");
    expect(to()).toBe(1);
  });

  it("gives up on a call that never answers", async () => {
    const s = await start("hang=1,only=table,hangMs=40");
    expect((await s.call("/workspace")).status).toBeGreaterThanOrEqual(500);
  });

  it("waits for a slow one", async () => {
    const s = await start("slow=1,only=table,slowMs=1");
    expect((await s.call("/members")).status).toBe(200);
  });

  it("can be told to by the page's own address", async () => {
    const site: Site = await offlineSite(loadData("new-organization"));
    const set = (plan: string) => site.fetch("/__offline/faults", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: String(new URLSearchParams({ plan })) });
    expect((await set("nonsense")).status).toBe(400);
    expect((await set("seed=9,fail=1,only=files")).status).toBe(200);
    expect((await site.fetch("/__offline/files/a", { method: "PUT", body: "x" })).status).toBe(503);
    expect(await (await site.fetch("/__offline/faults")).json()).toMatchObject({ plan: { seed: 9 }, faults: [{ kind: "fail" }] });
  });
});


describe("an answer that is lost", () => {
  it("leaves the change made", async () => {
    const t = new FaultInjection(), kept: string[] = [];
    t.set(readPlan("lost=1"));
    const files = t.around("files", { async put(key: string) { kept.push(key); }, async get() { return "read"; } });
    await expect(files.put("a")).rejects.toMatchObject({ name: "TimeoutError" });
    expect(kept).toEqual(["a"]);
    expect(await files.get()).toBe("read");
  });

  it("is asked for again from the table, as AWS's client does", async () => {
    const t = new FaultInjection();
    let n = 0;
    t.set(readPlan("lost=1"));
    const table = t.around("table", { async increment(_pk: string, _sk: string) { return ++n; } });
    expect(await table.increment("COUNTER", "x")).toBe(2);
  });

  it("covers every service", () => { expect(SERVICES).toEqual(["table", "files", "mail", "texts", "payments", "credit", "signin", "records"]); });
});


describe("impatient people, on failing services", () => {
  // `npm run offline:concurrency -- --seed N` runs one alone
  it.each([1, 2, 3])("makes each thing once, and records each payment once: seed %i", async (seed) => {
    const r = await sendAtOnce(seed, 40);
    expect(r.faults).toBeGreaterThan(50);
    expect(r.taken).toBeGreaterThan(5);
    expect(r.paid).toBeGreaterThan(0);
    expect(r.found).toEqual([]);
  });
});
