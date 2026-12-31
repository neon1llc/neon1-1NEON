// apps/web/src/lib/jobs.test.ts - Following a long step: the job's end, its failure, faults on the way, and an API
// that answers at once.

import { beforeAll, describe, expect, it, vi } from "vitest";
import type { api } from "./api.ts";


// The API client reads the page address when it loads
vi.stubGlobal("location", { pathname: "/1NEON/clients" });
let HttpError: typeof import("./api.ts").HttpError;
let longStep: typeof import("./jobs.ts").longStep;
beforeAll(async () => {
  ({ HttpError } = await import("./api.ts"));
  ({ longStep } = await import("./jobs.ts"));
});


/** An API that gives these answers in order; an Error among them is thrown */
function answers(...list: unknown[]) {
  const asked: string[] = [], waits: number[] = [];
  const ask = (async (path: string) => {
    asked.push(path);
    const next = list.shift();
    if (next instanceof Error) throw next;
    return next;
  }) as typeof api;
  return { asked, waits, run: () => longStep("t1", "/orgs/t1/reset", { days: 7 }, ask, async (ms) => { waits.push(ms); }) };
}


describe("a long step", () => {
  it("asks after a second, then less often up to five, until the job is done", async () => {
    const running = { state: "running" };
    const x = answers({ job: "j_1" }, running, new TypeError("offline"), new HttpError(503, { error: "busy", message: "Busy." }), running, running, running, { state: "done", result: { restored: 3 } });
    expect(await x.run()).toEqual({ restored: 3 });
    expect(x.asked[0]).toBe("/orgs/t1/reset?job=1");
    expect(x.asked[1]).toBe("/orgs/t1/jobs/j_1");
    expect(x.waits).toEqual([1000, 1500, 2250, 3375, 5000, 5000, 5000]);
  });

  it("throws a failed job's refusal, and a refused question, as they are", async () => {
    const failed = answers({ job: "j_1" }, { state: "failed", error: "held", message: "Lift the hold first." });
    await expect(failed.run()).rejects.toMatchObject({ body: { error: "held", message: "Lift the hold first." } });
    const refused = answers({ job: "j_1" }, new HttpError(403, { error: "forbidden", message: "No." }));
    await expect(refused.run()).rejects.toMatchObject({ status: 403 });
  });

  it("takes an answer with no job as the end", async () => {
    const x = answers({ kind: "reset" });
    expect(await x.run()).toEqual({ kind: "reset" });
    expect(x.asked).toHaveLength(1);
  });
});
