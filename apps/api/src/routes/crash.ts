// apps/api/src/routes/crash.ts - A page's crash, written to the API's log, where the logged-errors alarm counts it.

import { crashAllowance, readCrash } from "@neon1llc/ui/crash";
import type { App } from "../lib/kit.ts";

// Far more than a report ever is
const MOST_BYTES = 2000;

/** Anyone may send one, with no sign-in: nothing about the sender is read but the browser's name, and only checked fields are kept */
export function crashRoutes(app: App) {
  const allowed = crashAllowance();
  app.post("/crash", async (c) => {
    const text = Number(c.req.header("content-length") ?? 0) > MOST_BYTES ? "" : await c.req.text();
    let sent: unknown;
    try { sent = text.length > MOST_BYTES ? undefined : JSON.parse(text); } catch { /* not a report */ }
    const crash = readCrash(sent, c.req.header("user-agent"));
    if (crash && allowed()) console.error(JSON.stringify({ level: "error", message: "page crashed", ...crash }));
    // The same answer either way, so it says nothing about what is kept
    return c.body(null, 204);
  });
}
