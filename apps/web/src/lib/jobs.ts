// apps/web/src/lib/jobs.ts - A reset or an undo can outlast a web request. The page says it can follow a job, then asks
// how it went until it ends; an API that does the work at once answers as it always has.

import { api, HttpError } from "./api.ts";


type State = { state: "running" } | { state: "done"; result?: unknown } | { state: "failed"; error: string; message: string };

/** POST a long step and wait for its end, asking after a second and then less often, up to every five. A failure is
 * thrown as the refusal the request would have answered with. `ask` and `pause` are for tests */
export async function longStep(tid: string, path: string, body: unknown, ask: typeof api = api, pause = (ms: number) => new Promise<void>((done) => setTimeout(done, ms))) {
  const started = await ask<{ job?: string }>(`${path}?job=1`, { method: "POST", body });
  if (!started?.job) return started;
  let wait = 1000, missed = 0;
  for (;;) {
    await pause(wait);
    wait = Math.min(5000, wait * 1.5);
    let now: State;
    try {
      now = await ask<State>(`/orgs/${tid}/jobs/${started.job}`);
      missed = 0;
    } catch (e) {
      // A refusal stands; no answer or a fault is asked again, since the work goes on either way
      if ((e instanceof HttpError && e.status < 500) || ++missed > 10) throw e;
      continue;
    }
    if (now.state === "done") return now.result;
    if (now.state === "failed") throw new HttpError(409, { error: now.error, message: now.message });
  }
}
