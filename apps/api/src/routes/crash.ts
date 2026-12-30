// apps/api/src/routes/crash.ts - A page's crash, written to the API's log, where the pages-crashed alarm counts it.

import { crashAllowance, readCrash } from "@neon1llc/ui/crash";
import type { App } from "../lib/kit.ts";

// Far more than a report ever is
const MOST_BYTES = 2000;
// Every part of a page's pattern (apps/web/src/main.tsx). Any other part is logged as "?", so a client's name never is
export const PAGE_WORDS: ReadonlySet<string> = new Set([
  "*", ":code", ":iid", ":key", ":layer", ":slug", ":tab", "agreement", "all", "clients", "closeout", "contact", "cookies", "documents", "example",
  "faq", "faqs", "help", "insights", "invoices", "lab", "layer", "me", "new", "not-me", "o", "people", "privacy", "projects", "proposal", "prospects",
  "settings", "status-report", "t", "terms", "workflow", "workflows", "workspace",
]);

/** Anyone may send one, with no sign-in: nothing about the sender is read but the browser's name, and only checked fields are kept */
export function crashRoutes(app: App) {
  const allowed = crashAllowance();
  app.post("/crash", async (c) => {
    const text = Number(c.req.header("content-length") ?? 0) > MOST_BYTES ? "" : await c.req.text();
    let sent: unknown;
    try { sent = text.length > MOST_BYTES ? undefined : JSON.parse(text); } catch { /* not a report */ }
    const crash = readCrash(sent, { agent: c.req.header("user-agent"), words: PAGE_WORDS });
    // A warning, not an error: anyone can send one, so it may not set off the alarms for charges and failures
    if (crash && allowed()) console.warn(JSON.stringify({ level: "warn", message: "page crashed", ...crash }));
    // The same answer either way, so it says nothing about what is kept
    return c.body(null, 204);
  });
}
