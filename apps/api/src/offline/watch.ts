// apps/api/src/offline/watch.ts - Holds each of the API's answers against what that very request saved, for monkey.ts and
// concurrency.ts: 1NEON must never say nothing was saved when something was.


import { AsyncLocalStorage } from "node:async_hooks";
import type { Site } from "./site.ts";
import type { OfflineTable } from "./table.ts";


// Bookkeeping that is right to keep even when the request fails
const KEPT_ANYWAY = /^(COUNTER|CONFIG|SESSION|REFUSE)|#SECURITY|#ACCESS|#SEEN/;
const plain = (s: string) => s.replace(/01[a-z0-9]{12,}/g, "ID");

/** Watch every request from here on. `calm` says nothing is meant to be going wrong, so any server error is a finding */
export function watchAnswers(site: Site, found: (what: string) => void, calm: boolean) {
  const mine = new AsyncLocalStorage<string[]>();
  // `partly` counts requests that failed with part of their work kept, by route
  const count = { requests: 0, saves: 0, unwell: 0, partly: new Map<string, number>() };
  (site.table as OfflineTable).wrote = (keys) => { mine.getStore()?.push(...keys); };
  const answer = site.fetch;
  site.fetch = async (input, init) => {
    const method = init?.method ?? "GET", path = new URL(String(input), "http://localhost").pathname, writes: string[] = [];
    const r = await mine.run(writes, () => answer(input, init));
    if (!path.startsWith("/1NEON/api")) return r;
    count.requests += 1;
    if (method !== "GET" && r.ok) count.saves += 1;
    if (r.status < 500) return r;
    count.unwell += 1;
    const route = `${method} ${plain(path.replace("/1NEON/api", ""))}`, kept = writes.filter((k) => !KEPT_ANYWAY.test(k)), said = await r.clone().text();
    if (method !== "GET" && kept.length && /nothing was saved/i.test(said)) found(`${route} said nothing was saved, and kept ${plain([...new Set(kept)].join(", ")).slice(0, 300)}`);
    else if (method !== "GET" && kept.length) count.partly.set(route, (count.partly.get(route) ?? 0) + 1);
    if (calm) found(`${route} answered ${r.status} with nothing wrong: ${said.slice(0, 200)}`);
    return r;
  };
  return count;
}
