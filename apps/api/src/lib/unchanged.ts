// apps/api/src/lib/unchanged.ts - The pages ask again every few seconds. Each answer carries a mark of what it was made
// from. When a browser sends the mark back and nothing was saved in the organization since, the answer is "unchanged" and
// nothing is read again. No copy is kept here, so one person's answer can't reach another.


import type { Context } from "hono";
import { who, type Env } from "./http.ts";
import type { Kit } from "./kit.ts";
import { recordSameView } from "./read-access.ts";
import { timeNow } from "./time.ts";


/** The mark on an answer. Not an ETag: CloudFront rewrites those when it compresses */
export const MARK = "x-1neon-mark";

// What an organization's pages read over and over. Not here, so always read: chat, shared pages, billing, members and
// their sign-in methods, exports
const KEPT = /^\/(notifications|workspace|calendar|upcoming|insights|requests|projects|projects\/([^/]+)(\/stream)?)$/;

// Answers also change with time (a day turns, a sign-off comes due) and with records outside the organization (a name
// neon1's own person changed), so none is called unchanged for longer than this
const BUCKET_MS = 5 * 60_000;


/** What the browser says it holds, after who is at the page: "1;mark" (lib/idle.ts reads the first part) */
const held = (c: Context) => c.req.header("x-1neon")?.split(";")[1];

/**
 * Everything the answer depends on, beyond the time: the address, who is asking and what they may do, this version of
 * 1NEON, and the organization's own mark. Read before the answer is made, so a save in between makes the next one new
 */
async function markOf(c: Context<Env>, k: Pick<Kit, "repo">, pid: string | undefined) {
  const { user, actor } = who(c), tid = c.get("tenant").id;
  // Both were read before the mark, so a save between the two must not pass an answer made from them as the newest
  const read = [c.get("tenant").version, c.get("member")?.version];
  const [rev, edits] = await Promise.all([
    k.repo.table.rev(tid),
    // Who is editing what isn't saved work, so it doesn't change the organization's mark (store/rev.ts)
    pid ? k.repo.raw.listEdits(tid, pid).then((all) => all.map((e) => [e.recordId, e.userId, e.name])) : undefined,
  ]);
  const url = new URL(c.req.url);
  const made = JSON.stringify([url.pathname, url.search, user, actor, c.get("access"), read, process.env.APP_VERSION, Math.floor(timeNow().getTime() / BUCKET_MS), rev, edits]);
  const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(made)));
  return Array.from(hash.subarray(0, 16), (b) => b.toString(16).padStart(2, "0")).join("");
}


/** Goes after every guard: who is signed in, still a member, and not shut out is settled afresh on each request */
export function unchangedGuard(k: Pick<Kit, "repo">) {
  return async (c: Context<Env>, next: () => Promise<void>) => {
    const path = c.req.method === "GET" ? KEPT.exec(c.req.path.replace(/^.*?\/t\/[^/]+/, "")) : null;
    // The demo has no server to spare
    if (!path || typeof process === "undefined") return next();
    // A mark that can't be read costs a full answer, never a failed page
    const mark = await markOf(c, k, path[3] ? undefined : path[2]).catch((e) => {
      console.error(JSON.stringify({ level: "error", message: "change mark not read", error: (e as Error).name || "Error" }));
      return undefined;
    });
    if (mark && held(c) === mark) {
      if (path[2] && !path[3]) await recordSameView(c, k.repo, path[2]);
      return c.body(null, 204, { [MARK]: mark });
    }
    await next();
    if (mark && c.res.status === 200 && !c.get("everyTime")) c.header(MARK, mark);
  };
}
