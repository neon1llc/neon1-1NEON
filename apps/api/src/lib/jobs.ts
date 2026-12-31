// apps/api/src/lib/jobs.ts - Work too long for a web request, handed to the worker (the same code in a function with
// longer to run). A job row says how it went, and one row per organization says which job is running, so there is
// one at a time. Neither holds anything a client wrote. Rows live a week, outside the organization's partitions, which
// a reset clears.

import { newId } from "@1neon/domain";
import { HTTPException } from "hono/http-exception";
import type { Worker } from "../services.ts";
import type { Repo } from "../store/repo.ts";
import { ConflictError } from "../store/types.ts";
import { fail } from "./http.ts";


const JOBS = "JOB";
const running = (tid: string) => `ORG#${tid}`;
// One the worker never took up is over sooner than one it did, which counts as stopped past anything it could run for
const PICKUP_S = 2 * 60, STOPPED_S = 16 * 60, KEEP_S = 7 * 24 * 3600;
const after = (seconds: number) => Math.floor(Date.now() / 1000) + seconds;
const WRONG = { error: "server_error", message: "Something went wrong on our side. Try again." };

export type Job = {
  tenantId: string;
  kind: "reset" | "undo";
  by: string;
  // What the worker needs, gone once the job ends
  input?: Record<string, unknown>;
};

type JobRow = Job & { PK: string; SK: string; state: "running" | "done" | "failed"; taken?: boolean; result?: unknown; error?: typeof WRONG; version: number; ttl: number };


/** Refuse a second long step while one runs */
export async function notRunning(repo: Repo, tid: string) {
  if (await repo.table.get(JOBS, running(tid))) fail(409, "running", "A reset or undo is still running. Wait for it to finish.");
}


/** Hand a job to the worker. Undefined when it couldn't be asked, so nothing is running and the caller does the work */
export async function startJob(repo: Repo, worker: Worker, job: Job): Promise<string | undefined> {
  const id = newId("j_");
  const row: JobRow = { PK: JOBS, SK: id, ...job, state: "running", version: 1, ttl: after(KEEP_S) };
  try {
    await repo.table.write([
      { put: { PK: JOBS, SK: running(job.tenantId), job: id, version: 1, ttl: after(PICKUP_S) }, guard: { create: true } },
      { put: row, guard: { create: true } },
    ]);
  } catch (e) {
    if (e instanceof ConflictError) await notRunning(repo, job.tenantId);
    throw e;
  }
  try {
    await worker.start(id);
  } catch (e) {
    console.error(JSON.stringify({ level: "error", message: "worker not started", tenant: job.tenantId, error: (e as Error).name || "Error" }));
    try {
      await repo.table.write([{ delete: { PK: JOBS, SK: id }, guard: { version: 1 } }, { delete: { PK: JOBS, SK: running(job.tenantId) }, guard: { version: 1 } }]);
    } catch (conflict) {
      // The worker has it after all: only its answer was lost
      if (conflict instanceof ConflictError) return id;
      throw conflict;
    }
    return undefined;
  }
  return id;
}


// What a failed job tells its page: the refusal a request would have answered with, else the plain apology
async function refusal(e: unknown, tid: string) {
  if (e instanceof HTTPException) {
    const { error, message } = (await e.getResponse().clone().json()) as typeof WRONG;
    return { error, message };
  }
  if (e instanceof ConflictError) return { error: "conflict", message: e.message };
  console.error(JSON.stringify({ level: "error", message: "job failed", tenant: tid, error: (e as Error).name || "Error" }));
  return WRONG;
}


/** The worker's part: take the job, once, do it, and write down how it went */
export async function runJob(repo: Repo, id: string, work: (job: Job) => Promise<unknown>) {
  const row = (await repo.table.get(JOBS, id)) as JobRow | undefined;
  if (row?.state !== "running" || row.taken) return { ran: false };
  const lock = await repo.table.get(JOBS, running(row.tenantId));
  if (lock?.job !== id) return { ran: false };
  const taken: JobRow = { ...row, taken: true, version: row.version + 1 };
  try {
    await repo.table.write([
      { put: taken, guard: { version: row.version } },
      { put: { ...lock, version: 2, ttl: after(STOPPED_S) }, guard: { version: 1 } },
    ]);
  } catch (e) {
    // Delivered twice, or dropped by the request that asked
    if (e instanceof ConflictError) return { ran: false };
    throw e;
  }
  const end: Partial<JobRow> = await work(row).then(
    (result) => ({ state: "done", result }),
    async (e) => ({ state: "failed", error: await refusal(e, row.tenantId) }),
  );
  await repo.table.write([
    { put: { ...taken, ...end, input: undefined, version: taken.version + 1 }, guard: { version: taken.version } },
    { delete: { PK: JOBS, SK: running(row.tenantId) }, guard: { version: 2 } },
  ]);
  return { ran: true };
}


/** How one of this organization's jobs went. One no longer named as running, and not ended, has stopped */
export async function jobState(repo: Repo, tid: string, id: string) {
  // The running row first: a job ends by writing its row and dropping this one together
  const lock = await repo.table.get(JOBS, running(tid));
  const row = (await repo.table.get(JOBS, id)) as JobRow | undefined;
  if (row?.tenantId !== tid) fail(404, "not_found", "That job doesn't exist.");
  if (row.state === "running" && lock?.job !== id) return { kind: row.kind, state: "failed" as const, ...WRONG };
  return { kind: row.kind, state: row.state, result: row.result, ...row.error };
}
