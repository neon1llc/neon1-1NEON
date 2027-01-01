// apps/api/src/lib/origins.ts - A signature's network address and browser stay with the organization's admins and neon1:
// every answer to anyone else leaves them out.


import type { Context } from "hono";
import type { Env } from "./http.ts";


/** A signature keeps the network address and browser it came from, as evidence. That is for the organization's admins and
 * neon1, so every answer to anyone else leaves it out, whichever record carries the signature */
export function hideOrigins(c: Context<Env>) {
  const json = c.json;
  c.json = ((data: never, ...rest: [never]) => json(c.get("access") === "admin" ? data : withoutOrigins(data) as never, ...rest)) as unknown as typeof c.json;
}

/** A refusal is built where it's thrown, past `c.json`, and one about a stale page carries the record as it now stands */
export async function refusalFor(c: Context<Env>, res: Response) {
  const who = c.get("who") as Env["Variables"]["who"] | undefined;
  if (who?.actor.operator || c.get("access") === "admin" || !res.headers.get("content-type")?.includes("json")) return res;
  return new Response(JSON.stringify(withoutOrigins(await res.json())), res);
}

/** `data` with `ip` and `ua` gone from each signature in it, copying only what holds one */
function withoutOrigins(data: unknown): unknown {
  if (Array.isArray(data)) {
    const next = data.map(withoutOrigins);
    return next.some((x, i) => x !== data[i]) ? next : data;
  }
  if (!data || typeof data !== "object" || (Object.getPrototypeOf(data) !== Object.prototype && Object.getPrototypeOf(data) !== null)) return data;
  const signed = "typedName" in data && "consent" in data && "hash" in data;
  let changed = false;
  const next: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    if (signed && (key === "ip" || key === "ua")) { changed = true; continue; }
    next[key] = withoutOrigins(value);
    if (next[key] !== value) changed = true;
  }
  return changed ? next : data;
}
