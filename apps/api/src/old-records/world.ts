// apps/api/src/old-records/world.ts - 1NEON over saved rows, with everyone in them signed in (docs/old-records.md). It uses
// only what every version since v0.34.0 has, since an older version runs this folder too.

import { offlineSite, type Site } from "../offline/site.ts";
import type { Data } from "../offline/data.ts";

export const OP = "pradeep@neon1.tech";
export type Body = Record<string, unknown>;
// A reply as the page reads it: whatever fields it came with
// biome-ignore lint/suspicious/noExplicitAny: each step knows its own reply
export type Reply = any;

export interface World {
  site: Site;
  /** One call as someone: the status and the answer */
  call(who: string, method: string, path: string, body?: Body): Promise<{ status: number; body: Reply }>;
  /** The same, stopping at a refusal */
  ok(who: string, method: string, path: string, body?: Body): Promise<Reply>;
  /** Sign in afresh: the 15 minutes an access token lasts pass as the clock moves */
  again(): void;
}

/** Production's settings as they are, or with the two switches on: the session key and the worker */
export async function world(data: Data, switches = false): Promise<World> {
  const site = await offlineSite(data, switches ? { sessionKey: "made-up-session-key-for-tests-only", worker: true } : {});
  const cookies = new Map<string, string>();
  const call: World["call"] = async (who, method, path, body) => {
    if (who && !cookies.has(who)) cookies.set(who, await site.signIn(who));
    const r = await site.fetch(`/1NEON/api${path}`, { method, headers: { "content-type": "application/json", "x-1neon": "1", ...(who ? { cookie: cookies.get(who) ?? "" } : {}) }, ...(body ? { body: JSON.stringify(body) } : {}) });
    const text = await r.text();
    try { return { status: r.status, body: text ? JSON.parse(text) : undefined }; } catch { return { status: r.status, body: text }; }
  };
  return {
    site, call, again: () => cookies.clear(),
    async ok(who, method, path, body) {
      const r = await call(who, method, path, body);
      if (r.status >= 300) throw new Error(`${method} ${path} as ${who}: ${r.status} ${JSON.stringify(r.body).slice(0, 400)}`);
      return r.body;
    },
  };
}
